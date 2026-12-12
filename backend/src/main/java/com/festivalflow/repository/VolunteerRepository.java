package com.festivalflow.repository;

import com.festivalflow.entity.VolunteerEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface VolunteerRepository extends JpaRepository<VolunteerEntity, String> {
    List<VolunteerEntity> findByFestivalId(String festivalId);
    Optional<VolunteerEntity> findByUserId(String userId);
    Optional<VolunteerEntity> findByEmail(String email);
    long countByIsDemoTrue();
    void deleteByIsDemoTrue();
}
