package com.festivalflow.repository;

import com.festivalflow.entity.NotificationEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface NotificationRepository extends JpaRepository<NotificationEntity, String> {
    List<NotificationEntity> findByTargetRoleOrUserIdOrderByCreatedAtDesc(String targetRole, String userId);
}
