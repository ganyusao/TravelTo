"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, KeyRound, Ticket, Trash2, User } from "lucide-react";

interface UserSidebarProps {
  user: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
  };
}

export function UserSidebar({ user }: UserSidebarProps) {
  const pathname = usePathname();
  const isActive = (path: string) => pathname === path;

  const navLinkClass = (path: string, danger = false) =>
    `flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
      isActive(path)
        ? danger
          ? "bg-[#fff2f0] text-[#b9321e]"
          : "bg-[#edf6f1] text-[#128564]"
        : danger
          ? "text-[#b9321e] hover:bg-[#fff2f0]"
          : "text-[#3d5a52] hover:bg-[#f5faf7] hover:text-[#0b2820]"
    }`;

  return (
    <aside className="space-y-4">
      <div className="flex items-center gap-3.5 rounded-2xl border border-[#d6e6df] bg-white p-4">
        <div className="flex h-12 w-12 shrink-0 overflow-hidden items-center justify-center rounded-full bg-[#128564] text-lg font-bold text-white">
          {user.image ? (
            <Image
              src={user.image}
              alt={user.name || "Ảnh đại diện"}
              width={48}
              height={48}
              className="h-full w-full object-cover"
            />
          ) : (
            (user.name?.charAt(0) || "U").toUpperCase()
          )}
        </div>
        <div className="min-w-0">
          <h2 className="truncate text-sm font-bold text-[#0b2820]">{user.name}</h2>
          <p className="truncate text-xs text-[#3d5a52]">{user.email}</p>
        </div>
      </div>

      <nav aria-label="Menu tài khoản" className="space-y-1 rounded-2xl border border-[#d6e6df] bg-white p-3">
        <p className="px-3 pb-1.5 pt-1 text-xs font-bold text-[#3d5a52]">Tài khoản</p>
        <Link href="/profile" className={navLinkClass("/profile")}>
          <User className="h-4 w-4" aria-hidden="true" />
          Thông tin cá nhân
        </Link>
        <Link href="/profile/password" className={navLinkClass("/profile/password")}>
          <KeyRound className="h-4 w-4" aria-hidden="true" />
          Đổi mật khẩu
        </Link>
        <Link href="/profile/delete" className={navLinkClass("/profile/delete", true)}>
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          Xóa tài khoản
        </Link>

        <p className="mt-2 border-t border-[#edf6f1] px-3 pb-1.5 pt-3 text-xs font-bold text-[#3d5a52]">
          Chuyến đi
        </p>
        <Link href="/bookings" className={navLinkClass("/bookings")}>
          <Ticket className="h-4 w-4" aria-hidden="true" />
          Đơn đặt chỗ
        </Link>
        <Link href="/wishlists" className={navLinkClass("/wishlists")}>
          <Heart className="h-4 w-4" aria-hidden="true" />
          Tour yêu thích
        </Link>
      </nav>
    </aside>
  );
}
