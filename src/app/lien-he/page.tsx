import Link from "next/link";
import Breadcrumb from "@/components/Breadcrumb";
import { contact, emailHref, phoneHref } from "@/data/contact";

export const metadata = { title: "Liên hệ | Thư Viện Sách" };

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Breadcrumb items={[{ label: "Trang chủ", href: "/" }, { label: "Liên hệ" }]} />

      <h1 className="mt-4 text-3xl font-bold text-stone-900">Liên hệ</h1>
      <p className="mt-3 max-w-2xl leading-relaxed text-stone-700">
        Bạn cần hỏi về một cuốn sách, góp ý hoặc muốn tặng sách cho thư viện? Hãy gọi điện hoặc gửi email cho{" "}
        {contact.owner}.
      </p>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <ContactCard label="Điện thoại" value={contact.phone} href={phoneHref} action="Gọi ngay" />
        <ContactCard label="Email" value={contact.email} href={emailHref} action="Gửi email" />
      </div>

      <p className="mt-8 text-stone-700">
        Muốn làm thẻ thư viện?{" "}
        <Link href="/dang-ky" className="font-medium text-orange-700 hover:underline">
          Đăng ký thẻ tại đây
        </Link>
      </p>
    </div>
  );
}

function ContactCard({ label, value, href, action }: { label: string; value: string; href: string; action: string }) {
  return (
    <section className="rounded-xl border border-stone-200 p-6">
      <h2 className="text-sm text-stone-500">{label}</h2>
      <p className="mt-1 text-xl font-semibold break-words text-stone-900">{value}</p>
      <a
        href={href}
        className="mt-4 inline-block rounded-full bg-orange-500 px-5 py-2 font-semibold text-white hover:bg-orange-600"
      >
        {action}
      </a>
    </section>
  );
}