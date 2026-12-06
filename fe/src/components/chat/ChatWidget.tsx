"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { MessageCircle, X } from "lucide-react";

const ChatWindow = dynamic(() => import("./ChatWindow"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[500px] w-[350px] sm:w-[400px] items-center justify-center rounded-2xl border border-[#d6e6df] bg-white shadow-2xl text-sm font-medium text-[#3d5a52]">
      Đang khởi tạo trợ lý AI...
    </div>
  ),
});

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="isolated-widget fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {isOpen && (
        <div className="animate-panel-in mb-3">
          <ChatWindow onClose={() => setIsOpen(false)} />
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-[#128564] text-white shadow-[0_12px_28px_rgba(13,122,95,0.35)] transition-transform hover:scale-105 hover:bg-[#0e6f53] active:scale-95"
        aria-label={isOpen ? "Đóng trợ lý du lịch AI" : "Mở trợ lý du lịch AI"}
        aria-expanded={isOpen}
      >
        {isOpen ? <X size={22} aria-hidden="true" /> : <MessageCircle size={22} aria-hidden="true" />}
      </button>
    </div>
  );
}
