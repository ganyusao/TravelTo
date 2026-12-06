"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  CheckCircle2,
  CreditCard,
  Landmark,
  ShieldCheck,
  Tag,
  X,
} from "lucide-react";
import { formatCurrencyVnd, formatDateVi } from "@/lib/format";
import { createDirectBooking, submitOrder } from "@/lib/api/private";
import { validateVoucher } from "@/lib/api/public";
import { PaymentMethod, VoucherDto } from "@/types/travel";

interface CheckoutFormProps {
  tourId: number;
  departureId: number;
  pricePerGuest: number;
  slotsAvailable: number;
  departureDate: string;
  tourTitle: string;
  token: string;
  initialName: string;
  initialPhone: string;
  activeVouchers: VoucherDto[];
}

export function CheckoutForm(props: CheckoutFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [adultGuests, setAdultGuests] = useState(1);
  const [childGuests, setChildGuests] = useState(0);
  const [toddlerGuests, setToddlerGuests] = useState(0);
  const [infantGuests, setInfantGuests] = useState(0);

  const [contactName, setContactName] = useState(props.initialName);
  const [contactPhone, setContactPhone] = useState(props.initialPhone);
  const [contactNotes, setContactNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("VNPAY");
  const [agreeTerms, setAgreeTerms] = useState(true);

  const [voucherInput, setVoucherInput] = useState("");
  const [appliedVoucher, setAppliedVoucher] = useState<{ code: string; discount: number } | null>(null);
  const [voucherStatus, setVoucherStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [checkingVoucher, setCheckingVoucher] = useState(false);

  const [errorMsg, setErrorMsg] = useState("");

  const adultPrice = props.pricePerGuest;
  const childPrice = Math.round(props.pricePerGuest * 0.75);
  const toddlerPrice = Math.round(props.pricePerGuest * 0.5);

  const subtotal = adultGuests * adultPrice + childGuests * childPrice + toddlerGuests * toddlerPrice;
  const totalSlots = adultGuests + childGuests + toddlerGuests;
  const discountAmount = appliedVoucher ? Math.min(appliedVoucher.discount, subtotal) : 0;
  const finalTotal = Math.max(0, subtotal - discountAmount);

  const applyVoucherCode = async (rawCode: string) => {
    const code = rawCode.trim().toUpperCase();
    if (!code) return;
    setCheckingVoucher(true);
    setVoucherStatus(null);
    try {
      const res = await validateVoucher(code, subtotal);
      if (res.valid) {
        setAppliedVoucher({ code: res.code, discount: res.discountAmount });
        setVoucherInput(res.code);
        setVoucherStatus({
          type: "ok",
          text: `Đã áp dụng ${res.code}: giảm ${formatCurrencyVnd(res.discountAmount)}`,
        });
      } else {
        setAppliedVoucher(null);
        setVoucherStatus({ type: "err", text: res.message });
      }
    } catch {
      setVoucherStatus({ type: "err", text: "Không thể kiểm tra mã giảm giá lúc này." });
    } finally {
      setCheckingVoucher(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (totalSlots < 1) {
      setErrorMsg("Cần ít nhất 1 hành khách.");
      return;
    }
    if (totalSlots > props.slotsAvailable) {
      setErrorMsg(`Số khách (${totalSlots}) vượt quá số chỗ còn trống (${props.slotsAvailable}).`);
      return;
    }
    if (!contactName.trim() || !contactPhone.trim()) {
      setErrorMsg("Vui lòng điền đầy đủ họ tên và số điện thoại liên hệ.");
      return;
    }
    if (!agreeTerms) {
      setErrorMsg("Vui lòng xác nhận đồng ý với chính sách đặt và hủy tour.");
      return;
    }

    startTransition(async () => {
      try {
        const payload = {
          tourId: props.tourId,
          departureId: props.departureId,
          adultGuests,
          childGuests,
          toddlerGuests,
          infantGuests,
          contactName: contactName.trim(),
          contactPhone: contactPhone.trim(),
          contactNotes: contactNotes.trim(),
          voucherCode: appliedVoucher?.code,
          paymentMethod,
        };

        if (paymentMethod === "VNPAY") {
          const res = await submitOrder(props.token, payload);
          if (res.paymentUrl) {
            window.location.href = res.paymentUrl;
          } else {
            setErrorMsg("Không thể khởi tạo cổng VNPay. Bạn có thể chọn chuyển khoản ngân hàng.");
          }
        } else {
          const booking = await createDirectBooking(props.token, payload);
          router.push(`/payment/result?status=pending&bookingId=${booking.id}&method=${paymentMethod}`);
        }
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : "Đặt tour thất bại, vui lòng thử lại.");
      }
    });
  };

  const GuestCounter = ({
    label,
    sub,
    priceText,
    value,
    min,
    max,
    onChange,
  }: {
    label: string;
    sub: string;
    priceText: string;
    value: number;
    min: number;
    max: number;
    onChange: (next: number) => void;
  }) => (
    <div className="flex items-center justify-between gap-4 border-b border-[#edf6f1] pb-4 last:border-0 last:pb-0">
      <div>
        <p className="font-semibold text-[#0b2820]">{label}</p>
        <p className="text-xs text-[#3d5a52]">{sub}</p>
        <p className="mt-0.5 font-mono text-sm font-bold text-[#b54315]">{priceText}</p>
      </div>
      <div className="flex items-center gap-3 rounded-full border border-[#d6e6df] bg-[#f7faf8] p-1">
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          aria-label={`Giảm số ${label}`}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#d6e6df] bg-white text-lg font-bold text-[#0b2820] transition hover:bg-[#edf6f1] disabled:opacity-40"
        >
          −
        </button>
        <span className="w-7 text-center font-mono text-base font-bold text-[#0b2820]">{value}</span>
        <button
          type="button"
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          aria-label={`Tăng số ${label}`}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-[#128564] text-lg font-bold text-white transition hover:bg-[#0e6f53] disabled:opacity-40"
        >
          +
        </button>
      </div>
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="grid items-start gap-6 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-8">
        {errorMsg && (
          <div role="alert" className="rounded-2xl border border-[#f2c0b4] bg-[#fff5f2] px-4 py-3 text-sm font-semibold text-[#9e2b14]">
            {errorMsg}
          </div>
        )}

        {/* Contact Info */}
        <section className="rounded-2xl border border-[#d6e6df] bg-white p-5 sm:p-7">
          <h2 className="text-xl font-bold text-[#0b2820]">1. Thông tin liên hệ</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="contactName" className="block text-sm font-semibold text-[#0b2820]">
                Họ và tên <span className="text-[#b54315]">*</span>
              </label>
              <input
                id="contactName"
                name="contactName"
                autoComplete="name"
                required
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                className="min-h-12 w-full rounded-xl border border-[#b8d4c8] bg-white px-4 py-2.5 text-sm text-[#0b2820] focus:border-[#128564]"
                placeholder="Nguyễn Văn A"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="contactPhone" className="block text-sm font-semibold text-[#0b2820]">
                Số điện thoại <span className="text-[#b54315]">*</span>
              </label>
              <input
                id="contactPhone"
                name="contactPhone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                required
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                className="min-h-12 w-full rounded-xl border border-[#b8d4c8] bg-white px-4 py-2.5 text-sm text-[#0b2820] focus:border-[#128564]"
                placeholder="0987 654 321"
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <label htmlFor="contactNotes" className="block text-sm font-semibold text-[#0b2820]">
                Yêu cầu đặc biệt (tùy chọn)
              </label>
              <textarea
                id="contactNotes"
                name="contactNotes"
                rows={3}
                value={contactNotes}
                onChange={(e) => setContactNotes(e.target.value)}
                className="w-full rounded-xl border border-[#b8d4c8] bg-white px-4 py-2.5 text-sm text-[#0b2820] focus:border-[#128564]"
                placeholder="Yêu cầu ăn chay, đón tại khách sạn, ghép phòng..."
              />
            </div>
          </div>
        </section>

        {/* Passengers */}
        <section className="rounded-2xl border border-[#d6e6df] bg-white p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-bold text-[#0b2820]">2. Số lượng hành khách</h2>
            <span className="rounded-lg bg-[#edf6f1] px-3 py-1 text-xs font-bold text-[#128564]">
              Còn {props.slotsAvailable} chỗ trống
            </span>
          </div>
          <div className="mt-5 space-y-4">
            <GuestCounter
              label="Người lớn"
              sub="Từ 12 tuổi trở lên"
              priceText={formatCurrencyVnd(adultPrice)}
              value={adultGuests}
              min={1}
              max={props.slotsAvailable - totalSlots + adultGuests}
              onChange={(v) => {
                setAdultGuests(v);
                setAppliedVoucher(null);
              }}
            />
            <GuestCounter
              label="Trẻ em"
              sub="Từ 5 đến 11 tuổi (75% giá vé)"
              priceText={formatCurrencyVnd(childPrice)}
              value={childGuests}
              min={0}
              max={props.slotsAvailable - totalSlots + childGuests}
              onChange={(v) => {
                setChildGuests(v);
                setAppliedVoucher(null);
              }}
            />
            <GuestCounter
              label="Trẻ nhỏ"
              sub="Từ 2 đến 4 tuổi (50% giá vé)"
              priceText={formatCurrencyVnd(toddlerPrice)}
              value={toddlerGuests}
              min={0}
              max={props.slotsAvailable - totalSlots + toddlerGuests}
              onChange={(v) => {
                setToddlerGuests(v);
                setAppliedVoucher(null);
              }}
            />
            <GuestCounter
              label="Em bé"
              sub="Dưới 2 tuổi (ngồi cùng người lớn)"
              priceText="Miễn phí"
              value={infantGuests}
              min={0}
              max={5}
              onChange={setInfantGuests}
            />
          </div>
        </section>

        {/* Voucher & Payment Method */}
        <section className="rounded-2xl border border-[#d6e6df] bg-white p-5 sm:p-7 space-y-6">
          <div>
            <h2 className="text-xl font-bold text-[#0b2820]">3. Mã ưu đãi & Thanh toán</h2>

            <div className="mt-4 space-y-3">
              <label htmlFor="voucher-code" className="block text-sm font-semibold text-[#0b2820]">
                Nhập mã giảm giá (nếu có)
              </label>
              <div className="flex gap-2">
                <input
                  id="voucher-code"
                  type="text"
                  value={voucherInput}
                  onChange={(e) => setVoucherInput(e.target.value.toUpperCase())}
                  placeholder="VD: WELCOME10"
                  className="min-h-11 flex-1 rounded-xl border border-[#b8d4c8] bg-white px-4 font-mono text-sm uppercase text-[#0b2820]"
                />
                {appliedVoucher ? (
                  <button
                    type="button"
                    onClick={() => {
                      setAppliedVoucher(null);
                      setVoucherInput("");
                      setVoucherStatus(null);
                    }}
                    className="inline-flex min-h-11 items-center gap-1 rounded-xl border border-[#d6e6df] px-4 text-sm font-semibold text-[#3d5a52] hover:bg-[#edf6f1]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" /> Bỏ mã
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={checkingVoucher || !voucherInput.trim()}
                    onClick={() => void applyVoucherCode(voucherInput)}
                    className="min-h-11 rounded-xl bg-[#128564] px-5 text-sm font-semibold text-white transition hover:bg-[#0e6f53] disabled:opacity-50"
                  >
                    {checkingVoucher ? "Đang kiểm tra..." : "Áp dụng"}
                  </button>
                )}
              </div>

              {voucherStatus && (
                <p
                  role="status"
                  aria-live="polite"
                  className={`text-xs font-semibold ${voucherStatus.type === "ok" ? "text-[#128564]" : "text-[#b9321e]"}`}
                >
                  {voucherStatus.text}
                </p>
              )}

              {props.activeVouchers.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {props.activeVouchers.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => void applyVoucherCode(v.code)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-[#128564]/50 bg-[#f7faf8] px-3 py-1.5 text-xs font-semibold text-[#128564] transition hover:bg-[#edf6f1]"
                    >
                      <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="font-mono">{v.code}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <fieldset className="space-y-3 border-t border-[#edf6f1] pt-5">
            <legend className="text-sm font-bold text-[#0b2820]">Chọn phương thức thanh toán</legend>
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                {
                  id: "VNPAY" as PaymentMethod,
                  title: "VNPay Online",
                  desc: "Xác nhận tức thì qua QR / ATM / Visa",
                  icon: CreditCard,
                },
                {
                  id: "BANK_TRANSFER" as PaymentMethod,
                  title: "Chuyển khoản",
                  desc: "Giữ chỗ và chuyển khoản ngân hàng",
                  icon: Landmark,
                },
                {
                  id: "CASH_AT_OFFICE" as PaymentMethod,
                  title: "Tại văn phòng",
                  desc: "Thanh toán trực tiếp tại quầy TravelTo",
                  icon: Building2,
                },
              ].map((opt) => {
                const Icon = opt.icon;
                const checked = paymentMethod === opt.id;
                return (
                  <label
                    key={opt.id}
                    className={`flex cursor-pointer flex-col gap-1.5 rounded-xl border-2 p-4 transition ${
                      checked
                        ? "border-[#128564] bg-[#edf6f1]/60"
                        : "border-[#d6e6df] bg-white hover:border-[#128564]/40"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <Icon className="h-5 w-5 text-[#128564]" aria-hidden="true" />
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={opt.id}
                        checked={checked}
                        onChange={() => setPaymentMethod(opt.id)}
                        className="accent-[#128564]"
                      />
                    </div>
                    <span className="text-sm font-bold text-[#0b2820]">{opt.title}</span>
                    <span className="text-xs text-[#3d5a52]">{opt.desc}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl bg-[#f7faf8] p-3.5 text-xs text-[#3d5a52]">
            <input
              type="checkbox"
              checked={agreeTerms}
              onChange={(e) => setAgreeTerms(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#128564]"
            />
            <span>
              Tôi đồng ý với chính sách đặt/hủy tour của TravelTo (miễn phí hủy trước 48 giờ khởi hành đối với đơn đã xác nhận).
            </span>
          </label>
        </section>
      </div>

      {/* Order Summary Sidebar */}
      <aside className="lg:sticky lg:top-24 lg:col-span-4">
        <section className="rounded-2xl border border-[#d6e6df] bg-white p-5 sm:p-6 shadow-[0_14px_30px_rgba(11,40,32,0.06)]">
          <h2 className="text-lg font-bold text-[#0b2820]">Tóm tắt đơn đặt tour</h2>

          <div className="mt-4 space-y-3 text-sm">
            <div className="border-b border-dashed border-[#d6e6df] pb-3.5">
              <p className="font-bold text-[#0b2820]">{props.tourTitle}</p>
              <p className="mt-1 text-xs text-[#3d5a52]">
                Khởi hành: <strong className="text-[#0b2820]">{formatDateVi(props.departureDate)}</strong>
              </p>
            </div>

            <div className="flex justify-between text-[#3d5a52]">
              <span>Người lớn × {adultGuests}</span>
              <span className="font-mono font-semibold text-[#0b2820]">
                {formatCurrencyVnd(adultGuests * adultPrice)}
              </span>
            </div>
            {childGuests > 0 && (
              <div className="flex justify-between text-[#3d5a52]">
                <span>Trẻ em × {childGuests}</span>
                <span className="font-mono font-semibold text-[#0b2820]">
                  {formatCurrencyVnd(childGuests * childPrice)}
                </span>
              </div>
            )}
            {toddlerGuests > 0 && (
              <div className="flex justify-between text-[#3d5a52]">
                <span>Trẻ nhỏ × {toddlerGuests}</span>
                <span className="font-mono font-semibold text-[#0b2820]">
                  {formatCurrencyVnd(toddlerGuests * toddlerPrice)}
                </span>
              </div>
            )}
            {infantGuests > 0 && (
              <div className="flex justify-between text-[#3d5a52]">
                <span>Em bé × {infantGuests}</span>
                <span className="font-mono font-semibold text-[#128564]">Miễn phí</span>
              </div>
            )}

            {discountAmount > 0 && (
              <div className="flex justify-between font-semibold text-[#128564]">
                <span>Giảm giá ({appliedVoucher?.code})</span>
                <span className="font-mono">−{formatCurrencyVnd(discountAmount)}</span>
              </div>
            )}

            <div className="flex items-end justify-between border-t border-[#edf6f1] pt-4">
              <span className="font-bold text-[#0b2820]">Tổng thanh toán</span>
              <span className="font-mono text-2xl font-extrabold tabular-nums text-[#b54315]">
                {formatCurrencyVnd(finalTotal)}
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={isPending || totalSlots > props.slotsAvailable}
            className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#b54315] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#94340e] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            {isPending
              ? "Đang xử lý đơn hàng..."
              : paymentMethod === "VNPAY"
                ? `Thanh toán ${formatCurrencyVnd(finalTotal)}`
                : `Xác nhận giữ chỗ (${formatCurrencyVnd(finalTotal)})`}
          </button>

          <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-[#3d5a52]">
            <ShieldCheck className="h-4 w-4 text-[#128564]" aria-hidden="true" />
            Thông tin giao dịch được mã hóa bảo mật
          </p>
        </section>
      </aside>
    </form>
  );
}
