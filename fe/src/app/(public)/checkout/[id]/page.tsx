import { getActiveVouchers, getTourDetail } from "@/lib/api/public";
import { getUserProfile } from "@/lib/api/private";
import { notFound, redirect } from "next/navigation";
import { CheckoutForm } from "@/components/tours/checkout-form";
import { auth } from "@/auth";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface CheckoutPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ departureId?: string }>;
}

export default async function CheckoutPage({ params, searchParams }: CheckoutPageProps) {
  const session = await auth();
  if (!session?.backendAccessToken) {
    redirect("/login");
  }

  const [{ id }, { departureId }] = await Promise.all([params, searchParams]);
  const numericTourId = Number(id);
  const numericDepartureId = Number(departureId);

  if (Number.isNaN(numericTourId) || Number.isNaN(numericDepartureId)) {
    notFound();
  }

  const [tour, profile, activeVouchers] = await Promise.all([
    getTourDetail(numericTourId).catch(() => null),
    getUserProfile(session.backendAccessToken).catch(() => null),
    getActiveVouchers(),
  ]);

  if (!tour) notFound();
  const departure = (tour.departures || []).find((d) => d.id === numericDepartureId);
  if (!departure) notFound();

  return (
    <div className="space-y-6">
      <Link
        href={`/tours/${tour.id}`}
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#128564] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Quay lại chi tiết tour
      </Link>

      <div>
        <p className="text-sm font-semibold text-[#128564]">Bước cuối · Hoàn tất đặt chỗ</p>
        <h1 className="mt-1 text-3xl font-extrabold text-[#0b2820] md:text-4xl">
          Xác nhận thông tin & thanh toán
        </h1>
      </div>

      <CheckoutForm
        tourId={tour.id}
        departureId={departure.id}
        pricePerGuest={departure.price}
        slotsAvailable={departure.slotsAvailable}
        departureDate={departure.departureDate}
        tourTitle={tour.title}
        token={session.backendAccessToken}
        initialName={profile?.fullName || session.user?.name || ""}
        initialPhone={profile?.phone || ""}
        activeVouchers={activeVouchers}
      />
    </div>
  );
}
