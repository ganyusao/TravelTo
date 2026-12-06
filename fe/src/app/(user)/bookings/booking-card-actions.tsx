"use client";

import { useId, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CreditCard, Printer, Star, Ticket, XCircle } from "lucide-react";
import { Booking } from "@/types/travel";
import { cancelMyBooking, repayBooking } from "@/lib/api/private";
import { formatCurrencyVnd, formatDateVi } from "@/lib/format";

interface BookingCardActionsProps {
  booking: Booking;
  token: string;
}

export function BookingCardActions({ booking, token }: BookingCardActionsProps) {
  const router = useRouter();
  const ticketDialogRef = useRef<HTMLDialogElement>(null);
  const cancelDialogRef = useRef<HTMLDialogElement>(null);
  const ticketTitleId = useId();
  const cancelTitleId = useId();

  const [cancelReason, setCancelReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleRepay = async () => {
    setBusy(true);
    setError("");
    try {
      const res = await repayBooking(token, booking.id);
      if (res.paymentUrl) {
        window.location.href = res.paymentUrl;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể khởi tạo thanh toán lại.");
    } finally {
      setBusy(false);
    }
  };

  const handleCancel = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await cancelMyBooking(token, booking.id, cancelReason);
      cancelDialogRef.current?.close();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể hủy đơn lúc này.");
    } finally {
      setBusy(false);
    }
  };

  const canCancel = booking.status === "PENDING" || booking.status === "CONFIRMED";
  const canRepay = booking.status === "PENDING";
  const canReview = booking.status === "CONFIRMED" || booking.status === "COMPLETED";

  const paymentLabel =
    booking.paymentMethod === "BANK_TRANSFER"
      ? "Chuyển khoản ngân hàng"
      : booking.paymentMethod === "CASH_AT_OFFICE"
        ? "Thanh toán tại văn phòng"
        : "VNPay Online";

  return (
    <div className="space-y-2">
      {error && <p role="alert" className="text-xs font-semibold text-[#b9321e]">{error}</p>}
      <div className="flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => ticketDialogRef.current?.showModal()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#d6e6df] bg-white px-3.5 py-2 text-xs font-bold text-[#0b2820] transition hover:bg-[#edf6f1]"
        >
          <Ticket className="h-3.5 w-3.5 text-[#128564]" aria-hidden="true" />
          Vé điện tử
        </button>

        {canRepay && (
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleRepay()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#b54315] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#94340e] disabled:opacity-60"
          >
            <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
            Thanh toán VNPay
          </button>
        )}

        {canReview && (
          <Link
            href={`/tours/${booking.tourId}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#128564] bg-[#edf6f1] px-3.5 py-2 text-xs font-bold text-[#128564] transition hover:bg-[#128564] hover:text-white"
          >
            <Star className="h-3.5 w-3.5" aria-hidden="true" />
            Viết đánh giá
          </Link>
        )}

        {canCancel && (
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setError("");
              cancelDialogRef.current?.showModal();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#f2c0b4] bg-[#fff5f2] px-3.5 py-2 text-xs font-bold text-[#b9321e] transition hover:bg-[#ffe8e3]"
          >
            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
            Hủy đơn
          </button>
        )}

        <Link
          href={`/tours/${booking.tourId}`}
          className="inline-flex items-center justify-center rounded-xl bg-[#128564] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#0e6f53]"
        >
          Xem tour
        </Link>
      </div>

      {/* Native E-Ticket / Invoice Dialog */}
      <dialog
        ref={ticketDialogRef}
        aria-labelledby={ticketTitleId}
        {...({ closedby: "any" } as Record<string, string>)}
        className="app-dialog app-dialog-wide"
      >
        <div className="p-6 space-y-5">
          <div className="flex items-start justify-between gap-4 border-b border-dashed border-[#d6e6df] pb-4">
            <div>
              <p className="text-xs font-bold text-[#128564]">VÉ ĐIỆN TỬ · TRAVELTO</p>
              <h1 id={ticketTitleId} className="mt-1 text-2xl font-extrabold text-[#0b2820]">
                BK-{booking.id.toString().padStart(6, "0")}
              </h1>
            </div>
            <span className="rounded-lg bg-[#edf6f1] px-3 py-1 text-xs font-bold text-[#128564]">
              {booking.status}
            </span>
          </div>

          <div className="space-y-2">
            <p className="text-lg font-bold text-[#0b2820]">{booking.tourTitle}</p>
            <p className="text-sm text-[#3d5a52]">
              {booking.departureLocation || "Điểm tập trung"} → {booking.destinationLocation || booking.provinceName}
              {booking.tourDays ? ` · ${booking.tourDays}N${booking.tourNights}Đ` : ""}
            </p>
          </div>

          <div className="grid gap-3 rounded-2xl bg-[#f7faf8] p-4 text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs text-[#3d5a52]">Ngày khởi hành</p>
              <p className="font-bold text-[#0b2820]">{formatDateVi(booking.travelDate)}</p>
            </div>
            <div>
              <p className="text-xs text-[#3d5a52]">Phương thức thanh toán</p>
              <p className="font-bold text-[#0b2820]">{paymentLabel}</p>
            </div>
            <div>
              <p className="text-xs text-[#3d5a52]">Người liên hệ</p>
              <p className="font-bold text-[#0b2820]">
                {booking.contactName || booking.customerName} ({booking.contactPhone || "Chưa cập nhật"})
              </p>
            </div>
            <div>
              <p className="text-xs text-[#3d5a52]">Hành khách</p>
              <p className="font-bold text-[#0b2820]">
                {booking.guests} chỗ
                {booking.adultGuests ? ` (${booking.adultGuests} NL` : ""}
                {booking.childGuests ? `, ${booking.childGuests} TE` : ""}
                {booking.toddlerGuests ? `, ${booking.toddlerGuests} TN` : ""}
                {booking.infantGuests ? `, ${booking.infantGuests} EB` : ""}
                {booking.adultGuests ? ")" : ""}
              </p>
            </div>
          </div>

          {booking.contactNotes && (
            <p className="text-xs text-[#3d5a52]">
              <strong>Ghi chú:</strong> {booking.contactNotes}
            </p>
          )}

          <div className="flex items-center justify-between border-t border-[#edf6f1] pt-4">
            <div className="text-xs text-[#3d5a52]">
              {booking.voucherCode && (
                <p>
                  Mã giảm giá <strong className="font-mono text-[#128564]">{booking.voucherCode}</strong> (−
                  {formatCurrencyVnd(booking.discountAmount || 0)})
                </p>
              )}
              <p>Ngày đặt: {formatDateVi(booking.createdAt)}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-[#3d5a52]">Tổng thanh toán</p>
              <p className="font-mono text-2xl font-extrabold text-[#b54315]">
                {formatCurrencyVnd(booking.totalPrice)}
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#d6e6df] px-4 py-2.5 text-sm font-semibold text-[#0b2820] hover:bg-[#edf6f1]"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              In vé
            </button>
            <button
              type="button"
              autoFocus
              onClick={() => ticketDialogRef.current?.close()}
              className="rounded-xl bg-[#128564] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#0e6f53]"
            >
              Đóng
            </button>
          </div>
        </div>
      </dialog>

      {/* Native Cancel Dialog */}
      <dialog
        ref={cancelDialogRef}
        aria-labelledby={cancelTitleId}
        {...({ closedby: "any" } as Record<string, string>)}
        className="app-dialog"
      >
        <form onSubmit={handleCancel} className="p-6 space-y-4">
          <h1 id={cancelTitleId} className="text-xl font-bold text-[#0b2820]">
            Xác nhận hủy đơn BK-{booking.id.toString().padStart(6, "0")}
          </h1>
          <p className="text-sm text-[#3d5a52]">
            Số chỗ trống sẽ được hoàn trả tự động về đợt khởi hành. Lưu ý đơn đã xác nhận chỉ hỗ trợ tự hủy trước 48 giờ khởi hành.
          </p>
          <div className="space-y-1.5">
            <label htmlFor={`cancel-reason-${booking.id}`} className="block text-xs font-semibold text-[#0b2820]">
              Lý do hủy đơn (tùy chọn)
            </label>
            <textarea
              id={`cancel-reason-${booking.id}`}
              rows={3}
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="VD: Thay đổi lịch trình cá nhân..."
              className="w-full rounded-xl border border-[#b8d4c8] px-3 py-2 text-sm text-[#0b2820]"
            />
          </div>
          {error && <p role="alert" className="text-xs font-semibold text-[#b9321e]">{error}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              autoFocus
              onClick={() => cancelDialogRef.current?.close()}
              className="rounded-xl border border-[#d6e6df] px-4 py-2.5 text-sm font-semibold text-[#0b2820] hover:bg-[#edf6f1]"
            >
              Giữ lại đơn
            </button>
            <button
              type="submit"
              disabled={busy}
              className="rounded-xl bg-[#b9321e] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#992716] disabled:opacity-60"
            >
              {busy ? "Đang hủy..." : "Xác nhận hủy"}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
