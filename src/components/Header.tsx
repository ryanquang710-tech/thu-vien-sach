"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";

// Danh sách mục menu — thêm/bớt mục ở đây là menu tự cập nhật
const navItems = [
  { href: "/", label: "Trang chủ" },
  { href: "/sach", label: "Kho sách" },
  { href: "/the-loai", label: "Thể loại" },
  { href: "/gioi-thieu", label: "Giới thiệu" },
  { href: "/lien-he", label: "Liên hệ" },
];

// Nút cam bên phải
const cta = { href: "/dang-ky", label: "Đăng ký thẻ" };

// Mục đang mở: khớp đúng đường dẫn, hoặc là trang con (vd /sach/123 vẫn tô "Kho sách")
function isActive(pathname: string | null, href: string) {
  if (!pathname) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(href + "/");
}

type NavListProps = {
  pathname: string | null;
  mobile?: boolean;
  onNavigate?: () => void;
};

function NavList({ pathname, mobile = false, onNavigate }: NavListProps) {
  return (
    <ul className={mobile ? "flex flex-col gap-1" : "flex items-center gap-1"}>
      {navItems.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={[
                "rounded-full font-medium transition-colors",
                mobile ? "block px-4 py-3 text-base" : "px-4 py-2 text-sm",
                active
                  ? "bg-orange-50 text-orange-600"
                  : "text-stone-700 hover:bg-stone-100 hover:text-stone-900",
              ].join(" ")}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

// Phần đọc URL hiện tại. Next 16 (Cache Components) yêu cầu đặt usePathname trong <Suspense>;
// lúc dựng sẵn trang sẽ hiện menu chưa tô sáng, rồi tô sáng ngay khi trình duyệt chạy.
function ActiveNavList(props: Omit<NavListProps, "pathname">) {
  const pathname = usePathname();
  return <NavList pathname={pathname} {...props} />;
}

function NavLinks(props: Omit<NavListProps, "pathname">) {
  return (
    <Suspense fallback={<NavList pathname={null} {...props} />}>
      <ActiveNavList {...props} />
    </Suspense>
  );
}

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  // Theo dõi cuộn trang: khi menu đã dính lên đỉnh màn hình (cuộn qua banner) thì đổi sang nền mờ
  useEffect(() => {
    const onScroll = () => {
      const top = headerRef.current?.getBoundingClientRect().top ?? 0;
      setScrolled(window.scrollY > 10 && top <= 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Bấm Esc để đóng menu điện thoại
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header
      ref={headerRef}
      className={[
        "sticky top-0 z-50 border-b transition-all duration-300",
        scrolled || open
          ? "border-stone-200/70 bg-white/70 shadow-sm backdrop-blur-md"
          : "border-transparent bg-white",
      ].join(" ")}
    >
      <div className="mx-auto grid h-16 max-w-6xl grid-cols-[1fr_auto] items-center gap-4 px-4 lg:grid-cols-[1fr_auto_1fr]">
        {/* Trái: logo. Từ máy tính bảng trở lên, banner phía trên đã có logo lớn,
            nên logo nhỏ này chỉ hiện khi đã cuộn qua banner (menu dính trên đầu). */}
        <Link
          href="/"
          onClick={close}
          className={[
            "flex items-center gap-2 text-lg font-bold text-stone-900 transition-[opacity,visibility] duration-300",
            scrolled || open ? "" : "md:invisible md:opacity-0",
          ].join(" ")}
        >
          <span aria-hidden>📚</span>
          Thư Viện Sách
        </Link>

        {/* Giữa: năm mục (chỉ hiện trên màn hình rộng) */}
        <nav aria-label="Menu chính" className="hidden lg:block">
          <NavLinks />
        </nav>

        {/* Phải: nút cam + nút ba gạch */}
        <div className="flex items-center justify-end gap-2">
          <Link
            href={cta.href}
            onClick={close}
            className="hidden rounded-full bg-orange-500 px-5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-orange-600 sm:inline-block"
          >
            {cta.label}
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Đóng menu" : "Mở menu"}
            className="flex h-10 w-10 flex-col items-center justify-center gap-1.5 rounded-md text-stone-800 hover:bg-stone-100 lg:hidden"
          >
            {/* Ba gạch, biến thành dấu X khi mở */}
            <span className={`h-0.5 w-6 bg-current transition-transform ${open ? "translate-y-2 rotate-45" : ""}`} />
            <span className={`h-0.5 w-6 bg-current transition-opacity ${open ? "opacity-0" : ""}`} />
            <span className={`h-0.5 w-6 bg-current transition-transform ${open ? "-translate-y-2 -rotate-45" : ""}`} />
          </button>
        </div>
      </div>

      {/* Menu điện thoại: thả xuống dưới thanh menu */}
      <div
        id="mobile-menu"
        hidden={!open}
        className="border-t border-stone-200/70 px-4 pt-2 pb-4 lg:hidden"
      >
        <nav aria-label="Menu điện thoại">
          <NavLinks mobile onNavigate={close} />
        </nav>
        <Link
          href={cta.href}
          onClick={close}
          className="mx-4 mt-3 block rounded-full bg-orange-500 px-5 py-3 text-center font-semibold text-white hover:bg-orange-600"
        >
          {cta.label}
        </Link>
      </div>
    </header>
  );
}
