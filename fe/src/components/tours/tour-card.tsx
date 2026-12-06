import Image from "next/image";
import Link from "next/link";
import { Clock, MapPin, Star, Users } from "lucide-react";
import { formatCurrencyVnd } from "@/lib/format";
import { TourItem } from "@/types/travel";

interface TourCardProps {
  tour: TourItem;
  priority?: boolean;
}

export function TourCard({ tour, priority = false }: TourCardProps) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#d6e6df] bg-white transition-transform duration-200 hover:-translate-y-1 hover:border-[#128564]/50">
      <div className="relative h-52 overflow-hidden bg-[#edf6f1]">
        <Image
          src={tour.imageUrl || "/destinations/halong.webp"}
          alt={tour.title}
          fill
          priority={priority}
          fetchPriority={priority ? "high" : undefined}
          loading={priority ? "eager" : "lazy"}
          quality={70}
          sizes="(max-width: 640px) 92vw, (max-width: 1280px) 46vw, 31vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 rounded-lg bg-[#10785a]/85 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
          {tour.provinceName}
        </div>
        {tour.averageRating ? (
          <div className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-lg bg-white/95 px-2 py-1 text-xs font-bold text-[#0b2820] shadow-sm">
            <Star className="h-3.5 w-3.5 fill-[#e59a00] text-[#e59a00]" aria-hidden="true" />
            <span>{tour.averageRating.toFixed(1)}</span>
          </div>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col space-y-3.5 p-5">
        <div>
          <h3 className="line-clamp-1 text-lg font-bold text-[#0b2820] transition-colors group-hover:text-[#128564]">
            <Link href={`/tours/${tour.id}`}>{tour.title}</Link>
          </h3>
          <p className="mt-1 line-clamp-2 text-sm text-[#3d5a52]">{tour.summary}</p>
        </div>

        <div className="space-y-1.5 text-xs font-medium text-[#3d5a52]">
          <p className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#128564]" aria-hidden="true" />
            <span className="truncate">
              {tour.departureLocation} → {tour.destinationLocation}
            </span>
          </p>
          <div className="flex items-center justify-between pt-0.5">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#128564]" aria-hidden="true" />
              {tour.days} ngày {tour.nights} đêm
            </span>
            <span className="inline-flex items-center gap-1 text-[#0b2820] font-semibold">
              <Users className="h-3.5 w-3.5 text-[#128564]" aria-hidden="true" />
              Còn {tour.slotsAvailable} chỗ
            </span>
          </div>
        </div>

        <div className="mt-auto flex items-end justify-between border-t border-[#edf6f1] pt-3.5">
          <div>
            <p className="text-xs text-[#3d5a52]">Giá từ</p>
            <p className="font-mono text-lg font-bold tabular-nums text-[#b54315]">
              {formatCurrencyVnd(tour.price)}
            </p>
          </div>
          <Link
            href={`/tours/${tour.id}`}
            className="rounded-xl bg-[#128564] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0e6f53]"
          >
            Xem chi tiết
          </Link>
        </div>
      </div>
    </article>
  );
}
