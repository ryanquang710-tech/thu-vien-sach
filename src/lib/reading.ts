"use client";

import { useMemo, useSyncExternalStore } from "react";
import { blockId } from "@/lib/text";

// Ghi nhớ trên trình duyệt của từng người đọc (localStorage), không gửi về máy chủ.

const PROGRESS_KEY = "dang-doc"; // các cuốn đang đọc dở
const SETTINGS_KEY = "kieu-doc"; // cỡ chữ, màu nền
const CHANGED = "reading-changed";
const MAX_BOOKS = 12;

export type Progress = { id: string; title: string; chapter: number; total: number; block: number };
export type Settings = { size: number; theme: "sang" | "vang" | "toi" };

const DEFAULT_SETTINGS: Settings = { size: 18, theme: "sang" };

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CHANGED, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CHANGED, callback);
  };
}

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null; // trình duyệt chặn lưu trữ
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // không lưu được thì vẫn đọc sách bình thường
  }
  window.dispatchEvent(new Event(CHANGED));
}

function parse<T>(json: string | null, fallback: T): T {
  try {
    return json ? (JSON.parse(json) as T) : fallback;
  } catch {
    return fallback;
  }
}

const parseProgress = (json: string | null) => {
  const list = parse<Progress[]>(json, []);
  return Array.isArray(list) ? list : [];
};

export function useProgress(): Progress[] {
  const json = useSyncExternalStore(subscribe, () => read(PROGRESS_KEY), () => null);
  return useMemo(() => parseProgress(json), [json]);
}

export function saveProgress(p: Progress) {
  const others = parseProgress(read(PROGRESS_KEY)).filter((x) => x.id !== p.id);
  write(PROGRESS_KEY, [p, ...others].slice(0, MAX_BOOKS));
}

export function useSettings(): [Settings, (changes: Partial<Settings>) => void] {
  const json = useSyncExternalStore(subscribe, () => read(SETTINGS_KEY), () => null);
  const settings = useMemo(() => ({ ...DEFAULT_SETTINGS, ...parse<Partial<Settings>>(json, {}) }), [json]);
  const change = (changes: Partial<Settings>) =>
    write(SETTINGS_KEY, { ...parse<Partial<Settings>>(read(SETTINGS_KEY), {}), ...changes });
  return [settings, change];
}

// Đường dẫn mở đúng đoạn đang đọc dở
export const resumeHref = (p: Progress) => `/sach/${p.id}/doc/${p.chapter}${p.block > 0 ? `#${blockId(p.id, p.chapter, p.block)}` : ""}`;
