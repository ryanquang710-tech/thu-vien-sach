"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useDeferredValue, useEffectEvent, useLayoutEffect, useMemo, useState } from "react";
import BookCover from "@/components/BookCover";
import Breadcrumb from "@/components/Breadcrumb";
import LibrarySidebar, { countCategories } from "@/components/LibrarySidebar";
import { normalizeText } from "@/lib/text";

// Chỉ những trường cần để hiển thị/tìm kiếm (không gửi mô tả xuống trình duyệt)
export type BookCard = {
  id: string;
  title: string;
  author: string;
  category: string;
  cover: string | null;
  hasSummary: boolean; // đã có bài tóm tắt chưa
};

const PAGE_SIZE = 24; // số sách mỗi trang

type Props = {
  books: BookCard[];
  // Lúc dựng sẵn trang chưa biết URL -> hiện trang 1, tất cả sách; trên trình duyệt thì đọc ?q=&tl=&trang=
  initialQuery?: string;
  category?: string;
  summaryOnly?: boolean; // ?tt=1: chỉ hiện sách có tóm tắt
  page?: number;
};

// Cập nhật URL mà không tải lại trang (Next 16 tự đồng bộ với useSearchParams)
function updateUrl(changes: Record<string, string>, mode: "push" | "replace") {
  const params = new URLSearchParams(window.location.search);
  for (const [key, value] of Object.entries(changes)) {
    if (value) params.set(key, value);
    else params.delete(key);
  }
  const qs = params.toString();
  const url = qs ? `?${qs}` : window.location.pathname;
  if (mode === "push") window.history.pushState(null, "", url);
  else window.history.replaceState(null, "", url);
}

// Bản có đọc URL (phải nằm trong <Suspense>)
export function BookBrowserFromUrl({ books }: { books: BookCard[] }) {
  const sp = useSearchParams();
  return (
    <BookBrowser
      books={books}
      initialQuery={sp.get("q") ?? ""}
      category={sp.get("tl") ?? ""}
      summaryOnly={sp.get("tt") === "1"}
      page={Math.max(1, Number(sp.get("trang")) || 1)}
    />
  );
}

export default function BookBrowser({
  books,
  initialQuery = "",
  category = "",
  summaryOnly = false,
  page = 1,
}: Props) {
  const [query, setQuery] = useState(initialQuery);
  const deferredQuery = useDeferredValue(query);

  // Next giữ lại trạng thái trang này khi sang trang khác, nên mỗi lần mở lại phải lấy từ khoá theo URL mới
  // (vd tìm "osho", về Trang chủ, rồi tìm từ khác)
  const syncQueryFromUrl = useEffectEvent(() => setQuery(initialQuery));
  useLayoutEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- chỉ chạy khi trang được mở lại
    syncQueryFromUrl();
  }, []);

  const categories = useMemo(() => countCategories(books), [books]);
  const index = useMemo(
    () => books.map((b) => ({ book: b, text: normalizeText(`${b.title} ${b.author}`) })),
    [books],
  );

  const results = useMemo(() => {
    // Mỗi từ gõ vào đều phải xuất hiện (thứ tự nào cũng được), không phân biệt dấu
    const words = normalizeText(deferredQuery).split(" ").filter(Boolean);
    return index
      .filter(
        ({ book, text }) =>
          (!category || book.category === category) &&
          (!summaryOnly || book.hasSummary) &&
          words.every((w) => text.includes(w)),
      )
      .map(({ book }) => book);
  }, [index, deferredQuery, category, summaryOnly]);
  const summaryCount = useMemo(() => books.filter((b) => b.hasSummary).length, [books]);

  const totalPages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageBooks = results.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const changeQuery = (value: string) => {
    setQuery(value);
    updateUrl({ q: value.trim(), trang: "" }, "replace"); // gõ từ khoá mới thì về trang 1
  };
  const goToPage = (p: number) => {
    updateUrl({ trang: p > 1 ? String(p) : "" }, "push");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  // Link chọn thể loại: giữ nguyên từ khoá đang gõ, về trang 1
  const categoryHref = (name: string, onlySummary = summaryOnly) => {
    const params = new URLSearchParams();
    if (name) params.set("tl", name);
    if (onlySummary) params.set("tt", "1");
    if (query.trim()) params.set("q", query.trim());
    const qs = params.toString();
    return qs ? `/sach?${qs}` : "/sach";
  };

  const filtering = Boolean(query.trim() || category || summaryOnly);
  // Nút "Có tóm tắt": bật/tắt, giữ nguyên thể loại đang chọn
  const summaryHref = categoryHref(category, !summaryOnly);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
      {/* ===== Cột trái: tìm kiếm + lưới sách ===== */}
      <div className="min-w-0">
        <Breadcrumb
          items={[
            { label: "Trang chủ", href: "/" },
            category ? { label: "Kho sách", href: "/sach" } : { label: "Kho sách" },
            ...(category ? [{ label: category }] : []),
          ]}
        />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold text-stone-900">{category || (summaryOnly ? "Sách có tóm tắt" : "Kho sách")}</h1>
          <Link
            href="/sach/them"
            className="rounded-full bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600"
          >
            + Thêm sách
          </Link>
        </div>

        {/* Ô tìm kiếm */}
        <div className="relative mt-4">
          <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-stone-400" aria-hidden>
            🔍
          </span>
          <input
            type="search"
            value={query}
            onChange={(e) => changeQuery(e.target.value)}
            placeholder="Tìm theo tên sách hoặc tác giả (gõ không dấu cũng được)…"
            aria-label="Tìm sách"
            className="w-full rounded-full border border-stone-300 bg-white py-2.5 pr-12 pl-11 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200"
          />
          {query && (
            <button
              type="button"
              onClick={() => changeQuery("")}
              aria-label="Xoá từ khoá"
              className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full px-2 py-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
            >
              ✕
            </button>
          )}
        </div>

        {/* Điện thoại: cột danh mục nằm tận cuối trang, nên hiện thêm hàng nút thể loại vuốt ngang */}
        <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 lg:hidden">
          <Link
            href={summaryHref}
            className={[
              "shrink-0 rounded-full border px-3 py-1.5 text-sm whitespace-nowrap",
              summaryOnly ? "border-orange-500 bg-orange-500 text-white" : "border-orange-300 bg-orange-50 text-orange-700",
            ].join(" ")}
          >
            📖 Có tóm tắt <span className={summaryOnly ? "text-orange-100" : "text-orange-400"}>{summaryCount}</span>
          </Link>
          {[["Tất cả", books.length] as [string, number], ...categories].map(([name, n], i) => {
            const value = i === 0 ? "" : name;
            const active = category === value;
            return (
              <Link
                key={name}
                href={categoryHref(value)}
                className={[
                  "shrink-0 rounded-full border px-3 py-1.5 text-sm whitespace-nowrap",
                  active ? "border-orange-500 bg-orange-500 text-white" : "border-stone-300 bg-white text-stone-700",
                ].join(" ")}
              >
                {name} <span className={active ? "text-orange-100" : "text-stone-400"}>{n}</span>
              </Link>
            );
          })}
        </div>

        {/* Số kết quả */}
        <div className="mt-3 flex items-center gap-3 text-sm text-stone-500">
          <span aria-live="polite">
            {filtering ? `Tìm thấy ${results.length} cuốn` : `${books.length} cuốn`}
            {totalPages > 1 && ` · Trang ${currentPage}/${totalPages}`}
          </span>
          {filtering && (
            <Link href="/sach" onClick={() => setQuery("")} className="text-orange-600 hover:underline">
              Xoá bộ lọc
            </Link>
          )}
        </div>

        {/* Lưới sách */}
        {pageBooks.length === 0 ? (
          <p className="mt-10 text-center text-stone-500">Không tìm thấy cuốn nào phù hợp.</p>
        ) : (
          <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4">
            {pageBooks.map((book) => (
              <Link key={book.id} href={`/sach/${book.id}`} className="group text-center">
                <div className="relative transition-transform group-hover:-translate-y-1">
                  <BookCover
                    title={book.title}
                    cover={book.cover}
                    className="rounded-md border border-stone-200 group-hover:shadow-lg"
                  />
                  {book.hasSummary && (
                    <span className="absolute bottom-2 left-2 rounded bg-stone-900/80 px-1.5 py-0.5 text-[11px] font-medium text-white">
                      📖 Tóm tắt
                    </span>
                  )}
                </div>
                <p className="mt-2 line-clamp-2 text-sm leading-snug font-medium text-stone-800 group-hover:text-orange-600">
                  {book.title}
                </p>
                <p className="mt-0.5 truncate text-xs text-stone-500">{book.author}</p>
              </Link>
            ))}
          </div>
        )}

        <Pagination current={currentPage} total={totalPages} onChange={goToPage} />
      </div>

      {/* ===== Cột phải: danh mục + sách mới ===== */}
      <LibrarySidebar
        categories={categories}
        total={books.length}
        activeCategory={category}
        categoryHref={categoryHref}
        summary={{ count: summaryCount, href: summaryHref, active: summaryOnly }}
        listTitle="Sách mới thêm"
        listBooks={books.slice(0, 6)}
      />
    </div>
  );
}

// Nút phân trang: « 1 2 3 … 9 »
function Pagination({ current, total, onChange }: { current: number; total: number; onChange: (p: number) => void }) {
  if (total <= 1) return null;

  // Hiện trang đầu, trang cuối và 1 trang hai bên trang hiện tại
  const pages: (number | "…")[] = [];
  for (let p = 1; p <= total; p++) {
    if (p === 1 || p === total || Math.abs(p - current) <= 1) pages.push(p);
    else if (pages[pages.length - 1] !== "…") pages.push("…");
  }

  const btn = "min-w-9 rounded border px-3 py-1.5 text-sm transition-colors";
  return (
    <nav aria-label="Phân trang" className="mt-10 flex flex-wrap items-center justify-center gap-1.5">
      <button
        type="button"
        disabled={current === 1}
        onClick={() => onChange(current - 1)}
        className={`${btn} border-stone-300 bg-white text-stone-700 hover:border-orange-400 disabled:opacity-40`}
        aria-label="Trang trước"
      >
        «
      </button>
      {pages.map((p, i) =>
        p === "…" ? (
          <span key={`gap-${i}`} className="px-1 text-stone-400">
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => onChange(p)}
            aria-current={p === current ? "page" : undefined}
            className={`${btn} ${
              p === current
                ? "border-orange-500 bg-orange-500 font-semibold text-white"
                : "border-stone-300 bg-white text-stone-700 hover:border-orange-400 hover:text-orange-600"
            }`}
          >
            {p}
          </button>
        ),
      )}
      <button
        type="button"
        disabled={current === total}
        onClick={() => onChange(current + 1)}
        className={`${btn} border-stone-300 bg-white text-stone-700 hover:border-orange-400 disabled:opacity-40`}
        aria-label="Trang sau"
      >
        »
      </button>
    </nav>
  );
}
