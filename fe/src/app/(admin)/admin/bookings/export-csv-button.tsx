"use client";

import { Download } from "lucide-react";
import { Booking } from "@/types/travel";

export function ExportCsvButton({ bookings }: { bookings: Booking[] }) {
  const handleExport = () => {
    const header = [
      "MaDon",
      "Tour",
      "TinhThanh",
      "NgayKhoiHanh",
      "KhachHang",
      "Email",
      "SDT",
      "SoKhach",
      "Voucher",
      "GiamGia",
      "TongTien",
      "PhuongThuc",
      "TrangThai",
      "NgayDat",
    ];

    const escape = (v: unknown) => {
      const s = String(v ?? "").replace(/"/g, '""');
      return `"${s}"`;
    };

    const rows = bookings.map((b) =>
      [
        `BK-${String(b.id).padStart(6, "0")}`,
        b.tourTitle,
        b.provinceName,
        b.travelDate,
        b.contactName || b.customerName,
        b.customerEmail,
        b.contactPhone || "",
        b.guests,
        b.voucherCode || "",
        b.discountAmount || 0,
        b.totalPrice,
        b.paymentMethod || "VNPAY",
        b.status,
        b.createdAt,
      ]
        .map(escape)
        .join(","),
    );

    const csv = "\uFEFF" + [header.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `travelto-bookings-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <button
      type="button"
      onClick={handleExport}
      disabled={bookings.length === 0}
      className="inline-flex items-center gap-1.5 rounded-xl border border-[#d6e6df] bg-white px-4 py-2 text-xs font-bold text-[#0b2820] transition hover:bg-[#edf6f1] disabled:opacity-40"
    >
      <Download className="h-4 w-4 text-[#128564]" aria-hidden="true" />
      Xuất CSV ({bookings.length})
    </button>
  );
}
