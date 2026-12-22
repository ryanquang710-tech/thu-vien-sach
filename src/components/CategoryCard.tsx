import Link from "next/link";

type Props = { name: string; books: { id: string; cover: string | null }[] };

// Thẻ thể loại: 3 bìa sách xếp chồng + tên + số cuốn (dùng ở Trang chủ và trang Thể loại)
export default function CategoryCard({ name, books }: Props) {
  const covers = books.filter((b) => b.cover).slice(0, 3);
  return (
    <Link
      href={`/sach?tl=${encodeURIComponent(name)}`}
      className="group flex items-center gap-4 rounded-xl border border-stone-200 bg-white p-4 transition-shadow hover:shadow-md"
    >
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
        <p className="text-sm text-stone-500">{books.length} cuốn</p>
      </div>
    </Link>
  );
}