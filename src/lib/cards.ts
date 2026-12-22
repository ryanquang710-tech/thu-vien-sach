import "server-only";
import { db } from "@/lib/db";

export type CardRequest = { name: string; phone: string; email: string | null; note: string };

// Lưu một lượt đăng ký thẻ, trả về mã đăng ký (vd "TV-0001").
// Danh sách này là thông tin cá nhân nên không hiện trên web; xem bằng: node scripts/xem-dang-ky.mjs
export function createCardRequest(r: CardRequest): string {
  db.exec(`
    CREATE TABLE IF NOT EXISTS card_requests (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      name       TEXT NOT NULL,
      phone      TEXT NOT NULL,
      email      TEXT,
      note       TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);
  const { lastInsertRowid } = db
    .prepare("INSERT INTO card_requests (name, phone, email, note) VALUES (?, ?, ?, ?)")
    .run(r.name, r.phone, r.email, r.note);
  return `TV-${String(lastInsertRowid).padStart(4, "0")}`;
}