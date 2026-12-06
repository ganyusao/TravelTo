import Image from "next/image";
import Link from "next/link";
import { Compass, MapPin, Search, Sparkles } from "lucide-react";
import { VIETNAM_PROVINCES } from "@/lib/data/provinces";

const QUICK_DESTINATIONS = [
  { label: "Hà Nội", query: "Hà Nội" },
  { label: "Hạ Long", query: "Quảng Ninh" },
  { label: "Đà Nẵng", query: "Đà Nẵng" },
  { label: "Đà Lạt", query: "Lâm Đồng" },
  { label: "Phú Quốc", query: "Kiên Giang" },
];

export function HeroBanner() {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-[#d6e6df] bg-[#0b2820] text-white">
      <div className="grid lg:grid-cols-12">
        {/* Left editorial content */}
        <div className="relative z-10 flex flex-col justify-center space-y-6 p-6 sm:p-10 lg:col-span-7 lg:p-12">
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-[#c6f3e3]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Du lịch Việt Nam trọn gói · Đặt chỗ tức thì
          </div>

          <h1 className="text-3xl font-extrabold leading-[1.15] tracking-tight text-white sm:text-5xl lg:text-[3.25rem]">
            Chạm vào những cung đường đẹp nhất Việt Nam
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-[#d4eae2] sm:text-lg">
            Chọn hành trình theo tỉnh thành, xem lịch khởi hành theo từng ngày và thanh toán minh bạch không phí ẩn.
          </p>

          {/* Embedded Quick Search Landmark */}
          <search>
            <form
              action="/tours"
              method="GET"
              className="rounded-2xl bg-white p-2.5 text-[#0b2820] shadow-[0_18px_40px_rgba(0,0,0,0.22)]"
            >
              <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
                <div className="flex flex-col px-2 py-1">
                  <label htmlFor="hero-q" className="text-xs font-semibold text-[#3d5a52]">
                    Tìm điểm đến hoặc tên tour
                  </label>
                  <input
                    id="hero-q"
                    name="q"
                    type="search"
                    placeholder="VD: Hạ Long, Đà Lạt, Phú Quốc..."
                    className="mt-0.5 w-full bg-transparent text-sm font-medium text-[#0b2820] placeholder:text-[#57756c] focus:outline-none"
                  />
                </div>

                <div className="flex flex-col border-t border-[#e5f0eb] px-2 pt-2 sm:border-l sm:border-t-0 sm:pl-3 sm:pt-1">
                  <label htmlFor="hero-departure" className="text-xs font-semibold text-[#3d5a52]">
                    Khởi hành từ
                  </label>
                  <select
                    id="hero-departure"
                    name="departure"
                    defaultValue=""
                    className="mt-0.5 w-full bg-transparent text-sm font-medium text-[#0b2820] focus:outline-none"
                  >
                    <option value="">Tất cả điểm đi</option>
                    {VIETNAM_PROVINCES.slice(0, 12).map((p) => (
                      <option key={p.code} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#b54315] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#94340e]"
                >
                  <Search className="h-4 w-4" aria-hidden="true" />
                  Tìm tour
                </button>
              </div>
            </form>
          </search>

          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
            <span className="font-medium text-[#b9dfd2]">Gợi ý nhanh:</span>
            {QUICK_DESTINATIONS.map((item) => (
              <Link
                key={item.label}
                href={`/tours?destination=${encodeURIComponent(item.query)}`}
                className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 font-medium text-white transition hover:bg-white/20"
              >
                <MapPin className="h-3 w-3 text-[#7ce2be]" aria-hidden="true" />
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Right LCP Hero Visual */}
        <div className="relative min-h-64 sm:min-h-80 lg:col-span-5 lg:min-h-[460px]">
          <Image
            src="/destinations/halong.webp"
            alt="Toàn cảnh Vịnh Hạ Long với làn nước ngọc bích và đảo đá vôi"
            fill
            priority
            fetchPriority="high"
            quality={70}
            sizes="(max-width: 640px) 92vw, (max-width: 1024px) 96vw, 42vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b2820] via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#0b2820] lg:via-[#0b2820]/20 lg:to-transparent" />
          <div className="absolute bottom-4 right-4 left-4 flex items-center justify-between gap-3 rounded-2xl border border-white/20 bg-[#0b2820]/80 p-3.5 backdrop-blur-md lg:left-auto lg:w-72">
            <div>
              <p className="text-xs font-medium text-[#b9dfd2]">Điểm đến nổi bật</p>
              <p className="text-sm font-bold text-white">Vịnh Hạ Long · Di sản UNESCO</p>
            </div>
            <Link
              href="/tours?destination=Qu%E1%BA%A3ng%20Ninh"
              className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-white px-3 py-2 text-xs font-bold text-[#0b2820] transition hover:bg-[#edf6f1]"
            >
              <Compass className="h-3.5 w-3.5 text-[#128564]" aria-hidden="true" />
              Xem tour
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
