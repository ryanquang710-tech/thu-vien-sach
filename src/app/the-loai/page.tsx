import Link from "next/link";
import { getBooks, type Book } from "@/lib/books";

export const metadata = { title: "Thể loại | Thư Viện Sách" };

export default async function CategoriesPage() {
  const books = await getBooks();

  // Gom sách theo thể loại
  const groups = new Map<string, Book[]>();
  for (const b of books) groups.set(b.category, [...(groups.get(b.category) ?? []), b]);
  const categories = [...groups.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0], "vi"));

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-bold">Thể loại</h1>
      <p className="mt-1 text-stone-500">
        {categories.length} thể loại · {books.length} cuốn sách
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map(([name, list]) => {
          const covers = list.filter((b) => b.cover).slice(0, 3);
          return (
            <Link
              key={name}
              href={`/sach?tl=${encodeURIComponent(name)}`}
              className="group flex items-center gap-4 rounded-xl border border-stone-200 bg-white p-4 transition-shadow hover:shadow-md"
            >
              {/* 3 bìa sách xếp chồng */}
              <div className="relative h-20 w-24 shrink-0">
                {covers.map((b, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={b.id}
                    src={b.cover!}
                    alt=""
                    loading="lazy"
                    className="absolute top-0 h-20 w-14 rounded object-cover shadow"
                    style={{ left: i * 16, zIndex: 3 - i, transform: `rotate(${(i - 1) * 4}deg)` }}
                  />
                ))}
                {covers.length === 0 && <div className="h-20 w-14 rounded bg-gradient-to-br from-orange-100 to-amber-200" />}
              </div>
              <div className="min-w-0">
                <p className="font-semibold group-hover:text-orange-600">{name}</p>
                <p className="text-sm text-stone-500">{list.length} cuốn</p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
