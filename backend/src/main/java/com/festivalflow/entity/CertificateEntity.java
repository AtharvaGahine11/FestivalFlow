package com.festivalflow.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "certificates")
public class CertificateEntity {
    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "certificate_code", nullable = false, unique = true, length = 80)
    private String certificateCode;

    @Column(name = "volunteer_id", nullable = false, length = 64)
    private String volunteerId;

    @Column(name = "festival_id", nullable = false, length = 64)
    private String festivalId;

    @Column(name = "role_title", nullable = false, length = 120)
    private String roleTitle;

    @Column(name = "activity_name", length = 160)
    private String activityName;

    @Column(name = "issued_by", nullable = false, length = 80)
    private String issuedBy;

    @Column(name = "issued_at", nullable = false)
    private Instant issuedAt = Instant.now();

    @Column(name = "template_id", length = 64)
    private String templateId = "TPL_LUXURY_BLACK_GOLD";

    @Column(name = "certificate_type", length = 120)
    private String certificateType = "Certificate of Appreciation";

    @Column(length = 120)
    private String department;

    @Column(name = "festival_name", length = 200)
    private String festivalName;

    @Column(name = "festival_dates", length = 80)
    private String festivalDates;

    @Column(name = "custom_message", length = 1000)
    private String customMessage;

    @Column(name = "signatory_name", length = 160)
    private String signatoryName;

    @Column(name = "signatory_designation", length = 160)
    private String signatoryDesignation;

    @Column(name = "verification_status", nullable = false, length = 40)
    private String verificationStatus = "VALID";

    @Column(name = "pdf_storage_ref", length = 500)
    private String pdfStorageRef;

    @Column(name = "qr_verification_url", length = 500)
    private String qrVerificationUrl;

    @Column(name = "revoked_at")
    private Instant revokedAt;

    @Column(name = "revoke_reason", length = 500)
    private String revokeReason;

    @Column(name = "is_demo", nullable = false)
    private boolean isDemo = false;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getCertificateCode() { return certificateCode; }
    public void setCertificateCode(String certificateCode) { this.certificateCode = certificateCode; }
    public String getVolunteerId() { return volunteerId; }
    public void setVolunteerId(String volunteerId) { this.volunteerId = volunteerId; }
    public String getFestivalId() { return festivalId; }
    public void setFestivalId(String festivalId) { this.festivalId = festivalId; }
    public String getRoleTitle() { return roleTitle; }
    public void setRoleTitle(String roleTitle) { this.roleTitle = roleTitle; }
    public String getActivityName() { return activityName; }
    public void setActivityName(String activityName) { this.activityName = activityName; }
    public String getIssuedBy() { return issuedBy; }
    public void setIssuedBy(String issuedBy) { this.issuedBy = issuedBy; }
    public Instant getIssuedAt() { return issuedAt; }
    public void setIssuedAt(Instant issuedAt) { this.issuedAt = issuedAt; }
    public String getTemplateId() { return templateId; }
    public void setTemplateId(String templateId) { this.templateId = templateId; }
    public String getCertificateType() { return certificateType; }
    public void setCertificateType(String certificateType) { this.certificateType = certificateType; }
    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }
    public String getFestivalName() { return festivalName; }
    public void setFestivalName(String festivalName) { this.festivalName = festivalName; }
    public String getFestivalDates() { return festivalDates; }
    public void setFestivalDates(String festivalDates) { this.festivalDates = festivalDates; }
    public String getCustomMessage() { return customMessage; }
    public void setCustomMessage(String customMessage) { this.customMessage = customMessage; }
    public String getSignatoryName() { return signatoryName; }
    public void setSignatoryName(String signatoryName) { this.signatoryName = signatoryName; }
    public String getSignatoryDesignation() { return signatoryDesignation; }
    public void setSignatoryDesignation(String signatoryDesignation) { this.signatoryDesignation = signatoryDesignation; }
    public String getVerificationStatus() { return verificationStatus; }
    public void setVerificationStatus(String verificationStatus) { this.verificationStatus = verificationStatus; }
    public String getPdfStorageRef() { return pdfStorageRef; }
    public void setPdfStorageRef(String pdfStorageRef) { this.pdfStorageRef = pdfStorageRef; }
    public String getQrVerificationUrl() { return qrVerificationUrl; }
    public void setQrVerificationUrl(String qrVerificationUrl) { this.qrVerificationUrl = qrVerificationUrl; }
    public Instant getRevokedAt() { return revokedAt; }
    public void setRevokedAt(Instant revokedAt) { this.revokedAt = revokedAt; }
    public String getRevokeReason() { return revokeReason; }
    public void setRevokeReason(String revokeReason) { this.revokeReason = revokeReason; }
    public boolean isDemo() { return isDemo; }
    public void setDemo(boolean demo) { isDemo = demo; }
}
