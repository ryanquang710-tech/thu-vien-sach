"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import type { ChapterLink } from "@/lib/content";
import { saveProgress, useSettings, type Settings } from "@/lib/reading";

const SIZES = [15, 16, 18, 20, 22, 25, 28];
const THEMES: { key: Settings["theme"]; label: string; page: string; swatch: string }[] = [
  { key: "sang", label: "Nền trắng", page: "bg-white text-stone-800 border-stone-200", swatch: "bg-white" },
  { key: "vang", label: "Nền vàng dịu", page: "bg-[#f8f0dd] text-[#4a3b28] border-[#e6d9bb]", swatch: "bg-[#f3e6c6]" },
  { key: "toi", label: "Nền tối", page: "bg-stone-900 text-stone-300 border-stone-700", swatch: "bg-stone-800" },
];

type Props = {
  book: { id: string; title: string };
  chapters: ChapterLink[];
  current: number;
  children: ReactNode; // nội dung chương, dựng sẵn ở máy chủ
};

export default function Reader({ book, chapters, current, children }: Props) {
  const router = useRouter();
  const [settings, setSettings] = useSettings();
  const articleRef = useRef<HTMLElement>(null);

  const total = chapters.length;
  const theme = THEMES.find((t) => t.key === settings.theme) ?? THEMES[0];
  const sizeIndex = Math.max(0, SIZES.indexOf(settings.size));
  const href = (n: number) => `/sach/${book.id}/doc/${n}`;
  const title = chapters[current - 1].title;

  // Ghi nhớ đoạn đang đọc: đoạn đầu tiên còn nằm dưới thanh công cụ
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const save = () => {
      timer = undefined;
      const blocks = articleRef.current?.querySelectorAll<HTMLElement>("[data-block]") ?? [];
      let block = 0;
      if (window.scrollY > 0) {
        for (const el of blocks) {
          block = Number(el.dataset.block);
          if (el.getBoundingClientRect().bottom > 130) break;
        }
      }
      saveProgress({ id: book.id, title: book.title, chapter: current, total, block });
    };
    const onScroll = () => {
      timer ??= setTimeout(save, 400);
    };
    // Chờ một chút để trình duyệt nhảy tới đoạn đọc dở (phần # trên địa chỉ) xong rồi mới ghi
    timer = setTimeout(save, 1000);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, [book.id, book.title, current, total]);

  // Phím ← → để sang chương trước / sau
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if ((e.target as HTMLElement).closest("input, select, textarea")) return;
      const next = e.key === "ArrowRight" ? current + 1 : e.key === "ArrowLeft" ? current - 1 : 0;
      if (next >= 1 && next <= total) router.push(`/sach/${book.id}/doc/${next}`);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [book.id, current, total, router]);

  const sizeButton = "h-9 w-9 rounded-md border border-stone-300 bg-white font-semibold text-stone-700 hover:border-orange-400 disabled:opacity-40";

  return (
    <div className="mt-4">
      {/* Thanh công cụ, dính ngay dưới menu */}
      <div className="sticky top-16 z-40 -mx-4 flex flex-wrap items-center gap-2 border-y border-stone-200 bg-stone-50 px-4 py-2 sm:mx-0 sm:rounded-lg sm:border">
        <select
          aria-label="Chọn chương"
          value={current}
          onChange={(e) => router.push(href(Number(e.target.value)))}
          className="h-9 min-w-0 flex-1 basis-40 rounded-md border border-stone-300 bg-white px-2 text-sm text-stone-800"
        >
          {chapters.map((c) => (
            <option key={c.n} value={c.n}>
              {c.n}. {c.title}
            </option>
          ))}
        </select>
        <div className="flex gap-1">
          <button
            type="button"
            aria-label="Chữ nhỏ hơn"
            disabled={sizeIndex === 0}
            onClick={() => setSettings({ size: SIZES[sizeIndex - 1] })}
            className={`${sizeButton} text-xs`}
          >
            A−
          </button>
          <button
            type="button"
            aria-label="Chữ to hơn"
            disabled={sizeIndex === SIZES.length - 1}
            onClick={() => setSettings({ size: SIZES[sizeIndex + 1] })}
            className={`${sizeButton} text-base`}
          >
            A+
          </button>
        </div>
        <div className="flex gap-1.5">
          {THEMES.map((t) => (
            <button
              key={t.key}
              type="button"
              aria-label={t.label}
              title={t.label}
              aria-pressed={t.key === theme.key}
              onClick={() => setSettings({ theme: t.key })}
              className={`h-8 w-8 rounded-full border-2 ${t.swatch} ${t.key === theme.key ? "border-orange-500" : "border-stone-300"}`}
            />
          ))}
        </div>
      </div>

      <article
        ref={articleRef}
        className={`-mx-4 mt-4 border-y px-5 py-8 sm:mx-0 sm:rounded-lg sm:border sm:px-12 sm:py-12 ${theme.page}`}
        style={{ fontSize: settings.size }}
      >
        <p className="text-center text-sm opacity-70">
          {book.title} · {current}/{total}
        </p>
        <h1 className="mt-2 mb-8 text-center text-[1.5em] leading-snug font-bold break-words">{title}</h1>
        {children}
      </article>

      <nav aria-label="Chuyển chương" className="mt-6 grid grid-cols-2 gap-3">
        {current > 1 ? (
          <ChapterButton href={href(current - 1)} label="← Chương trước" title={chapters[current - 2].title} />
        ) : (
          <span />
        )}
        {current < total ? (
          <ChapterButton href={href(current + 1)} label="Chương sau →" title={chapters[current].title} primary />
        ) : (
          <ChapterButton href={`/sach/${book.id}`} label="Hết sách ✓" title="Về trang giới thiệu sách" primary />
        )}
      </nav>
    </div>
  );
}

function ChapterButton({ href, label, title, primary }: { href: string; label: string; title: string; primary?: boolean }) {
  return (
    <Link
      href={href}
      className={[
        "min-w-0 rounded-lg border px-4 py-3",
        primary
          ? "border-orange-500 bg-orange-500 text-right text-white hover:bg-orange-600"
          : "border-stone-300 bg-white text-stone-800 hover:border-orange-400",
      ].join(" ")}
    >
      <span className="block font-semibold">{label}</span>
      <span className="block truncate text-sm opacity-80">{title}</span>
    </Link>
  );
}
