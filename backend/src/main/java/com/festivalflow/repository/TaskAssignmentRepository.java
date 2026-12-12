package com.festivalflow.repository;

import com.festivalflow.entity.TaskAssignmentEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TaskAssignmentRepository extends JpaRepository<TaskAssignmentEntity, Long> {
    List<TaskAssignmentEntity> findByTaskId(String taskId);
    List<TaskAssignmentEntity> findByVolunteerId(String volunteerId);
}
