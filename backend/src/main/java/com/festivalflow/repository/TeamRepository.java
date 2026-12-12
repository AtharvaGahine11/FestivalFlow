package com.festivalflow.repository;

import com.festivalflow.entity.TeamEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TeamRepository extends JpaRepository<TeamEntity, String> {
    List<TeamEntity> findByFestivalId(String festivalId);
    List<TeamEntity> findByLeaderUserId(String leaderUserId);
}
