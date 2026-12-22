import Link from "next/link";
import Breadcrumb from "@/components/Breadcrumb";
import { getBooks } from "@/lib/books";

export const metadata = { title: "Giới thiệu | Thư Viện Sách" };

const steps = [
  {
    title: "Tìm sách",
    text: "Gõ tên sách hoặc tác giả, không cần dấu. Chưa biết đọc gì thì chọn theo thể loại.",
    href: "/sach",
    link: "Mở kho sách",
  },
  {
    title: "Đọc tóm tắt",
    text: "Phần lớn sách có bài tóm tắt nội dung chính và nhận xét, giúp bạn biết cuốn đó có hợp với mình không.",
    href: "/sach?tt=1",
    link: "Xem sách có tóm tắt",
  },
  {
    title: "Đăng ký thẻ",
    text: "Để lại tên và số điện thoại, thư viện sẽ liên hệ lại với bạn.",
    href: "/dang-ky",
    link: "Đăng ký thẻ",
  },
];

export default async function AboutPage() {
  const books = await getBooks();
  const stats = [
    { value: books.length, label: "cuốn sách" },
    { value: books.filter((b) => b.summary).length, label: "bài tóm tắt" },
    { value: new Set(books.map((b) => b.category)).size, label: "thể loại" },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Breadcrumb items={[{ label: "Trang chủ", href: "/" }, { label: "Giới thiệu" }]} />

      <h1 className="mt-4 text-3xl font-bold text-stone-900">Về Thư Viện Sách</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-stone-700">
        Thư Viện Sách là nơi lưu giữ và chia sẻ những cuốn sách hay: tâm linh, văn học, phát triển bản thân và nhiều thể
        loại khác. Mỗi cuốn đều được xếp theo thể loại để bạn dễ tìm.
      </p>

      <dl className="mt-8 grid grid-cols-3 divide-x divide-stone-200 rounded-xl bg-stone-50 py-6 text-center">
        {stats.map((s) => (
          <div key={s.label} className="flex flex-col-reverse px-2">
            <dt className="text-sm text-stone-600">{s.label}</dt>
            <dd className="text-3xl font-bold text-orange-600 md:text-4xl">{s.value}</dd>
          </div>
        ))}
      </dl>

      <h2 className="mt-12 text-2xl font-bold text-stone-900">Dùng thư viện thế nào?</h2>
      <ol className="mt-5 grid gap-8 md:grid-cols-3">
        {steps.map((s, i) => (
          <li key={s.title}>
            <h3 className="text-lg font-semibold text-stone-900">
              {i + 1}. {s.title}
            </h3>
            <p className="mt-2 leading-relaxed text-stone-600">{s.text}</p>
            <Link href={s.href} className="mt-3 inline-block font-medium text-orange-700 hover:underline">
              {s.link} →
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}