// Gắn bài tóm tắt sách (lấy từ artifact "My Book") vào sách đã có trong kho.
//
// Cách chạy (trong thư mục dự án):
//   node scripts/import-summaries.mjs db/tom-tat-my-book.json
//   node scripts/import-summaries.mjs db/tom-tat-my-book.json --thu   (chạy thử: chỉ báo cáo, không ghi)
//
// File JSON là một mảng: [{ "title": "...", "author": "...", "review": "## Tổng quan ..." }, ...]
//
// - Ghép theo tên sách (không phân biệt dấu/hoa thường). Tên viết khác một chút
//   (vd "Anna Carenina" / "Anna Karenina") thì cần giống phần lớn tên VÀ cùng tác giả.
// - Sách đã có tóm tắt thì giữ nguyên (không ghi đè), nên chạy lại nhiều lần không sao.
// - Không tạo sách mới.

import { DatabaseSync } from "node:sqlite";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const [jsonPath, flag] = process.argv.slice(2);
const dryRun = flag === "--thu";
if (!jsonPath || !existsSync(jsonPath)) {
  console.error("Thiếu file. Ví dụ:\n  node scripts/import-summaries.mjs db/tom-tat-my-book.json");
  process.exit(1);
}

const DB_FILE = path.join(process.cwd(), "db", "thu-vien.db");
const db = new DatabaseSync(DB_FILE);

// Database cũ chưa có cột summary thì thêm vào
const columns = db.prepare("PRAGMA table_info(books)").all();
if (!columns.some((c) => c.name === "summary")) db.exec("ALTER TABLE books ADD COLUMN summary TEXT");

// Chuẩn hoá: bỏ dấu, bỏ ghi chú kiểu "(SN)", "(… dịch)", chỉ giữ chữ và số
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

const summaries = JSON.parse(readFileSync(jsonPath, "utf8")).filter((s) => s.title && s.review?.trim());

// Một tên có thể có 2 bài -> giữ bài dài hơn
const byTitle = new Map();
for (const s of summaries) {
  const key = norm(s.title);
  const old = byTitle.get(key);
  if (!old || s.review.length > old.review.length) byTitle.set(key, s);
}
const pool = [...byTitle.values()].map((s) => ({ ...s, t: tokens(s.title), a: tokens(s.author) }));

const books = db.prepare("SELECT id, title, author, summary FROM books").all();
const update = db.prepare("UPDATE books SET summary = ? WHERE id = ?");

let exact = 0;
let fuzzy = 0;
let kept = 0;
const fuzzyLog = [];

db.exec("BEGIN");
try {
  for (const b of books) {
    if (b.summary && String(b.summary).trim()) {
      kept++;
      continue;
    }

    // 1) Trùng tên
    let match = byTitle.get(norm(b.title));
    if (match) exact++;

    // 2) Tên gần giống (≥ 50% số chữ) và có chung tác giả
    if (!match) {
      const bt = tokens(b.title);
      const ba = tokens(b.author);
      let best = null;
      let bestScore = 0;
      for (const s of pool) {
        if (overlap(ba, s.a) === 0) continue;
        const score = overlap(bt, s.t) / Math.max(bt.size, s.t.size);
        if (score > bestScore) [best, bestScore] = [s, score];
      }
      if (best && bestScore >= 0.5) {
        match = best;
        fuzzy++;
        fuzzyLog.push(`  "${b.title}"  <=  "${best.title}" (${best.author})`);
      }
    }

    if (match && !dryRun) update.run(match.review.trim(), b.id);
  }
  db.exec(dryRun ? "ROLLBACK" : "COMMIT");
} catch (err) {
  db.exec("ROLLBACK");
  throw err;
}

console.log(`${dryRun ? "[CHẠY THỬ] " : ""}Gắn tóm tắt: ${exact} cuốn trùng tên, ${fuzzy} cuốn tên gần giống.`);
if (fuzzyLog.length) console.log("Các cặp ghép theo tên gần giống:\n" + fuzzyLog.join("\n"));
console.log(`Giữ nguyên ${kept} cuốn đã có tóm tắt.`);
const { n } = db.prepare("SELECT COUNT(*) AS n FROM books WHERE summary IS NOT NULL AND summary <> ''").get();
console.log(`Kho hiện có ${n}/${books.length} cuốn có tóm tắt.`);
