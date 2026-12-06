"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface TourImageSliderProps {
  images: string[];
  title: string;
}

export function TourImageSlider({ images, title }: TourImageSliderProps) {
  const normalizedImages = useMemo(
    () => images.filter((item) => typeof item === "string" && item.trim().length > 0),
    [images],
  );
  const [activeIndex, setActiveIndex] = useState(0);

  if (normalizedImages.length === 0) return null;

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + normalizedImages.length) % normalizedImages.length);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % normalizedImages.length);

  return (
    <div className="space-y-3">
      <div className="relative h-72 overflow-hidden rounded-2xl border border-[#d6e6df] bg-[#edf6f1] sm:h-96 md:h-[440px]">
        <Image
          src={normalizedImages[activeIndex]}
          alt={`${title} - hình ảnh ${activeIndex + 1}`}
          fill
          priority
          fetchPriority="high"
          quality={65}
          sizes="(max-width: 640px) 360px, (max-width: 1280px) 96vw, 60vw"
          className="object-cover"
        />

        {normalizedImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Ảnh trước"
              className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#0b2820] shadow-md transition hover:bg-white"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Ảnh tiếp theo"
              className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#0b2820] shadow-md transition hover:bg-white"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="absolute bottom-3 right-3 rounded-lg bg-[#0b2820]/75 px-2.5 py-1 font-mono text-xs font-semibold text-white">
              {activeIndex + 1} / {normalizedImages.length}
            </div>
          </>
        )}
      </div>

      {normalizedImages.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {normalizedImages.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Chọn ảnh ${index + 1}`}
              aria-pressed={index === activeIndex}
              className={`h-14 w-20 overflow-hidden rounded-xl border-2 transition ${
                index === activeIndex ? "border-[#128564]" : "border-transparent opacity-75 hover:opacity-100"
              }`}
            >
              <div className="relative h-full w-full">
                <Image
                  src={image}
                  alt={`${title} ảnh thu nhỏ ${index + 1}`}
                  fill
                  loading="lazy"
                  fetchPriority="low"
                  quality={65}
                  sizes="80px"
                  className="object-cover"
                />
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
