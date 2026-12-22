import Form from "next/form";
import Link from "next/link";
import BookCover from "@/components/BookCover";
import CategoryCard from "@/components/CategoryCard";
import { countCategories } from "@/components/LibrarySidebar";
import { getBookOfTheDay, getBooks, stableHash, type Book } from "@/lib/books";

// ===== Chỗ để anh chỉnh nội dung trang chủ =====
// Tên thể loại phải viết đúng như trong kho.
const quickLinks = [
  { label: "Osho", href: categoryHref("Osho") },
  { label: "Trinh thám", href: categoryHref("Trinh thám - Kinh dị - Ly kỳ") },
  { label: "Văn học Việt Nam", href: categoryHref("Văn học Việt Nam") },
  { label: "📖 Sách có tóm tắt", href: "/sach?tt=1" },
];
const shelves = [
  { title: "Phát triển bản thân", category: "Phát triển bản thân - Tâm lý" },
  { title: "Văn học Việt Nam", category: "Văn học Việt Nam" },
];
const BOOKS_PER_ROW = 6;
const CATEGORY_COUNT = 8;

function categoryHref(name: string) {
  return `/sach?tl=${encodeURIComponent(name)}`;
}

export default async function Home() {
  const [books, today] = await Promise.all([getBooks(), getBookOfTheDay()]);

  // Trang chủ chỉ trưng sách có bìa, và không lặp lại một cuốn ở nhiều khối
  const shown = new Set(today ? [today.id] : []);
  const take = (list: Book[]) => {
    const picked = list.filter((b) => b.cover && !shown.has(b.id)).slice(0, BOOKS_PER_ROW);
    picked.forEach((b) => shown.add(b.id));
    return picked;
  };

  // Sách nạp cùng một lượt có cùng thời điểm -> trộn lên để không ra toàn tên vần A
  const mixed = [...books].sort((a, b) => stableHash(a.id) - stableHash(b.id));
  const newest = take([...mixed].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
  const shelfRows = shelves
    .map((s) => ({ ...s, books: take(mixed.filter((b) => b.category === s.category)) }))
    .filter((s) => s.books.length > 0);
  const categories = countCategories(books).slice(0, CATEGORY_COUNT);

  return (
    <>
      {/* 1. Tìm sách */}
      <section className="bg-stone-50">
        <div className="mx-auto max-w-3xl px-4 py-10 text-center md:py-14">
          <h1 className="text-2xl font-bold text-stone-900 md:text-4xl">Hôm nay bạn muốn đọc gì?</h1>
          <Form
            action="/sach"
            className="mt-6 flex items-center rounded-full border border-stone-300 bg-white p-1.5 shadow-sm focus-within:border-orange-500 focus-within:ring-2 focus-within:ring-orange-200"
          >
            <input
              type="search"
              name="q"
              required
              aria-label="Tìm theo tên sách hoặc tác giả"
              placeholder="Tên sách hoặc tác giả..."
              className="min-w-0 flex-1 bg-transparent px-4 py-2 text-stone-900 outline-none placeholder:text-stone-500"
            />
            <button
              type="submit"
              className="shrink-0 rounded-full bg-orange-500 px-6 py-2 font-semibold text-white hover:bg-orange-600"
            >
              Tìm
            </button>
          </Form>
          <div className="mt-4 flex flex-wrap justify-center gap-2 text-sm">
            {quickLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="rounded-full border border-stone-300 bg-white px-3 py-1.5 text-stone-700 hover:border-orange-400 hover:text-orange-600"
              >
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Cuốn sách gợi ý hôm nay */}
      {today && (
        <Section title="Cuốn sách gợi ý hôm nay">
          <article className="flex flex-col items-center gap-6 sm:flex-row sm:items-start md:gap-10">
            <Link href={`/sach/${today.id}`} className="w-40 shrink-0 md:w-52">
              <BookCover title={today.title} cover={today.cover} />
            </Link>
            <div className="min-w-0 text-center sm:text-left">
              <h3 className="text-2xl font-bold text-stone-900 md:text-3xl">
                <Link href={`/sach/${today.id}`} className="hover:text-orange-600">
                  {today.title}
                </Link>
              </h3>
              <p className="mt-1 text-stone-600">
                {today.author} ·{" "}
                <Link href={categoryHref(today.category)} className="hover:text-orange-600 hover:underline">
                  {today.category}
                </Link>
              </p>
              <p className="mt-4 line-clamp-5 max-w-2xl text-left leading-relaxed text-stone-700">
                {excerpt(today.summary ?? "")}
              </p>
              <Link
                href={`/sach/${today.id}#tom-tat`}
                className="mt-6 inline-block rounded-full bg-orange-500 px-6 py-2.5 font-semibold text-white hover:bg-orange-600"
              >
                Đọc tóm tắt
              </Link>
            </div>
          </article>
        </Section>
      )}

      {/* 3. Sách mới thêm */}
      <Section title="Sách mới thêm" href="/sach" shaded>
        <BookRow books={newest} />
      </Section>

      {/* 4. Thể loại */}
      <Section title="Khám phá theo thể loại" href="/the-loai">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map(([name]) => (
            <CategoryCard key={name} name={name} books={books.filter((b) => b.category === name)} />
          ))}
        </div>
      </Section>

      {/* 5. Tủ sách chọn lọc */}
      {shelfRows.map((s) => (
        <Section key={s.category} title={`Tủ sách ${s.title}`} href={categoryHref(s.category)} shaded>
          <BookRow books={s.books} />
        </Section>
      ))}
    </>
  );
}

// Khung chung của mỗi khối: tiêu đề bên trái, "Xem tất cả" bên phải
function Section({
  title,
  href,
  shaded = false,
  children,
}: {
  title: string;
  href?: string;
  shaded?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className={shaded ? "bg-stone-50" : "bg-white"}>
      <div className="mx-auto max-w-6xl px-4 py-8 md:py-10">
        <div className="mb-5 flex items-baseline justify-between gap-4">
          <h2 className="text-xl font-bold text-stone-900 md:text-2xl">{title}</h2>
          {href && (
            <Link
              href={href}
              aria-label={`Xem tất cả: ${title}`}
              className="shrink-0 text-sm font-medium text-orange-700 hover:underline"
            >
              Xem tất cả →
            </Link>
          )}
        </div>
        {children}
      </div>
    </section>
  );
}

// Hàng bìa sách: điện thoại vuốt ngang, máy tính xếp 6 cột
function BookRow({ books }: { books: Book[] }) {
  return (
    <ul className="-mx-4 flex snap-x scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-6 md:gap-5 md:overflow-visible md:px-0 md:pb-0">
      {books.map((b) => (
        <li key={b.id} className="w-32 shrink-0 snap-start md:w-auto">
          <Link href={`/sach/${b.id}`} className="group block">
            <BookCover
              title={b.title}
              cover={b.cover}
              className="transition-transform group-hover:-translate-y-1 group-hover:shadow-lg"
            />
            <p className="mt-2 line-clamp-2 text-sm leading-snug font-medium text-stone-800 group-hover:text-orange-600">
              {b.title}
            </p>
            <p className="mt-0.5 truncate text-xs text-stone-500">{b.author}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}

// Lấy phần đầu bài tóm tắt (trước tiêu đề thứ hai, để không lộ kết truyện), bỏ ký hiệu Markdown
function excerpt(markdown: string) {
  const [intro] = markdown.trim().replace(/^#+.*\n/, "").split(/^#/m);
  return intro
    .split("\n")
    .map((line) => line.trim().replace(/^([-*•>]|\d+[.)])\s+/, "").replace(/\*+/g, ""))
    .filter(Boolean)
    .join(" ")
    .replace(/\s*\(xem [A-Z]-\d+\)/g, "")
    .slice(0, 700);
}