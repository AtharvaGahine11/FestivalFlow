package com.festivalflow.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class SecurityAndOperationsTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper mapper;

    private String loginAs(String username, String password) throws Exception {
        String body = mapper.writeValueAsString(java.util.Map.of("username", username, "password", password));
        String resp = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return mapper.readTree(resp).get("token").asText();
    }

    @Test
    void testRoleBasedAuthorizationEnforcedOnServer() throws Exception {
        // Unauthenticated blocked
        mockMvc.perform(get("/api/volunteers")).andExpect(status().isForbidden());

        // Volunteer cannot run Admin endpoints
        String volToken = loginAs("atharva", "festival2026");
        mockMvc.perform(get("/api/audit").header("Authorization", "Bearer " + volToken))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/tests/run-all").header("Authorization", "Bearer " + volToken))
                .andExpect(status().isForbidden());

        // Admin can access audit & AI assistant
        String adminToken = loginAs("admin", "festival2026");
        mockMvc.perform(get("/api/audit").header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());
        mockMvc.perform(post("/api/ai/ask")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"prompt\":\"How many volunteers are available?\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.answer").isString());
    }

    @Test
    void testQrAttendanceDuplicatePreventionAndCertificatePdf() throws Exception {
        String adminToken = loginAs("admin", "festival2026");

        // Issue QR for v2
        String qrResp = mockMvc.perform(get("/api/attendance/qr/v2")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.qrImageBase64").isString())
                .andReturn().getResponse().getContentAsString();

        String qrToken = mapper.readTree(qrResp).get("token").asText();
        assertTrue(qrToken.startsWith("FF-QR-"));

        // First QR Check-In succeeds
        mockMvc.perform(post("/api/attendance/scan")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"token\":\"" + qrToken + "\",\"action\":\"CHECK_IN\"}"))
                .andExpect(status().isOk());

        // Duplicate Check-In blocked
        mockMvc.perform(post("/api/attendance/scan")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"token\":\"" + qrToken + "\",\"action\":\"CHECK_IN\"}"))
                .andExpect(status().isBadRequest());

        // Issue Certificate & Download PDF
        String certResp = mockMvc.perform(post("/api/certificates/issue")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"volunteerId\":\"v2\",\"roleTitle\":\"Stage Lead Volunteer\",\"activityName\":\"Stage Management\"}"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();

        JsonNode certNode = mapper.readTree(certResp);
        String certId = certNode.get("id").asText();
        byte[] pdfBytes = mockMvc.perform(get("/api/certificates/" + certId + "/pdf")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsByteArray();

        assertTrue(pdfBytes.length > 500);
        assertEquals("%PDF-", new String(pdfBytes, 0, 5));
    }
}
