"use client";

import { useState, type ReactNode } from "react";

type Props = { summary: ReactNode; reading: ReactNode; startWithReading: boolean };

// Hai mục trong trang một cuốn sách: Tóm tắt | Đọc sách
export default function BookTabs({ summary, reading, startWithReading }: Props) {
  const [active, setActive] = useState(startWithReading ? "doc-sach" : "tom-tat");
  const tabs = [
    { id: "tom-tat", label: "📖 Tóm tắt", content: summary },
    { id: "doc-sach", label: "📚 Đọc sách", content: reading },
  ];

  return (
    <div className="mt-10 rounded-lg border border-stone-200 bg-white">
      <div className="grid grid-cols-2 border-b border-stone-200">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-expanded={active === t.id}
            aria-controls={t.id}
            onClick={() => setActive(t.id)}
            className={[
              "-mb-px border-b-2 px-4 py-3 text-sm font-bold tracking-wide uppercase transition-colors",
              active === t.id
                ? "border-orange-500 text-orange-600"
                : "border-transparent text-stone-500 hover:text-stone-800",
            ].join(" ")}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t) => (
        <section key={t.id} id={t.id} hidden={active !== t.id} className="scroll-mt-32 px-5 py-4">
          {t.content}
        </section>
      ))}
    </div>
  );
}
