package com.festivalflow.repository;

import com.festivalflow.entity.TaskEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TaskRepository extends JpaRepository<TaskEntity, String> {
    List<TaskEntity> findByFestivalId(String festivalId);
    List<TaskEntity> findByTeamId(String teamId);
}
