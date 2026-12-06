package com.nhattVim.TravelTo.user.repository;

import com.nhattVim.TravelTo.user.entity.User;
import com.nhattVim.TravelTo.user.entity.UserRole;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface UserRepository extends JpaRepository<User, Long> {

  Optional<User> findByEmailIgnoreCase(String email);

  @Query("""
      SELECT u FROM User u
      WHERE (:role IS NULL OR u.role = :role)
        AND (:q IS NULL OR :q = ''
          OR LOWER(u.fullName) LIKE LOWER(CONCAT('%', :q, '%'))
          OR LOWER(u.email) LIKE LOWER(CONCAT('%', :q, '%'))
          OR LOWER(COALESCE(u.phone, '')) LIKE LOWER(CONCAT('%', :q, '%')))
      """)
  Page<User> searchUsers(@Param("q") String q, @Param("role") UserRole role, Pageable pageable);
}
