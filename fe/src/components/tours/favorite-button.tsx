"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { addWishlist, removeWishlist } from "@/lib/api/private";
import { useRouter } from "next/navigation";

export function FavoriteButton({
  tourId,
  initialIsWished,
  token,
}: {
  tourId: number;
  initialIsWished: boolean;
  token?: string;
}) {
  const router = useRouter();
  const [isWished, setIsWished] = useState(initialIsWished);
  const [loading, setLoading] = useState(false);

  const toggleWishlist = async () => {
    if (!token) {
      router.push("/login");
      return;
    }

    setLoading(true);
    try {
      if (isWished) {
        await removeWishlist(token, tourId);
        setIsWished(false);
      } else {
        await addWishlist(token, tourId);
        setIsWished(true);
      }
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={toggleWishlist}
      disabled={loading}
      aria-pressed={isWished}
      className={`flex w-full items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-semibold transition ${
        isWished
          ? "border-[#b54315]/40 bg-[#fff3ed] text-[#b54315] hover:bg-[#ffe8dd]"
          : "border-[#d6e6df] bg-white text-[#0b2820] hover:border-[#128564] hover:bg-[#edf6f1]"
      } ${loading ? "opacity-60" : ""}`}
    >
      <Heart className={`h-4 w-4 ${isWished ? "fill-current" : ""}`} aria-hidden="true" />
      {isWished ? "Đã lưu vào yêu thích" : "Lưu vào yêu thích"}
    </button>
  );
}
