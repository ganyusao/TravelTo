"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Compass,
  MessageSquareText,
  Ticket,
  TicketPercent,
  Users,
} from "lucide-react";

const adminLinks = [
  { href: "/admin", label: "Tổng quan", description: "Doanh thu & KPI", icon: BarChart3 },
  { href: "/admin/tours", label: "Quản lý tour", description: "Tour, lịch trình & đợt đi", icon: Compass },
  { href: "/admin/bookings", label: "Quản lý booking", description: "Duyệt, hoàn thành & xuất CSV", icon: Ticket },
  { href: "/admin/users", label: "Người dùng", description: "Phân quyền & khóa tài khoản", icon: Users },
  { href: "/admin/vouchers", label: "Mã giảm giá", description: "Khuyến mãi & lượt dùng", icon: TicketPercent },
  { href: "/admin/reviews", label: "Đánh giá", description: "Kiểm duyệt bình luận", icon: MessageSquareText },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="h-fit rounded-2xl border border-[#d6e6df] bg-white p-3.5">
      <p className="px-3 pb-2 text-xs font-bold text-[#3d5a52]">Phân hệ quản trị</p>
      <nav aria-label="Điều hướng quản trị" className="space-y-1">
        {adminLinks.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={`flex items-start gap-3 rounded-xl px-3 py-2.5 transition ${
                isActive
                  ? "bg-[#edf6f1] text-[#128564]"
                  : "text-[#0b2820] hover:bg-[#f5faf7]"
              }`}
            >
              <Icon
                className={`mt-0.5 h-4 w-4 shrink-0 ${isActive ? "text-[#128564]" : "text-[#3d5a52]"}`}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="text-sm font-bold leading-snug">{item.label}</p>
                <p className="text-xs text-[#3d5a52]">{item.description}</p>
              </div>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
