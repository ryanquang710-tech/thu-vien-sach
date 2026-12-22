// Nạp danh mục ebook (lấy từ file "Thu vien sach.html") vào database của web.
//
// Cách chạy (trong thư mục dự án):
//   node scripts/import-ebooks.mjs "F:\EBOOK\Da phan loai\Thu vien sach.html"
//
// - Sách đã có (trùng đường dẫn/id) thì bỏ qua, nên chạy lại nhiều lần không bị trùng.
// - Ảnh bìa được tách ra thành file trong public/covers/ebook/.
// - Không sửa, không xóa gì trong thư mục ebook.

import { DatabaseSync } from "node:sqlite";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const htmlPath = process.argv[2];
if (!htmlPath || !existsSync(htmlPath)) {
  console.error('Thiếu đường dẫn file. Ví dụ:\n  node scripts/import-ebooks.mjs "F:\\EBOOK\\Da phan loai\\Thu vien sach.html"');
  process.exit(1);
}

const DB_FILE = path.join(process.cwd(), "db", "thu-vien.db");
if (!existsSync(DB_FILE)) {
  console.error("Chưa có database. Hãy chạy `npm run dev` và mở trang /sach một lần để tạo database trước.");
  process.exit(1);
}

const COVER_DIR = path.join(process.cwd(), "public", "covers", "ebook");
mkdirSync(COVER_DIR, { recursive: true });

// Đọc mảng BOOKS nằm trong file HTML
const html = readFileSync(htmlPath, "utf8");
const match = html.match(/const BOOKS = (\[.*?\]);\s*\n/s);
if (!match) {
  console.error("Không tìm thấy danh sách sách (const BOOKS = [...]) trong file.");
  process.exit(1);
}
const BOOKS = JSON.parse(match[1]);

// Giống slugify trong src/lib/books.ts: "Nhà Giả Kim" -> "nha-gia-kim"
function slugify(text) {
  return (
    text
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "sach"
  );
}

const db = new DatabaseSync(DB_FILE);
const exists = db.prepare("SELECT 1 FROM books WHERE id = ?");
const insert = db.prepare(
  "INSERT INTO books (id, title, author, category, year, cover, description) VALUES (?, ?, ?, ?, ?, ?, ?)",
);

let added = 0;
let skipped = 0;
const usedInThisRun = new Set();

db.exec("BEGIN");
try {
  for (const b of BOOKS) {
    const title = String(b.title).trim();
    let id = slugify(title);

    // Đã có trong database từ trước (vd sách anh tự nhập) -> giữ bản cũ, bỏ qua
    if (exists.get(id) && !usedInThisRun.has(id)) {
      skipped++;
      continue;
    }
    // Hai tựa khác nhau trong file nhưng ra cùng id -> thêm -2, -3...
    for (let i = 2; exists.get(id); i++) id = `${slugify(title)}-${i}`;
    usedInThisRun.add(id);

    // "06 Văn học kinh điển thế giới" -> "Văn học kinh điển thế giới"
    const category = String(b.cat).replace(/^\d+\s+/, "");
    const author = String(b.author || "").trim() || "Chưa rõ";

    // Tách ảnh bìa base64 thành file .jpg/.png
    let cover = null;
    const img = typeof b.img === "string" && b.img.match(/^data:image\/(jpeg|jpg|png|webp);base64,(.+)$/);
    if (img) {
      const ext = img[1] === "jpeg" ? "jpg" : img[1];
      writeFileSync(path.join(COVER_DIR, `${id}.${ext}`), Buffer.from(img[2], "base64"));
      cover = `/covers/ebook/${id}.${ext}`;
    }

    const formats = [...new Set((b.files || []).map((f) => String(f.fmt).toUpperCase()))];
    const description = formats.length ? `Có bản ebook: ${formats.join(", ")}.` : "";

    insert.run(id, title, author, category, null, cover, description);
    added++;
  }
  db.exec("COMMIT");
} catch (err) {
  db.exec("ROLLBACK");
  throw err;
}

const { n } = db.prepare("SELECT COUNT(*) AS n FROM books").get();
console.log(`Đã thêm ${added} sách, bỏ qua ${skipped} sách đã có. Database hiện có ${n} cuốn.`);
