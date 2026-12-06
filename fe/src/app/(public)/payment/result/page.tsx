import Link from "next/link";
import { CheckCircle2, Clock, XCircle } from "lucide-react";

interface PaymentResultPageProps {
  searchParams: Promise<{ [key: string]: string | undefined }>;
}

export default async function PaymentResultPage({ searchParams }: PaymentResultPageProps) {
  const { status, bookingId, reason, method } = await searchParams;
  const isSuccess = status === "success";
  const isPending = status === "pending";

  return (
    <div className="mx-auto max-w-2xl py-10">
      <div className="space-y-6 rounded-3xl border border-[#d6e6df] bg-white p-8 text-center shadow-sm sm:p-10">
        <div className="flex justify-center">
          {isSuccess ? (
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#edf6f1] text-[#128564]">
              <CheckCircle2 className="h-12 w-12" aria-hidden="true" />
            </div>
          ) : isPending ? (
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#fff8e6] text-[#9b6b00]">
              <Clock className="h-12 w-12" aria-hidden="true" />
            </div>
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#fff2f0] text-[#b9321e]">
              <XCircle className="h-12 w-12" aria-hidden="true" />
            </div>
          )}
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold text-[#0b2820]">
            {isSuccess
              ? "Thanh toán thành công!"
              : isPending
                ? "Đặt giữ chỗ thành công!"
                : "Thanh toán chưa hoàn tất"}
          </h1>

          {isSuccess && (
            <p className="text-base text-[#3d5a52]">
              Đơn đặt chỗ <span className="font-mono font-bold text-[#128564]">BK-{String(bookingId || "").padStart(6, "0")}</span> đã được xác nhận. Vé điện tử đã sẵn sàng trong mục Đơn đặt chỗ.
            </p>
          )}

          {isPending && (
            <div className="space-y-3 text-base text-[#3d5a52]">
              <p>
                Mã đặt chỗ của bạn là{" "}
                <span className="font-mono font-bold text-[#128564]">
                  BK-{String(bookingId || "").padStart(6, "0")}
                </span>
                .
              </p>
              {method === "BANK_TRANSFER" ? (
                <div className="mx-auto max-w-md rounded-2xl border border-[#d6e6df] bg-[#f7faf8] p-4 text-left text-sm">
                  <p className="font-bold text-[#0b2820]">Thông tin chuyển khoản:</p>
                  <p className="mt-1">Ngân hàng: <strong>Vietcombank — CN Hà Nội</strong></p>
                  <p>Số tài khoản: <strong className="font-mono">0011 0045 88999</strong></p>
                  <p>Chủ TK: <strong>CONG TY DU LICH TRAVELTO</strong></p>
                  <p>Nội dung: <strong className="font-mono text-[#b54315]">TRAVELTO BK{bookingId}</strong></p>
                </div>
              ) : (
                <p className="text-sm">
                  Vui lòng hoàn tất thanh toán tại văn phòng TravelTo (Tầng 8, Tòa nhà TravelTo, Cầu Giấy, Hà Nội) trong vòng 24 giờ.
                </p>
              )}
            </div>
          )}

          {!isSuccess && !isPending && (
            <p className="text-base text-[#b9321e]">
              Giao dịch qua VNPay đã bị hủy hoặc chưa thành công ({reason || "không xác định"}). Bạn có thể thử thanh toán lại trong mục Đơn đặt chỗ.
            </p>
          )}
        </div>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/bookings"
            className="rounded-xl bg-[#128564] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#0e6f53]"
          >
            Xem đơn đặt chỗ
          </Link>
          <Link
            href="/tours"
            className="rounded-xl border border-[#d6e6df] bg-white px-6 py-3 text-sm font-bold text-[#0b2820] transition hover:bg-[#edf6f1]"
          >
            Khám phá thêm tour
          </Link>
        </div>
      </div>
    </div>
  );
}
