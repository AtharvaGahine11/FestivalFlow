package com.festivalflow.repository;

import com.festivalflow.entity.CertificateAuditEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CertificateAuditRepository extends JpaRepository<CertificateAuditEntity, Long> {
    List<CertificateAuditEntity> findTop100ByOrderByCreatedAtDesc();
    List<CertificateAuditEntity> findByCertificateIdOrderByCreatedAtDesc(String certificateId);
}
