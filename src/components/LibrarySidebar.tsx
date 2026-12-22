import Link from "next/link";

// Cột phải dùng chung cho trang Kho sách và trang chi tiết sách:
// khối "Danh mục" + một khối danh sách sách nhỏ (sách mới / cùng chuyên mục).

export type SidebarBook = {
  id: string;
  title: string;
  author: string;
  cover: string | null;
};

type Props = {
  categories: [name: string, count: number][];
  total: number;
  activeCategory?: string;
  // Tuỳ chọn: cách tạo link cho từng thể loại (trang Kho sách dùng để giữ từ khoá đang tìm)
  categoryHref?: (name: string) => string;
  // Tuỳ chọn: dòng "Sách có tóm tắt" ở đầu khối Danh mục
  summary?: { count: number; href?: string; active?: boolean };
  listTitle: string;
  listBooks: SidebarBook[];
};

const defaultHref = (name: string) => (name ? `/sach?tl=${encodeURIComponent(name)}` : "/sach");

export default function LibrarySidebar({
  categories,
  total,
  activeCategory = "",
  categoryHref = defaultHref,
  summary,
  listTitle,
  listBooks,
}: Props) {
  return (
    <aside className="space-y-6">
      <SidebarBox title="Danh mục">
        {summary && summary.count > 0 && (
          <Link
            href={summary.href ?? "/sach?tt=1"}
            aria-current={summary.active ? "page" : undefined}
            className={[
              "mb-2 flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition-colors",
              summary.active
                ? "border-orange-500 bg-orange-500 text-white"
                : "border-orange-200 bg-orange-50 text-orange-700 hover:border-orange-400",
            ].join(" ")}
          >
            <span aria-hidden>📖</span>
            <span className="flex-1">Sách có tóm tắt</span>
            <span className={`text-xs ${summary.active ? "text-orange-100" : "text-orange-400"}`}>{summary.count}</span>
          </Link>
        )}
        <ul className="divide-y divide-stone-100 text-sm">
          <CategoryLink name="Tất cả sách" href={categoryHref("")} count={total} active={!activeCategory && !summary?.active} />
          {categories.map(([name, count]) => (
            <CategoryLink
              key={name}
              name={name}
              href={categoryHref(name)}
              count={count}
              active={activeCategory === name}
            />
          ))}
        </ul>
      </SidebarBox>

      {listBooks.length > 0 && (
        <SidebarBox title={listTitle}>
          <ul className="space-y-3">
            {listBooks.map((b) => (
              <li key={b.id}>
                <Link href={`/sach/${b.id}`} className="group flex gap-3">
                  {b.cover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={b.cover} alt="" loading="lazy" className="h-16 w-11 shrink-0 rounded object-cover shadow-sm" />
                  ) : (
                    <div className="h-16 w-11 shrink-0 rounded bg-gradient-to-br from-orange-100 to-amber-200" />
                  )}
                  <div className="min-w-0">
                    <p className="line-clamp-2 text-sm font-medium text-stone-800 group-hover:text-orange-600">
                      {b.title}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-stone-500">{b.author}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </SidebarBox>
      )}
    </aside>
  );
}

function SidebarBox({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-stone-200 bg-white">
      <h2 className="border-b-2 border-orange-500 px-4 py-2.5 text-sm font-bold tracking-wide text-stone-800 uppercase">
        {title}
      </h2>
      <div className="p-3">{children}</div>
    </section>
  );
}

function CategoryLink({ name, href, count, active }: { name: string; href: string; count: number; active: boolean }) {
  return (
    <li>
      <Link
        href={href}
        aria-current={active ? "page" : undefined}
        className={[
          "flex items-center gap-2 rounded px-2 py-2 transition-colors",
          active ? "bg-orange-50 font-semibold text-orange-700" : "text-stone-700 hover:bg-stone-50 hover:text-orange-600",
        ].join(" ")}
      >
        <span aria-hidden className={active ? "text-orange-500" : "text-stone-300"}>
          ▸
        </span>
        <span className="flex-1">{name}</span>
        <span className="text-xs text-stone-400">{count}</span>
      </Link>
    </li>
  );
}

// Đếm số cuốn mỗi thể loại, nhiều cuốn đứng trước
export function countCategories(books: { category: string }[]): [string, number][] {
  const count = new Map<string, number>();
  for (const b of books) count.set(b.category, (count.get(b.category) ?? 0) + 1);
  return [...count.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "vi"));
}
