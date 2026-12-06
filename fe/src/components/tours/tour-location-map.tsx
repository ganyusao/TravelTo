"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";

interface TourLocationMapProps {
  destinationLocation: string;
  departureLocation?: string;
  tourTitle: string;
  provinceName: string;
}

interface LatLng {
  lat: number;
  lng: number;
}

const VIETNAM_CENTER: LatLng = { lat: 16.047079, lng: 108.20623 };

const PROVINCE_COORDS: Record<string, LatLng> = {
  "hà nội": { lat: 21.0285, lng: 105.8542 },
  "hồ chí minh": { lat: 10.7626, lng: 106.6602 },
  "sài gòn": { lat: 10.7626, lng: 106.6602 },
  "đà nẵng": { lat: 16.0544, lng: 108.2022 },
  "hải phòng": { lat: 20.8449, lng: 106.6881 },
  "cần thơ": { lat: 10.0452, lng: 105.7469 },
  "huế": { lat: 16.4637, lng: 107.5909 },
  "nha trang": { lat: 12.2388, lng: 109.1967 },
  "khánh hòa": { lat: 12.2388, lng: 109.1967 },
  "đà lạt": { lat: 11.9404, lng: 108.4583 },
  "lâm đồng": { lat: 11.9404, lng: 108.4583 },
  "phú quốc": { lat: 10.2899, lng: 103.984 },
  "kiên giang": { lat: 10.2899, lng: 103.984 },
  "hạ long": { lat: 20.9101, lng: 107.1839 },
  "quảng ninh": { lat: 20.9101, lng: 107.1839 },
  "sapa": { lat: 22.3364, lng: 103.8438 },
  "ninh bình": { lat: 20.2506, lng: 105.9745 },
  "quảng bình": { lat: 17.4682, lng: 106.6225 },
  "vũng tàu": { lat: 10.4114, lng: 107.1362 },
  "quy nhơn": { lat: 13.7829, lng: 109.2196 },
  "hội an": { lat: 15.8801, lng: 108.338 },
  "lào cai": { lat: 22.485, lng: 103.9707 },
  "hà giang": { lat: 22.8268, lng: 104.9784 },
};

function lookupProvince(text: string | undefined): LatLng | null {
  if (!text) return null;
  const normalized = text.toLowerCase().trim();
  for (const [key, coords] of Object.entries(PROVINCE_COORDS)) {
    if (normalized.includes(key)) return coords;
  }
  return null;
}

interface MapInnerProps {
  destinationCoords: LatLng;
  departureCoords: LatLng | null;
  destinationLocation: string;
  departureLocation: string | undefined;
  tourTitle: string;
  provinceName: string;
}

const LeafletMap = dynamic(() => import("./leaflet-map-impl").then((m) => m.LeafletMapImpl), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-[#f3f9f6] text-sm font-semibold text-[#128564]">
      Đang tải bản đồ tương tác...
    </div>
  ),
});

export function TourLocationMap(props: TourLocationMapProps) {
  const { destinationLocation, departureLocation, tourTitle, provinceName } = props;
  const containerRef = useRef<HTMLDivElement>(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: "250px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const destCoords = lookupProvince(destinationLocation) ?? lookupProvince(provinceName) ?? VIETNAM_CENTER;
  const depCoords = lookupProvince(departureLocation);

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label={`Bản đồ vị trí tour ${tourTitle}`}
      className="relative h-[380px] w-full overflow-hidden rounded-2xl border border-[#d6e6df] bg-[#f3f9f6]"
    >
      {shouldLoad ? (
        <LeafletMap
          destinationCoords={destCoords}
          departureCoords={depCoords}
          destinationLocation={destinationLocation}
          departureLocation={departureLocation}
          tourTitle={tourTitle}
          provinceName={provinceName}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-sm font-medium text-[#3d5a52]">
          Cuộn xuống để hiển thị bản đồ lộ trình...
        </div>
      )}
    </div>
  );
}

export type { MapInnerProps, LatLng };
