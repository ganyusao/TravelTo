import {
  AdminTourDepartureUpsertPayload,
  AdminTourDetail,
  AdminTourListItem,
  AdminTourUpsertPayload,
  Booking,
  BookingStatus,
  DashboardStatsDto,
  NotificationDto,
  PagedResponse,
  PaymentMethod,
  ReviewRequest,
  ReviewResponse,
  TourDeparture,
  UserDto,
  UserProfileDto,
  UserProfileUpdateRequest,
  UserRole,
  VoucherDto,
  VoucherUpsertPayload,
  WishlistDto,
} from "@/types/travel";
import { apiFetch } from "@/lib/api/client";

function authHeaders(token: string) {
  return { Authorization: `Bearer ${token}` };
}

// Bookings
export async function getMyBookings(token: string): Promise<Booking[]> {
  return apiFetch<Booking[]>("/api/v1/bookings/me", {
    headers: authHeaders(token),
    cache: "no-store",
  });
}

export async function getBookingDetail(token: string, id: number): Promise<Booking> {
  return apiFetch<Booking>(`/api/v1/bookings/${id}`, {
    headers: authHeaders(token),
    cache: "no-store",
  });
}

export async function createDirectBooking(
  token: string,
  payload: {
    tourId: number;
    departureId: number;
    adultGuests: number;
    childGuests: number;
    toddlerGuests: number;
    infantGuests: number;
    contactName: string;
    contactPhone: string;
    contactNotes?: string;
    voucherCode?: string;
    paymentMethod: PaymentMethod;
  },
): Promise<Booking> {
  return apiFetch<Booking>("/api/v1/bookings", {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
    cache: "no-store",
  });
}

export async function cancelMyBooking(token: string, id: number, reason: string): Promise<Booking> {
  return apiFetch<Booking>(`/api/v1/bookings/${id}/cancel`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify({ reason }),
    cache: "no-store",
  });
}

export async function submitOrder(
  token: string,
  payload: {
    tourId: number;
    departureId: number;
    adultGuests: number;
    childGuests: number;
    toddlerGuests: number;
    infantGuests: number;
    contactName: string;
    contactPhone: string;
    contactNotes?: string;
    voucherCode?: string;
    paymentMethod?: PaymentMethod;
  },
): Promise<{ paymentUrl: string }> {
  return apiFetch<{ paymentUrl: string }>("/api/v1/payment/vnpay/submit-order", {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
    cache: "no-store",
  });
}

export async function repayBooking(token: string, bookingId: number): Promise<{ paymentUrl: string }> {
  return apiFetch<{ paymentUrl: string }>(`/api/v1/payment/vnpay/repay/${bookingId}`, {
    method: "POST",
    headers: authHeaders(token),
    cache: "no-store",
  });
}

export async function getAdminBookings(
  token: string,
  params?: { status?: string; q?: string },
): Promise<Booking[]> {
  const sp = new URLSearchParams();
  if (params?.status && params.status !== "ALL") sp.set("status", params.status);
  if (params?.q) sp.set("q", params.q);
  const query = sp.toString();
  return apiFetch<Booking[]>(query ? `/api/v1/admin/bookings?${query}` : "/api/v1/admin/bookings", {
    headers: authHeaders(token),
    cache: "no-store",
  });
}

export async function updateBookingStatus(token: string, id: number, status: BookingStatus): Promise<Booking> {
  return apiFetch<Booking>(`/api/v1/admin/bookings/${id}/status`, {
    method: "PATCH",
    headers: authHeaders(token),
    body: JSON.stringify({ status }),
    cache: "no-store",
  });
}

// Admin Tours
export async function getAdminTours(
  token: string,
  params?: { page?: number; size?: number },
): Promise<PagedResponse<AdminTourListItem>> {
  const sp = new URLSearchParams();
  if (typeof params?.page === "number") sp.set("page", String(params.page));
  if (typeof params?.size === "number") sp.set("size", String(params.size));
  const query = sp.toString();
  return apiFetch<PagedResponse<AdminTourListItem>>(
    query ? `/api/v1/admin/tours?${query}` : "/api/v1/admin/tours",
    { headers: authHeaders(token), cache: "no-store" },
  );
}

export async function getAdminTourDetail(token: string, id: number): Promise<AdminTourDetail> {
  return apiFetch<AdminTourDetail>(`/api/v1/admin/tours/${id}`, {
    headers: authHeaders(token),
    cache: "no-store",
  });
}

export async function createAdminTour(token: string, payload: AdminTourUpsertPayload): Promise<AdminTourDetail> {
  return apiFetch<AdminTourDetail>("/api/v1/admin/tours", {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
    cache: "no-store",
  });
}

export async function updateAdminTour(
  token: string,
  id: number,
  payload: AdminTourUpsertPayload,
): Promise<AdminTourDetail> {
  return apiFetch<AdminTourDetail>(`/api/v1/admin/tours/${id}`, {
    method: "PUT",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
    cache: "no-store",
  });
}

export async function deleteAdminTour(token: string, id: number): Promise<void> {
  return apiFetch<void>(`/api/v1/admin/tours/${id}`, {
    method: "DELETE",
    headers: authHeaders(token),
    cache: "no-store",
  });
}

export async function createAdminTourDeparture(
  token: string,
  tourId: number,
  payload: AdminTourDepartureUpsertPayload,
): Promise<TourDeparture> {
  return apiFetch<TourDeparture>(`/api/v1/admin/tours/${tourId}/departures`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
    cache: "no-store",
  });
}

export async function updateAdminTourDeparture(
  token: string,
  tourId: number,
  departureId: number,
  payload: AdminTourDepartureUpsertPayload,
): Promise<TourDeparture> {
  return apiFetch<TourDeparture>(`/api/v1/admin/tours/${tourId}/departures/${departureId}`, {
    method: "PUT",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
    cache: "no-store",
  });
}

export async function deleteAdminTourDeparture(
  token: string,
  tourId: number,
  departureId: number,
): Promise<void> {
  return apiFetch<void>(`/api/v1/admin/tours/${tourId}/departures/${departureId}`, {
    method: "DELETE",
    headers: authHeaders(token),
    cache: "no-store",
  });
}

// Profile & Account
export async function getUserProfile(token: string): Promise<UserProfileDto> {
  return apiFetch<UserProfileDto>("/api/v1/users/me", {
    headers: authHeaders(token),
    cache: "no-store",
  });
}

export async function updateUserProfile(
  token: string,
  payload: UserProfileUpdateRequest,
): Promise<UserProfileDto> {
  return apiFetch<UserProfileDto>("/api/v1/users/me", {
    method: "PUT",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
    cache: "no-store",
  });
}

export async function changePassword(
  token: string,
  payload: { oldPassword: string; newPassword: string },
): Promise<void> {
  return apiFetch<void>("/api/v1/users/me/password", {
    method: "PUT",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
    cache: "no-store",
  });
}

export async function deleteAccount(token: string): Promise<void> {
  return apiFetch<void>("/api/v1/users/me", {
    method: "DELETE",
    headers: authHeaders(token),
    cache: "no-store",
  });
}

// Admin Users
export async function getAdminUsers(
  token: string,
  params?: { q?: string; role?: UserRole | ""; page?: number; size?: number },
): Promise<PagedResponse<UserDto>> {
  const sp = new URLSearchParams();
  if (params?.q) sp.set("q", params.q);
  if (params?.role) sp.set("role", params.role);
  if (typeof params?.page === "number") sp.set("page", String(params.page));
  if (typeof params?.size === "number") sp.set("size", String(params.size));
  const query = sp.toString();
  return apiFetch<PagedResponse<UserDto>>(query ? `/api/v1/admin/users?${query}` : "/api/v1/admin/users", {
    headers: authHeaders(token),
    cache: "no-store",
  });
}

export async function updateAdminUserRole(token: string, id: number, role: UserRole): Promise<UserDto> {
  return apiFetch<UserDto>(`/api/v1/admin/users/${id}/role`, {
    method: "PATCH",
    headers: authHeaders(token),
    body: JSON.stringify({ role }),
    cache: "no-store",
  });
}

export async function updateAdminUserLock(token: string, id: number, locked: boolean): Promise<UserDto> {
  return apiFetch<UserDto>(`/api/v1/admin/users/${id}/lock`, {
    method: "PATCH",
    headers: authHeaders(token),
    body: JSON.stringify({ locked }),
    cache: "no-store",
  });
}

// Wishlists
export async function getMyWishlists(
  token: string,
  params?: { page?: number; size?: number },
): Promise<PagedResponse<WishlistDto>> {
  const sp = new URLSearchParams();
  if (typeof params?.page === "number") sp.set("page", String(params.page));
  if (typeof params?.size === "number") sp.set("size", String(params.size));
  const query = sp.toString();
  return apiFetch<PagedResponse<WishlistDto>>(query ? `/api/v1/wishlists?${query}` : "/api/v1/wishlists", {
    headers: authHeaders(token),
    cache: "no-store",
  });
}

export async function checkWishlistStatus(token: string, tourId: number): Promise<{ isWished: boolean }> {
  return apiFetch<{ isWished: boolean }>(`/api/v1/wishlists/tours/${tourId}/status`, {
    headers: authHeaders(token),
    cache: "no-store",
  });
}

export async function addWishlist(token: string, tourId: number): Promise<void> {
  return apiFetch<void>(`/api/v1/wishlists/tours/${tourId}`, {
    method: "POST",
    headers: authHeaders(token),
    cache: "no-store",
  });
}

export async function removeWishlist(token: string, tourId: number): Promise<void> {
  return apiFetch<void>(`/api/v1/wishlists/tours/${tourId}`, {
    method: "DELETE",
    headers: authHeaders(token),
    cache: "no-store",
  });
}

// Reviews
export async function createTourReview(
  token: string,
  tourId: number,
  payload: ReviewRequest,
): Promise<ReviewResponse> {
  return apiFetch<ReviewResponse>(`/api/v1/tours/${tourId}/reviews`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
    cache: "no-store",
  });
}

export async function deleteTourReview(token: string, tourId: number, reviewId: number): Promise<void> {
  return apiFetch<void>(`/api/v1/tours/${tourId}/reviews/${reviewId}`, {
    method: "DELETE",
    headers: authHeaders(token),
    cache: "no-store",
  });
}

export async function getAdminReviews(
  token: string,
  params?: { page?: number; size?: number },
): Promise<PagedResponse<ReviewResponse>> {
  const sp = new URLSearchParams();
  if (typeof params?.page === "number") sp.set("page", String(params.page));
  if (typeof params?.size === "number") sp.set("size", String(params.size));
  const query = sp.toString();
  return apiFetch<PagedResponse<ReviewResponse>>(
    query ? `/api/v1/admin/reviews?${query}` : "/api/v1/admin/reviews",
    { headers: authHeaders(token), cache: "no-store" },
  );
}

export async function deleteAdminReview(token: string, reviewId: number): Promise<void> {
  return apiFetch<void>(`/api/v1/admin/reviews/${reviewId}`, {
    method: "DELETE",
    headers: authHeaders(token),
    cache: "no-store",
  });
}

// Vouchers (Admin)
export async function getAdminVouchers(token: string): Promise<VoucherDto[]> {
  return apiFetch<VoucherDto[]>("/api/v1/admin/vouchers", {
    headers: authHeaders(token),
    cache: "no-store",
  });
}

export async function createAdminVoucher(token: string, payload: VoucherUpsertPayload): Promise<VoucherDto> {
  return apiFetch<VoucherDto>("/api/v1/admin/vouchers", {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
    cache: "no-store",
  });
}

export async function updateAdminVoucher(
  token: string,
  id: number,
  payload: VoucherUpsertPayload,
): Promise<VoucherDto> {
  return apiFetch<VoucherDto>(`/api/v1/admin/vouchers/${id}`, {
    method: "PUT",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
    cache: "no-store",
  });
}

export async function deleteAdminVoucher(token: string, id: number): Promise<void> {
  return apiFetch<void>(`/api/v1/admin/vouchers/${id}`, {
    method: "DELETE",
    headers: authHeaders(token),
    cache: "no-store",
  });
}

// Notifications
export async function getNotifications(
  token: string,
  params?: { page?: number; size?: number },
): Promise<PagedResponse<NotificationDto>> {
  const sp = new URLSearchParams();
  if (typeof params?.page === "number") sp.set("page", String(params.page));
  if (typeof params?.size === "number") sp.set("size", String(params.size));
  const query = sp.toString();
  return apiFetch<PagedResponse<NotificationDto>>(
    query ? `/api/v1/notifications?${query}` : "/api/v1/notifications",
    { headers: authHeaders(token), cache: "no-store" },
  );
}

export async function getUnreadNotificationCount(token: string): Promise<{ unreadCount: number }> {
  return apiFetch<{ unreadCount: number }>("/api/v1/notifications/unread-count", {
    headers: authHeaders(token),
    cache: "no-store",
  });
}

export async function markNotificationRead(token: string, id: number): Promise<void> {
  return apiFetch<void>(`/api/v1/notifications/${id}/read`, {
    method: "PUT",
    headers: authHeaders(token),
    cache: "no-store",
  });
}

export async function markAllNotificationsRead(token: string): Promise<void> {
  return apiFetch<void>("/api/v1/notifications/read-all", {
    method: "PUT",
    headers: authHeaders(token),
    cache: "no-store",
  });
}

// Dashboard
export async function getDashboardStats(token: string, months: 6 | 12 = 6): Promise<DashboardStatsDto> {
  return apiFetch<DashboardStatsDto>(`/api/v1/admin/dashboard/stats?months=${months}`, {
    headers: authHeaders(token),
    cache: "no-store",
  });
}
