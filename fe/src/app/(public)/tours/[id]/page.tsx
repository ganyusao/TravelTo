import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, CheckCircle2, Clock, MapPin, Star, XCircle, Users } from "lucide-react";
import { formatCurrencyVnd, formatDateVi } from "@/lib/format";
import { getTourDetail, getRelatedTours } from "@/lib/api/public";
import { TourDepartureCalendar } from "@/components/tours/tour-departure-calendar";
import { TourImageSlider } from "@/components/tours/tour-image-slider";
import { TourLocationMap } from "@/components/tours/tour-location-map";
import { TourReviews } from "@/components/tours/tour-reviews";
import { RelatedTours } from "@/components/tours/related-tours";
import { auth } from "@/auth";
import { checkWishlistStatus } from "@/lib/api/private";
import { FavoriteButton } from "@/components/tours/favorite-button";

interface TourDetailPageProps {
  params: Promise<{ id: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

function parseLines(text?: string | null): string[] {
  if (!text) return [];
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export default async function TourDetailPage({ params, searchParams }: TourDetailPageProps) {
  const [{ id }, resolvedSearchParams, session] = await Promise.all([
    params,
    searchParams ?? Promise.resolve({} as Record<string, string | string[] | undefined>),
    auth(),
  ]);

  const numericId = Number(id);
  const dateFromUrl = typeof resolvedSearchParams.date === "string" ? resolvedSearchParams.date : undefined;
  if (Number.isNaN(numericId)) notFound();

  const token = session?.backendAccessToken;

  const [tour, relatedToursResponse, wishlistStatus] = await Promise.all([
    getTourDetail(numericId).catch(() => null),
    getRelatedTours(numericId).catch(() => null),
    token ? checkWishlistStatus(token, numericId).catch(() => ({ isWished: false })) : Promise.resolve({ isWished: false }),
  ]);

  if (!tour) notFound();

  const relatedTours = relatedToursResponse?.items ?? [];
  const selectedDeparture = tour.departures?.find((d) => d.departureDate === dateFromUrl) ?? null;
  const additionalInfo = tour.additionalInfo ?? {
    attractions: "",
    cuisine: "",
    suitableFor: "",
    idealTime: "",
    transport: "",
    promotion: "",
    notes: "",
  };

  const galleryImages = tour.imageUrls?.length > 0 ? tour.imageUrls : [tour.imageUrl];
  const itineraryDays = parseLines(tour.itinerary);
  const includedList = parseLines(tour.includedServices);
  const excludedList = parseLines(tour.excludedServices);

  return (
    <div className="space-y-8">
      <Link
        href="/tours"
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#128564] transition hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Quay lại danh sách tour
      </Link>

      <section className="grid items-start gap-6 xl:grid-cols-[1fr_360px]">
        <div className="min-w-0 space-y-6">
          {/* Main Hero & Overview Card */}
          <div className="space-y-5 rounded-2xl border border-[#d6e6df] bg-white p-5 md:p-6">
            <TourImageSlider images={galleryImages} title={tour.title} />

            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1 rounded-lg bg-[#edf6f1] px-3 py-1 text-xs font-bold text-[#128564]">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  {tour.provinceName}
                </span>
                {tour.averageRating ? (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-[#fff8e6] px-3 py-1 text-xs font-bold text-[#7c5500]">
                    <Star className="h-3.5 w-3.5 fill-[#e59a00] text-[#e59a00]" aria-hidden="true" />
                    {tour.averageRating.toFixed(1)} ({tour.reviewCount} đánh giá)
                  </span>
                ) : null}
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-[#0b2820] md:text-4xl">
                {tour.title}
              </h1>
              <p className="text-base text-[#3d5a52] md:text-lg">{tour.summary}</p>

              <div className="grid gap-3 rounded-2xl bg-[#f3f9f6] p-4 text-sm text-[#0b2820] sm:grid-cols-3">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 shrink-0 text-[#128564]" aria-hidden="true" />
                  <span>
                    <strong className="font-semibold">{tour.days} ngày {tour.nights} đêm</strong>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 shrink-0 text-[#128564]" aria-hidden="true" />
                  <span className="truncate">
                    {tour.departureLocation} → {tour.destinationLocation}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 shrink-0 text-[#128564]" aria-hidden="true" />
                  <span>Tổng chỗ mở: <strong>{tour.slotsAvailable}</strong></span>
                </div>
              </div>

              <p className="leading-relaxed text-[#25453c]">{tour.description}</p>
            </div>
          </div>

          {/* Day-by-Day Itinerary */}
          {itineraryDays.length > 0 && (
            <section className="space-y-4 rounded-2xl border border-[#d6e6df] bg-white p-5 md:p-6">
              <h2 className="text-2xl font-bold text-[#0b2820]">Lịch trình chi tiết</h2>
              <div className="space-y-2.5">
                {itineraryDays.map((line, idx) => {
                  const [heading, ...rest] = line.split("|");
                  const detail = rest.join("|").trim();
                  return (
                    <details
                      key={idx}
                      open={idx === 0}
                      className="group rounded-xl border border-[#d6e6df] bg-[#fafdfb] open:bg-white"
                    >
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 text-sm font-bold text-[#0b2820] sm:text-base">
                        <span>{heading.trim()}</span>
                        <span className="shrink-0 text-xs font-semibold text-[#128564] group-open:hidden">
                          Xem chi tiết
                        </span>
                        <span className="hidden shrink-0 text-xs font-semibold text-[#3d5a52] group-open:inline">
                          Thu gọn
                        </span>
                      </summary>
                      {detail && (
                        <div className="border-t border-[#edf6f1] px-4 py-3 text-sm leading-relaxed text-[#3d5a52]">
                          {detail}
                        </div>
                      )}
                    </details>
                  );
                })}
              </div>
            </section>
          )}

          {/* Included / Excluded Services */}
          {(includedList.length > 0 || excludedList.length > 0) && (
            <section className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-[#d6e6df] bg-white p-5">
                <h2 className="flex items-center gap-2 text-lg font-bold text-[#0b2820]">
                  <CheckCircle2 className="h-5 w-5 text-[#128564]" aria-hidden="true" />
                  Dịch vụ bao gồm
                </h2>
                <ul className="mt-3 space-y-2 text-sm text-[#3d5a52]">
                  {includedList.map((item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#128564]" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-[#d6e6df] bg-white p-5">
                <h2 className="flex items-center gap-2 text-lg font-bold text-[#0b2820]">
                  <XCircle className="h-5 w-5 text-[#b54315]" aria-hidden="true" />
                  Không bao gồm
                </h2>
                <ul className="mt-3 space-y-2 text-sm text-[#3d5a52]">
                  {excludedList.map((item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#b54315]" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          {/* Departure Calendar */}
          <div id="lich-khoi-hanh">
            <TourDepartureCalendar
              departures={tour.departures ?? []}
              initialDate={dateFromUrl}
              departureLocation={tour.departureLocation}
              destinationLocation={tour.destinationLocation}
              transportText={additionalInfo.transport || ""}
            />
          </div>
        </div>

        {/* Sticky Booking Sidebar */}
        <aside className="sticky top-24 z-10 flex h-fit flex-col gap-4 rounded-2xl border border-[#d6e6df] bg-white p-5 shadow-[0_14px_30px_rgba(11,40,32,0.06)]">
          {selectedDeparture ? (
            <>
              <div>
                <p className="text-xs font-semibold text-[#3d5a52]">Giá đợt đã chọn</p>
                <p className="mt-1 flex items-baseline gap-1.5">
                  <span className="font-mono text-3xl font-extrabold tabular-nums text-[#b54315]">
                    {formatCurrencyVnd(selectedDeparture.price)}
                  </span>
                  <span className="text-sm font-medium text-[#3d5a52]">/ khách</span>
                </p>
              </div>
              <div className="space-y-2.5 border-y border-[#edf6f1] py-4 text-sm text-[#3d5a52]">
                <p className="flex justify-between gap-2">
                  <span>Mã tour</span>
                  <span className="font-mono font-semibold text-[#0b2820]">{tour.provinceCode}-{tour.id}</span>
                </p>
                <p className="flex justify-between gap-2">
                  <span>Khởi hành</span>
                  <span className="font-semibold text-[#0b2820]">{tour.departureLocation}</span>
                </p>
                <p className="flex justify-between gap-2">
                  <span>Ngày đi</span>
                  <span className="font-semibold text-[#0b2820]">{formatDateVi(selectedDeparture.departureDate)}</span>
                </p>
                <p className="flex justify-between gap-2">
                  <span>Thời lượng</span>
                  <span className="font-semibold text-[#0b2820]">{tour.days}N{tour.nights}Đ</span>
                </p>
                <p className="flex justify-between gap-2">
                  <span>Chỗ còn nhận</span>
                  <span className="font-bold text-[#b54315]">{selectedDeparture.slotsAvailable} chỗ</span>
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <Link
                  href={`/tours/${tour.id}#lich-khoi-hanh`}
                  scroll={false}
                  className="inline-flex min-h-12 items-center gap-1.5 rounded-xl border border-[#d6e6df] px-3.5 py-2.5 text-sm font-semibold text-[#0b2820] transition hover:bg-[#edf6f1]"
                >
                  <Calendar className="h-4 w-4 text-[#128564]" aria-hidden="true" />
                  Đổi ngày
                </Link>
                {selectedDeparture.slotsAvailable > 0 ? (
                  <Link
                    href={`/checkout/${tour.id}?departureId=${selectedDeparture.id}`}
                    className="inline-flex min-h-12 flex-1 items-center justify-center rounded-xl bg-[#b54315] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#94340e]"
                  >
                    Đặt tour ngay
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="inline-flex min-h-12 flex-1 cursor-not-allowed items-center justify-center rounded-xl bg-[#c8d6d0] px-4 py-2.5 text-sm font-bold text-[#4a655d]"
                  >
                    Đã hết chỗ
                  </button>
                )}
              </div>
            </>
          ) : (
            <>
              <div>
                <p className="text-xs font-semibold text-[#3d5a52]">Giá trọn gói từ</p>
                <p className="mt-1 font-mono text-3xl font-extrabold tabular-nums text-[#b54315]">
                  {formatCurrencyVnd(tour.price)}
                </p>
              </div>
              <div className="space-y-2 border-y border-[#edf6f1] py-4 text-sm text-[#3d5a52]">
                <p className="flex justify-between gap-2">
                  <span>Khởi hành</span>
                  <span className="font-semibold text-[#0b2820]">{tour.departureLocation}</span>
                </p>
                <p className="flex justify-between gap-2">
                  <span>Điểm đến</span>
                  <span className="font-semibold text-[#0b2820]">{tour.destinationLocation}</span>
                </p>
                <p className="flex justify-between gap-2">
                  <span>Phương tiện</span>
                  <span className="font-semibold text-[#0b2820]">{additionalInfo.transport || "Xe du lịch"}</span>
                </p>
                <p className="flex justify-between gap-2">
                  <span>Chỗ trống</span>
                  <span className="font-semibold text-[#128564]">{tour.slotsAvailable} chỗ</span>
                </p>
              </div>
              <a
                href="#lich-khoi-hanh"
                className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[#128564] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#0e6f53]"
              >
                Chọn ngày khởi hành
              </a>
            </>
          )}

          <FavoriteButton tourId={tour.id} initialIsWished={wishlistStatus.isWished} token={token} />
        </aside>
      </section>

      {/* Additional Info Grid */}
      <section className="deferred-section space-y-5 rounded-2xl border border-[#d6e6df] bg-white p-5 md:p-7">
        <h2 className="text-2xl font-bold text-[#0b2820]">Thông tin bổ sung</h2>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[
            { label: "Điểm tham quan", value: additionalInfo.attractions },
            { label: "Ẩm thực đặc sắc", value: additionalInfo.cuisine },
            { label: "Đối tượng phù hợp", value: additionalInfo.suitableFor },
            { label: "Thời điểm lý tưởng", value: additionalInfo.idealTime },
            { label: "Phương tiện di chuyển", value: additionalInfo.transport },
            { label: "Ưu đãi kèm theo", value: additionalInfo.promotion },
          ].map((item) => (
            <article key={item.label} className="rounded-xl border border-[#e3efe9] bg-[#f7faf8] p-4">
              <p className="text-xs font-bold text-[#128564]">{item.label}</p>
              <p className="mt-1.5 text-sm text-[#0b2820]">{item.value || "Đang cập nhật"}</p>
            </article>
          ))}
        </div>

        {additionalInfo.notes && (
          <div className="rounded-xl border border-[#f2d0bd] bg-[#fff7f2] p-4 text-sm text-[#7d3414]">
            <p className="font-bold">Lưu ý quan trọng</p>
            <p className="mt-1">{additionalInfo.notes}</p>
          </div>
        )}
      </section>

      {/* Lazy Interactive Map */}
      <section className="deferred-section space-y-4 rounded-2xl border border-[#d6e6df] bg-white p-5 md:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-[#0b2820]">Bản đồ lộ trình</h2>
            <p className="mt-1 text-sm text-[#3d5a52]">
              Từ <strong className="text-[#0b2820]">{tour.departureLocation}</strong> đến{" "}
              <strong className="text-[#0b2820]">{tour.destinationLocation}</strong>
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs font-medium text-[#3d5a52]">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#128564]" /> Khởi hành
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#b54315]" /> Điểm đến
            </span>
          </div>
        </div>
        <TourLocationMap
          destinationLocation={tour.destinationLocation}
          departureLocation={tour.departureLocation}
          tourTitle={tour.title}
          provinceName={tour.provinceName}
        />
      </section>

      <RelatedTours tours={relatedTours} />

      <section className="deferred-section rounded-2xl border border-[#d6e6df] bg-white p-5 md:p-7">
        <TourReviews
          tourId={tour.id}
          token={token}
          currentUserId={session?.user?.id ? Number(session.user.id) : undefined}
          currentUserRole={session?.user?.role}
          currentUserName={session?.user?.name || undefined}
          currentUserAvatar={session?.user?.image || undefined}
        />
      </section>
    </div>
  );
}
