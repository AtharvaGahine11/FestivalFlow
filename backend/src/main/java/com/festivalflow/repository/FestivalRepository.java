package com.festivalflow.repository;

import com.festivalflow.entity.FestivalEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface FestivalRepository extends JpaRepository<FestivalEntity, String> {
    Optional<FestivalEntity> findFirstByActiveTrue();
}
