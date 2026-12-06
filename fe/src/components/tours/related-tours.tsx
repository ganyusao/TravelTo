"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { TourItem } from "@/types/travel";
import { TourCard } from "@/components/tours/tour-card";

interface RelatedToursProps {
  tours: TourItem[];
}

export function RelatedTours({ tours }: RelatedToursProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  if (!tours || tours.length === 0) return null;

  const scroll = (direction: "left" | "right") => {
    scrollRef.current?.scrollBy({
      left: direction === "left" ? -380 : 380,
      behavior: "smooth",
    });
  };

  return (
    <section className="deferred-section space-y-5 rounded-2xl border border-[#d6e6df] bg-white p-6 md:p-8">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#0b2820]">Có thể bạn cũng thích</h2>
          <p className="mt-1 text-sm text-[#3d5a52]">Các hành trình trong tầm giá tương đương</p>
        </div>

        {tours.length > 2 && (
          <div className="hidden items-center gap-2 md:flex">
            <button
              type="button"
              onClick={() => scroll("left")}
              aria-label="Cuộn danh sách tour sang trái"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#d6e6df] bg-white text-[#0b2820] transition hover:bg-[#edf6f1]"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scroll("right")}
              aria-label="Cuộn danh sách tour sang phải"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#d6e6df] bg-white text-[#0b2820] transition hover:bg-[#edf6f1]"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      <div
        ref={scrollRef}
        className="no-scrollbar flex gap-5 overflow-x-auto pb-2 snap-x snap-mandatory"
      >
        {tours.map((tour) => (
          <div key={tour.id} className="min-w-[270px] sm:min-w-[310px] flex-1 shrink-0 snap-start">
            <TourCard tour={tour} />
          </div>
        ))}
      </div>
    </section>
  );
}
