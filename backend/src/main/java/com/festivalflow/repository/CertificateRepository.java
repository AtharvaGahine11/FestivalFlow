package com.festivalflow.repository;

import com.festivalflow.entity.CertificateEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CertificateRepository extends JpaRepository<CertificateEntity, String> {
    Optional<CertificateEntity> findByCertificateCode(String certificateCode);
    Optional<CertificateEntity> findByVolunteerIdAndFestivalIdAndRoleTitle(String volunteerId, String festivalId, String roleTitle);
    List<CertificateEntity> findByVolunteerId(String volunteerId);
    List<CertificateEntity> findByFestivalId(String festivalId);
}
