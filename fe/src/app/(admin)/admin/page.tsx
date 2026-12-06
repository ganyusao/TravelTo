import Link from "next/link";
import { auth } from "@/auth";
import { getDashboardStats } from "@/lib/api/private";
import { RevenueChartLazy } from "@/components/admin/revenue-chart-lazy";
import { formatCurrencyVnd, formatDateVi } from "@/lib/format";

interface AdminDashboardPageProps {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AdminDashboardPage({ searchParams }: AdminDashboardPageProps) {
  const session = await auth();
  const token = session?.backendAccessToken;
  const resolved = searchParams ? await searchParams : {};
  const months: 6 | 12 = resolved.months === "12" ? 12 : 6;

  let stats = null;
  if (token) {
    stats = await getDashboardStats(token, months).catch(() => null);
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-[#128564]">Tổng quan kinh doanh</p>
          <h2 className="mt-1 text-3xl font-extrabold text-[#0b2820]">Bảng điều khiển quản trị</h2>
        </div>

        <div className="inline-flex rounded-xl border border-[#d6e6df] bg-[#f7faf8] p-1 text-xs font-bold">
          <Link
            href="/admin?months=6"
            className={`rounded-lg px-3.5 py-1.5 transition ${
              months === 6 ? "bg-[#128564] text-white" : "text-[#3d5a52] hover:text-[#0b2820]"
            }`}
          >
            6 tháng
          </Link>
          <Link
            href="/admin?months=12"
            className={`rounded-lg px-3.5 py-1.5 transition ${
              months === 12 ? "bg-[#128564] text-white" : "text-[#3d5a52] hover:text-[#0b2820]"
            }`}
          >
            12 tháng
          </Link>
        </div>
      </div>

      {stats ? (
        <>
          {/* High-contrast KPI Cards */}
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <article className="rounded-2xl border border-[#d6e6df] bg-[#f7faf8] p-4">
              <p className="text-xs font-bold text-[#3d5a52]">Tổng doanh thu</p>
              <p className="mt-2 font-mono text-2xl font-extrabold tabular-nums text-[#128564]">
                {formatCurrencyVnd(stats.totalRevenue || 0)}
              </p>
            </article>
            <article className="rounded-2xl border border-[#d6e6df] bg-[#f7faf8] p-4">
              <p className="text-xs font-bold text-[#3d5a52]">Tổng đơn đặt tour</p>
              <p className="mt-2 font-mono text-3xl font-extrabold tabular-nums text-[#0b2820]">
                {stats.totalBookings}
              </p>
            </article>
            <article className="rounded-2xl border border-[#d6e6df] bg-[#f7faf8] p-4">
              <p className="text-xs font-bold text-[#3d5a52]">Người dùng</p>
              <p className="mt-2 font-mono text-3xl font-extrabold tabular-nums text-[#174ea6]">
                {stats.totalUsers}
              </p>
            </article>
            <article className="rounded-2xl border border-[#d6e6df] bg-[#f7faf8] p-4">
              <p className="text-xs font-bold text-[#3d5a52]">Tour hệ thống</p>
              <p className="mt-2 font-mono text-3xl font-extrabold tabular-nums text-[#b54315]">
                {stats.totalTours}
              </p>
            </article>
          </section>

          {/* Status Breakdown */}
          <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-[#f0d590] bg-[#fff8e6] p-4">
              <p className="text-xs font-bold text-[#8a5d00]">Chờ xác nhận</p>
              <p className="mt-1 font-mono text-2xl font-extrabold text-[#6b4700]">{stats.pendingBookings}</p>
            </div>
            <div className="rounded-xl border border-[#a8dac8] bg-[#edf6f1] p-4">
              <p className="text-xs font-bold text-[#128564]">Đã xác nhận</p>
              <p className="mt-1 font-mono text-2xl font-extrabold text-[#0b2820]">{stats.confirmedBookings}</p>
            </div>
            <div className="rounded-xl border border-[#bdd5f7] bg-[#ebf4ff] p-4">
              <p className="text-xs font-bold text-[#174ea6]">Hoàn thành</p>
              <p className="mt-1 font-mono text-2xl font-extrabold text-[#123c80]">{stats.completedBookings}</p>
            </div>
            <div className="rounded-xl border border-[#f3c2ba] bg-[#fff2f0] p-4">
              <p className="text-xs font-bold text-[#b9321e]">Đã hủy</p>
              <p className="mt-1 font-mono text-2xl font-extrabold text-[#8e2212]">{stats.cancelledBookings}</p>
            </div>
          </section>

          <RevenueChartLazy data={stats.monthlyRevenue || []} />

          {/* Top Tours & Recent Bookings */}
          <div className="grid gap-6 xl:grid-cols-2">
            <section className="rounded-2xl border border-[#d6e6df] bg-[#fafdfb] p-5">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-[#0b2820]">Top tour doanh thu cao</h3>
                <Link href="/admin/tours" className="text-xs font-semibold text-[#128564] hover:underline">
                  Quản lý tour
                </Link>
              </div>
              <div className="mt-4 space-y-3">
                {stats.topTours && stats.topTours.length > 0 ? (
                  stats.topTours.map((t, i) => (
                    <div
                      key={t.tourId}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#e3efe9] bg-white px-4 py-3 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-bold text-[#0b2820]">
                          {i + 1}. {t.tourTitle}
                        </p>
                        <p className="text-xs text-[#3d5a52]">
                          {t.provinceName} · {t.bookingCount} đơn
                        </p>
                      </div>
                      <span className="shrink-0 font-mono font-bold text-[#128564]">
                        {formatCurrencyVnd(t.revenue)}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-[#3d5a52]">Chưa có dữ liệu tour bán chạy.</p>
                )}
              </div>
            </section>

            <section className="rounded-2xl border border-[#d6e6df] bg-[#fafdfb] p-5">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-[#0b2820]">Booking mới nhất</h3>
                <Link href="/admin/bookings" className="text-xs font-semibold text-[#128564] hover:underline">
                  Xem tất cả
                </Link>
              </div>
              <div className="mt-4 space-y-3">
                {stats.recentBookings && stats.recentBookings.length > 0 ? (
                  stats.recentBookings.map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#e3efe9] bg-white px-4 py-3 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-bold text-[#0b2820]">
                          #{b.id} · {b.tourTitle}
                        </p>
                        <p className="text-xs text-[#3d5a52]">
                          {b.contactName || b.customerName} · {formatDateVi(b.travelDate)}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="font-mono text-xs font-bold text-[#b54315]">
                          {formatCurrencyVnd(b.totalPrice)}
                        </p>
                        <p className="text-[11px] font-semibold text-[#3d5a52]">{b.status}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-[#3d5a52]">Chưa có booking nào.</p>
                )}
              </div>
            </section>
          </div>
        </>
      ) : (
        <div className="rounded-xl border border-[#f2c0b4] bg-[#fff5f2] p-4 text-sm font-medium text-[#9e2b14]">
          Không thể tải dữ liệu thống kê. Vui lòng kiểm tra kết nối backend.
        </div>
      )}
    </div>
  );
}
