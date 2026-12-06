export type UserRole = "USER" | "ADMIN";
export type TourStatus = "DRAFT" | "PUBLISHED";
export type BookingStatus = "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED";
export type DiscountType = "PERCENT" | "FIXED";
export type PaymentMethod = "VNPAY" | "BANK_TRANSFER" | "CASH_AT_OFFICE";

export interface TourDeparture {
  id: number;
  departureDate: string;
  returnDate: string;
  price: number;
  slotsTotal: number;
  slotsAvailable: number;
}

export interface TourAdditionalInfo {
  attractions: string | null;
  cuisine: string | null;
  suitableFor: string | null;
  idealTime: string | null;
  transport: string | null;
  promotion: string | null;
  notes: string | null;
}

export interface TourItem {
  id: number;
  title: string;
  summary: string;
  price: number;
  days: number;
  nights: number;
  imageUrl: string;
  provinceCode: string;
  provinceName: string;
  departureLocation: string;
  destinationLocation: string;
  slotsAvailable: number;
  nextDepartures?: string[];
  transport?: string | null;
  averageRating?: number | null;
  reviewCount?: number;
}

export interface TourDetail {
  id: number;
  title: string;
  summary: string;
  description: string;
  price: number;
  days: number;
  nights: number;
  imageUrl: string;
  imageUrls: string[];
  provinceCode: string;
  provinceName: string;
  departureLocation: string;
  destinationLocation: string;
  slotsAvailable: number;
  createdAt: string;
  departures: TourDeparture[];
  additionalInfo: TourAdditionalInfo;
  itinerary?: string | null;
  includedServices?: string | null;
  excludedServices?: string | null;
  averageRating?: number | null;
  reviewCount?: number;
}

export interface TourFilterOptions {
  departureLocations: string[];
  destinationLocations: string[];
}

export interface PagedResponse<T> {
  items: T[];
  totalElements: number;
  totalPages: number;
  page: number;
  size: number;
}

export interface Booking {
  id: number;
  tourId: number;
  departureId: number | null;
  tourTitle: string;
  provinceName: string;
  departureLocation?: string;
  destinationLocation?: string;
  tourDays?: number;
  tourNights?: number;
  travelDate: string;
  guests: number;
  adultGuests?: number;
  childGuests?: number;
  toddlerGuests?: number;
  infantGuests?: number;
  totalPrice: number;
  discountAmount?: number;
  voucherCode?: string | null;
  paymentMethod?: PaymentMethod | string;
  cancelReason?: string | null;
  status: BookingStatus;
  createdAt: string;
  customerEmail: string;
  customerName: string;
  contactName?: string | null;
  contactPhone?: string | null;
  contactNotes?: string | null;
}

export interface AdminTourListItem {
  id: number;
  title: string;
  provinceCode: string;
  provinceName: string;
  price: number;
  status: TourStatus;
  days: number;
  nights: number;
  departureLocation: string;
  destinationLocation: string;
  slotsTotal: number;
  slotsAvailable: number;
  updatedAt: string;
}

export interface AdminTourDetail {
  id: number;
  title: string;
  summary: string;
  description: string;
  price: number;
  days: number;
  nights: number;
  imageUrl: string | null;
  imageUrls: string[];
  provinceCode: string;
  provinceName: string;
  departureLocation: string;
  destinationLocation: string;
  slotsTotal: number;
  slotsAvailable: number;
  status: TourStatus;
  createdAt: string;
  updatedAt: string;
  departures: TourDeparture[];
  additionalInfo: TourAdditionalInfo;
  itinerary?: string | null;
  includedServices?: string | null;
  excludedServices?: string | null;
}

export interface AdminTourUpsertPayload {
  provinceCode: string;
  provinceName: string;
  title: string;
  summary: string;
  description: string;
  price: number;
  days: number;
  nights: number;
  imageUrl: string;
  imageUrls: string[];
  departureLocation: string;
  destinationLocation: string;
  attractions: string;
  cuisine: string;
  suitableFor: string;
  idealTime: string;
  transport: string;
  promotion: string;
  notes: string;
  itinerary?: string;
  includedServices?: string;
  excludedServices?: string;
  status: TourStatus;
}

export interface AdminTourDepartureUpsertPayload {
  departureDate: string;
  returnDate: string;
  price: number;
  slotsTotal: number;
  slotsAvailable: number;
}

export interface BackendAuthResponse {
  accessToken: string;
  user: {
    id: number;
    email: string;
    fullName: string;
    avatarUrl: string;
    role: UserRole;
    passwordConfigured: boolean;
  };
}

export interface UserProfileDto {
  id: number;
  email: string;
  fullName: string;
  phone: string | null;
  address: string | null;
  avatarUrl: string | null;
  gender: string | null;
  dateOfBirth: string | null;
  identityCard: string | null;
  provider: string;
  role: UserRole;
}

export interface UserProfileUpdateRequest {
  fullName: string;
  phone: string;
  address: string;
  avatarUrl: string;
  gender: string | null;
  dateOfBirth: string | null;
  identityCard: string | null;
}

export interface UserDto {
  id: number;
  email: string;
  fullName: string;
  phone: string | null;
  address: string | null;
  avatarUrl: string | null;
  provider: string;
  role: UserRole;
  locked: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface WishlistDto {
  id: number;
  tourId: number;
  tourTitle: string;
  tourPrice: number;
  tourImageUrl: string;
}

export interface ReviewUserDto {
  id: number;
  fullName: string;
  avatarUrl: string | null;
  role?: string;
}

export interface ReviewResponse {
  id: number;
  tourId?: number;
  tourTitle?: string;
  rating: number | null;
  comment: string;
  createdAt: string;
  user: ReviewUserDto;
  replies?: ReviewResponse[];
}

export interface ReviewRequest {
  rating?: number;
  comment: string;
  parentId?: number;
}

export interface VoucherDto {
  id: number;
  code: string;
  description: string;
  discountType: DiscountType;
  discountValue: number;
  minOrderValue: number;
  maxDiscount: number | null;
  usageLimit: number;
  usedCount: number;
  expiresAt: string;
  active: boolean;
}

export interface VoucherUpsertPayload {
  code: string;
  description: string;
  discountType: DiscountType;
  discountValue: number;
  minOrderValue: number;
  maxDiscount: number | null;
  usageLimit: number;
  expiresAt: string;
  active: boolean;
}

export interface VoucherValidationResponse {
  valid: boolean;
  code: string;
  message: string;
  discountAmount: number;
  finalPrice: number;
}

export interface TopTourDto {
  tourId: number;
  tourTitle: string;
  provinceName: string;
  bookingCount: number;
  revenue: number;
}

export interface DashboardStatsDto {
  totalRevenue: number;
  totalBookings: number;
  pendingBookings: number;
  confirmedBookings: number;
  completedBookings: number;
  cancelledBookings: number;
  totalUsers: number;
  totalTours: number;
  monthlyRevenue: MonthlyRevenueDto[];
  topTours?: TopTourDto[];
  recentBookings?: Booking[];
}

export interface MonthlyRevenueDto {
  month: string;
  revenue: number;
  bookingCount: number;
}

export interface NotificationSenderDto {
  id: number;
  fullName: string;
  avatarUrl: string | null;
}

export interface NotificationDto {
  id: number;
  message: string;
  relatedUrl: string;
  isRead: boolean;
  createdAt: string;
  sender: NotificationSenderDto | null;
}
