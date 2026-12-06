"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteAdminReview } from "@/lib/api/private";

export function ReviewModerationActions({ token, reviewId }: { token: string; reviewId: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const handleDelete = async () => {
    setBusy(true);
    try {
      await deleteAdminReview(token, reviewId);
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => void handleDelete()}
      className="inline-flex items-center gap-1 rounded-lg border border-[#f2c0b4] bg-[#fff5f2] px-3 py-1.5 text-xs font-bold text-[#b9321e] transition hover:bg-[#ffe8e3] disabled:opacity-50"
    >
      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
      {busy ? "Đang xóa..." : "Xóa"}
    </button>
  );
}
