"use client";

import Link from "next/link";
import { resumeHref, useProgress } from "@/lib/reading";

// Nút ở trang chi tiết: "Đọc sách", hoặc "Đọc tiếp" nếu trình duyệt này đang đọc dở cuốn đó
export default function ReadButton({ id }: { id: string }) {
  const progress = useProgress().find((p) => p.id === id);
  return (
    <Link
      href={progress ? resumeHref(progress) : `/sach/${id}/doc/1`}
      className="rounded-full bg-orange-500 px-5 py-2 text-sm font-semibold text-white hover:bg-orange-600"
    >
      {progress ? `📚 Đọc tiếp (phần ${progress.chapter}/${progress.total})` : "📚 Đọc sách"}
    </Link>
  );
}
