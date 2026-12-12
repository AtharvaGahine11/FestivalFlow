package com.festivalflow.repository;

import com.festivalflow.entity.ShiftRequestEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ShiftRequestRepository extends JpaRepository<ShiftRequestEntity, String> {
    List<ShiftRequestEntity> findByVolunteerId(String volunteerId);
    List<ShiftRequestEntity> findByStatus(String status);
}
