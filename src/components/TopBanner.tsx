import Link from "next/link";
import { getBooks } from "@/lib/books";

// Dải đầu trang: logo lớn bên trái + banner bên phải (chỉ hiện từ máy tính bảng trở lên).
// Banner tự lấy bìa sách và số liệu thật trong database, không cần ảnh thiết kế riêng.
export default async function TopBanner() {
  const books = await getBooks();
  const categories = new Set(books.map((b) => b.category)).size;
  const covers = books.filter((b) => b.cover).slice(0, 6);

  return (
    <div className="hidden border-b border-stone-200 bg-white md:block">
      <div className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-4">
        {/* Logo lớn */}
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <span className="text-5xl" aria-hidden>
            📚
          </span>
          <span className="leading-tight">
            <span className="block text-3xl font-extrabold text-stone-900">Thư Viện Sách</span>
            <span className="block text-xs tracking-[0.3em] text-orange-600 uppercase">Nguyễn Quang</span>
          </span>
        </Link>

        {/* Banner */}
        <Link
          href="/sach"
          className="group relative flex h-28 flex-1 items-center overflow-hidden rounded-xl bg-gradient-to-r from-stone-900 via-amber-950 to-orange-700 px-8 text-white shadow-md"
        >
          {/* Họa tiết chấm mờ */}
          <span
            aria-hidden
            className="absolute inset-0 opacity-20"
            style={{ backgroundImage: "radial-gradient(circle, #fff 1px, transparent 1px)", backgroundSize: "14px 14px" }}
          />

          <span className="relative z-10">
            <span className="block text-xs tracking-[0.25em] text-orange-200 uppercase">Khám phá kho sách</span>
            <span className="mt-1 block text-2xl font-bold">Đọc sách hay mỗi ngày</span>
            <span className="mt-1 block text-sm text-stone-200">
              {books.length} cuốn sách · {categories} thể loại{" "}
              <span className="ml-1 inline-block transition-transform group-hover:translate-x-1">→</span>
            </span>
          </span>

          {/* Bìa sách xếp hình quạt ở bên phải */}
          <span aria-hidden className="absolute top-1/2 right-6 hidden h-24 w-72 -translate-y-1/2 lg:block">
            {covers.map((b, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={b.id}
                src={b.cover!}
                alt=""
                className="absolute top-1 h-[88px] w-[60px] rounded object-cover shadow-lg ring-1 ring-white/30 transition-transform duration-300 group-hover:-translate-y-1"
                style={{
                  left: i * 42,
                  transform: `rotate(${(i - (covers.length - 1) / 2) * 5}deg)`,
                  zIndex: i,
                }}
              />
            ))}
          </span>
        </Link>
      </div>
    </div>
  );
}
