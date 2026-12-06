"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  ShieldCheck,
  ChevronDown,
  Heart,
  Ticket,
  User,
  LogOut,
  Compass,
  Phone,
} from "lucide-react";
import { signOutAction } from "@/lib/auth-actions";
import { NotificationBell } from "./notification-bell";
import { UserRole } from "@/types/travel";

interface SiteHeaderClientProps {
  user?: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
    role?: UserRole;
  };
  token?: string;
}

const NAV_LINKS = [
  { href: "/", label: "Trang chủ" },
  { href: "/tours", label: "Khám phá tour" },
  { href: "/destinations/vinh-ha-long", label: "Cẩm nang" },
  { href: "/bookings", label: "Chuyến đi" },
];

export function SiteHeaderClient({ user, token }: SiteHeaderClientProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMenuOpen(false);
    setAccountOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!accountOpen) return;
    const onClick = (e: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAccountOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [accountOpen]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href.startsWith("/destinations")) return pathname.startsWith("/destinations");
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#e4f1eb] bg-white/95 shadow-[0_2px_14px_rgba(18,133,100,0.05)] backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 md:px-8">
        <div className="flex h-full items-center gap-4 lg:gap-6">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#eef8f3] text-[#0b2820] transition hover:bg-[#dff2e8] md:hidden"
            aria-label={menuOpen ? "Đóng menu điều hướng" : "Mở menu điều hướng"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>

          <Link href="/" className="group flex items-center gap-2.5 text-xl font-extrabold tracking-tight text-[#0b2820]">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#128564] text-white transition group-hover:bg-[#0e6f53]">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="flex items-baseline gap-1.5">
              <span>
                Travel<span className="text-[#128564]">To</span>
              </span>
              <span className="hidden rounded bg-[#edf6f1] px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-widest text-[#0e6f53] sm:inline-block">
                VN
              </span>
            </span>
          </Link>

          <span className="hidden h-5 w-px bg-[#e3f1ea] md:block" aria-hidden="true" />

          <nav aria-label="Điều hướng chính" className="hidden h-full items-stretch gap-1 md:flex">
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  prefetch={link.href === "/bookings" ? false : undefined}
                  aria-current={active ? "page" : undefined}
                  className={`relative inline-flex items-center px-3.5 text-sm font-semibold transition-colors after:absolute after:inset-x-2 after:bottom-0 after:h-[2.5px] after:rounded-t-full after:transition-all ${
                    active
                      ? "text-[#0e6f53] after:bg-[#128564] after:opacity-100"
                      : "text-[#3d5a52] hover:text-[#0b2820] after:bg-[#128564]/40 after:opacity-0 hover:after:opacity-100"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            {user?.role === "ADMIN" && (
              <Link
                href="/admin"
                className={`relative inline-flex items-center gap-1.5 px-3.5 text-sm font-semibold transition-colors after:absolute after:inset-x-2 after:bottom-0 after:h-[2.5px] after:rounded-t-full after:transition-all ${
                  pathname.startsWith("/admin")
                    ? "text-[#0e6f53] after:bg-[#128564] after:opacity-100"
                    : "text-[#0e6f53] hover:text-[#0b2820] after:bg-[#128564]/40 after:opacity-0 hover:after:opacity-100"
                }`}
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Quản trị
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <a
            href="tel:19006868"
            className="hidden items-center gap-1.5 rounded-lg bg-[#eef8f3] px-3 py-1.5 font-mono text-xs font-semibold text-[#294c42] transition hover:bg-[#dff2e8] hover:text-[#0e6f53] lg:inline-flex"
          >
            <Phone className="h-3.5 w-3.5 text-[#128564]" aria-hidden="true" />
            1900 6868
          </a>

          {user ? (
            <>
              <NotificationBell token={token} />
              <div className="relative" ref={accountRef}>
                <button
                  type="button"
                  onClick={() => setAccountOpen((prev) => !prev)}
                  aria-expanded={accountOpen}
                  aria-haspopup="menu"
                  className="flex items-center gap-2 rounded-lg bg-[#eef8f3] py-1.5 pl-1.5 pr-2.5 transition hover:bg-[#dff2e8]"
                >
                  <div className="flex h-7 w-7 overflow-hidden items-center justify-center rounded-md bg-[#128564] text-xs font-bold text-white">
                    {user.image ? (
                      <Image
                        src={user.image}
                        alt={user.name || "Ảnh đại diện"}
                        width={28}
                        height={28}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      (user.name?.charAt(0) || "U").toUpperCase()
                    )}
                  </div>
                  <span className="hidden max-w-32 truncate text-sm font-semibold text-[#0b2820] sm:block">
                    {user.name}
                  </span>
                  <ChevronDown className="h-4 w-4 text-[#3d5a52]" aria-hidden="true" />
                </button>

                {accountOpen && (
                  <div
                    role="menu"
                    className="animate-panel-in absolute right-0 mt-2 w-60 overflow-hidden rounded-xl bg-white p-1.5 shadow-[0_14px_36px_rgba(11,40,32,0.12)] ring-1 ring-[#128564]/10 z-50"
                  >
                    <div className="border-b border-[#edf6f1] px-3 py-2.5">
                      <p className="truncate text-sm font-bold text-[#0b2820]">{user.name}</p>
                      <p className="truncate text-xs text-[#3d5a52]">{user.email}</p>
                    </div>
                    <div className="py-1">
                      {user.role === "ADMIN" && (
                        <Link
                          href="/admin"
                          role="menuitem"
                          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold text-[#0e6f53] transition hover:bg-[#edf6f1]"
                        >
                          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                          Bảng điều khiển Admin
                        </Link>
                      )}
                      <Link
                        href="/profile"
                        role="menuitem"
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[#0b2820] transition hover:bg-[#edf6f1]"
                      >
                        <User className="h-4 w-4 text-[#3d5a52]" aria-hidden="true" />
                        Hồ sơ cá nhân
                      </Link>
                      <Link
                        href="/bookings"
                        role="menuitem"
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[#0b2820] transition hover:bg-[#edf6f1]"
                      >
                        <Ticket className="h-4 w-4 text-[#3d5a52]" aria-hidden="true" />
                        Đơn đặt chỗ của tôi
                      </Link>
                      <Link
                        href="/wishlists"
                        role="menuitem"
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[#0b2820] transition hover:bg-[#edf6f1]"
                      >
                        <Heart className="h-4 w-4 text-[#3d5a52]" aria-hidden="true" />
                        Tour đã lưu
                      </Link>
                    </div>
                    <div className="border-t border-[#edf6f1] pt-1">
                      <form action={signOutAction}>
                        <button
                          type="submit"
                          role="menuitem"
                          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-semibold text-[#b9321e] transition hover:bg-[#fff2f0]"
                        >
                          <LogOut className="h-4 w-4" aria-hidden="true" />
                          Đăng xuất
                        </button>
                      </form>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/register"
                className="hidden rounded-lg bg-[#eef8f3] px-3.5 py-2 text-sm font-semibold text-[#0e6f53] transition hover:bg-[#dff2e8] sm:inline-flex"
              >
                Đăng ký
              </Link>
              <Link
                href="/login"
                className="rounded-lg bg-[#128564] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0e6f53]"
              >
                Đăng nhập
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {menuOpen && (
        <nav
          aria-label="Điều hướng di động"
          className="animate-panel-in border-t border-[#cfe3da] bg-white px-4 py-3 shadow-lg md:hidden"
        >
          <ul className="space-y-1">
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    prefetch={link.href === "/bookings" ? false : undefined}
                    aria-current={active ? "page" : undefined}
                    className={`block border-l-[3px] px-3.5 py-2.5 text-base font-semibold transition ${
                      active
                        ? "border-l-[#128564] bg-[#edf6f1] text-[#0e6f53]"
                        : "border-l-transparent text-[#0b2820] hover:bg-[#f5faf7]"
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
            {user?.role === "ADMIN" && (
              <li>
                <Link
                  href="/admin"
                  className="flex items-center gap-2 border-l-[3px] border-l-[#128564] bg-[#edf6f1] px-3.5 py-2.5 text-base font-semibold text-[#0e6f53]"
                >
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                  Khu vực quản trị
                </Link>
              </li>
            )}
            {!user && (
              <li className="flex gap-2 pt-3">
                <Link
                  href="/register"
                  className="flex-1 rounded-lg border border-[#cfe3da] px-4 py-2.5 text-center text-sm font-semibold text-[#0b2820]"
                >
                  Đăng ký
                </Link>
                <Link
                  href="/login"
                  className="flex-1 rounded-lg bg-[#128564] px-4 py-2.5 text-center text-sm font-semibold text-white"
                >
                  Đăng nhập
                </Link>
              </li>
            )}
          </ul>
        </nav>
      )}
    </header>
  );
}
