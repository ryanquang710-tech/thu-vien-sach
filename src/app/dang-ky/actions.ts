"use server";

import { createCardRequest } from "@/lib/cards";

export type CardFormState = {
  errors: Partial<Record<"name" | "phone" | "email" | "note", string>>;
  values: Record<string, string>;
  code?: string; // có mã nghĩa là đã đăng ký xong
};

export async function registerCard(_prev: CardFormState, formData: FormData): Promise<CardFormState> {
  const get = (key: string) => String(formData.get(key) ?? "").trim();
  const values = { name: get("name"), phone: get("phone"), email: get("email"), note: get("note") };

  const errors: CardFormState["errors"] = {};
  if (!values.name) errors.name = "Vui lòng nhập họ tên.";
  else if (values.name.length > 100) errors.name = "Họ tên tối đa 100 ký tự.";

  // Chấp nhận "0912 345 678", "0912.345.678", "+84 912 345 678" -> lưu thành 0912345678
  const phone = values.phone.replace(/[\s.()-]/g, "").replace(/^\+?84(?=\d{9}$)/, "0");
  if (!values.phone) errors.phone = "Vui lòng nhập số điện thoại.";
  else if (!/^0\d{9}$/.test(phone)) errors.phone = "Số điện thoại phải có 10 số, vd 0912 345 678.";

  if (values.email && (values.email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email))) {
    errors.email = "Email chưa đúng, vd ten@gmail.com.";
  }
  if (values.note.length > 500) errors.note = "Ghi chú tối đa 500 ký tự.";

  if (Object.keys(errors).length > 0) return { errors, values };

  const code = createCardRequest({ name: values.name, phone, email: values.email || null, note: values.note });
  return { errors: {}, values: {}, code };
}