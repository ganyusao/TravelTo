"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { addWishlist, removeWishlist } from "@/lib/api/private";
import { useRouter } from "next/navigation";

export function IconFavoriteButton({
  tourId,
  token,
  initialWished = false,
}: {
  tourId: number;
  token?: string;
  initialWished?: boolean;
}) {
  const router = useRouter();
  const [isWished, setIsWished] = useState(initialWished);
  const [loading, setLoading] = useState(false);

  const toggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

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
      aria-label={isWished ? "Bỏ khỏi danh sách yêu thích" : "Lưu vào danh sách yêu thích"}
      aria-pressed={isWished}
      className={`absolute left-3 top-3 flex h-10 w-10 items-center justify-center rounded-full backdrop-blur-sm transition ${
        isWished
          ? "bg-[#b54315] text-white hover:bg-[#94340e]"
          : "bg-[#10785a]/65 text-white hover:bg-[#10785a]/85"
      } ${loading ? "opacity-60 cursor-wait" : ""}`}
    >
      <Heart className={`h-4 w-4 ${isWished ? "fill-current" : ""}`} aria-hidden="true" />
    </button>
  );
}
