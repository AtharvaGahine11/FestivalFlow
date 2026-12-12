package com.festivalflow.repository;

import com.festivalflow.entity.ShiftEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ShiftRepository extends JpaRepository<ShiftEntity, String> {
    List<ShiftEntity> findByFestivalId(String festivalId);
}
