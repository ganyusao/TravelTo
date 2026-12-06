package com.nhattVim.TravelTo.tour.repository;

import com.nhattVim.TravelTo.tour.entity.Review;
import java.util.Collection;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {
    Page<Review> findByTourIdAndParentReviewIsNull(Long tourId, Pageable pageable);
    Page<Review> findAllByOrderByCreatedAtDesc(Pageable pageable);
    boolean existsByTourId(Long tourId);
    boolean existsByTourIdAndUserId(Long tourId, Long userId);
    void deleteByUserId(Long userId);

    @Query("""
        SELECT r.tour.id, AVG(r.rating), COUNT(r)
        FROM Review r
        WHERE r.tour.id IN :tourIds AND r.rating IS NOT NULL AND r.parentReview IS NULL
        GROUP BY r.tour.id
        """)
    List<Object[]> findRatingStatsByTourIds(@Param("tourIds") Collection<Long> tourIds);
}
