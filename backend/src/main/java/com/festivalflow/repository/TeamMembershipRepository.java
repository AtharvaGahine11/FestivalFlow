package com.festivalflow.repository;

import com.festivalflow.entity.TeamMembershipEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TeamMembershipRepository extends JpaRepository<TeamMembershipEntity, Long> {
    List<TeamMembershipEntity> findByTeamId(String teamId);
    List<TeamMembershipEntity> findByVolunteerId(String volunteerId);
    void deleteByTeamIdAndVolunteerId(String teamId, String volunteerId);
}
