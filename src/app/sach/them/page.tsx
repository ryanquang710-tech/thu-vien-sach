import Link from "next/link";
import { getCategories } from "@/lib/books";
import BookForm from "./BookForm";

export const metadata = { title: "Thêm sách | Thư Viện Sách" };

export default async function AddBookPage() {
  const categories = await getCategories();

  return (
    <section className="mx-auto max-w-2xl px-4 py-10">
      <Link href="/sach" className="text-sm text-stone-500 hover:text-orange-600">
        ← Quay lại kho sách
      </Link>
      <h1 className="mt-2 text-2xl font-bold">Thêm sách mới</h1>
      <p className="mt-1 text-sm text-stone-500">Mục có dấu * là bắt buộc.</p>

      <BookForm categories={categories} />
    </section>
  );
}
