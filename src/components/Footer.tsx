import Link from "next/link";
import { contact, emailHref, phoneHref } from "@/data/contact";

// Chân trang kiểu thư viện số: logo lớn bên trái + các cột thông tin, nền sáng
export default function Footer() {
  return (
    <footer className="mt-auto border-t-4 border-orange-500 bg-stone-50 text-sm text-stone-600">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
        {/* Logo + giới thiệu */}
        <div>
          <Link href="/" className="inline-flex items-center gap-2">
            <span className="text-4xl" aria-hidden>
              📚
            </span>
            <span className="leading-tight">
              <span className="block text-2xl font-extrabold text-stone-900">Thư Viện Sách</span>
              <span className="block text-xs tracking-widest text-orange-600 uppercase">Nguyễn Quang</span>
            </span>
          </Link>
        </div>

        <div>
          <h2 className="font-semibold text-stone-900">Giới thiệu</h2>
          <p className="mt-2 leading-relaxed">
            Nơi lưu giữ và chia sẻ những cuốn sách hay: tâm linh, văn học, phát triển bản thân và nhiều thể loại khác.
          </p>
        </div>

        <div>
          <h2 className="font-semibold text-stone-900">Liên hệ</h2>
          <ul className="mt-2 space-y-1">
            <li>Email: <a href={emailHref} className="hover:text-orange-600">{contact.email}</a></li>
            <li>Điện thoại: <a href={phoneHref} className="hover:text-orange-600">{contact.phone}</a></li>
          </ul>
        </div>

        <div>
          <h2 className="font-semibold text-stone-900">Liên kết</h2>
          <ul className="mt-2 space-y-1">
            <li><Link href="/sach" className="hover:text-orange-600">Kho sách</Link></li>
            <li><Link href="/the-loai" className="hover:text-orange-600">Thể loại</Link></li>
            <li><Link href="/gioi-thieu" className="hover:text-orange-600">Giới thiệu</Link></li>
          </ul>
        </div>
      </div>

      <p className="border-t border-stone-200 py-3 text-center text-xs text-stone-500">
        © Thư Viện Sách. {contact.owner}.
      </p>
    </footer>
  );
}
