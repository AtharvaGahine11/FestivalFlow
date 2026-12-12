package com.festivalflow.controller;

import com.festivalflow.entity.CertificateAuditEntity;
import com.festivalflow.entity.CertificateEntity;
import com.festivalflow.entity.CertificateTemplateEntity;
import com.festivalflow.service.CertificateService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class CertificateController {

    private final CertificateService certificateService;

    public CertificateController(CertificateService certificateService) {
        this.certificateService = certificateService;
    }

    @GetMapping("/certificates")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEADER')")
    public List<CertificateEntity> listAll() {
        return certificateService.listFestivalCertificates();
    }

    @GetMapping("/certificates/volunteer/{volunteerId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEADER', 'VOLUNTEER')")
    public List<CertificateEntity> listForVolunteer(@PathVariable String volunteerId) {
        return certificateService.listVolunteerCertificates(volunteerId);
    }

    @GetMapping("/certificates/eligibility")
    @PreAuthorize("hasRole('ADMIN')")
    public List<Map<String, Object>> eligibility(@RequestParam(required = false) String certificateType) {
        return certificateService.getEligibilityList(certificateType);
    }

    @GetMapping("/certificates/statistics")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEADER')")
    public Map<String, Object> statistics() {
        return certificateService.getStatistics();
    }

    @GetMapping("/certificates/audit")
    @PreAuthorize("hasRole('ADMIN')")
    public List<CertificateAuditEntity> audit() {
        return certificateService.getAuditHistory();
    }

    @PostMapping("/certificates/issue")
    @PreAuthorize("hasRole('ADMIN')")
    public CertificateEntity issue(@RequestBody Map<String, String> body, Authentication auth) {
        return certificateService.issueCertificate(
                body.get("volunteerId"),
                body.getOrDefault("roleTitle", "Festival Volunteer"),
                body.getOrDefault("activityName", "Festival Operations"),
                auth.getName()
        );
    }

    @PostMapping("/certificates/generate")
    @PreAuthorize("hasRole('ADMIN')")
    public CertificateEntity generate(@RequestBody CertificateService.GenerateRequest req, Authentication auth) {
        return certificateService.generateCertificate(req, auth.getName());
    }

    public record BulkGeneratePayload(
            List<String> volunteerIds,
            CertificateService.GenerateRequest template
    ) {}

    @PostMapping("/certificates/bulk-generate")
    @PreAuthorize("hasRole('ADMIN')")
    public List<CertificateEntity> bulkGenerate(@RequestBody BulkGeneratePayload payload, Authentication auth) {
        return certificateService.bulkGenerate(payload.volunteerIds(), payload.template(), auth.getName());
    }

    @PostMapping("/certificates/bulk-zip")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<byte[]> bulkZip(@RequestBody List<String> certificateIds) {
        byte[] zip = certificateService.exportBulkZip(certificateIds);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=festivalflow-certificates.zip")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(zip);
    }

    @PostMapping("/certificates/{id}/revoke")
    @PreAuthorize("hasRole('ADMIN')")
    public CertificateEntity revoke(@PathVariable String id, @RequestBody(required = false) Map<String, String> body, Authentication auth) {
        String reason = body != null ? body.get("reason") : null;
        return certificateService.revokeCertificate(id, reason, auth.getName());
    }

    @PostMapping("/certificates/{id}/reissue")
    @PreAuthorize("hasRole('ADMIN')")
    public CertificateEntity reissue(@PathVariable String id, Authentication auth) {
        return certificateService.reissueCertificate(id, auth.getName());
    }

    @GetMapping({"/certificates/{id}/pdf", "/certificates/{id}/download"})
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEADER', 'VOLUNTEER')")
    public ResponseEntity<byte[]> downloadPdf(@PathVariable String id) {
        byte[] pdf = certificateService.renderPdf(id);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=certificate-" + id + ".pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }

    // Templates
    @GetMapping("/certificate-templates")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEADER', 'VOLUNTEER')")
    public List<CertificateTemplateEntity> listTemplates() {
        return certificateService.listTemplates();
    }

    @PostMapping("/certificate-templates")
    @PreAuthorize("hasRole('ADMIN')")
    public CertificateTemplateEntity createTemplate(@RequestBody CertificateTemplateEntity tpl) {
        return certificateService.saveCustomTemplate(tpl);
    }

    @PutMapping("/certificate-templates/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public CertificateTemplateEntity updateTemplate(@PathVariable String id, @RequestBody CertificateTemplateEntity tpl) {
        tpl.setId(id);
        return certificateService.saveCustomTemplate(tpl);
    }

    // Public Verification
    @GetMapping({"/certificates/verify/{code}", "/public/certificates/verify/{certificateId}"})
    public Map<String, Object> verify(@PathVariable(required = false) String code,
                                      @PathVariable(required = false) String certificateId) {
        String target = certificateId != null ? certificateId : code;
        return certificateService.publicVerify(target);
    }
}
