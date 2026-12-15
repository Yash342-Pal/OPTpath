package com.example.demo.controller;

import com.example.demo.dto.OpportunityResponse;
import com.example.demo.service.OpportunityService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/opportunities")
@RequiredArgsConstructor
public class OpportunityController {

    private final OpportunityService opportunityService;

    @GetMapping
    public ResponseEntity<OpportunityResponse> getOpportunities(Authentication authentication) {
        return ResponseEntity.ok(opportunityService.getPersonalizedOpportunities(authentication.getName()));
    }
}
