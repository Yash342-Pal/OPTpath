package com.example.demo.controller;

import com.example.demo.dto.RoadmapDetailResponse;
import com.example.demo.dto.RoadmapProgressResponse;
import com.example.demo.service.RoadmapService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/roadmaps")
@RequiredArgsConstructor
public class RoadmapController {

    private final RoadmapService roadmapService;

    @GetMapping("/{careerId}")
    public ResponseEntity<RoadmapDetailResponse> getRoadmapByCareerId(
            @PathVariable Long careerId,
            @RequestParam(required = false, defaultValue = "beginner") String level,
            Authentication authentication
    ) {
        String email = (authentication != null
                && authentication.isAuthenticated()
                && !(authentication instanceof AnonymousAuthenticationToken))
                ? authentication.getName()
                : null;

        return ResponseEntity.ok(roadmapService.getRoadmapByCareerId(careerId, level, email));
    }

    @GetMapping("/{careerId}/progress")
    public ResponseEntity<RoadmapProgressResponse> getProgress(
            @PathVariable Long careerId,
            Authentication authentication
    ) {
        return ResponseEntity.ok(roadmapService.getProgress(careerId, authentication.getName()));
    }

    @PostMapping("/{careerId}/steps/{stepId}/toggle")
    public ResponseEntity<RoadmapProgressResponse> toggleStepProgress(
            @PathVariable Long careerId,
            @PathVariable Long stepId,
            Authentication authentication
    ) {
        return ResponseEntity.ok(roadmapService.toggleStepProgress(careerId, stepId, authentication.getName()));
    }
}
