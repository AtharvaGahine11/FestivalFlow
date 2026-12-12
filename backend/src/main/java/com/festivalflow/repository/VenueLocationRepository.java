package com.festivalflow.repository;

import com.festivalflow.entity.VenueLocationEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface VenueLocationRepository extends JpaRepository<VenueLocationEntity, String> {
    List<VenueLocationEntity> findByFestivalId(String festivalId);
}
