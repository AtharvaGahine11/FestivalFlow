package com.festivalflow.repository;

import com.festivalflow.entity.AttendanceRecordEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AttendanceRecordRepository extends JpaRepository<AttendanceRecordEntity, String> {
    List<AttendanceRecordEntity> findByVolunteerIdOrderByCheckInTimeDesc(String volunteerId);
    List<AttendanceRecordEntity> findByFestivalId(String festivalId);
}
