import "server-only";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { books as seedBooks } from "@/data/books";

// File database nằm ở <dự án>/db/thu-vien.db (tự tạo ở lần chạy đầu)
const DB_DIR = path.join(process.cwd(), "db");
const DB_FILE = path.join(DB_DIR, "thu-vien.db");

function openDatabase() {
  mkdirSync(DB_DIR, { recursive: true });
  const db = new DatabaseSync(DB_FILE);

  // Tạo bảng "books" nếu chưa có
  db.exec(`
    CREATE TABLE IF NOT EXISTS books (
      id          TEXT PRIMARY KEY,
      title       TEXT NOT NULL,
      author      TEXT NOT NULL,
      category    TEXT NOT NULL,
      year        INTEGER,
      cover       TEXT,
      description TEXT NOT NULL DEFAULT '',
      created_at  TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);

  // Nâng cấp bảng cũ: thêm cột "summary" (tóm tắt sách, dạng Markdown) nếu chưa có
  const columns = db.prepare("PRAGMA table_info(books)").all() as { name: string }[];
  if (!columns.some((c) => c.name === "summary")) {
    db.exec("ALTER TABLE books ADD COLUMN summary TEXT");
  }

  // Database còn trống thì chép sách mẫu từ src/data/books.ts vào
  const { n } = db.prepare("SELECT COUNT(*) AS n FROM books").get() as { n: number };
  if (n === 0) {
    const insert = db.prepare(
      "INSERT INTO books (id, title, author, category, year, cover, description) VALUES (?, ?, ?, ?, ?, ?, ?)",
    );
    for (const b of seedBooks) {
      insert.run(b.id, b.title, b.author, b.category, b.year, b.cover, b.description);
    }
  }

  return db;
}

// Giữ một kết nối duy nhất, kể cả khi `npm run dev` nạp lại code
const globalForDb = globalThis as unknown as { __thuVienDb?: DatabaseSync };
export const db = globalForDb.__thuVienDb ?? openDatabase();
globalForDb.__thuVienDb = db;
