"use client";

import dynamic from "next/dynamic";
import { MonthlyRevenueDto } from "@/types/travel";

const RevenueChartInner = dynamic(
  () => import("./revenue-chart").then((mod) => mod.RevenueChart),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[420px] items-center justify-center rounded-2xl border border-[#d6e6df] bg-[#f7faf8] text-sm font-medium text-[#3d5a52]">
        Đang tải biểu đồ doanh thu...
      </div>
    ),
  },
);

export function RevenueChartLazy({ data }: { data: MonthlyRevenueDto[] }) {
  return <RevenueChartInner data={data} />;
}
