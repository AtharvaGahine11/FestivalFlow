package com.festivalflow.controller;

import com.festivalflow.service.AiAssistantService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/ai")
public class AiAssistantController {

    private final AiAssistantService aiService;

    public AiAssistantController(AiAssistantService aiService) {
        this.aiService = aiService;
    }

    @PostMapping("/ask")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEADER', 'VOLUNTEER')")
    public Map<String, Object> ask(@RequestBody Map<String, String> body, Authentication auth) {
        String role = auth.getAuthorities().iterator().next().getAuthority();
        return aiService.answerQuery(body.get("prompt"), role, auth.getName());
    }
}
