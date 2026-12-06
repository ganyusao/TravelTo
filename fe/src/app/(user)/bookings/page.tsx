import { auth } from "@/auth";
import { getMyBookings } from "@/lib/api/private";
import { ApiHttpError } from "@/lib/api/client";
import { formatCurrencyVnd, formatDateVi } from "@/lib/format";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Calendar, MapPin, Ticket, Users } from "lucide-react";
import { BookingStatus } from "@/types/travel";
import { BookingCardActions } from "./booking-card-actions";

interface BookingsPageProps {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

const TABS = [
  { id: "all", label: "Tất cả" },
  { id: "PENDING", label: "Chờ xác nhận" },
  { id: "CONFIRMED", label: "Đã xác nhận" },
  { id: "COMPLETED", label: "Hoàn thành" },
  { id: "CANCELLED", label: "Đã hủy" },
];

function getStatusConfig(status: BookingStatus) {
  switch (status) {
    case "PENDING":
      return { label: "Chờ xác nhận", color: "bg-[#fff8e6] text-[#8a5d00] border-[#f0d590]" };
    case "CONFIRMED":
      return { label: "Đã xác nhận", color: "bg-[#edf6f1] text-[#128564] border-[#a8dac8]" };
    case "COMPLETED":
      return { label: "Hoàn thành", color: "bg-[#ebf4ff] text-[#174ea6] border-[#bdd5f7]" };
    case "CANCELLED":
      return { label: "Đã hủy", color: "bg-[#fff2f0] text-[#b9321e] border-[#f3c2ba]" };
  }
}

export default async function BookingsPage({ searchParams }: BookingsPageProps) {
  const session = await auth();
  if (!session?.backendAccessToken) {
    redirect("/login");
  }
  const token = session.backendAccessToken;

  const resolvedSearchParams = searchParams ? await searchParams : {};
  const currentTab = typeof resolvedSearchParams.tab === "string" ? resolvedSearchParams.tab : "all";

  const bookings = await getMyBookings(session.backendAccessToken).catch((error) => {
    if (error instanceof ApiHttpError && (error.status === 401 || error.status === 403)) {
      redirect("/login?reason=session-expired");
    }
    throw error;
  });

  const sortedBookings = [...bookings].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  const filteredBookings = sortedBookings.filter((booking) =>
    currentTab === "all" ? true : booking.status === currentTab,
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold text-[#0b2820]">Đơn đặt chỗ của tôi</h1>
        <p className="mt-1 text-sm text-[#3d5a52]">
          Tra cứu vé điện tử, thanh toán lại đơn chờ hoặc quản lý lịch khởi hành của bạn.
        </p>
      </div>

      <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-b border-[#d6e6df]">
        {TABS.map((tab) => {
          const isActive = currentTab === tab.id;
          const count =
            tab.id === "all"
              ? sortedBookings.length
              : sortedBookings.filter((b) => b.status === tab.id).length;
          return (
            <Link
              key={tab.id}
              href={`/bookings?tab=${tab.id}`}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap border-b-2 px-4 py-3 text-sm font-semibold transition ${
                isActive
                  ? "border-[#128564] text-[#128564]"
                  : "border-transparent text-[#3d5a52] hover:text-[#0b2820]"
              }`}
            >
              {tab.label}
              <span className="rounded-full bg-[#edf6f1] px-2 py-0.5 font-mono text-xs text-[#0b2820]">
                {count}
              </span>
            </Link>
          );
        })}
      </div>

      {filteredBookings.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#b8d4c8] bg-white px-6 py-14 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#edf6f1] text-[#128564]">
            <Ticket className="h-7 w-7" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-bold text-[#0b2820]">Chưa có đơn đặt chỗ nào</h2>
          <p className="mt-1 max-w-md text-sm text-[#3d5a52]">
            {currentTab === "all"
              ? "Khám phá các tour Việt Nam nổi bật và đặt chỗ đầu tiên cùng TravelTo."
              : "Không có đơn nào thuộc trạng thái này."}
          </p>
          {currentTab === "all" && (
            <Link
              href="/tours"
              className="mt-5 rounded-xl bg-[#128564] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#0e6f53]"
            >
              Khám phá tour ngay
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking) => {
            const statusConfig = getStatusConfig(booking.status);
            return (
              <article
                key={booking.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#d6e6df] bg-white md:flex-row"
              >
                {/* Ticket Stub */}
                <div className="flex flex-col justify-between gap-3 border-b border-dashed border-[#d6e6df] bg-[#f7faf8] p-5 md:w-56 md:border-b-0 md:border-r">
                  <span
                    className={`inline-flex w-fit items-center rounded-lg border px-2.5 py-1 text-xs font-bold ${statusConfig.color}`}
                  >
                    {statusConfig.label}
                  </span>
                  <div>
                    <p className="text-xs text-[#3d5a52]">Mã đặt chỗ</p>
                    <p className="font-mono text-lg font-extrabold text-[#0b2820]">
                      BK-{booking.id.toString().padStart(6, "0")}
                    </p>
                  </div>
                  <div className="text-xs text-[#3d5a52]">
                    <p>Đặt ngày: {formatDateVi(booking.createdAt)}</p>
                    {booking.voucherCode && (
                      <p className="mt-0.5 font-mono font-semibold text-[#128564]">
                        Voucher: {booking.voucherCode}
                      </p>
                    )}
                  </div>
                </div>

                {/* Main Content */}
                <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                  <div>
                    <h2 className="text-xl font-bold text-[#0b2820]">{booking.tourTitle}</h2>
                    <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#128564]">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      {booking.provinceName}
                    </p>

                    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                      <div className="rounded-xl bg-[#f7faf8] p-3">
                        <p className="flex items-center gap-1 text-xs text-[#3d5a52]">
                          <Calendar className="h-3.5 w-3.5 text-[#128564]" aria-hidden="true" />
                          Khởi hành
                        </p>
                        <p className="mt-0.5 text-sm font-bold text-[#0b2820]">
                          {formatDateVi(booking.travelDate)}
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#f7faf8] p-3">
                        <p className="flex items-center gap-1 text-xs text-[#3d5a52]">
                          <Users className="h-3.5 w-3.5 text-[#128564]" aria-hidden="true" />
                          Hành khách
                        </p>
                        <p className="mt-0.5 text-sm font-bold text-[#0b2820]">{booking.guests} khách</p>
                      </div>
                      <div className="col-span-2 rounded-xl bg-[#fff7f2] p-3 sm:col-span-1">
                        <p className="text-xs text-[#7d3414]">Tổng thanh toán</p>
                        <p className="mt-0.5 font-mono text-base font-extrabold tabular-nums text-[#b54315]">
                          {formatCurrencyVnd(booking.totalPrice)}
                        </p>
                      </div>
                    </div>

                    {booking.cancelReason && (
                      <p className="mt-3 rounded-lg bg-[#fff2f0] px-3 py-2 text-xs text-[#9e2b14]">
                        <strong>Lý do hủy:</strong> {booking.cancelReason}
                      </p>
                    )}
                  </div>

                  <div className="border-t border-[#edf6f1] pt-4">
                    <BookingCardActions booking={booking} token={token} />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
