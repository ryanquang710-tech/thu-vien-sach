import "server-only";
import { existsSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { cacheTag } from "next/cache";

// Nội dung sách nằm riêng ở db/noi-dung.db, do scripts/import-noi-dung.mjs tạo ra.
// Không có file này thì web vẫn chạy bình thường, chỉ là không có phần đọc sách.
const CONTENT_FILE = path.join(process.cwd(), "db", "noi-dung.db");

export type Run = string | ["i" | "b", string];
export type Block = { t: "h" | "p" | "q"; x: Run[] } | { t: "img"; n: number };
export type ChapterLink = { n: number; title: string };

const globalForDb = globalThis as unknown as { __noiDungDb?: DatabaseSync };

// timeout: nếu lệnh nạp sách đang ghi thì chờ tối đa 5 giây thay vì báo lỗi
function openContent(): DatabaseSync | null {
  if (!globalForDb.__noiDungDb && existsSync(CONTENT_FILE)) {
    globalForDb.__noiDungDb = new DatabaseSync(CONTENT_FILE, { readOnly: true, timeout: 5000 });
  }
  return globalForDb.__noiDungDb ?? null;
}

export async function getChapterList(bookId: string): Promise<ChapterLink[]> {
  "use cache";
  cacheTag("content");
  const rows = openContent()?.prepare("SELECT n, title FROM chapters WHERE book_id = ? ORDER BY n").all(bookId) ?? [];
  return rows.map((r) => ({ n: Number(r.n), title: String(r.title) }));
}

export async function getChapterBlocks(bookId: string, n: number): Promise<Block[] | null> {
  "use cache";
  cacheTag("content");
  const row = openContent()?.prepare("SELECT blocks FROM chapters WHERE book_id = ? AND n = ?").get(bookId, n);
  return row ? (JSON.parse(String(row.blocks)) as Block[]) : null;
}

export function getImage(bookId: string, n: number): { mime: string; data: Uint8Array<ArrayBuffer> } | null {
  const row = openContent()?.prepare("SELECT mime, data FROM images WHERE book_id = ? AND n = ?").get(bookId, n);
  return row ? { mime: String(row.mime), data: new Uint8Array(row.data as Uint8Array) } : null;
}
