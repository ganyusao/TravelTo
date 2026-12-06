"use client";

import { useState, useEffect, useRef } from "react";
import { Bell, CheckCheck } from "lucide-react";
import {
  getUnreadNotificationCount,
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from "@/lib/api/private";
import { NotificationDto } from "@/types/travel";
import Link from "next/link";
import { formatDateVi } from "@/lib/format";

export function NotificationBell({ token }: { token?: string }) {
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState<NotificationDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!token) return;
    getUnreadNotificationCount(token)
      .then((res) => setUnreadCount(res.unreadCount))
      .catch(() => {});
  }, [token]);

  useEffect(() => {
    if (!isOpen) return;
    function handleOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    function handleEsc(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [isOpen]);

  const toggleDropdown = async () => {
    if (!token) return;
    const nextState = !isOpen;
    setIsOpen(nextState);
    if (nextState) {
      setLoading(true);
      try {
        const res = await getNotifications(token, { page: 0, size: 8 });
        setNotifications(res.items);
      } catch {
        // Ignore transient network errors
      } finally {
        setLoading(false);
      }
    }
  };

  const handleRead = async (id: number) => {
    if (!token) return;
    try {
      await markNotificationRead(token, id);
      setUnreadCount((prev) => Math.max(0, prev - 1));
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    } catch {
      // Ignore
    }
  };

  const handleMarkAllRead = async () => {
    if (!token || unreadCount === 0) return;
    try {
      await markAllNotificationsRead(token);
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch {
      // Ignore
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={toggleDropdown}
        aria-label={unreadCount > 0 ? `Thông báo (${unreadCount} chưa đọc)` : "Thông báo"}
        aria-expanded={isOpen}
        aria-haspopup="true"
        className="relative flex h-9 w-9 items-center justify-center rounded-lg bg-[#eef8f3] text-[#0b2820] transition hover:bg-[#dff2e8]"
      >
        <Bell className="h-5 w-5" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#b54315] px-1 text-[11px] font-bold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="animate-panel-in absolute right-0 mt-2 w-80 sm:w-96 overflow-hidden rounded-2xl border border-[#d6e6df] bg-white shadow-[0_18px_40px_rgba(11,40,32,0.14)] z-50">
          <div className="flex items-center justify-between border-b border-[#e8f1ed] px-4 py-3">
            <h2 className="text-sm font-bold text-[#0b2820]">Thông báo</h2>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#128564] hover:underline"
              >
                <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Đọc tất cả
              </button>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto divide-y divide-[#f0f6f3]">
            {loading ? (
              <p className="p-6 text-center text-sm text-[#3d5a52]">Đang tải thông báo...</p>
            ) : notifications.length === 0 ? (
              <p className="p-6 text-center text-sm text-[#3d5a52]">Bạn chưa có thông báo nào.</p>
            ) : (
              notifications.map((n) => (
                <Link
                  key={n.id}
                  href={n.relatedUrl || "/bookings"}
                  onClick={() => {
                    if (!n.isRead) void handleRead(n.id);
                    setIsOpen(false);
                  }}
                  className={`block px-4 py-3.5 transition hover:bg-[#f5faf7] ${!n.isRead ? "bg-[#edf6f1]/70" : ""}`}
                >
                  <p className={`text-sm leading-snug ${!n.isRead ? "font-semibold text-[#0b2820]" : "text-[#3d5a52]"}`}>
                    {n.message}
                  </p>
                  <p className="mt-1 text-xs text-[#3d5a52]">{formatDateVi(n.createdAt)}</p>
                </Link>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
