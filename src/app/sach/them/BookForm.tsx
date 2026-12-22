"use client";

import { useActionState } from "react";
import { addBook, type FormState } from "../actions";

const initialState: FormState = { errors: {}, values: {} };

const inputClass =
  "mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200";

export default function BookForm({ categories }: { categories: string[] }) {
  // useActionState: gửi form tới Server Action và nhận lại lỗi (nếu có)
  const [state, formAction, pending] = useActionState(addBook, initialState);
  const v = state.values;
  const e = state.errors;

  return (
    <form action={formAction} className="mt-6 space-y-5" noValidate>
      <Field label="Tên sách" required error={e.title}>
        <input name="title" defaultValue={v.title} className={inputClass} placeholder="VD: Nhà Giả Kim" />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Tác giả" required error={e.author}>
          <input name="author" defaultValue={v.author} className={inputClass} />
        </Field>

        <Field label="Thể loại" required error={e.category}>
          {/* Gõ tự do, hoặc chọn thể loại đã có */}
          <input name="category" list="categories" defaultValue={v.category} className={inputClass} />
          <datalist id="categories">
            {categories.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Năm xuất bản" error={e.year}>
          <input name="year" inputMode="numeric" defaultValue={v.year} className={inputClass} placeholder="VD: 1988" />
        </Field>

        <Field label="Ảnh bìa" error={e.cover} hint="Đường dẫn ảnh trong public, vd /covers/ten-anh.jpg">
          <input name="cover" defaultValue={v.cover} className={inputClass} placeholder="/covers/ten-anh.jpg" />
        </Field>
      </div>

      <Field label="Mô tả" error={e.description}>
        <textarea name="description" rows={4} defaultValue={v.description} className={inputClass} />
      </Field>

      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-orange-500 px-6 py-2.5 font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
      >
        {pending ? "Đang lưu..." : "Lưu sách"}
      </button>
    </form>
  );
}

function Field({
  label,
  required,
  error,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-stone-700">
        {label} {required && <span className="text-orange-600">*</span>}
      </span>
      {children}
      {error ? (
        <span className="mt-1 block text-sm text-red-600">{error}</span>
      ) : (
        hint && <span className="mt-1 block text-xs text-stone-500">{hint}</span>
      )}
    </label>
  );
}
