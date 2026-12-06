package com.nhattVim.TravelTo.tour.service;

import com.nhattVim.TravelTo.booking.repository.BookingRepository;
import com.nhattVim.TravelTo.common.exception.BadRequestException;
import com.nhattVim.TravelTo.common.exception.NotFoundException;
import com.nhattVim.TravelTo.tour.dto.AdminTourDetailResponse;
import com.nhattVim.TravelTo.tour.dto.AdminTourDepartureUpsertRequest;
import com.nhattVim.TravelTo.tour.dto.AdminTourListItemResponse;
import com.nhattVim.TravelTo.tour.dto.AdminTourUpsertRequest;
import com.nhattVim.TravelTo.tour.dto.PagedResponse;
import com.nhattVim.TravelTo.tour.dto.TourDepartureResponse;
import com.nhattVim.TravelTo.tour.dto.TourDetailResponse;
import com.nhattVim.TravelTo.tour.dto.TourFilterOptionsResponse;
import com.nhattVim.TravelTo.tour.dto.TourListItemResponse;
import com.nhattVim.TravelTo.tour.entity.Tour;
import com.nhattVim.TravelTo.tour.entity.TourDeparture;
import com.nhattVim.TravelTo.tour.entity.TourStatus;
import com.nhattVim.TravelTo.tour.repository.ReviewRepository;
import com.nhattVim.TravelTo.tour.repository.TourDepartureRepository;
import com.nhattVim.TravelTo.tour.repository.TourRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TourService {

  private final TourRepository tourRepository;
  private final TourDepartureRepository tourDepartureRepository;
  private final BookingRepository bookingRepository;
  private final ReviewRepository reviewRepository;

  public TourService(
      TourRepository tourRepository,
      TourDepartureRepository tourDepartureRepository,
      BookingRepository bookingRepository,
      ReviewRepository reviewRepository) {
    this.tourRepository = tourRepository;
    this.tourDepartureRepository = tourDepartureRepository;
    this.bookingRepository = bookingRepository;
    this.reviewRepository = reviewRepository;
  }

  private record RatingStat(Double averageRating, long reviewCount) {}

  private Sort resolveSort(String sort) {
    if (sort == null) return Sort.by(Sort.Direction.DESC, "createdAt");
    return switch (sort) {
      case "price_asc" -> Sort.by(Sort.Direction.ASC, "price");
      case "price_desc" -> Sort.by(Sort.Direction.DESC, "price");
      case "duration_asc" -> Sort.by(Sort.Direction.ASC, "days");
      case "duration_desc" -> Sort.by(Sort.Direction.DESC, "days");
      default -> Sort.by(Sort.Direction.DESC, "createdAt");
    };
  }

  @Transactional(readOnly = true)
  public PagedResponse<TourListItemResponse> getTours(
      String q,
      String provinceCode,
      String departureLocation,
      String destinationLocation,
      BigDecimal minPrice,
      BigDecimal maxPrice,
      Integer minDays,
      Integer maxDays,
      String sort,
      int page,
      int size) {
    var pageable = PageRequest.of(page, size, resolveSort(sort));
    Page<Tour> tourPage = tourRepository.searchPublished(
        TourStatus.PUBLISHED,
        q != null ? q.trim() : null,
        provinceCode,
        departureLocation,
        destinationLocation,
        minPrice,
        maxPrice,
        minDays,
        maxDays,
        pageable);

    List<Long> tourIds = tourPage.getContent().stream().map(Tour::getId).toList();
    Map<Long, List<TourDeparture>> departuresMap = fetchNextDeparturesMapFull(tourIds);
    Map<Long, RatingStat> ratingMap = fetchRatingStats(tourIds);

    List<TourListItemResponse> items = tourPage.getContent().stream()
        .map(tour -> toListItem(
            tour,
            departuresMap.getOrDefault(tour.getId(), new ArrayList<>()),
            ratingMap.get(tour.getId())))
        .toList();

    return new PagedResponse<>(items, tourPage.getTotalElements(), tourPage.getTotalPages(), page, size);
  }

  @Transactional(readOnly = true)
  public TourDetailResponse getTourDetail(Long id) {
    Tour tour = tourRepository.findById(id)
        .filter(item -> item.getStatus() == TourStatus.PUBLISHED)
        .orElseThrow(() -> new NotFoundException("Không tìm thấy tour"));
    RatingStat rating = fetchRatingStats(List.of(tour.getId())).get(tour.getId());
    return toDetail(tour, rating);
  }

  @Transactional(readOnly = true)
  public PagedResponse<AdminTourListItemResponse> getAdminTours(int page, int size) {
    var pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "updatedAt"));
    Page<Tour> tourPage = tourRepository.findAll(pageable);

    List<AdminTourListItemResponse> items = tourPage.getContent().stream()
        .map(this::toAdminListItem)
        .toList();

    return new PagedResponse<>(items, tourPage.getTotalElements(), tourPage.getTotalPages(), page, size);
  }

  @Transactional(readOnly = true)
  public AdminTourDetailResponse getAdminTourDetail(Long id) {
    Tour tour = tourRepository.findById(id)
        .orElseThrow(() -> new NotFoundException("Không tìm thấy tour"));
    return toAdminDetail(tour);
  }

  @Transactional
  public AdminTourDetailResponse createAdminTour(AdminTourUpsertRequest request) {
    Tour tour = new Tour();
    applyUpsert(tour, request);
    Tour saved = tourRepository.save(tour);
    recalculateSlots(saved);
    return toAdminDetail(saved);
  }

  @Transactional
  public AdminTourDetailResponse updateAdminTour(Long id, AdminTourUpsertRequest request) {
    Tour tour = tourRepository.findById(id)
        .orElseThrow(() -> new NotFoundException("Không tìm thấy tour"));
    applyUpsert(tour, request);
    Tour saved = tourRepository.save(tour);
    recalculateSlots(saved);
    return toAdminDetail(saved);
  }

  @Transactional
  public void deleteAdminTour(Long id) {
    Tour tour = tourRepository.findById(id)
        .orElseThrow(() -> new NotFoundException("Không tìm thấy tour"));

    if (bookingRepository.existsByTour_Id(id)) {
      throw new BadRequestException("Không thể xóa tour đã phát sinh booking");
    }

    tourDepartureRepository.deleteByTour_Id(id);
    tourRepository.delete(tour);
  }

  @Transactional
  public TourDepartureResponse createAdminTourDeparture(Long tourId, AdminTourDepartureUpsertRequest request) {
    Tour tour = findTourOrThrow(tourId);
    validateDepartureRequest(request);

    if (tourDepartureRepository.findByTour_IdAndDepartureDate(tourId, request.departureDate()).isPresent()) {
      throw new BadRequestException("Đợt khởi hành đã tồn tại cho ngày này");
    }

    TourDeparture departure = TourDeparture.builder()
        .tour(tour)
        .departureDate(request.departureDate())
        .returnDate(request.returnDate())
        .price(request.price())
        .slotsTotal(request.slotsTotal())
        .slotsAvailable(request.slotsAvailable())
        .build();

    TourDeparture saved = tourDepartureRepository.save(departure);
    recalculateSlots(tour);
    return toDepartureResponse(saved);
  }

  @Transactional
  public TourDepartureResponse updateAdminTourDeparture(
      Long tourId,
      Long departureId,
      AdminTourDepartureUpsertRequest request) {
    Tour tour = findTourOrThrow(tourId);
    TourDeparture departure = tourDepartureRepository.findByIdAndTour_Id(departureId, tourId)
        .orElseThrow(() -> new NotFoundException("Không tìm thấy đợt khởi hành"));

    validateDepartureRequest(request);

    tourDepartureRepository.findByTour_IdAndDepartureDate(tourId, request.departureDate())
        .filter(item -> !item.getId().equals(departureId))
        .ifPresent(item -> {
          throw new BadRequestException("Đợt khởi hành đã tồn tại cho ngày này");
        });

    departure.setDepartureDate(request.departureDate());
    departure.setReturnDate(request.returnDate());
    departure.setPrice(request.price());
    departure.setSlotsTotal(request.slotsTotal());
    departure.setSlotsAvailable(request.slotsAvailable());

    TourDeparture saved = tourDepartureRepository.save(departure);
    recalculateSlots(tour);
    return toDepartureResponse(saved);
  }

  @Transactional
  public void deleteAdminTourDeparture(Long tourId, Long departureId) {
    Tour tour = findTourOrThrow(tourId);
    TourDeparture departure = tourDepartureRepository.findByIdAndTour_Id(departureId, tourId)
        .orElseThrow(() -> new NotFoundException("Không tìm thấy đợt khởi hành"));

    if (bookingRepository.existsByDeparture_Id(departureId)) {
      throw new BadRequestException("Không thể xóa đợt khởi hành đã có booking");
    }

    tourDepartureRepository.delete(departure);
    recalculateSlots(tour);
  }

  @Transactional(readOnly = true)
  public TourFilterOptionsResponse getTourFilterOptions() {
    return new TourFilterOptionsResponse(
        tourRepository.findDistinctDepartureLocations(TourStatus.PUBLISHED),
        tourRepository.findDistinctDestinationLocations(TourStatus.PUBLISHED));
  }

  @Transactional(readOnly = true)
  public List<TourListItemResponse> getHighlights() {
    List<Tour> tours = tourRepository.findTop6ByStatusOrderByCreatedAtDesc(TourStatus.PUBLISHED);
    List<Long> tourIds = tours.stream().map(Tour::getId).toList();
    Map<Long, List<TourDeparture>> departuresMap = fetchNextDeparturesMapFull(tourIds);
    Map<Long, RatingStat> ratingMap = fetchRatingStats(tourIds);

    return tours.stream()
        .map(tour -> toListItem(
            tour,
            departuresMap.getOrDefault(tour.getId(), new ArrayList<>()),
            ratingMap.get(tour.getId())))
        .toList();
  }

  private Map<Long, List<TourDeparture>> fetchNextDeparturesMapFull(List<Long> tourIds) {
    if (tourIds == null || tourIds.isEmpty()) {
      return new HashMap<>();
    }
    List<TourDeparture> allDepartures = tourDepartureRepository
        .findByTour_IdInAndDepartureDateGreaterThanEqualOrderByDepartureDateAsc(tourIds, LocalDate.now());
    return allDepartures.stream()
        .collect(Collectors.groupingBy(d -> d.getTour().getId()));
  }

  private Map<Long, RatingStat> fetchRatingStats(List<Long> tourIds) {
    Map<Long, RatingStat> result = new HashMap<>();
    if (tourIds == null || tourIds.isEmpty()) return result;
    for (Object[] row : reviewRepository.findRatingStatsByTourIds(tourIds)) {
      Long tourId = ((Number) row[0]).longValue();
      Double avg = row[1] != null ? Math.round(((Number) row[1]).doubleValue() * 10.0) / 10.0 : null;
      long count = ((Number) row[2]).longValue();
      result.put(tourId, new RatingStat(avg, count));
    }
    return result;
  }

  private TourListItemResponse toListItem(Tour tour, List<TourDeparture> nextDepartures, RatingStat rating) {
    List<String> departureDates = nextDepartures.stream().map(d -> d.getDepartureDate().toString()).toList();
    int slotsAvailable = nextDepartures.isEmpty() ? 0 : nextDepartures.getFirst().getSlotsAvailable();
    return new TourListItemResponse(
        tour.getId(),
        tour.getTitle(),
        tour.getSummary(),
        tour.getPrice(),
        tour.getDays(),
        tour.getNights(),
        tour.getImageUrl(),
        tour.getProvinceCode(),
        tour.getProvinceName(),
        tour.getDepartureLocation(),
        tour.getDestinationLocation(),
        slotsAvailable,
        departureDates,
        tour.getTransport(),
        rating != null ? rating.averageRating() : null,
        rating != null ? rating.reviewCount() : 0L);
  }

  private AdminTourListItemResponse toAdminListItem(Tour tour) {
    return new AdminTourListItemResponse(
        tour.getId(),
        tour.getTitle(),
        tour.getProvinceCode(),
        tour.getProvinceName(),
        tour.getPrice(),
        tour.getStatus().name(),
        tour.getDays(),
        tour.getNights(),
        tour.getDepartureLocation(),
        tour.getDestinationLocation(),
        tour.getSlotsTotal(),
        tour.getSlotsAvailable(),
        tour.getUpdatedAt());
  }

  private TourDetailResponse toDetail(Tour tour, RatingStat rating) {
    List<String> imageUrls = tour.getImageUrls() == null ? new ArrayList<>() : new ArrayList<>(tour.getImageUrls());
    if (imageUrls.isEmpty() && tour.getImageUrl() != null && !tour.getImageUrl().isBlank()) {
      imageUrls.add(tour.getImageUrl());
    }

    List<TourDepartureResponse> departures = tourDepartureRepository
        .findByTour_IdAndDepartureDateGreaterThanEqualOrderByDepartureDateAsc(tour.getId(), LocalDate.now())
        .stream()
        .map(item -> new TourDepartureResponse(
            item.getId(),
            item.getDepartureDate(),
            item.getReturnDate(),
            item.getPrice(),
            item.getSlotsTotal(),
            item.getSlotsAvailable()))
        .toList();

    return new TourDetailResponse(
        tour.getId(),
        tour.getTitle(),
        tour.getSummary(),
        tour.getDescription(),
        tour.getPrice(),
        tour.getDays(),
        tour.getNights(),
        tour.getImageUrl(),
        imageUrls,
        tour.getProvinceCode(),
        tour.getProvinceName(),
        tour.getDepartureLocation(),
        tour.getDestinationLocation(),
        tour.getSlotsAvailable(),
        tour.getCreatedAt(),
        departures,
        new TourDetailResponse.TourAdditionalInfo(
            tour.getAttractions(),
            tour.getCuisine(),
            tour.getSuitableFor(),
            tour.getIdealTime(),
            tour.getTransport(),
            tour.getPromotion(),
            tour.getNotes()),
        tour.getItinerary(),
        tour.getIncludedServices(),
        tour.getExcludedServices(),
        rating != null ? rating.averageRating() : null,
        rating != null ? rating.reviewCount() : 0L);
  }

  private AdminTourDetailResponse toAdminDetail(Tour tour) {
    List<String> imageUrls = tour.getImageUrls() == null ? new ArrayList<>() : new ArrayList<>(tour.getImageUrls());
    if (imageUrls.isEmpty() && tour.getImageUrl() != null && !tour.getImageUrl().isBlank()) {
      imageUrls.add(tour.getImageUrl());
    }

    List<TourDepartureResponse> departures = tourDepartureRepository
        .findByTour_IdOrderByDepartureDateAsc(tour.getId())
        .stream()
        .map(item -> new TourDepartureResponse(
            item.getId(),
            item.getDepartureDate(),
            item.getReturnDate(),
            item.getPrice(),
            item.getSlotsTotal(),
            item.getSlotsAvailable()))
        .toList();

    return new AdminTourDetailResponse(
        tour.getId(),
        tour.getTitle(),
        tour.getSummary(),
        tour.getDescription(),
        tour.getPrice(),
        tour.getDays(),
        tour.getNights(),
        tour.getImageUrl(),
        imageUrls,
        tour.getProvinceCode(),
        tour.getProvinceName(),
        tour.getDepartureLocation(),
        tour.getDestinationLocation(),
        tour.getSlotsTotal(),
        tour.getSlotsAvailable(),
        tour.getStatus().name(),
        tour.getCreatedAt(),
        tour.getUpdatedAt(),
        departures,
        new AdminTourDetailResponse.TourAdditionalInfo(
            tour.getAttractions(),
            tour.getCuisine(),
            tour.getSuitableFor(),
            tour.getIdealTime(),
            tour.getTransport(),
            tour.getPromotion(),
            tour.getNotes()),
        tour.getItinerary(),
        tour.getIncludedServices(),
        tour.getExcludedServices());
  }

  private void applyUpsert(Tour tour, AdminTourUpsertRequest request) {
    List<String> normalizedImageUrls = normalizeImageUrls(request.imageUrls());

    tour.setProvinceCode(request.provinceCode().trim().toLowerCase());
    tour.setProvinceName(
        request.provinceName() != null && !request.provinceName().isBlank() ? request.provinceName().trim()
            : request.provinceCode().trim());
    tour.setTitle(request.title().trim());
    tour.setSummary(request.summary().trim());
    tour.setDescription(request.description().trim());
    tour.setPrice(request.price());
    tour.setDays(request.days());
    tour.setNights(request.nights());
    tour.setImageUrls(normalizedImageUrls);
    tour.setImageUrl(resolvePrimaryImage(request.imageUrl(), normalizedImageUrls));
    tour.setDepartureLocation(request.departureLocation().trim());
    tour.setDestinationLocation(request.destinationLocation().trim());
    tour.setAttractions(normalizeOptional(request.attractions()));
    tour.setCuisine(normalizeOptional(request.cuisine()));
    tour.setSuitableFor(normalizeOptional(request.suitableFor()));
    tour.setIdealTime(normalizeOptional(request.idealTime()));
    tour.setTransport(normalizeOptional(request.transport()));
    tour.setPromotion(normalizeOptional(request.promotion()));
    tour.setNotes(normalizeOptional(request.notes()));
    tour.setItinerary(normalizeOptional(request.itinerary()));
    tour.setIncludedServices(normalizeOptional(request.includedServices()));
    tour.setExcludedServices(normalizeOptional(request.excludedServices()));
    tour.setStatus(request.status());
  }

  private List<String> normalizeImageUrls(List<String> rawImageUrls) {
    if (rawImageUrls == null) {
      return new ArrayList<>();
    }

    return new ArrayList<>(rawImageUrls.stream()
        .filter(item -> item != null && !item.isBlank())
        .map(String::trim)
        .toList());
  }

  private String resolvePrimaryImage(String imageUrl, List<String> imageUrls) {
    if (imageUrl != null && !imageUrl.isBlank()) {
      return imageUrl.trim();
    }
    if (!imageUrls.isEmpty()) {
      return imageUrls.getFirst();
    }
    return null;
  }

  private String normalizeOptional(String value) {
    if (value == null || value.isBlank()) {
      return null;
    }
    return value.trim();
  }

  private void recalculateSlots(Tour tour) {
    List<TourDeparture> departures = tourDepartureRepository.findByTour_IdOrderByDepartureDateAsc(tour.getId());

    int slotsTotal = departures.stream().mapToInt(TourDeparture::getSlotsTotal).sum();
    int slotsAvailable = departures.stream().mapToInt(TourDeparture::getSlotsAvailable).sum();

    tour.setSlotsTotal(slotsTotal);
    tour.setSlotsAvailable(Math.max(0, slotsAvailable));
    tourRepository.save(tour);
  }

  private Tour findTourOrThrow(Long tourId) {
    return tourRepository.findById(tourId)
        .orElseThrow(() -> new NotFoundException("Không tìm thấy tour"));
  }

  private void validateDepartureRequest(AdminTourDepartureUpsertRequest request) {
    if (request.returnDate().isBefore(request.departureDate())) {
      throw new BadRequestException("Ngày về phải lớn hơn hoặc bằng ngày đi");
    }
    if (request.slotsAvailable() > request.slotsTotal()) {
      throw new BadRequestException("slotsAvailable không được lớn hơn slotsTotal");
    }
    if (request.price().compareTo(BigDecimal.ZERO) <= 0) {
      throw new BadRequestException("price phải lớn hơn 0");
    }
  }

  private TourDepartureResponse toDepartureResponse(TourDeparture departure) {
    return new TourDepartureResponse(
        departure.getId(),
        departure.getDepartureDate(),
        departure.getReturnDate(),
        departure.getPrice(),
        departure.getSlotsTotal(),
        departure.getSlotsAvailable());
  }

  public PagedResponse<TourListItemResponse> getRelatedTours(Long tourId, int page, int size) {
    Tour tour = findTourOrThrow(tourId);
    PageRequest pageRequest = PageRequest.of(page, size);
    Page<Tour> tours = tourRepository.findRelatedToursByPrice(TourStatus.PUBLISHED, tour.getId(), tour.getPrice(), pageRequest);

    List<Long> tourIds = tours.getContent().stream().map(Tour::getId).toList();
    Map<Long, List<TourDeparture>> departuresMap = fetchNextDeparturesMapFull(tourIds);
    Map<Long, RatingStat> ratingMap = fetchRatingStats(tourIds);

    List<TourListItemResponse> items = tours.getContent().stream()
        .map(t -> toListItem(
            t,
            departuresMap.getOrDefault(t.getId(), new ArrayList<>()),
            ratingMap.get(t.getId())))
        .toList();

    return new PagedResponse<>(items, tours.getTotalElements(), tours.getTotalPages(), page, size);
  }
}
