// Thêm vào kho các cuốn sách có tóm tắt trong artifact "My Book" mà kho chưa có.
//
// Cách chạy (trong thư mục dự án):
//   node scripts/import-mybook.mjs db/mybook-books.json db/mybook-covers
//   node scripts/import-mybook.mjs db/mybook-books.json db/mybook-covers --thu   (chạy thử, không ghi)
//
// - mybook-books.json: [{ title, author, genre, shelf, year, hasEbook, hasPhysical, cover, review }]
//   cover là "data:image/...;base64,..." hoặc "covers/xxx.jpg" hoặc "/_blob/<id>" (ảnh đã tải về thư mục mybook-covers).
// - Cuốn nào kho đã có (trùng tên, hoặc tên gần giống + cùng tác giả) thì bỏ qua.
// - Ảnh bìa được chép vào public/covers/mybook/.
// - Chạy lại không tạo bản trùng; cuốn đã thêm mà còn thiếu bìa sẽ được bổ sung bìa.

import { DatabaseSync } from "node:sqlite";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const [jsonPath, coverDir, flag] = process.argv.slice(2);
const dryRun = flag === "--thu";
if (!jsonPath || !existsSync(jsonPath)) {
  console.error("Thiếu file. Ví dụ:\n  node scripts/import-mybook.mjs db/mybook-books.json db/mybook-covers");
  process.exit(1);
}

const DB_FILE = path.join(process.cwd(), "db", "thu-vien.db");
const OUT_DIR = path.join(process.cwd(), "public", "covers", "mybook");
if (!dryRun) mkdirSync(OUT_DIR, { recursive: true });

const db = new DatabaseSync(DB_FILE);
if (!db.prepare("PRAGMA table_info(books)").all().some((c) => c.name === "summary"))
  db.exec("ALTER TABLE books ADD COLUMN summary TEXT");

const norm = (t) =>
  String(t || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/\((sn|ebook|[^)]*dich[^)]*)\)/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const tokens = (t) => new Set(norm(t).split(" ").filter((w) => w.length > 1));
const overlap = (a, b) => {
  let n = 0;
  a.forEach((w) => b.has(w) && n++);
  return n;
};
const slugify = (t) => norm(t).replace(/ /g, "-") || "sach";

// Sách chưa xếp kệ trong My Book -> chọn thể loại theo thể loại gốc / tên sách
function pickCategory(b) {
  if (b.shelf) return String(b.shelf).replace(/^\d+\s+/, "").trim();
  const g = norm(b.genre) + " " + norm(b.title) + " " + norm(b.author);
  if (/triet|lao tu|co hoc|krishnamurti|ton giao/.test(g)) return "Triết học - Kinh Dịch - Sử thi cổ";
  if (/phat hoc|thien/.test(g)) return "Thiền - Phật học";
  if (/lich su|chinh tri/.test(g)) return "Lịch sử - Xã hội - Tương lai";
  if (/tieu thuyet|truyen/.test(g)) return "Văn học nước ngoài hiện đại";
  return "Phát triển bản thân - Tâm lý";
}

// Tìm file ảnh bìa đã tải về
const coverFiles = coverDir && existsSync(coverDir) ? readdirSync(coverDir) : [];
function findCover(cover) {
  if (!cover) return null;
  if (cover.startsWith("data:")) {
    const m = cover.match(/^data:image\/(jpeg|jpg|png|webp);base64,(.+)$/);
    return m ? { ext: m[1] === "jpeg" ? "jpg" : m[1], data: Buffer.from(m[2], "base64") } : null;
  }
  const name = cover.startsWith("/_blob/") ? cover.slice(7) : path.basename(cover);
  const file = coverFiles.find((f) => f === name || f.startsWith(name + "."));
  if (!file) return null;
  const ext = path.extname(file).slice(1).toLowerCase() || "jpg";
  return { ext: ext === "jpeg" ? "jpg" : ext, file: path.join(coverDir, file) };
}

// Sách đang có trong kho, để không thêm trùng
const existing = db.prepare("SELECT id, title, author, cover FROM books").all();
const titleSet = new Set(existing.map((b) => norm(b.title)));
const existingTok = existing.map((b) => ({ t: tokens(b.title), a: tokens(b.author) }));
const alreadyInLibrary = (b) => {
  if (titleSet.has(norm(b.title))) return true;
  const bt = tokens(b.title);
  const ba = tokens(b.author);
  return existingTok.some((e) => overlap(ba, e.a) > 0 && overlap(bt, e.t) / Math.max(bt.size, e.t.size) >= 0.5);
};
const ours = new Map(existing.filter((b) => b.id).map((b) => [b.id, b]));

// Một tên có 2 bài -> giữ bài dài hơn
const byTitle = new Map();
for (const b of JSON.parse(readFileSync(jsonPath, "utf8"))) {
  if (!b.title || !b.review?.trim()) continue;
  const key = norm(b.title);
  const old = byTitle.get(key);
  if (!old || b.review.length > old.review.length) byTitle.set(key, b);
}

const insert = db.prepare(
  "INSERT INTO books (id, title, author, category, year, cover, description, summary) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
);
const setCover = db.prepare("UPDATE books SET cover = ? WHERE id = ?");
const added = [];
let skipped = 0;
let coversFilled = 0;
let noCover = 0;
const perCategory = {};

const saveCover = (id, c) => {
  if (!c) return null;
  if (!dryRun) {
    const out = path.join(OUT_DIR, `${id}.${c.ext}`);
    if (c.data) writeFileSync(out, c.data);
    else copyFileSync(c.file, out);
  }
  return `/covers/mybook/${id}.${c.ext}`;
};

db.exec("BEGIN");
try {
  for (const b of byTitle.values()) {
    const title = String(b.title).trim();
    const id0 = slugify(title);

    // Đã thêm ở lần chạy trước -> chỉ bổ sung bìa nếu còn thiếu
    const prev = ours.get(id0);
    if (prev && norm(prev.title) === norm(title)) {
      if (!prev.cover) {
        const url = saveCover(id0, findCover(b.cover));
        if (url) {
          if (!dryRun) setCover.run(url, id0);
          coversFilled++;
        }
      }
      skipped++;
      continue;
    }
    if (alreadyInLibrary(b)) {
      skipped++;
      continue;
    }

    let id = id0;
    for (let i = 2; ours.has(id); i++) id = `${id0}-${i}`;
    ours.set(id, { id, title, cover: "x" });
    titleSet.add(norm(title));

    const category = pickCategory(b);
    const cover = saveCover(id, findCover(b.cover));
    if (!cover) noCover++;
    const description = b.hasEbook ? "Có bản ebook." : b.hasPhysical ? "Có sách giấy." : "";
    const year = Number.isInteger(Number(b.year)) && Number(b.year) > 0 ? Number(b.year) : null;

    if (!dryRun)
      insert.run(id, title, String(b.author || "").trim() || "Chưa rõ", category, year, cover, description, b.review.trim());
    added.push(title);
    perCategory[category] = (perCategory[category] || 0) + 1;
  }
  db.exec(dryRun ? "ROLLBACK" : "COMMIT");
} catch (err) {
  db.exec("ROLLBACK");
  throw err;
}

console.log(`${dryRun ? "[CHẠY THỬ] " : ""}Thêm ${added.length} sách mới (${noCover} cuốn chưa có bìa), bỏ qua ${skipped} cuốn đã có.`);
if (coversFilled) console.log(`Bổ sung bìa cho ${coversFilled} cuốn đã thêm trước đó.`);
console.log("Theo thể loại:", perCategory);
const { n, s } = db
  .prepare("SELECT COUNT(*) AS n, SUM(summary IS NOT NULL AND summary <> '') AS s FROM books")
  .get();
console.log(`Kho hiện có ${n} cuốn, ${s} cuốn có tóm tắt.`);
