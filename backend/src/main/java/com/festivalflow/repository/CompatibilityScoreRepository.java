package com.festivalflow.repository;

import com.festivalflow.entity.CompatibilityScoreEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CompatibilityScoreRepository extends JpaRepository<CompatibilityScoreEntity, Long> {
    List<CompatibilityScoreEntity> findByFestivalId(String festivalId);
    Optional<CompatibilityScoreEntity> findByFestivalIdAndVolunteerIdAndActivityId(String festivalId, String volunteerId, String activityId);
}
