package com.festivalflow.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "certificate_templates")
public class CertificateTemplateEntity {
    @Id
    @Column(length = 64)
    private String id;

    @Column(nullable = false, length = 160)
    private String name;

    @Column(name = "template_type", nullable = false, length = 64)
    private String templateType;

    @Column(name = "branding_config", length = 2000)
    private String brandingConfig;

    @Column(name = "message_template", nullable = false, length = 1000)
    private String messageTemplate;

    @Column(name = "signatory_name", length = 160)
    private String signatoryName;

    @Column(name = "signatory_designation", length = 160)
    private String signatoryDesignation;

    @Column(name = "logo_data_url", columnDefinition = "TEXT")
    private String logoDataUrl;

    @Column(name = "signature_data_url", columnDefinition = "TEXT")
    private String signatureDataUrl;

    @Column(nullable = false)
    private boolean active = true;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getTemplateType() { return templateType; }
    public void setTemplateType(String templateType) { this.templateType = templateType; }
    public String getBrandingConfig() { return brandingConfig; }
    public void setBrandingConfig(String brandingConfig) { this.brandingConfig = brandingConfig; }
    public String getMessageTemplate() { return messageTemplate; }
    public void setMessageTemplate(String messageTemplate) { this.messageTemplate = messageTemplate; }
    public String getSignatoryName() { return signatoryName; }
    public void setSignatoryName(String signatoryName) { this.signatoryName = signatoryName; }
    public String getSignatoryDesignation() { return signatoryDesignation; }
    public void setSignatoryDesignation(String signatoryDesignation) { this.signatoryDesignation = signatoryDesignation; }
    public String getLogoDataUrl() { return logoDataUrl; }
    public void setLogoDataUrl(String logoDataUrl) { this.logoDataUrl = logoDataUrl; }
    public String getSignatureDataUrl() { return signatureDataUrl; }
    public void setSignatureDataUrl(String signatureDataUrl) { this.signatureDataUrl = signatureDataUrl; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
