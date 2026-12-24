import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getBook, getBooks } from "@/lib/books";
import { getChapterList } from "@/lib/content";
import BookCover from "@/components/BookCover";
import Breadcrumb from "@/components/Breadcrumb";
import Markdown from "@/components/Markdown";
import ReadButton from "@/components/ReadButton";
import BookTabs from "./BookTabs";
import LibrarySidebar, { countCategories } from "@/components/LibrarySidebar";

// Dựng sẵn trang cho các sách đang có lúc build (Next 16 bắt buộc ít nhất 1 mục).
// Sách thêm sau sẽ được dựng ở lần mở đầu tiên.
export async function generateStaticParams() {
  const books = await getBooks();
  return books.length > 0 ? books.map((b) => ({ id: b.id })) : [{ id: "__placeholder__" }];
}

// Khung trang hiện ngay khi bấm vào sách; phần phụ thuộc id trên URL nằm trong <Suspense>
// (Next 16 không cho "await params" ở ngoài Suspense).
export default function BookPage({ params }: PageProps<"/sach/[id]">) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-8">
      <Suspense fallback={<BookSkeleton />}>
        <BookDetails params={params} />
      </Suspense>
    </section>
  );
}

async function BookDetails({ params }: { params: PageProps<"/sach/[id]">["params"] }) {
  const { id } = await params;
  const bookId = decodeURIComponent(id);
  const [book, all, chapters] = await Promise.all([getBook(bookId), getBooks(), getChapterList(bookId)]);
  if (!book) notFound(); // id không tồn tại thì báo 404

  const sameCategory = all.filter((b) => b.category === book.category && b.id !== book.id).slice(0, 6);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
      <div className="min-w-0">
        <Breadcrumb
          items={[
            { label: "Trang chủ", href: "/" },
            { label: "Kho sách", href: "/sach" },
            { label: book.category, href: `/sach?tl=${encodeURIComponent(book.category)}` },
            { label: book.title },
          ]}
        />

        <div className="mt-5 grid gap-8 sm:grid-cols-[220px_1fr]">
          <BookCover title={book.title} cover={book.cover} className="rounded-md border border-stone-200" />
          <div>
            <h1 className="text-3xl font-bold text-stone-900">{book.title}</h1>

            <dl className="mt-4 divide-y divide-stone-100 rounded-lg border border-stone-200 text-sm">
              <InfoRow label="Tác giả">{book.author}</InfoRow>
              <InfoRow label="Thể loại">
                <Link href={`/sach?tl=${encodeURIComponent(book.category)}`} className="text-orange-600 hover:underline">
                  {book.category}
                </Link>
              </InfoRow>
              {book.year && <InfoRow label="Năm xuất bản">{book.year}</InfoRow>}
            </dl>

            {book.description && <p className="mt-5 leading-relaxed text-stone-700">{book.description}</p>}

            {chapters.length > 0 && (
              <div className="mt-5">
                <ReadButton id={book.id} />
              </div>
            )}
          </div>
        </div>

        {/* Hai mục: Tóm tắt | Đọc sách. Chưa có tóm tắt mà có nội dung thì mở sẵn mục Đọc sách */}
        <BookTabs
          startWithReading={!book.summary && chapters.length > 0}
          summary={
            book.summary ? (
              <Markdown text={book.summary} />
            ) : (
              <p className="text-stone-500">Cuốn này chưa có tóm tắt.</p>
            )
          }
          reading={
            chapters.length > 0 ? (
              <ol className="max-h-[32rem] divide-y divide-stone-100 overflow-y-auto text-sm">
                {chapters.map((c) => (
                  <li key={c.n}>
                    {/* Sách có thể tới vài trăm phần nên không tải trước từng link */}
                    <Link
                      href={`/sach/${book.id}/doc/${c.n}`}
                      prefetch={false}
                      className="flex gap-3 py-2.5 text-stone-700 hover:text-orange-600"
                    >
                      <span className="w-8 shrink-0 text-right text-stone-400">{c.n}</span>
                      <span className="min-w-0 break-words">{c.title}</span>
                    </Link>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-stone-500">Cuốn này chưa có nội dung để đọc trên web.</p>
            )
          }
        />
      </div>

      <LibrarySidebar
        categories={countCategories(all)}
        total={all.length}
        activeCategory={book.category}
        summary={{ count: all.filter((b) => b.summary).length }}
        listTitle="Cùng chuyên mục"
        listBooks={sameCategory}
      />
    </div>
  );
}

function InfoRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-4 px-4 py-2.5">
      <dt className="w-28 shrink-0 text-stone-500">{label}</dt>
      <dd className="font-medium text-stone-800">{children}</dd>
    </div>
  );
}

// Khung xám giữ chỗ trong lúc tải, cùng bố cục với trang thật để không bị giật
function BookSkeleton() {
  return (
    <div className="grid animate-pulse gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
      <div>
        <div className="h-4 w-64 rounded bg-stone-200" />
        <div className="mt-5 grid gap-8 sm:grid-cols-[220px_1fr]">
          <div className="aspect-[2/3] w-full rounded-md bg-stone-200" />
          <div className="space-y-3">
            <div className="h-8 w-2/3 rounded bg-stone-200" />
            <div className="h-28 w-full rounded-lg bg-stone-100" />
          </div>
        </div>
      </div>
      <div className="hidden h-96 rounded-lg bg-stone-100 lg:block" />
    </div>
  );
}
