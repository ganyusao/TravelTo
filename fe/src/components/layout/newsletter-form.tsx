"use client";

import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  if (subscribed) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex items-center gap-2 rounded-xl border border-[#128564]/30 bg-[#edf6f1] px-4 py-3 text-sm font-medium text-[#0b2820]"
      >
        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#128564]" aria-hidden="true" />
        Đã đăng ký nhận ưu đãi thành công!
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <label htmlFor="footer-newsletter" className="sr-only">
        Địa chỉ email nhận bản tin ưu đãi
      </label>
      <div className="relative flex">
        <input
          id="footer-newsletter"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Nhập email nhận voucher..."
          className="min-h-12 w-full rounded-xl border border-[#b8d4c8] bg-white px-4 py-2.5 pr-12 text-sm text-[#0b2820] placeholder:text-[#4a6a60] focus:border-[#128564]"
        />
        <button
          type="submit"
          aria-label="Đăng ký nhận bản tin"
          className="absolute right-1.5 top-1.5 bottom-1.5 flex w-9 items-center justify-center rounded-lg bg-[#128564] text-white transition hover:bg-[#0e6f53]"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
