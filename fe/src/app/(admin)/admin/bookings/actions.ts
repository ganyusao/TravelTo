"use server";

import { auth } from "@/auth";
import { updateBookingStatus } from "@/lib/api/private";
import { ApiHttpError } from "@/lib/api/client";
import { BookingStatus } from "@/types/travel";
import { redirect } from "next/navigation";

const VALID_STATUSES: BookingStatus[] = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"];

export async function updateBookingStatusAction(formData: FormData) {
  const session = await auth();
  if (!session?.backendAccessToken || session.user?.role !== "ADMIN") {
    redirect("/");
  }

  const id = Number(formData.get("bookingId"));
  const rawStatus = String(formData.get("status") ?? "PENDING") as BookingStatus;
  const status = VALID_STATUSES.includes(rawStatus) ? rawStatus : "PENDING";

  if (!id || Number.isNaN(id)) {
    redirect("/admin/bookings?error=invalid");
  }

  let failedMsg: string | null = null;
  let sessionExpired = false;

  try {
    await updateBookingStatus(session.backendAccessToken, id, status);
  } catch (error) {
    if (error instanceof ApiHttpError && (error.status === 401 || error.status === 403)) {
      sessionExpired = true;
    } else {
      failedMsg = error instanceof ApiHttpError ? error.message : "Cập nhật trạng thái thất bại.";
    }
  }

  if (sessionExpired) redirect("/login?reason=session-expired");
  if (failedMsg) redirect(`/admin/bookings?error=${encodeURIComponent(failedMsg)}`);

  redirect("/admin/bookings?updated=1");
}
