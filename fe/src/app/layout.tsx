import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import ChatWidget from "@/components/chat/ChatWidget";
import { BackendHealthCheck } from "@/components/layout/backend-health-check";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["vietnamese", "latin"],
  display: "swap",
  variable: "--font-sans-loaded",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500"],
  preload: false,
  display: "swap",
  variable: "--font-mono-loaded",
});

export const metadata: Metadata = {
  title: {
    default: "TravelTo | Khám phá & Đặt tour Du lịch Việt Nam",
    template: "%s | TravelTo",
  },
  description:
    "Nền tảng khám phá, so sánh và đặt tour du lịch Việt Nam trực tuyến với lịch khởi hành minh bạch, mã ưu đãi hấp dẫn và trợ lý AI 24/7.",
};

export const viewport: Viewport = {
  themeColor: "#128564",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="antialiased text-[#0B2820] selection:bg-[#128564]/15 selection:text-[#0B2820]">
        <a href="#main-content" className="skip-link">
          Chuyển đến nội dung chính
        </a>
        <div className="scroll-progress-bar" aria-hidden="true" />
        <BackendHealthCheck />
        {children}
        <ChatWidget />
      </body>
    </html>
  );
}
