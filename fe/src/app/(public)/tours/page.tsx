import Link from "next/link";
import { SlidersHorizontal, Search } from "lucide-react";
import { SectionTitle } from "@/components/shared/section-title";
import { HorizontalTourCard } from "@/components/tours/horizontal-tour-card";
import { getTours } from "@/lib/api/public";
import { getMyWishlists } from "@/lib/api/private";
import { auth } from "@/auth";
import { VIETNAM_PROVINCES } from "@/lib/data/provinces";

interface ToursPageProps {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

function pickStr(value: string | string[] | undefined): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

export default async function ToursPage({ searchParams }: ToursPageProps) {
  const resolved = searchParams ? await searchParams : {};
  const q = pickStr(resolved.q);
  const province = pickStr(resolved.province);
  const departure = pickStr(resolved.departure);
  const destination = pickStr(resolved.destination);
  const budget = pickStr(resolved.budget);
  const duration = pickStr(resolved.duration);
  const sort = pickStr(resolved.sort) ?? "newest";
  const pageNum = Math.max(0, Number(pickStr(resolved.page) ?? "1") - 1);

  let minPrice: number | undefined;
  let maxPrice: number | undefined;
  if (budget === "<5m") maxPrice = 5000000;
  else if (budget === "5m-10m") {
    minPrice = 5000000;
    maxPrice = 10000000;
  } else if (budget === "10m-20m") {
    minPrice = 10000000;
    maxPrice = 20000000;
  } else if (budget === ">20m") minPrice = 20000000;

  let minDays: number | undefined;
  let maxDays: number | undefined;
  if (duration === "1-2") {
    minDays = 1;
    maxDays = 2;
  } else if (duration === "3-4") {
    minDays = 3;
    maxDays = 4;
  } else if (duration === "5+") {
    minDays = 5;
  }

  const session = await auth();
  const token = session?.backendAccessToken;

  const [tourData, wishlistRes] = await Promise.all([
    getTours({
      q,
      provinceCode: province,
      departureLocation: departure,
      destinationLocation: destination,
      minPrice,
      maxPrice,
      minDays,
      maxDays,
      sort,
      page: Number.isFinite(pageNum) ? pageNum : 0,
      size: 6,
    }),
    token
      ? getMyWishlists(token, { page: 0, size: 100 }).catch(() => ({ items: [] }))
      : Promise.resolve({ items: [] }),
  ]);

  const wishedIds = new Set(wishlistRes.items.map((w) => w.tourId));

  const buildPageHref = (targetPage: number) => {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (province) sp.set("province", province);
    if (departure) sp.set("departure", departure);
    if (destination) sp.set("destination", destination);
    if (budget) sp.set("budget", budget);
    if (duration) sp.set("duration", duration);
    if (sort && sort !== "newest") sp.set("sort", sort);
    sp.set("page", String(targetPage));
    return `/tours?${sp.toString()}`;
  };

  const currentPageDisplay = tourData.page + 1;
  const totalPages = Math.max(1, tourData.totalPages);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionTitle
          eyebrow="Khám phá Việt Nam"
          title="Danh sách tour đang mở bán"
          subtitle={`Tìm thấy ${tourData.totalElements} hành trình phù hợp. Lọc theo điểm đến, ngân sách và thời lượng.`}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[290px_1fr] items-start">
        {/* Filter Sidebar */}
        <aside className="rounded-2xl border border-[#d6e6df] bg-white p-5 lg:sticky lg:top-24">
          <div className="flex items-center gap-2 border-b border-[#edf6f1] pb-3">
            <SlidersHorizontal className="h-4 w-4 text-[#128564]" aria-hidden="true" />
            <h2 className="text-base font-bold text-[#0b2820]">Bộ lọc tìm kiếm</h2>
          </div>

          <search>
            <form method="GET" action="/tours" className="mt-4 space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="filter-q" className="block text-xs font-semibold text-[#3d5a52]">
                  Từ khóa tìm kiếm
                </label>
                <div className="relative">
                  <input
                    id="filter-q"
                    name="q"
                    type="search"
                    defaultValue={q ?? ""}
                    placeholder="Tên tour, địa danh..."
                    className="min-h-11 w-full rounded-xl border border-[#b8d4c8] bg-white px-3.5 py-2 pr-9 text-sm text-[#0b2820] placeholder:text-[#57756c] focus:border-[#128564]"
                  />
                  <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#3d5a52]" aria-hidden="true" />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="filter-sort" className="block text-xs font-semibold text-[#3d5a52]">
                  Sắp xếp theo
                </label>
                <select
                  id="filter-sort"
                  name="sort"
                  defaultValue={sort}
                  className="min-h-11 w-full rounded-xl border border-[#b8d4c8] bg-white px-3 py-2 text-sm text-[#0b2820] focus:border-[#128564]"
                >
                  <option value="newest">Mới nhất</option>
                  <option value="price_asc">Giá tăng dần</option>
                  <option value="price_desc">Giá giảm dần</option>
                  <option value="duration_asc">Thời lượng ngắn nhất</option>
                  <option value="duration_desc">Thời lượng dài nhất</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="filter-budget" className="block text-xs font-semibold text-[#3d5a52]">
                  Ngân sách dự kiến
                </label>
                <select
                  id="filter-budget"
                  name="budget"
                  defaultValue={budget ?? ""}
                  className="min-h-11 w-full rounded-xl border border-[#b8d4c8] bg-white px-3 py-2 text-sm text-[#0b2820] focus:border-[#128564]"
                >
                  <option value="">Tất cả mức giá</option>
                  <option value="<5m">Dưới 5 triệu</option>
                  <option value="5m-10m">Từ 5 – 10 triệu</option>
                  <option value="10m-20m">Từ 10 – 20 triệu</option>
                  <option value=">20m">Trên 20 triệu</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="filter-duration" className="block text-xs font-semibold text-[#3d5a52]">
                  Thời lượng chuyến đi
                </label>
                <select
                  id="filter-duration"
                  name="duration"
                  defaultValue={duration ?? ""}
                  className="min-h-11 w-full rounded-xl border border-[#b8d4c8] bg-white px-3 py-2 text-sm text-[#0b2820] focus:border-[#128564]"
                >
                  <option value="">Mọi thời lượng</option>
                  <option value="1-2">Ngắn ngày (1 – 2 ngày)</option>
                  <option value="3-4">Tiêu chuẩn (3 – 4 ngày)</option>
                  <option value="5+">Dài ngày (từ 5 ngày)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="filter-departure" className="block text-xs font-semibold text-[#3d5a52]">
                  Điểm khởi hành
                </label>
                <select
                  id="filter-departure"
                  name="departure"
                  defaultValue={departure ?? ""}
                  className="min-h-11 w-full rounded-xl border border-[#b8d4c8] bg-white px-3 py-2 text-sm text-[#0b2820] focus:border-[#128564]"
                >
                  <option value="">Tất cả điểm đi</option>
                  {VIETNAM_PROVINCES.map((p) => (
                    <option key={p.code} value={p.name}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="filter-destination" className="block text-xs font-semibold text-[#3d5a52]">
                  Điểm đến
                </label>
                <select
                  id="filter-destination"
                  name="destination"
                  defaultValue={
                    destination ??
                    (province ? VIETNAM_PROVINCES.find((p) => p.code === province)?.name ?? "" : "")
                  }
                  className="min-h-11 w-full rounded-xl border border-[#b8d4c8] bg-white px-3 py-2 text-sm text-[#0b2820] focus:border-[#128564]"
                >
                  <option value="">Tất cả điểm đến</option>
                  {VIETNAM_PROVINCES.map((p) => (
                    <option key={p.code} value={p.name}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="min-h-11 flex-1 rounded-xl bg-[#128564] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0e6f53]"
                >
                  Áp dụng lọc
                </button>
                <Link
                  href="/tours"
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#d6e6df] px-3.5 py-2 text-sm font-semibold text-[#3d5a52] transition hover:bg-[#edf6f1] hover:text-[#0b2820]"
                >
                  Đặt lại
                </Link>
              </div>
            </form>
          </search>
        </aside>

        {/* Tour List + Pagination */}
        <section className="min-w-0 space-y-5">
          {tourData.items.length > 0 ? (
            <>
              <div className="flex flex-col gap-5">
                {tourData.items.map((tour, index) => (
                  <HorizontalTourCard
                    key={tour.id}
                    tour={tour}
                    token={token}
                    initialWished={wishedIds.has(tour.id)}
                    priority={index === 0}
                  />
                ))}
              </div>

              {totalPages > 1 && (
                <nav aria-label="Phân trang danh sách tour" className="flex flex-wrap items-center justify-center gap-2 pt-4">
                  {currentPageDisplay > 1 && (
                    <Link
                      href={buildPageHref(currentPageDisplay - 1)}
                      className="rounded-xl border border-[#d6e6df] bg-white px-4 py-2 text-sm font-semibold text-[#0b2820] transition hover:bg-[#edf6f1]"
                    >
                      Trang trước
                    </Link>
                  )}
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <Link
                      key={p}
                      href={buildPageHref(p)}
                      aria-current={p === currentPageDisplay ? "page" : undefined}
                      className={`flex h-10 min-w-10 items-center justify-center rounded-xl px-3 text-sm font-bold transition ${
                        p === currentPageDisplay
                          ? "bg-[#128564] text-white"
                          : "border border-[#d6e6df] bg-white text-[#0b2820] hover:bg-[#edf6f1]"
                      }`}
                    >
                      {p}
                    </Link>
                  ))}
                  {currentPageDisplay < totalPages && (
                    <Link
                      href={buildPageHref(currentPageDisplay + 1)}
                      className="rounded-xl border border-[#d6e6df] bg-white px-4 py-2 text-sm font-semibold text-[#0b2820] transition hover:bg-[#edf6f1]"
                    >
                      Trang sau
                    </Link>
                  )}
                </nav>
              )}
            </>
          ) : (
            <div className="rounded-2xl border border-dashed border-[#b8d4c8] bg-white p-10 text-center space-y-3">
              <p className="text-lg font-bold text-[#0b2820]">Không tìm thấy tour phù hợp</p>
              <p className="text-sm text-[#3d5a52]">
                Hãy thử nới lỏng khoảng ngân sách hoặc xóa bớt tiêu chí lọc để xem thêm hành trình.
              </p>
              <Link
                href="/tours"
                className="inline-flex rounded-xl bg-[#128564] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0e6f53]"
              >
                Xem toàn bộ tour
              </Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
