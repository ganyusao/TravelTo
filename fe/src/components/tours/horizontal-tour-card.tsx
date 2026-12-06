import Image from "next/image";
import Link from "next/link";
import { Calendar, Clock, MapPin, Star, Compass, Users } from "lucide-react";
import { formatCurrencyVnd } from "@/lib/format";
import { TourItem } from "@/types/travel";
import { IconFavoriteButton } from "./icon-favorite-button";

interface HorizontalTourCardProps {
  tour: TourItem;
  token?: string;
  initialWished?: boolean;
  priority?: boolean;
}

function formatShortDate(dateString: string) {
  const parts = dateString.split("-");
  if (parts.length === 3) return `${parts[2]}/${parts[1]}`;
  return dateString;
}

export function HorizontalTourCard({
  tour,
  token,
  initialWished = false,
  priority = false,
}: HorizontalTourCardProps) {
  const datesToDisplay = tour.nextDepartures?.slice(0, 6) ?? [];

  return (
    <article className="group flex w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-[#d6e6df] bg-white transition hover:border-[#128564]/50 sm:flex-row">
      {/* Left Image */}
      <div className="relative h-56 w-full shrink-0 overflow-hidden bg-[#edf6f1] sm:h-auto sm:w-72 md:w-80">
        <Image
          src={tour.imageUrl || "/destinations/halong.webp"}
          alt={tour.title}
          fill
          priority={priority}
          fetchPriority={priority ? "high" : undefined}
          loading={priority ? "eager" : "lazy"}
          quality={70}
          sizes="(max-width: 640px) 92vw, 320px"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
        <IconFavoriteButton tourId={tour.id} token={token} initialWished={initialWished} />
        {tour.averageRating ? (
          <div className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-lg bg-white/95 px-2.5 py-1 text-xs font-bold text-[#0b2820] shadow-sm">
            <Star className="h-3.5 w-3.5 fill-[#e59a00] text-[#e59a00]" aria-hidden="true" />
            <span>{tour.averageRating.toFixed(1)}</span>
            {tour.reviewCount ? (
              <span className="font-normal text-[#3d5a52]">({tour.reviewCount})</span>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Right Content */}
      <div className="flex min-w-0 grow flex-col p-5">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#128564]">
          <span className="rounded-md bg-[#edf6f1] px-2.5 py-0.5">{tour.provinceName}</span>
          <span className="font-mono text-[#3d5a52]">#{tour.provinceCode}-{tour.id}</span>
        </div>

        <h3 className="mt-2 line-clamp-2 text-xl font-bold text-[#0b2820] transition-colors group-hover:text-[#128564]">
          <Link href={`/tours/${tour.id}`}>{tour.title}</Link>
        </h3>
        <p className="mt-1 line-clamp-2 text-sm text-[#3d5a52]">{tour.summary}</p>

        {/* Metadata Grid */}
        <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-[#3d5a52]">
          <div className="flex items-center gap-1.5 min-w-0">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#128564]" aria-hidden="true" />
            <span className="truncate font-medium text-[#0b2820]">{tour.departureLocation}</span>
          </div>
          <div className="flex items-center gap-1.5 min-w-0">
            <Clock className="h-3.5 w-3.5 shrink-0 text-[#128564]" aria-hidden="true" />
            <span className="font-medium text-[#0b2820]">{tour.days}N{tour.nights}Đ</span>
          </div>
          <div className="flex items-center gap-1.5 min-w-0">
            <Compass className="h-3.5 w-3.5 shrink-0 text-[#128564]" aria-hidden="true" />
            <span className="truncate font-medium text-[#0b2820]">
              {tour.transport || "Xe du lịch / Máy bay"}
            </span>
          </div>
          <div className="flex items-center gap-1.5 min-w-0">
            <Users className="h-3.5 w-3.5 shrink-0 text-[#128564]" aria-hidden="true" />
            <span className="font-semibold text-[#0b2820]">Còn {tour.slotsAvailable} chỗ</span>
          </div>
        </div>

        {/* Departure Dates Strip */}
        <div className="mt-4 flex items-center gap-2.5 overflow-x-auto no-scrollbar py-0.5">
          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[#3d5a52]">
            <Calendar className="h-3.5 w-3.5 text-[#128564]" aria-hidden="true" />
            Khởi hành:
          </span>
          {datesToDisplay.length > 0 ? (
            datesToDisplay.map((date) => (
              <Link
                key={date}
                href={`/tours/${tour.id}?date=${date}#lich-khoi-hanh`}
                className="shrink-0 rounded-lg border border-[#b54315]/40 bg-[#fff8f5] px-2.5 py-1 font-mono text-xs font-semibold text-[#b54315] transition hover:bg-[#b54315] hover:text-white"
              >
                {formatShortDate(date)}
              </Link>
            ))
          ) : (
            <span className="text-xs italic text-[#3d5a52]">Đang cập nhật lịch</span>
          )}
        </div>

        {/* Footer Price & CTA */}
        <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-dashed border-[#d6e6df] pt-4 sm:mt-auto">
          <div>
            <p className="text-xs text-[#3d5a52]">Giá trọn gói từ</p>
            <p className="font-mono text-2xl font-extrabold tabular-nums text-[#b54315]">
              {formatCurrencyVnd(tour.price)}
            </p>
          </div>
          <Link
            href={`/tours/${tour.id}`}
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#128564] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0e6f53]"
          >
            Xem chi tiết
          </Link>
        </div>
      </div>
    </article>
  );
}
