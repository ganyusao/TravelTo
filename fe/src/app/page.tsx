import Link from "next/link";
import { ShieldCheck, CalendarCheck2, Headphones, TicketPercent, ArrowRight } from "lucide-react";
import { HeroBanner } from "@/components/home/hero-banner";
import { SectionTitle } from "@/components/shared/section-title";
import { SiteShell } from "@/components/layout/site-shell";
import { TourCard } from "@/components/tours/tour-card";
import { DestinationsSection } from "@/components/home/destinations-section";
import { getActiveVouchers, getHighlights } from "@/lib/api/public";
import { formatCurrencyVnd } from "@/lib/format";

export const dynamic = "force-dynamic";

const VALUE_PILLARS = [
  {
    icon: CalendarCheck2,
    title: "Lịch khởi hành minh bạch",
    desc: "Cập nhật chính xác số chỗ trống theo từng đợt khởi hành và xác nhận tức thì.",
  },
  {
    icon: ShieldCheck,
    title: "Thanh toán đa dạng & bảo mật",
    desc: "Hỗ trợ cổng VNPay, chuyển khoản ngân hàng hoặc thanh toán tại văn phòng.",
  },
  {
    icon: Headphones,
    title: "Trợ lý AI & hỗ trợ 24/7",
    desc: "Gợi ý lịch trình thông minh theo ngân sách và hỗ trợ đổi/hủy linh hoạt.",
  },
];

export default async function HomePage() {
  const [highlights, vouchers] = await Promise.all([
    getHighlights(),
    getActiveVouchers(),
  ]);

  return (
    <SiteShell>
      <div className="space-y-14 md:space-y-20">
        <HeroBanner />

        {/* Active Vouchers Strip */}
        {vouchers.length > 0 && (
          <section aria-label="Ưu đãi đang áp dụng" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-lg font-bold text-[#0b2820]">
                <TicketPercent className="h-5 w-5 text-[#b54315]" aria-hidden="true" />
                Mã ưu đãi đặt tour đang mở
              </h2>
              <Link href="/tours" className="text-sm font-semibold text-[#128564] hover:underline">
                Dùng ngay khi đặt tour
              </Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {vouchers.slice(0, 3).map((v) => (
                <div
                  key={v.id}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-dashed border-[#128564]/40 bg-white p-4"
                >
                  <div className="min-w-0">
                    <span className="inline-block rounded-lg bg-[#edf6f1] px-2.5 py-1 font-mono text-sm font-bold text-[#128564]">
                      {v.code}
                    </span>
                    <p className="mt-1.5 line-clamp-2 text-xs text-[#3d5a52]">{v.description}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-mono text-base font-bold text-[#b54315]">
                      {v.discountType === "PERCENT"
                        ? `-${v.discountValue}%`
                        : `-${formatCurrencyVnd(v.discountValue)}`}
                    </p>
                    <p className="text-[11px] text-[#3d5a52]">
                      Còn {Math.max(0, v.usageLimit - v.usedCount)} lượt
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Highlights */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionTitle
              eyebrow="Hành trình nổi bật"
              title="Tour được đặt nhiều tuần này"
              subtitle="Những lịch trình trọn gói chất lượng cao với hướng dẫn viên bản địa giàu kinh nghiệm."
            />
            <Link
              href="/tours"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#128564] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0e6f53]"
            >
              Xem tất cả tour
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {highlights.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {highlights.map((tour) => (
                <TourCard key={tour.id} tour={tour} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-[#b8d4c8] bg-white p-8 text-center text-base text-[#3d5a52]">
              Dữ liệu tour đang được cập nhật, bạn vui lòng quay lại sau ít phút nhé.
            </div>
          )}
        </section>

        {/* Destinations Guide */}
        <DestinationsSection />

        {/* Value Pillars */}
        <section className="deferred-section grid gap-4 md:grid-cols-3">
          {VALUE_PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.title}
                className="rounded-2xl border border-[#d6e6df] bg-white p-6"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#edf6f1] text-[#128564]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-[#0b2820]">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#3d5a52]">{item.desc}</p>
              </article>
            );
          })}
        </section>

        {/* Clean CTA Banner */}
        <section className="deferred-section rounded-3xl border border-[#d6e6df] bg-[#0b2820] px-6 py-8 text-white sm:px-10 md:py-10">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl space-y-2">
              <p className="text-sm font-semibold text-[#8ae6c6]">Sẵn sàng khởi hành?</p>
              <h2 className="text-2xl font-bold sm:text-3xl">
                Tạo tài khoản miễn phí để lưu tour yêu thích và quản lý vé điện tử
              </h2>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/register"
                className="rounded-xl bg-[#b54315] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#94340e]"
              >
                Đăng ký miễn phí
              </Link>
              <Link
                href="/login"
                className="rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/20"
              >
                Đăng nhập
              </Link>
            </div>
          </div>
        </section>
      </div>
    </SiteShell>
  );
}
