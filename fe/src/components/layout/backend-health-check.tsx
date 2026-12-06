"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, RefreshCw, X } from "lucide-react";

export function BackendHealthCheck() {
  const [isOffline, setIsOffline] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    let active = true;
    let retryTimer: ReturnType<typeof setTimeout> | null = null;
    let controller: AbortController | null = null;

    const checkOnce = async () => {
      controller?.abort();
      controller = new AbortController();
      try {
        const base = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080";
        const res = await fetch(`${base}/actuator/health`, {
          cache: "no-cache",
          signal: controller.signal,
          headers: { Accept: "application/json" },
        });
        if (!active) return;
        if (res.ok) {
          setIsOffline(false);
        } else {
          setIsOffline(true);
          retryTimer = globalThis.setTimeout(() => void checkOnce(), 5000);
        }
      } catch {
        if (!active || controller.signal.aborted) return;
        setIsOffline(true);
        retryTimer = globalThis.setTimeout(() => void checkOnce(), 5000);
      }
    };

    const hasIdle = typeof window !== "undefined" && typeof window.requestIdleCallback === "function";
    const idleId = hasIdle
      ? window.requestIdleCallback(() => void checkOnce(), { timeout: 2500 })
      : globalThis.setTimeout(() => void checkOnce(), 1500);

    return () => {
      active = false;
      controller?.abort();
      if (retryTimer) globalThis.clearTimeout(retryTimer);
      if (hasIdle) {
        window.cancelIdleCallback(idleId as number);
      } else {
        globalThis.clearTimeout(idleId as ReturnType<typeof setTimeout>);
      }
    };
  }, []);

  if (!isOffline || dismissed) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-5 z-50 flex max-w-md items-center gap-3 rounded-2xl border border-[#f0c7b4] bg-[#fff5f0] px-4 py-3 text-sm text-[#842d0d] shadow-lg"
    >
      <AlertTriangle className="h-4 w-4 shrink-0 text-[#b54315]" aria-hidden="true" />
      <p className="flex-1 font-medium">
        Máy chủ dữ liệu đang khởi động hoặc tạm gián đoạn. Đang tự kết nối lại...
      </p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="inline-flex items-center gap-1 rounded-lg bg-[#b54315] px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#94340e]"
      >
        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
        Thử lại
      </button>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Ẩn thông báo"
        className="rounded-lg p-1 text-[#842d0d]/70 transition hover:bg-[#f0c7b4]/40 hover:text-[#842d0d]"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
