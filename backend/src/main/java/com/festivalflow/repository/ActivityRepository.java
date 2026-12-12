package com.festivalflow.repository;

import com.festivalflow.entity.ActivityEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ActivityRepository extends JpaRepository<ActivityEntity, String> {
    List<ActivityEntity> findByFestivalId(String festivalId);
    List<ActivityEntity> findByTeamId(String teamId);
}
