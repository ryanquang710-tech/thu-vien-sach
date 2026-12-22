import { Suspense } from "react";
import { getBooks } from "@/lib/books";
import BookBrowser, { BookBrowserFromUrl, type BookCard } from "./BookBrowser";

export default async function BooksPage() {
  const all = await getBooks();
  // Chỉ gửi những trường cần cho danh sách xuống trình duyệt
  // (bài tóm tắt dài nên chỉ gửi cờ "có/không", nội dung xem ở trang chi tiết)
  const books: BookCard[] = all.map(({ id, title, author, category, cover, summary }) => ({
    id,
    title,
    author,
    category,
    cover,
    hasSummary: Boolean(summary),
  }));

  return (
    <section className="mx-auto max-w-6xl px-4 py-8">
      {/* Đọc ?q=&tl=&trang= trên URL phải nằm trong <Suspense> (Next 16).
          Lúc dựng sẵn trang sẽ hiện trang 1 của toàn bộ sách, trình duyệt chạy xong thì áp bộ lọc. */}
      <Suspense fallback={<BookBrowser books={books} />}>
        <BookBrowserFromUrl books={books} />
      </Suspense>
    </section>
  );
}
