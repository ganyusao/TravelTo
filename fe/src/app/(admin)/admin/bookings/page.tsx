import Link from "next/link";
import { auth } from "@/auth";
import { updateBookingStatusAction } from "@/app/(admin)/admin/bookings/actions";
import { getAdminBookings } from "@/lib/api/private";
import { ApiHttpError } from "@/lib/api/client";
import { formatCurrencyVnd, formatDateVi } from "@/lib/format";
import { redirect } from "next/navigation";
import { ExportCsvButton } from "./export-csv-button";

interface AdminBookingsPageProps {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

function pickStr(v: string | string[] | undefined): string {
  return typeof v === "string" ? v.trim() : "";
}

const STATUS_TABS = [
  { id: "ALL", label: "Tất cả" },
  { id: "PENDING", label: "Chờ xác nhận" },
  { id: "CONFIRMED", label: "Đã xác nhận" },
  { id: "COMPLETED", label: "Hoàn thành" },
  { id: "CANCELLED", label: "Đã hủy" },
];

export default async function AdminBookingsPage({ searchParams }: AdminBookingsPageProps) {
  const session = await auth();
  if (!session?.backendAccessToken || session.user?.role !== "ADMIN") {
    redirect("/");
  }

  const resolved = searchParams ? await searchParams : {};
  const statusFilter = pickStr(resolved.status) || "ALL";
  const q = pickStr(resolved.q);
  const updated = pickStr(resolved.updated) === "1";
  const errorParam = pickStr(resolved.error);

  const bookings = await getAdminBookings(session.backendAccessToken, {
    status: statusFilter,
    q: q || undefined,
  }).catch((error) => {
    if (error instanceof ApiHttpError && (error.status === 401 || error.status === 403)) {
      redirect("/login?reason=session-expired");
    }
    throw error;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-[#128564]">Quản lý đơn hàng</p>
          <h2 className="mt-1 text-3xl font-extrabold text-[#0b2820]">Danh sách Booking ({bookings.length})</h2>
        </div>
        <ExportCsvButton bookings={bookings} />
      </div>

      {updated && (
        <div role="status" className="rounded-xl border border-[#128564]/30 bg-[#edf6f1] px-4 py-3 text-sm font-semibold text-[#0b2820]">
          Đã cập nhật trạng thái đơn hàng và gửi thông báo cho khách hàng.
        </div>
      )}
      {errorParam && (
        <div role="alert" className="rounded-xl border border-[#f2c0b4] bg-[#fff5f2] px-4 py-3 text-sm font-semibold text-[#9e2b14]">
          {decodeURIComponent(errorParam)}
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e3efe9] bg-[#f7faf8] p-3.5">
        <div className="flex flex-wrap gap-1.5">
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.id;
            const sp = new URLSearchParams();
            if (tab.id !== "ALL") sp.set("status", tab.id);
            if (q) sp.set("q", q);
            const href = sp.toString() ? `/admin/bookings?${sp.toString()}` : "/admin/bookings";
            return (
              <Link
                key={tab.id}
                href={href}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  active ? "bg-[#128564] text-white" : "bg-white text-[#3d5a52] hover:text-[#0b2820]"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </div>

        <form method="GET" action="/admin/bookings" className="flex items-center gap-2">
          {statusFilter !== "ALL" && <input type="hidden" name="status" value={statusFilter} />}
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Tìm mã đơn, tên khách, SĐT..."
            className="min-h-10 w-56 rounded-xl border border-[#b8d4c8] bg-white px-3 text-sm text-[#0b2820]"
          />
          <button
            type="submit"
            className="min-h-10 rounded-xl bg-[#128564] px-4 text-xs font-bold text-white hover:bg-[#0e6f53]"
          >
            Tìm
          </button>
        </form>
      </div>

      {bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#b8d4c8] bg-[#f7faf8] p-8 text-center text-sm text-[#3d5a52]">
          Không tìm thấy đơn đặt chỗ nào phù hợp bộ lọc hiện tại.
        </div>
      ) : (
        <div className="space-y-3.5">
          {bookings.map((booking) => (
            <article key={booking.id} className="rounded-2xl border border-[#d6e6df] bg-[#fafdfb] p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="space-y-1.5 text-sm text-[#3d5a52]">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-extrabold text-[#128564]">
                      BK-{String(booking.id).padStart(6, "0")}
                    </span>
                    <span className="rounded-md bg-[#edf6f1] px-2 py-0.5 text-xs font-semibold text-[#0b2820]">
                      {booking.paymentMethod || "VNPAY"}
                    </span>
                    {booking.voucherCode && (
                      <span className="rounded-md bg-[#fff8e6] px-2 py-0.5 font-mono text-xs font-bold text-[#8a5d00]">
                        Voucher: {booking.voucherCode} (−{formatCurrencyVnd(booking.discountAmount || 0)})
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg font-bold text-[#0b2820]">{booking.tourTitle}</h3>
                  <p>
                    Khách hàng: <strong className="text-[#0b2820]">{booking.contactName || booking.customerName}</strong> ({booking.customerEmail})
                    {booking.contactPhone ? ` · SĐT: ${booking.contactPhone}` : ""}
                  </p>
                  <p>
                    Khởi hành: <strong className="text-[#0b2820]">{formatDateVi(booking.travelDate)}</strong> ·{" "}
                    <strong className="text-[#0b2820]">{booking.guests} chỗ</strong> · Tổng tiền:{" "}
                    <strong className="font-mono text-[#b54315]">{formatCurrencyVnd(booking.totalPrice)}</strong>
                  </p>
                  {booking.contactNotes && (
                    <p className="text-xs italic">Ghi chú: {booking.contactNotes}</p>
                  )}
                  {booking.cancelReason && (
                    <p className="text-xs font-semibold text-[#b9321e]">Lý do hủy: {booking.cancelReason}</p>
                  )}
                </div>

                <form action={updateBookingStatusAction} className="flex shrink-0 items-end gap-2">
                  <input type="hidden" name="bookingId" value={booking.id} />
                  <div className="space-y-1">
                    <label htmlFor={`status-${booking.id}`} className="block text-xs font-bold text-[#3d5a52]">
                      Trạng thái
                    </label>
                    <select
                      id={`status-${booking.id}`}
                      name="status"
                      defaultValue={booking.status}
                      className="min-h-10 rounded-xl border border-[#b8d4c8] bg-white px-3 py-2 text-sm font-semibold text-[#0b2820]"
                    >
                      <option value="PENDING">PENDING (Chờ duyệt)</option>
                      <option value="CONFIRMED">CONFIRMED (Đã xác nhận)</option>
                      <option value="COMPLETED">COMPLETED (Hoàn thành)</option>
                      <option value="CANCELLED">CANCELLED (Đã hủy)</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="min-h-10 rounded-xl bg-[#128564] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#0e6f53]"
                  >
                    Lưu
                  </button>
                </form>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
