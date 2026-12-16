package com.example.demo.controller;

import com.example.demo.dto.AiActionPlanRequest;
import com.example.demo.dto.AiAskRequest;
import com.example.demo.dto.AiAskResponse;
import com.example.demo.dto.AiMockInterviewRequest;
import com.example.demo.entity.UserProfile;
import com.example.demo.service.GeminiService;
import com.example.demo.service.ProfileService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiAdvisorController {

    private final GeminiService geminiService;
    private final ProfileService profileService;

    @PostMapping("/ask")
    public ResponseEntity<AiAskResponse> ask(
            @Valid @RequestBody AiAskRequest request,
            Authentication authentication
    ) {
        UserProfile profile = resolveAuthenticatedProfile(authentication);
        return ResponseEntity.ok(geminiService.askCareerAdvisor(request, profile));
    }

    @PostMapping("/action-plan")
    public ResponseEntity<AiAskResponse> actionPlan(
            @Valid @RequestBody AiActionPlanRequest request,
            Authentication authentication
    ) {
        UserProfile profile = resolveAuthenticatedProfile(authentication);
        return ResponseEntity.ok(geminiService.generateActionPlan(request, profile));
    }

    @PostMapping("/mock-interview")
    public ResponseEntity<AiAskResponse> mockInterview(
            @Valid @RequestBody AiMockInterviewRequest request,
            Authentication authentication
    ) {
        UserProfile profile = resolveAuthenticatedProfile(authentication);
        return ResponseEntity.ok(geminiService.runMockInterview(request, profile));
    }

    private UserProfile resolveAuthenticatedProfile(Authentication authentication) {
        if (authentication == null
                || !authentication.isAuthenticated()
                || authentication instanceof AnonymousAuthenticationToken) {
            return null;
        }
        return profileService.findProfileOptionalByEmail(authentication.getName()).orElse(null);
    }
}
