import Link from "next/link";

// Dòng đường dẫn: Trang chủ › Kho sách › Thể loại
export default function Breadcrumb({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Đường dẫn" className="text-sm text-stone-500">
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((item, i) => (
          <li key={i} className="flex items-center gap-1">
            {i > 0 && <span aria-hidden className="text-stone-300">›</span>}
            {item.href ? (
              <Link href={item.href} className="hover:text-orange-600">
                {item.label}
              </Link>
            ) : (
              <span className="text-stone-700" aria-current="page">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
