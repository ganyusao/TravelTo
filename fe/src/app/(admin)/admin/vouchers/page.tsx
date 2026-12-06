import { auth } from "@/auth";
import { getAdminVouchers } from "@/lib/api/private";
import { redirect } from "next/navigation";
import { VoucherManager } from "./voucher-manager";

export default async function AdminVouchersPage() {
  const session = await auth();
  if (!session?.backendAccessToken || session.user?.role !== "ADMIN") {
    redirect("/");
  }

  const vouchers = await getAdminVouchers(session.backendAccessToken).catch(() => []);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold text-[#128564]">Khuyến mãi & Ưu đãi</p>
        <h2 className="mt-1 text-3xl font-extrabold text-[#0b2820]">
          Quản lý mã giảm giá ({vouchers.length})
        </h2>
        <p className="mt-1 text-sm text-[#3d5a52]">
          Tạo mã khuyến mãi theo phần trăm hoặc số tiền cố định áp dụng trực tiếp tại bước thanh toán.
        </p>
      </div>

      <VoucherManager initialVouchers={vouchers} token={session.backendAccessToken} />
    </div>
  );
}
