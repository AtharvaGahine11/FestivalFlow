package com.festivalflow.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class CertificateAndVolunteerUpgradeTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper mapper;

    private String login(String u, String p) throws Exception {
        String resp = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of("username", u, "password", p))))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return mapper.readTree(resp).get("token").asText();
    }

    @Test
    void testSeed50DemoVolunteersIdempotentAndResetSafe() throws Exception {
        String adminToken = login("admin", "festival2026");
        String volToken = login("atharva", "festival2026");

        // Volunteer cannot seed
        mockMvc.perform(post("/api/demo/volunteers/seed")
                        .header("Authorization", "Bearer " + volToken))
                .andExpect(status().isForbidden());

        // Add a real (non-demo) volunteer
        String realResp = mockMvc.perform(post("/api/volunteers")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Real Organizer Test\",\"email\":\"real@fest.edu\",\"department\":\"Registration Team\"}"))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        String realId = mapper.readTree(realResp).get("id").asText();

        // First seed -> creates 50 demo volunteers
        mockMvc.perform(post("/api/demo/volunteers/seed")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.createdCount").value(50))
                .andExpect(jsonPath("$.totalDemoVolunteers").value(50));

        // Second seed -> idempotent (0 created)
        mockMvc.perform(post("/api/demo/volunteers/seed")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.createdCount").value(0));

        // Reset demo volunteers -> real volunteer still exists!
        mockMvc.perform(post("/api/demo/volunteers/reset")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalDemoVolunteers").value(50));

        mockMvc.perform(get("/api/volunteers/" + realId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.profile.name").value("Real Organizer Test"));

        // Statistics & Export
        mockMvc.perform(get("/api/volunteers/statistics")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.departmentCount").isNumber());

        String csv = mockMvc.perform(get("/api/volunteers/export")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        assertTrue(csv.contains("Real Organizer Test"));
    }

    @Test
    void testAll4CertificateTemplatesBulkZipRevokeReissueAndPublicVerify() throws Exception {
        String adminToken = login("admin", "festival2026");

        List<String> templates = List.of(
                "TPL_LUXURY_BLACK_GOLD",
                "TPL_CLASSIC_IVORY_NAVY",
                "TPL_FESTIVALFLOW_SIGNATURE",
                "TPL_EMERALD_RECOGNITION"
        );
        List<String> volIds = List.of("v1", "v3", "v4", "v5");
        List<String> generatedIds = new java.util.ArrayList<>();

        for (int i = 0; i < templates.size(); i++) {
            String body = mapper.writeValueAsString(Map.of(
                    "volunteerId", volIds.get(i),
                    "templateId", templates.get(i),
                    "certificateType", "Certificate of Excellence",
                    "signatoryName", "Test Director",
                    "signatoryDesignation", "Event Lead",
                    "forceReissue", false
            ));
            String resp = mockMvc.perform(post("/api/certificates/generate")
                            .header("Authorization", "Bearer " + adminToken)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(body))
                    .andExpect(status().isOk())
                    .andReturn().getResponse().getContentAsString();

            JsonNode node = mapper.readTree(resp);
            String certId = node.get("id").asText();
            String code = node.get("certificateCode").asText();
            generatedIds.add(certId);

            // Download PDF and verify header
            byte[] pdf = mockMvc.perform(get("/api/certificates/" + certId + "/download")
                            .header("Authorization", "Bearer " + adminToken))
                    .andExpect(status().isOk())
                    .andReturn().getResponse().getContentAsByteArray();
            assertEquals("%PDF-", new String(pdf, 0, 5));

            // Public verification (no auth required, no PII leaked)
            String verifyResp = mockMvc.perform(get("/api/public/certificates/verify/" + code))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.valid").value(true))
                    .andReturn().getResponse().getContentAsString();
            assertFalse(verifyResp.contains("email"));
            assertFalse(verifyResp.contains("phone"));
        }

        // Duplicate prevention
        mockMvc.perform(post("/api/certificates/generate")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of(
                                "volunteerId", "v1",
                                "templateId", "TPL_LUXURY_BLACK_GOLD",
                                "certificateType", "Certificate of Excellence",
                                "forceReissue", false
                        ))))
                .andExpect(status().isBadRequest());

        // Bulk ZIP download
        byte[] zip = mockMvc.perform(post("/api/certificates/bulk-zip")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(generatedIds)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsByteArray();
        assertEquals("PK", new String(zip, 0, 2));

        // Revoke & Reissue
        String firstId = generatedIds.get(0);
        String revokeResp = mockMvc.perform(post("/api/certificates/" + firstId + "/revoke")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"reason\":\"Correction needed\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.verificationStatus").value("REVOKED"))
                .andReturn().getResponse().getContentAsString();
        String revokedCode = mapper.readTree(revokeResp).get("certificateCode").asText();

        mockMvc.perform(get("/api/public/certificates/verify/" + revokedCode))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("REVOKED"))
                .andExpect(jsonPath("$.valid").value(false));

        mockMvc.perform(post("/api/certificates/" + firstId + "/reissue")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.verificationStatus").value("VALID"));
    }
}
