import "server-only";
import { cacheLife, cacheTag } from "next/cache";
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
  createdAt: string; // thời điểm thêm vào kho
};

export type NewBook = Omit<Book, "id" | "summary" | "createdAt">;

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
    createdAt: String(row.created_at ?? ""),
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

// Số giả ngẫu nhiên nhưng cố định theo chuỗi: cùng một chuỗi luôn ra cùng một số
export function stableHash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  return (h ^ (h >>> 13)) >>> 0;
}

// "(Phần 2)", "Tập III"...: không gợi ý tập giữa chừng của một bộ
const LATER_VOLUME = /(phần|tập|tap|quyển)\s*(0?[2-9]|[1-9]\d|II|III|IV|V|VI+)(?![\p{L}\d])/iu;

// Cuốn gợi ý trong ngày: tự đổi lúc 0 giờ Việt Nam, chỉ chọn sách có cả bìa và tóm tắt.
export async function getBookOfTheDay(): Promise<Book | null> {
  "use cache";
  cacheTag("books");
  cacheLife({ stale: 300, revalidate: 3600, expire: 86400 }); // tính lại mỗi giờ để kịp sang ngày mới

  const day = Math.floor((Date.now() + 7 * 3600_000) / 86_400_000);
  let best: Book | null = null;
  let bestScore = -1;
  for (const b of await getBooks()) {
    if (!b.cover || !b.summary) continue;
    if (LATER_VOLUME.test(b.title)) continue;
    const score = stableHash(`${day}:${b.id}`);
    if (score > bestScore) [best, bestScore] = [b, score];
  }
  return best;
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
