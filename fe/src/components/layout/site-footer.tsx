import Link from "next/link";
import { Mail, Phone, MapPin } from "lucide-react";
import { NewsletterForm } from "./newsletter-form";

export function SiteFooter() {
  return (
    <footer className="deferred-section mt-16 border-t border-[#d6e6df] bg-[#edf6f1] pt-14 pb-8 text-[#0b2820]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 md:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-2 text-2xl font-extrabold tracking-tight text-[#0b2820]">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#128564] text-sm font-black text-white">
                T
              </span>
              <span>
                Travel<span className="text-[#128564]">To</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-[#3d5a52]">
              Nền tảng khám phá và đặt tour du lịch Việt Nam trực tuyến với lịch khởi hành minh bạch, thanh toán an toàn và tư vấn lịch trình 24/7.
            </p>
          </div>

          <div>
            <h2 className="mb-4 text-base font-bold text-[#0b2820]">Khám phá</h2>
            <ul className="space-y-2.5 text-sm font-medium text-[#3d5a52]">
              <li>
                <Link href="/tours" className="transition hover:text-[#128564]">
                  Danh sách tour mở bán
                </Link>
              </li>
              <li>
                <Link href="/destinations/sa-pa" className="transition hover:text-[#128564]">
                  Cẩm nang Sa Pa
                </Link>
              </li>
              <li>
                <Link href="/destinations/vinh-ha-long" className="transition hover:text-[#128564]">
                  Cẩm nang Vịnh Hạ Long
                </Link>
              </li>
              <li>
                <Link href="/destinations/phu-quoc" className="transition hover:text-[#128564]">
                  Cẩm nang Phú Quốc
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="mb-4 text-base font-bold text-[#0b2820]">Liên hệ hỗ trợ</h2>
            <ul className="space-y-3 text-sm text-[#3d5a52]">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#128564]" aria-hidden="true" />
                <span>Tầng 8, Tòa nhà TravelTo, Quận Cầu Giấy, Hà Nội</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#128564]" aria-hidden="true" />
                <a href="tel:19006868" className="font-semibold text-[#0b2820] hover:text-[#128564]">
                  1900 6868 (08:00 – 22:00)
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#128564]" aria-hidden="true" />
                <a href="mailto:support@travelto.vn" className="font-medium text-[#128564] hover:underline">
                  support@travelto.vn
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="mb-4 text-base font-bold text-[#0b2820]">Nhận mã ưu đãi</h2>
            <p className="mb-3 text-sm text-[#3d5a52]">
              Cập nhật lịch khởi hành sớm và mã giảm giá trực tiếp về hộp thư của bạn.
            </p>
            <NewsletterForm />
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#d6e6df] pt-6 text-sm text-[#3d5a52] md:flex-row">
          <p>© 2026 TravelTo Việt Nam. Bảo lưu mọi quyền.</p>
          <div className="flex flex-wrap justify-center gap-6 font-medium">
            <Link href="/tours" className="transition hover:text-[#128564]">
              Đặt tour ngay
            </Link>
            <Link href="/bookings" prefetch={false} className="transition hover:text-[#128564]">
              Tra cứu đơn hàng
            </Link>
            <Link href="/login" className="transition hover:text-[#128564]">
              Tài khoản
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
