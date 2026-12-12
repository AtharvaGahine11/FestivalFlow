package com.festivalflow.repository;

import com.festivalflow.entity.AllocationRunEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AllocationRunRepository extends JpaRepository<AllocationRunEntity, String> {
    List<AllocationRunEntity> findTop10ByFestivalIdOrderByCreatedAtDesc(String festivalId);
}
