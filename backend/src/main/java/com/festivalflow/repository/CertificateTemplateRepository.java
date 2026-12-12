package com.festivalflow.repository;

import com.festivalflow.entity.CertificateTemplateEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CertificateTemplateRepository extends JpaRepository<CertificateTemplateEntity, String> {
    List<CertificateTemplateEntity> findByActiveTrueOrderByCreatedAtAsc();
}
