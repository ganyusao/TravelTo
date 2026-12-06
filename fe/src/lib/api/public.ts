import {
  PagedResponse,
  ReviewResponse,
  TourDetail,
  TourFilterOptions,
  TourItem,
  VoucherDto,
  VoucherValidationResponse,
} from "@/types/travel";
import { apiFetch } from "@/lib/api/client";

export async function getHighlights(): Promise<TourItem[]> {
  try {
    return await apiFetch<TourItem[]>("/api/v1/home/highlights", {
      next: { revalidate: 120 },
    });
  } catch {
    return [];
  }
}

export async function getTours(filters?: {
  q?: string;
  provinceCode?: string;
  departureLocation?: string;
  destinationLocation?: string;
  minPrice?: string | number;
  maxPrice?: string | number;
  minDays?: string | number;
  maxDays?: string | number;
  sort?: string;
  page?: number;
  size?: number;
}): Promise<PagedResponse<TourItem>> {
  const searchParams = new URLSearchParams();

  if (filters?.q) searchParams.set("q", filters.q);
  if (filters?.provinceCode) searchParams.set("provinceCode", filters.provinceCode);
  if (filters?.departureLocation) searchParams.set("departureLocation", filters.departureLocation);
  if (filters?.destinationLocation) searchParams.set("destinationLocation", filters.destinationLocation);
  if (filters?.minPrice !== undefined && filters.minPrice !== "") searchParams.set("minPrice", String(filters.minPrice));
  if (filters?.maxPrice !== undefined && filters.maxPrice !== "") searchParams.set("maxPrice", String(filters.maxPrice));
  if (filters?.minDays !== undefined && filters.minDays !== "") searchParams.set("minDays", String(filters.minDays));
  if (filters?.maxDays !== undefined && filters.maxDays !== "") searchParams.set("maxDays", String(filters.maxDays));
  if (filters?.sort) searchParams.set("sort", filters.sort);
  if (typeof filters?.page === "number") searchParams.set("page", String(filters.page));
  if (typeof filters?.size === "number") searchParams.set("size", String(filters.size));

  const query = searchParams.toString();
  const path = query ? `/api/v1/tours?${query}` : "/api/v1/tours";

  try {
    return await apiFetch<PagedResponse<TourItem>>(path, {
      next: { revalidate: 60 },
    });
  } catch {
    return { items: [], totalElements: 0, totalPages: 0, page: 0, size: 9 };
  }
}

export async function getTourFilterOptions(): Promise<TourFilterOptions> {
  try {
    return await apiFetch<TourFilterOptions>("/api/v1/tours/filters", {
      next: { revalidate: 300 },
    });
  } catch {
    return { departureLocations: [], destinationLocations: [] };
  }
}

export async function getTourDetail(id: number): Promise<TourDetail> {
  return apiFetch<TourDetail>(`/api/v1/tours/${id}`, {
    next: { revalidate: 60 },
  });
}

export async function getRelatedTours(id: number): Promise<PagedResponse<TourItem>> {
  return apiFetch<PagedResponse<TourItem>>(`/api/v1/tours/${id}/related`, {
    next: { revalidate: 60 },
  });
}

export async function getTourReviews(id: number, page = 0, size = 10): Promise<PagedResponse<ReviewResponse>> {
  return apiFetch<PagedResponse<ReviewResponse>>(`/api/v1/tours/${id}/reviews?page=${page}&size=${size}`, {
    cache: "no-store",
  });
}

export async function getActiveVouchers(): Promise<VoucherDto[]> {
  try {
    return await apiFetch<VoucherDto[]>("/api/v1/vouchers/active", {
      next: { revalidate: 120 },
    });
  } catch {
    return [];
  }
}

export async function validateVoucher(code: string, amount: number): Promise<VoucherValidationResponse> {
  const params = new URLSearchParams({ code, amount: String(amount) });
  return apiFetch<VoucherValidationResponse>(`/api/v1/vouchers/validate?${params.toString()}`, {
    cache: "no-store",
  });
}

export async function requestPasswordReset(email: string): Promise<{ success: boolean; message: string }> {
  return apiFetch<{ success: boolean; message: string }>("/api/v1/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export async function resetPasswordWithOtp(
  email: string,
  otp: string,
  newPassword: string,
  confirmPassword: string,
): Promise<{ success: boolean; message: string }> {
  return apiFetch<{ success: boolean; message: string }>("/api/v1/auth/reset-password", {
    method: "POST",
    body: JSON.stringify({ email, code: otp, newPassword, confirmPassword }),
  });
}
