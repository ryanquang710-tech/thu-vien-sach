"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Field, inputClass } from "@/components/FormField";
import { registerCard, type CardFormState } from "./actions";

const initialState: CardFormState = { errors: {}, values: {} };

export default function CardForm() {
  // Đổi key để mở form trắng mới khi bấm "Đăng ký cho người khác"
  const [round, setRound] = useState(0);
  return <CardFormInner key={round} onRestart={() => setRound((n) => n + 1)} />;
}

function CardFormInner({ onRestart }: { onRestart: () => void }) {
  const [state, formAction, pending] = useActionState(registerCard, initialState);
  const v = state.values;
  const e = state.errors;

  if (state.code) {
    return (
      <div role="status" className="mt-6 rounded-xl border border-green-200 bg-green-50 p-6">
        <h2 className="text-xl font-bold text-green-900">Đã nhận đăng ký</h2>
        <p className="mt-2 text-stone-700">
          Mã đăng ký của bạn là <strong className="text-stone-900">{state.code}</strong>. Thư viện sẽ liên hệ qua số điện
          thoại bạn đã để lại.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-4">
          <Link href="/sach" className="rounded-full bg-orange-500 px-5 py-2 font-semibold text-white hover:bg-orange-600">
            Xem kho sách
          </Link>
          <button type="button" onClick={onRestart} className="font-medium text-orange-700 hover:underline">
            Đăng ký cho người khác
          </button>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} className="mt-6 space-y-5" noValidate>
      <Field label="Họ và tên" required error={e.name}>
        <input name="name" autoComplete="name" defaultValue={v.name} className={inputClass} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Số điện thoại" required error={e.phone}>
          <input name="phone" type="tel" autoComplete="tel" defaultValue={v.phone} className={inputClass} />
        </Field>
        <Field label="Email" error={e.email}>
          <input name="email" type="email" autoComplete="email" defaultValue={v.email} className={inputClass} />
        </Field>
      </div>
      <Field label="Ghi chú" error={e.note} hint="Ví dụ: thể loại bạn thích, cuốn sách bạn đang tìm">
        <textarea name="note" rows={3} defaultValue={v.note} className={inputClass} />
      </Field>

      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-orange-500 px-6 py-2.5 font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
      >
        {pending ? "Đang gửi..." : "Đăng ký thẻ"}
      </button>
      <p className="text-sm text-stone-500">Thông tin của bạn chỉ dùng để thư viện liên hệ, không hiện trên web.</p>
    </form>
  );
}