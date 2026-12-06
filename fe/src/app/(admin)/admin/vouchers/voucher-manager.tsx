"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Power, Trash2 } from "lucide-react";
import { DiscountType, VoucherDto } from "@/types/travel";
import { createAdminVoucher, deleteAdminVoucher, updateAdminVoucher } from "@/lib/api/private";
import { formatCurrencyVnd, formatDateVi } from "@/lib/format";

export function VoucherManager({
  initialVouchers,
  token,
}: {
  initialVouchers: VoucherDto[];
  token: string;
}) {
  const router = useRouter();
  const [vouchers, setVouchers] = useState(initialVouchers);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] = useState<DiscountType>("PERCENT");
  const [discountValue, setDiscountValue] = useState("10");
  const [minOrderValue, setMinOrderValue] = useState("2000000");
  const [maxDiscount, setMaxDiscount] = useState("500000");
  const [usageLimit, setUsageLimit] = useState("100");
  const [expiresAt, setExpiresAt] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 3);
    return d.toISOString().slice(0, 10);
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setSuccess("");
    try {
      const created = await createAdminVoucher(token, {
        code: code.trim().toUpperCase(),
        description: description.trim(),
        discountType,
        discountValue: Number(discountValue),
        minOrderValue: Number(minOrderValue) || 0,
        maxDiscount: discountType === "PERCENT" && maxDiscount ? Number(maxDiscount) : null,
        usageLimit: Number(usageLimit) || 50,
        expiresAt,
        active: true,
      });
      setVouchers((prev) => [created, ...prev]);
      setCode("");
      setDescription("");
      setSuccess(`Đã tạo mã giảm giá ${created.code} thành công.`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể tạo voucher.");
    } finally {
      setBusy(false);
    }
  };

  const handleToggleActive = async (v: VoucherDto) => {
    setBusy(true);
    setError("");
    try {
      const updated = await updateAdminVoucher(token, v.id, {
        code: v.code,
        description: v.description,
        discountType: v.discountType,
        discountValue: v.discountValue,
        minOrderValue: v.minOrderValue,
        maxDiscount: v.maxDiscount,
        usageLimit: v.usageLimit,
        expiresAt: v.expiresAt,
        active: !v.active,
      });
      setVouchers((prev) => prev.map((item) => (item.id === v.id ? updated : item)));
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Cập nhật thất bại.");
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: number) => {
    setBusy(true);
    setError("");
    try {
      await deleteAdminVoucher(token, id);
      setVouchers((prev) => prev.filter((item) => item.id !== id));
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Xóa thất bại.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {error && (
        <div role="alert" className="rounded-xl border border-[#f2c0b4] bg-[#fff5f2] px-4 py-3 text-sm font-semibold text-[#9e2b14]">
          {error}
        </div>
      )}
      {success && (
        <div role="status" className="rounded-xl border border-[#128564]/30 bg-[#edf6f1] px-4 py-3 text-sm font-semibold text-[#0b2820]">
          {success}
        </div>
      )}

      {/* Create Form */}
      <form onSubmit={handleCreate} className="space-y-4 rounded-2xl border border-[#d6e6df] bg-[#f7faf8] p-5">
        <h3 className="text-base font-bold text-[#0b2820]">Tạo mã giảm giá mới</h3>
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1">
            <label htmlFor="v-code" className="block text-xs font-semibold text-[#3d5a52]">Mã Voucher *</label>
            <input
              id="v-code"
              required
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="HE2026"
              className="min-h-10 w-full rounded-xl border border-[#b8d4c8] bg-white px-3 font-mono text-sm uppercase text-[#0b2820]"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="v-type" className="block text-xs font-semibold text-[#3d5a52]">Loại giảm</label>
            <select
              id="v-type"
              value={discountType}
              onChange={(e) => setDiscountType(e.target.value as DiscountType)}
              className="min-h-10 w-full rounded-xl border border-[#b8d4c8] bg-white px-3 text-sm text-[#0b2820]"
            >
              <option value="PERCENT">Phần trăm (%)</option>
              <option value="FIXED">Số tiền cố định (VND)</option>
            </select>
          </div>

          <div className="space-y-1">
            <label htmlFor="v-val" className="block text-xs font-semibold text-[#3d5a52]">
              Giá trị {discountType === "PERCENT" ? "(%)" : "(VND)"} *
            </label>
            <input
              id="v-val"
              type="number"
              min={1}
              required
              value={discountValue}
              onChange={(e) => setDiscountValue(e.target.value)}
              className="min-h-10 w-full rounded-xl border border-[#b8d4c8] bg-white px-3 text-sm text-[#0b2820]"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="v-exp" className="block text-xs font-semibold text-[#3d5a52]">Hạn sử dụng *</label>
            <input
              id="v-exp"
              type="date"
              required
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
              className="min-h-10 w-full rounded-xl border border-[#b8d4c8] bg-white px-3 text-sm text-[#0b2820]"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="v-min" className="block text-xs font-semibold text-[#3d5a52]">Đơn tối thiểu (VND)</label>
            <input
              id="v-min"
              type="number"
              min={0}
              value={minOrderValue}
              onChange={(e) => setMinOrderValue(e.target.value)}
              className="min-h-10 w-full rounded-xl border border-[#b8d4c8] bg-white px-3 text-sm text-[#0b2820]"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="v-max" className="block text-xs font-semibold text-[#3d5a52]">Giảm tối đa (nếu %)</label>
            <input
              id="v-max"
              type="number"
              min={0}
              disabled={discountType === "FIXED"}
              value={maxDiscount}
              onChange={(e) => setMaxDiscount(e.target.value)}
              className="min-h-10 w-full rounded-xl border border-[#b8d4c8] bg-white px-3 text-sm text-[#0b2820] disabled:opacity-50"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="v-limit" className="block text-xs font-semibold text-[#3d5a52]">Tổng lượt dùng *</label>
            <input
              id="v-limit"
              type="number"
              min={1}
              required
              value={usageLimit}
              onChange={(e) => setUsageLimit(e.target.value)}
              className="min-h-10 w-full rounded-xl border border-[#b8d4c8] bg-white px-3 text-sm text-[#0b2820]"
            />
          </div>

          <div className="space-y-1 sm:col-span-2 lg:col-span-4">
            <label htmlFor="v-desc" className="block text-xs font-semibold text-[#3d5a52]">Mô tả ngắn *</label>
            <input
              id="v-desc"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="VD: Giảm 10% tối đa 500.000đ cho tour mùa hè"
              className="min-h-10 w-full rounded-xl border border-[#b8d4c8] bg-white px-3 text-sm text-[#0b2820]"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#128564] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#0e6f53] disabled:opacity-50"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Tạo mã giảm giá
        </button>
      </form>

      {/* Voucher List */}
      <div className="grid gap-4 md:grid-cols-2">
        {vouchers.map((v) => {
          const pct = Math.min(100, Math.round((v.usedCount / Math.max(1, v.usageLimit)) * 100));
          return (
            <article key={v.id} className="rounded-2xl border border-[#d6e6df] bg-white p-5 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-[#edf6f1] px-2.5 py-1 font-mono text-sm font-extrabold text-[#128564]">
                      {v.code}
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-xs font-bold ${
                        v.active ? "bg-[#edf6f1] text-[#128564]" : "bg-[#f2f4f3] text-[#3d5a52]"
                      }`}
                    >
                      {v.active ? "Đang bật" : "Đã tắt"}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-[#0b2820]">{v.description}</p>
                </div>
                <p className="shrink-0 font-mono text-lg font-extrabold text-[#b54315]">
                  {v.discountType === "PERCENT"
                    ? `-${v.discountValue}%`
                    : `-${formatCurrencyVnd(v.discountValue)}`}
                </p>
              </div>

              <div className="text-xs text-[#3d5a52] space-y-1">
                <p>Đơn tối thiểu: {formatCurrencyVnd(v.minOrderValue)} · Hết hạn: {formatDateVi(v.expiresAt)}</p>
                <div className="flex items-center justify-between pt-1">
                  <span>Đã dùng: {v.usedCount}/{v.usageLimit}</span>
                  <span>{pct}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#edf6f1]">
                  <div className="h-full rounded-full bg-[#128564]" style={{ width: `${pct}%` }} />
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-[#edf6f1] pt-3">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleToggleActive(v)}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#d6e6df] px-3 py-1.5 text-xs font-bold text-[#0b2820] hover:bg-[#edf6f1]"
                >
                  <Power className="h-3.5 w-3.5 text-[#128564]" aria-hidden="true" />
                  {v.active ? "Tạm tắt" : "Kích hoạt"}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleDelete(v.id)}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#f2c0b4] bg-[#fff5f2] px-3 py-1.5 text-xs font-bold text-[#b9321e] hover:bg-[#ffe8e3]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Xóa
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
