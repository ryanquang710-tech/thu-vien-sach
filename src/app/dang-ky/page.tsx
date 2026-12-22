import Breadcrumb from "@/components/Breadcrumb";
import CardForm from "./CardForm";

export const metadata = { title: "Đăng ký thẻ | Thư Viện Sách" };

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <Breadcrumb items={[{ label: "Trang chủ", href: "/" }, { label: "Đăng ký thẻ" }]} />
      <h1 className="mt-4 text-3xl font-bold text-stone-900">Đăng ký thẻ thư viện</h1>
      <p className="mt-2 text-stone-600">Để lại thông tin, thư viện sẽ liên hệ lại với bạn. Mục có dấu * là bắt buộc.</p>
      <CardForm />
    </div>
  );
}