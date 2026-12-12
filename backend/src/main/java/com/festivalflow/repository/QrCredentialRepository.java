package com.festivalflow.repository;

import com.festivalflow.entity.QrCredentialEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface QrCredentialRepository extends JpaRepository<QrCredentialEntity, String> {
    Optional<QrCredentialEntity> findByTokenAndActiveTrue(String token);
    Optional<QrCredentialEntity> findByVolunteerIdAndFestivalIdAndActiveTrue(String volunteerId, String festivalId);
}
