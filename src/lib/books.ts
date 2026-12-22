import "server-only";
import { cacheTag } from "next/cache";
import { db } from "@/lib/db";

export type Book = {
  id: string;
  title: string;
  author: string;
  category: string;
  year: number | null;
  cover: string | null;
  description: string;
  summary: string | null; // tóm tắt sách (Markdown), có thể chưa có
};

export type NewBook = Omit<Book, "id" | "summary">;

// node:sqlite trả về object đặc biệt — chép sang object thường để Next lưu cache được
function toBook(row: Record<string, unknown>): Book {
  return {
    id: String(row.id),
    title: String(row.title),
    author: String(row.author),
    category: String(row.category),
    year: row.year == null ? null : Number(row.year),
    cover: row.cover == null ? null : String(row.cover),
    description: String(row.description ?? ""),
    summary: typeof row.summary === "string" && row.summary.trim() ? row.summary : null,
  };
}

// ---------- ĐỌC ----------
// "use cache" + cacheTag("books"): kết quả được lưu lại, chỉ đọc lại database
// khi form thêm sách gọi updateTag("books").

export async function getBooks(): Promise<Book[]> {
  "use cache";
  cacheTag("books");
  const rows = db.prepare("SELECT * FROM books ORDER BY created_at DESC, title").all();
  return rows.map(toBook);
}

export async function getBook(id: string): Promise<Book | null> {
  "use cache";
  cacheTag("books", `book-${id}`);
  const row = db.prepare("SELECT * FROM books WHERE id = ?").get(id);
  return row ? toBook(row) : null;
}

export async function getCategories(): Promise<string[]> {
  "use cache";
  cacheTag("books");
  const rows = db.prepare("SELECT DISTINCT category FROM books ORDER BY category").all();
  return rows.map((r) => String(r.category));
}

// ---------- GHI ----------

// "Nhà Giả Kim" -> "nha-gia-kim"
function slugify(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "sach";
}

export function createBook(data: NewBook): string {
  // Tạo id từ tên sách; trùng thì thêm -2, -3...
  const base = slugify(data.title);
  const exists = db.prepare("SELECT 1 FROM books WHERE id = ?");
  let id = base;
  for (let i = 2; exists.get(id); i++) id = `${base}-${i}`;

  db.prepare(
    "INSERT INTO books (id, title, author, category, year, cover, description) VALUES (?, ?, ?, ?, ?, ?, ?)",
  ).run(id, data.title, data.author, data.category, data.year, data.cover, data.description);

  return id;
}
