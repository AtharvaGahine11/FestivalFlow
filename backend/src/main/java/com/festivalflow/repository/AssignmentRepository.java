package com.festivalflow.repository;

import com.festivalflow.entity.AssignmentEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AssignmentRepository extends JpaRepository<AssignmentEntity, String> {
    List<AssignmentEntity> findByAllocationRunId(String allocationRunId);
    List<AssignmentEntity> findByVolunteerId(String volunteerId);
}
