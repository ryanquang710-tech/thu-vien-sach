"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { createBook } from "@/lib/books";

export type FormState = {
  errors: Partial<Record<"title" | "author" | "category" | "year" | "cover" | "description", string>>;
  values: Record<string, string>;
};

// Server Action: chạy trên máy chủ khi bấm "Lưu sách"
export async function addBook(_prev: FormState, formData: FormData): Promise<FormState> {
  const get = (key: string) => String(formData.get(key) ?? "").trim();
  const values = {
    title: get("title"),
    author: get("author"),
    category: get("category"),
    year: get("year"),
    cover: get("cover"),
    description: get("description"),
  };

  // Kiểm tra dữ liệu (luôn kiểm tra ở máy chủ, không tin trình duyệt)
  const errors: FormState["errors"] = {};
  if (!values.title) errors.title = "Vui lòng nhập tên sách.";
  else if (values.title.length > 200) errors.title = "Tên sách tối đa 200 ký tự.";
  if (!values.author) errors.author = "Vui lòng nhập tác giả.";
  else if (values.author.length > 120) errors.author = "Tên tác giả tối đa 120 ký tự.";
  if (!values.category) errors.category = "Vui lòng nhập thể loại.";
  else if (values.category.length > 60) errors.category = "Thể loại tối đa 60 ký tự.";

  const thisYear = new Date().getFullYear();
  if (values.year && !/^\d{1,4}$/.test(values.year)) errors.year = "Năm phải là số.";
  else if (values.year && Number(values.year) > thisYear) errors.year = `Năm không được lớn hơn ${thisYear}.`;

  if (values.cover && !/^(\/|https?:\/\/)/.test(values.cover)) {
    errors.cover = "Đường dẫn ảnh phải bắt đầu bằng / (vd /covers/ten-anh.jpg) hoặc http(s)://";
  }
  if (values.description.length > 2000) errors.description = "Mô tả tối đa 2000 ký tự.";

  if (Object.keys(errors).length > 0) {
    return { errors, values }; // trả lỗi về form, giữ nguyên những gì đã gõ
  }

  const id = createBook({
    title: values.title,
    author: values.author,
    category: values.category,
    year: values.year ? Number(values.year) : null,
    cover: values.cover || null,
    description: values.description,
  });

  updateTag("books"); // báo cho các trang đọc lại database
  redirect(`/sach/${id}`); // chuyển sang trang sách vừa thêm
}
