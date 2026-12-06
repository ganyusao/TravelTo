import Link from "next/link";
import Image from "next/image";
import { Destination } from "@/lib/data/destinations";
import { ArrowRight } from "lucide-react";

export function DestinationCard({ destination }: { destination: Destination }) {
  return (
    <Link
      href={`/destinations/${destination.slug}`}
      className="group relative block h-80 w-full overflow-hidden rounded-2xl border border-[#c7e9dc] bg-[#146e55] sm:h-96"
    >
      <Image
        src={destination.imageUrl}
        alt={`Phong cảnh ${destination.name}`}
        fill
        loading="lazy"
        className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0b2820]/90 via-[#0b2820]/25 to-transparent" />

      <div className="absolute inset-x-0 bottom-0 flex flex-col justify-end p-5 sm:p-6">
        <p className="text-xs font-semibold text-[#8ae6c6]">{destination.province}</p>
        <h3 className="mt-1 text-xl font-bold text-white sm:text-2xl">
          {destination.name}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm text-[#dbeee7]">
          {destination.shortDescription}
        </p>

        <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#8ae6c6] transition-transform duration-200 group-hover:translate-x-1">
          Đọc cẩm nang
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
