// Nạp NỘI DUNG sách (từ file .epub, .mobi, .azw, .prc) để đọc trên web, lưu vào db/noi-dung.db.
//
// Cách chạy (trong thư mục dự án):
//   Nạp tất cả sách trong danh mục ebook:
//     node scripts/import-noi-dung.mjs "F:\EBOOK\Da phan loai\Thu vien sach.html"
//   Nạp một cuốn (id là phần cuối địa chỉ trang sách, vd /sach/nha-gia-kim):
//     node scripts/import-noi-dung.mjs "F:\EBOOK\nha-gia-kim.epub" nha-gia-kim
//   Nạp theo danh sách tự ghép [{ "id": "nha-gia-kim", "files": ["F:\\...\\a.epub", "bản dự phòng.prc"] }, ...]:
//     node scripts/import-noi-dung.mjs db/ghep-file.json
//   Gỡ nội dung một cuốn:
//     node scripts/import-noi-dung.mjs --go nha-gia-kim
//
// - Chỉ ĐỌC file ebook và db/thu-vien.db; chỉ ghi vào db/noi-dung.db.
// - Nạp cả danh mục: cuốn đã có nội dung thì bỏ qua. Nạp một cuốn: thay bản cũ bằng bản mới.
// - File mobi/azw/prc cần phần mềm miễn phí Calibre để chuyển sang EPUB (bản chuyển chỉ là file tạm).

import { DatabaseSync } from "node:sqlite";
import { execFile } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { promisify } from "node:util";
import { inflateRawSync } from "node:zlib";
import path from "node:path";

const MAX_CHARS = 30_000; // chương dài hơn mức này được chia thành nhiều phần
const MIN_CHARS = 200; // đoạn ngắn hơn (vd trang "Phần I") được gộp vào chương sau
const CALIBRE = "C:\\Program Files\\Calibre2\\ebook-convert.exe";
const CONVERT_AT_ONCE = 6; // số file mobi/azw/prc chuyển cùng lúc
const MIN_AVERAGE = 3_000; // mục lục quá vụn thì chỉ dùng các cấp lớn hơn

const fail = (message) => {
  console.error(message);
  process.exit(1);
};

const slugify = (text) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "sach";

// ---------- Đọc file EPUB (thực chất là file zip) ----------

function readZip(file) {
  const buf = readFileSync(file);
  const end = buf.lastIndexOf(Buffer.from([0x50, 0x4b, 5, 6]));
  if (end < 0) throw new Error("không phải file EPUB hợp lệ");
  const entries = new Map();
  let p = buf.readUInt32LE(end + 16);
  for (let i = buf.readUInt16LE(end + 10); i > 0; i--) {
    const nameLength = buf.readUInt16LE(p + 28);
    entries.set(buf.toString("utf8", p + 46, p + 46 + nameLength), {
      method: buf.readUInt16LE(p + 10),
      size: buf.readUInt32LE(p + 20),
      offset: buf.readUInt32LE(p + 42),
    });
    p += 46 + nameLength + buf.readUInt16LE(p + 30) + buf.readUInt16LE(p + 32);
  }
  const read = (name) => {
    const e = entries.get(name);
    if (!e) return null;
    const start = e.offset + 30 + buf.readUInt16LE(e.offset + 26) + buf.readUInt16LE(e.offset + 28);
    const data = buf.subarray(start, start + e.size);
    return e.method === 8 ? inflateRawSync(data) : data;
  };
  return { read, text: (name) => read(name)?.toString("utf8") ?? null };
}

const LATIN1 =
  "nbsp iexcl cent pound curren yen brvbar sect uml copy ordf laquo not shy reg macr deg plusmn sup2 sup3 acute micro para middot cedil sup1 ordm raquo frac14 frac12 frac34 iquest Agrave Aacute Acirc Atilde Auml Aring AElig Ccedil Egrave Eacute Ecirc Euml Igrave Iacute Icirc Iuml ETH Ntilde Ograve Oacute Ocirc Otilde Ouml times Oslash Ugrave Uacute Ucirc Uuml Yacute THORN szlig agrave aacute acirc atilde auml aring aelig ccedil egrave eacute ecirc euml igrave iacute icirc iuml eth ntilde ograve oacute ocirc otilde ouml divide oslash ugrave uacute ucirc uuml yacute thorn yuml";
const ENTITIES = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", hellip: "…", mdash: "—", ndash: "–", bull: "•",
  lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”", ensp: " ", emsp: " ", thinsp: " ", zwnj: "", zwj: "",
  ...Object.fromEntries(LATIN1.split(" ").map((name, i) => [name, String.fromCharCode(160 + i)])),
};
const decode = (s) =>
  s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (whole, e) => {
    if (e[0] !== "#") return ENTITIES[e] ?? whole;
    const code = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : Number(e.slice(1));
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : "";
  });
const attr = (tag, name) => {
  const m = tag.match(new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, "i"));
  return m ? decode(m[1] ?? m[2]) : null;
};
const plain = (html) => decode(html.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
const resolve = (from, href) => {
  let clean = href;
  try {
    clean = decodeURIComponent(href);
  } catch {}
  return path.posix.normalize(path.posix.join(path.posix.dirname(from), clean));
};

// ---------- HTML -> các khối chữ ----------
// Khối: { t: "h" | "p" | "q" | "img", x: [chữ thường, ["i", nghiêng], ["b", đậm]] } hoặc { t: "img", src }

const BLOCK = /^(p|div|h[1-6]|li|ul|ol|blockquote|section|article|tr|table|br|hr|body|dt|dd|pre|center|figure|figcaption|aside)$/;
const blockLength = (b) => (b.x ? b.x.reduce((n, r) => n + (typeof r === "string" ? r : r[1]).length, 0) : 0);
const blockText = (b) => (b.x ? b.x.map((r) => (typeof r === "string" ? r : r[1])).join("") : "");

function htmlToBlocks(html, file, blocks, anchors) {
  const depth = { i: 0, b: 0, q: 0 };
  let heading = false;
  let runs = [];

  const flush = () => {
    const merged = [];
    for (const [style, text] of runs) {
      const last = merged.at(-1);
      if (last && last[0] === style) last[1] += text;
      else merged.push([style, text]);
    }
    runs = [];
    // Gộp khoảng trắng, kể cả ở chỗ nối giữa hai kiểu chữ
    let space = true;
    for (const r of merged) {
      r[1] = r[1].replace(/[\s\u00a0]+/g, " ");
      if (space) r[1] = r[1].replace(/^ /, "");
      if (r[1]) space = r[1].endsWith(" ");
    }
    while (merged.length && !merged.at(-1)[1].trim()) merged.pop();
    if (!merged.length) return;
    merged.at(-1)[1] = merged.at(-1)[1].trimEnd();
    const x = merged.filter((r) => r[1]).map(([style, text]) => (style ? [style, text] : text));
    blocks.push({ t: heading ? "h" : depth.q > 0 ? "q" : "p", x });
  };

  anchors.set(file, blocks.length);
  const body = html
    .replace(/<!--[\s\S]*?-->|<\?[\s\S]*?\?>/g, "")
    .replace(/<(head|script|style)\b[^>]*?(?:\/>|>[\s\S]*?<\/\1\s*>)/gi, "");

  for (const [token] of body.matchAll(/<[^>]+>|[^<]+/g)) {
    if (token[0] !== "<") {
      const style = depth.i > 0 ? "i" : depth.b > 0 ? "b" : "";
      runs.push([heading ? "" : style, decode(token)]);
      continue;
    }
    const m = token.match(/^<(\/?)\s*([\w:]+)/);
    if (!m) continue;
    const closing = m[1] === "/";
    const tag = m[2].toLowerCase().replace(/^\w+:/, "");
    const selfClosing = /\/>$/.test(token);

    if (BLOCK.test(tag)) flush();
    if (!closing) {
      const id = attr(token, "id") ?? (tag === "a" ? attr(token, "name") : null);
      if (id) anchors.set(`${file}#${id}`, blocks.length);
    }
    if (/^h[1-6]$/.test(tag)) heading = !closing && !selfClosing;
    const step = closing ? -1 : selfClosing ? 0 : 1;
    const key = /^(i|em|cite)$/.test(tag) ? "i" : /^(b|strong)$/.test(tag) ? "b" : tag === "blockquote" ? "q" : null;
    if (key) depth[key] = Math.max(0, depth[key] + step);

    if (!closing && (tag === "img" || tag === "image")) {
      const src = attr(token, "src") ?? attr(token, "xlink:href") ?? attr(token, "href");
      if (src && !/^(data|https?):/i.test(src)) {
        flush();
        blocks.push({ t: "img", src: resolve(file, src) });
      }
    }
  }
  flush();
}

// ---------- Mục lục ----------

function readToc(zip, opfPath, manifest) {
  const toc = [];
  const add = (from, src, title, level) => {
    if (!src || !title) return;
    const [file, hash] = src.split("#");
    const target = file ? resolve(from, file) : from;
    const name = { Start: "Nội dung", "Table of Contents": "Mục lục", Cover: "Bìa" }[title] ?? title.slice(0, 150);
    toc.push({ key: hash ? `${target}#${hash}` : target, file: target, title: name, level });
  };

  const items = [...manifest.values()];
  const ncx = items.find((i) => i.type === "application/x-dtbncx+xml" || i.path.endsWith(".ncx"));
  const ncxText = ncx && zip.text(ncx.path);
  if (ncxText) {
    let level = 0;
    let title = "";
    const navMap = ncxText.match(/<(?:\w+:)?navMap[\s\S]*?<\/(?:\w+:)?navMap>/)?.[0] ?? "";
    for (const [token, text] of navMap.matchAll(/<\/?(?:\w+:)?navPoint\b[^>]*>|<(?:\w+:)?text\b[^>]*>([\s\S]*?)<\/(?:\w+:)?text>|<(?:\w+:)?content\b[^>]*>/g)) {
      if (/^<\/(\w+:)?navPoint/.test(token)) level--;
      else if (/^<(\w+:)?navPoint/.test(token)) level++;
      else if (/^<(\w+:)?text/.test(token)) title = plain(text);
      else add(ncx.path, attr(token, "src"), title, level);
    }
  }
  const nav = items.find((i) => /\bnav\b/.test(i.properties));
  const navText = !toc.length && nav && zip.text(nav.path);
  if (navText) {
    const list = navText.match(/<nav\b[^>]*type=["']toc["'][\s\S]*?<\/nav>/)?.[0] ?? "";
    let level = 0;
    for (const [token, attrs, text] of list.matchAll(/<\/?ol\b[^>]*>|<a\b([^>]*)>([\s\S]*?)<\/a>/g)) {
      if (token.startsWith("</ol")) level--;
      else if (token.startsWith("<ol")) level++;
      else add(nav.path, attr(attrs, "href"), plain(text), level);
    }
  }
  return toc;
}

// ---------- Cả cuốn -> các chương ----------

function readEpub(file) {
  const zip = readZip(file);
  const opfPath = decode(zip.text("META-INF/container.xml")?.match(/full-path\s*=\s*["']([^"']+)/)?.[1] ?? "");
  const opf = zip.text(opfPath);
  if (!opf) throw new Error("thiếu file mô tả sách (OPF)");

  const manifest = new Map();
  for (const [tag] of opf.matchAll(/<(?:\w+:)?item\s[^>]*>/g)) {
    manifest.set(attr(tag, "id"), {
      path: resolve(opfPath, attr(tag, "href") ?? ""),
      type: attr(tag, "media-type") ?? "",
      properties: attr(tag, "properties") ?? "",
    });
  }

  const blocks = [];
  const anchors = new Map();
  const spine = [];
  for (const [tag] of opf.matchAll(/<(?:\w+:)?itemref\s[^>]*>/g)) {
    const item = manifest.get(attr(tag, "idref"));
    if (!item || /\bnav\b/.test(item.properties)) continue;
    const html = zip.text(item.path);
    if (html == null) continue;
    spine.push(item.path);
    htmlToBlocks(html, item.path, blocks, anchors);
  }

  // Lấy mục lục chi tiết nhất mà các chương không quá vụn
  const toc = readToc(zip, opfPath, manifest);
  const total = blocks.reduce((n, b) => n + blockLength(b), 0);
  let level = Math.max(1, ...toc.map((t) => t.level));
  while (level > 1 && total / toc.filter((t) => t.level <= level).length < MIN_AVERAGE) level--;

  const starts = new Map(); // vị trí khối -> tên chương
  for (const t of toc) {
    const at = anchors.get(t.key) ?? anchors.get(t.file);
    if (t.level <= level && at !== undefined && !starts.has(at)) starts.set(at, t.title);
  }
  // Mục lục nhiều file bị cắt cụt: file nào mở đầu bằng tiêu đề cũng tính là chương mới
  for (const f of spine) {
    const at = anchors.get(f);
    if (!starts.has(at) && blocks[at]?.t === "h") starts.set(at, blockText(blocks[at]).slice(0, 150));
  }
  if (!starts.has(0)) starts.set(0, "Mở đầu");

  const raw = [...starts.keys()]
    .sort((a, b) => a - b)
    .map((at, i, all) => ({ title: starts.get(at), blocks: blocks.slice(at, all[i + 1]) }));

  // Gộp mẩu quá ngắn vào chương sau
  const merged = [];
  let carry = [];
  for (const c of raw) {
    const list = [...carry, ...c.blocks];
    if (list.reduce((n, b) => n + blockLength(b), 0) < MIN_CHARS) {
      carry = list;
    } else {
      // Tên chương đã hiện ở đầu trang, không lặp lại ở dòng đầu
      if (!carry.length && list[0].x && slugify(blockText(list[0])) === slugify(c.title)) list.shift();
      merged.push({ title: c.title, blocks: list });
      carry = [];
    }
  }
  if (carry.length && merged.length) merged.at(-1).blocks.push(...carry);

  // Chia chương quá dài thành các phần gần bằng nhau
  const chapters = [];
  for (const c of merged) {
    const length = c.blocks.reduce((n, b) => n + blockLength(b), 0);
    const parts = Math.ceil(length / MAX_CHARS);
    if (parts <= 1) {
      chapters.push(c);
      continue;
    }
    let part = [];
    let done = 0;
    let index = 1;
    for (const b of c.blocks) {
      if (index < parts && done >= (length * index) / parts) {
        chapters.push({ title: `${c.title} (${index}/${parts})`, blocks: part });
        part = [];
        index++;
      }
      part.push(b);
      done += blockLength(b);
    }
    chapters.push({ title: parts > 1 ? `${c.title} (${index}/${parts})` : c.title, blocks: part });
  }

  // Hình minh hoạ: chỉ nhận các định dạng ảnh thông thường (không nhận SVG vì có thể chứa mã lệnh)
  const images = [];
  const names = new Map();
  for (const c of chapters) {
    c.blocks = c.blocks.filter((b) => {
      if (b.t !== "img") return true;
      if (!names.has(b.src)) {
        const data = zip.read(b.src);
        const mime = data && imageType(data);
        names.set(b.src, mime ? images.push({ mime, data }) : 0);
      }
      const n = names.get(b.src);
      delete b.src;
      b.n = n;
      return n > 0;
    });
  }
  return { chapters: chapters.filter((c) => c.blocks.length), images, total };
}

function imageType(d) {
  if (d[0] === 0xff && d[1] === 0xd8) return "image/jpeg";
  if (d.toString("latin1", 1, 4) === "PNG") return "image/png";
  if (d.toString("latin1", 0, 3) === "GIF") return "image/gif";
  if (d.toString("latin1", 8, 12) === "WEBP") return "image/webp";
  return null;
}

// ---------- Chạy ----------

const [first, second] = process.argv.slice(2);
if (!first) fail('Thiếu file. Ví dụ:\n  node scripts/import-noi-dung.mjs "F:\\EBOOK\\Da phan loai\\Thu vien sach.html"');

const MAIN_DB = path.join(process.cwd(), "db", "thu-vien.db");
if (!existsSync(MAIN_DB)) fail("Không thấy db/thu-vien.db. Hãy chạy lệnh trong thư mục dự án.");
const library = new DatabaseSync(MAIN_DB, { readOnly: true });
const findBook = library.prepare("SELECT id, title FROM books WHERE id = ?");

const db = new DatabaseSync(path.join(process.cwd(), "db", "noi-dung.db"), { timeout: 5000 });
db.exec(`
  CREATE TABLE IF NOT EXISTS chapters (
    book_id TEXT NOT NULL,
    n       INTEGER NOT NULL,
    title   TEXT NOT NULL,
    blocks  TEXT NOT NULL,
    PRIMARY KEY (book_id, n)
  );
  CREATE TABLE IF NOT EXISTS images (
    book_id TEXT NOT NULL,
    n       INTEGER NOT NULL,
    mime    TEXT NOT NULL,
    data    BLOB NOT NULL,
    PRIMARY KEY (book_id, n)
  );
`);

const remove = (id) => {
  db.prepare("DELETE FROM images WHERE book_id = ?").run(id);
  return db.prepare("DELETE FROM chapters WHERE book_id = ?").run(id).changes;
};

if (first === "--go") {
  if (!second) fail("Thiếu id sách. Ví dụ: node scripts/import-noi-dung.mjs --go nha-gia-kim");
  console.log(remove(second) ? `Đã gỡ nội dung của "${second}".` : `"${second}" chưa có nội dung.`);
  process.exit(0);
}
if (!existsSync(first)) fail(`Không tìm thấy file: ${first}`);

// Danh sách việc: [các file có thể dùng, id sách]
const jobs = [];
const missing = [];
let already = 0;
const hasContent = db.prepare("SELECT 1 FROM chapters WHERE book_id = ? LIMIT 1");
const FORMATS = ["epub", "mobi", "azw", "azw3", "prc"]; // ưu tiên từ trái sang
if (/\.(epub|mobi|azw3?|prc)$/i.test(first)) {
  if (!second || !findBook.get(second)) fail(`Không có sách nào mang id "${second ?? ""}" trong kho.`);
  jobs.push([[first], second]);
} else if (/\.json$/i.test(first)) {
  for (const { id, files } of JSON.parse(readFileSync(first, "utf8"))) {
    if (!findBook.get(id)) missing.push(`${id} (không có trong kho)`);
    else if (hasContent.get(id)) already++;
    else jobs.push([files, id]);
  }
} else {
  const match = readFileSync(first, "utf8").match(/const BOOKS = (\[.*?\]);\s*\n/s);
  if (!match) fail("Không tìm thấy danh sách sách (const BOOKS = [...]) trong file.");
  const used = new Map();
  for (const b of JSON.parse(match[1])) {
    // Cùng cách đặt id với scripts/import-ebooks.mjs: tên trùng thì thêm -2, -3...
    const base = slugify(String(b.title).trim());
    const count = (used.get(base) ?? 0) + 1;
    used.set(base, count);
    const id = count === 1 ? base : `${base}-${count}`;
    const rank = (f) => FORMATS.indexOf(f.fmt.toLowerCase());
    const files = (b.files ?? []).filter((f) => rank(f) >= 0).sort((x, y) => rank(x) - rank(y) || y.size - x.size);
    if (!findBook.get(id)) missing.push(`${b.title} (không có trong kho)`);
    else if (hasContent.get(id)) already++;
    else if (!files.length) missing.push(`${b.title} (chỉ có ${(b.files ?? []).map((f) => f.fmt).join(", ")})`);
    else jobs.push([files.map((f) => path.join(path.dirname(first), f.path)), id]);
  }
}

const addChapter = db.prepare("INSERT INTO chapters (book_id, n, title, blocks) VALUES (?, ?, ?, ?)");
const addImage = db.prepare("INSERT INTO images (book_id, n, mime, data) VALUES (?, ?, ?, ?)");
const tempDir = mkdtempSync(path.join(tmpdir(), "thu-vien-"));
let done = 0;

// Đọc một file sách; file mobi/azw/prc thì nhờ Calibre chuyển sang EPUB tạm trước
async function readBook(file, id) {
  let epub = file;
  if (!/\.epub$/i.test(file)) {
    if (!existsSync(CALIBRE)) throw new Error("cần cài Calibre để đọc file mobi/azw/prc");
    epub = path.join(tempDir, `${id}.epub`);
    await promisify(execFile)(CALIBRE, [file, epub], { maxBuffer: 64 * 1024 * 1024, timeout: 300_000 }).catch((err) => {
      throw new Error(
        /DRMError/.test(`${err.stdout}${err.stderr}`)
          ? "file có khoá bản quyền (DRM), không đọc được"
          : "Calibre không chuyển được file này",
      );
    });
  }
  const content = readEpub(epub);
  if (epub !== file) rmSync(epub, { force: true });
  if (content.total < 1000) throw new Error("hầu như không có chữ (có thể là sách scan)");
  return content;
}

async function importBook([files, id]) {
  // Thử lần lượt từng file, file đầu đọc được thì dùng
  let content = null;
  let reason = "";
  for (const file of files) {
    try {
      content = await readBook(file, id);
      break;
    } catch (err) {
      reason = err.message;
    }
  }
  if (!content) {
    console.log(`✗ ${id}: ${reason}`);
    return;
  }

  const { chapters, images } = content;
  db.exec("BEGIN");
  try {
    remove(id);
    chapters.forEach((c, i) => addChapter.run(id, i + 1, c.title, JSON.stringify(c.blocks)));
    images.forEach((img, i) => addImage.run(id, i + 1, img.mime, img.data));
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
  done++;
  console.log(`✓ ${id}: ${chapters.length} chương, ${images.length} hình`);
}

const queue = [...jobs];
await Promise.all(
  Array.from({ length: CONVERT_AT_ONCE }, async () => {
    while (queue.length) await importBook(queue.shift());
  }),
);
rmSync(tempDir, { recursive: true, force: true });

if (missing.length) console.log(`\nChưa nạp được ${missing.length} cuốn:\n- ${missing.join("\n- ")}`);
console.log(`\nĐã nạp nội dung ${done}/${jobs.length} cuốn, bỏ qua ${already} cuốn đã có. Khởi động lại web để thấy sách mới.`);
