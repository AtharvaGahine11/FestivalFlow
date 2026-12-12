package com.festivalflow.repository;

import com.festivalflow.entity.EmergencyRequestEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EmergencyRequestRepository extends JpaRepository<EmergencyRequestEntity, String> {
    List<EmergencyRequestEntity> findByFestivalIdOrderByCreatedAtDesc(String festivalId);
}
