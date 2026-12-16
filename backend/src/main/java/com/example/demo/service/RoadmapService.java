package com.example.demo.service;

import com.example.demo.dto.RoadmapDetailResponse;
import com.example.demo.dto.RoadmapProgressResponse;
import com.example.demo.entity.AppUser;
import com.example.demo.entity.CareerDomain;
import com.example.demo.entity.Roadmap;
import com.example.demo.entity.RoadmapStep;
import com.example.demo.entity.RoadmapStepProgress;
import com.example.demo.entity.UserProfile;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.CareerDomainRepository;
import com.example.demo.repository.RoadmapRepository;
import com.example.demo.repository.RoadmapStepProgressRepository;
import com.example.demo.repository.RoadmapStepRepository;
import com.example.demo.util.SkillMatcher;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class RoadmapService {

    private final RoadmapRepository roadmapRepository;
    private final RoadmapStepRepository roadmapStepRepository;
    private final RoadmapStepProgressRepository roadmapStepProgressRepository;
    private final CareerDomainRepository careerDomainRepository;
    private final ProfileService profileService;

    @Transactional(readOnly = true)
    public RoadmapDetailResponse getRoadmapByCareerId(Long careerId, String level, String authenticatedEmail) {
        Roadmap roadmap = roadmapRepository.findByCareerId(careerId)
                .orElseThrow(() -> new ResourceNotFoundException("Roadmap not found for careerId: " + careerId));

        String careerTitle = careerDomainRepository.findById(careerId)
                .map(CareerDomain::getTitle)
                .orElse(roadmap.getTitle());

        boolean experienced = "experienced".equalsIgnoreCase(level);
        String resolvedLevel = experienced ? "experienced" : "beginner";
        List<String> targetLevels = experienced
                ? List.of("ALL", "EXPERIENCED")
                : List.of("ALL", "BEGINNER");

        List<RoadmapStep> steps = roadmapStepRepository.findByRoadmapIdAndTargetLevelInOrderByStepOrderAsc(
                roadmap.getId(),
                targetLevels
        );

        Set<String> userSkillTokens = loadUserSkillTokens(authenticatedEmail);
        boolean personalized = authenticatedEmail != null && !authenticatedEmail.isBlank();

        List<RoadmapDetailResponse.RoadmapStepItem> stepItems = steps.stream()
                .map(step -> RoadmapDetailResponse.RoadmapStepItem.builder()
                        .id(step.getId())
                        .stepOrder(step.getStepOrder())
                        .title(step.getTitle())
                        .description(step.getDescription())
                        .skillsCovered(step.getSkillsCovered())
                        .suggestedResources(step.getSuggestedResources())
                        .practicalProjects(step.getPracticalProjects())
                        .estimatedDuration(step.getEstimatedDuration())
                        .targetLevel(step.getTargetLevel())
                        .alreadyCovered(SkillMatcher.matchesAnyToken(step.getSkillsCovered(), userSkillTokens))
                        .build())
                .toList();

        return RoadmapDetailResponse.builder()
                .roadmapId(roadmap.getId())
                .careerId(careerId)
                .careerTitle(careerTitle)
                .level(resolvedLevel)
                .title(roadmap.getTitle())
                .summary(roadmap.getSummary())
                .totalDuration(roadmap.getTotalDuration())
                .certifications(roadmap.getCertifications())
                .careerOpportunities(roadmap.getCareerOpportunities())
                .personalized(personalized)
                .steps(stepItems)
                .build();
    }

    @Transactional(readOnly = true)
    public RoadmapProgressResponse getProgress(Long careerId, String email) {
        AppUser user = profileService.findUserByEmail(email);
        Roadmap roadmap = roadmapRepository.findByCareerId(careerId)
                .orElseThrow(() -> new ResourceNotFoundException("Roadmap not found for careerId: " + careerId));
        return buildProgressResponse(user.getId(), roadmap, careerId);
    }

    @Transactional
    public RoadmapProgressResponse toggleStepProgress(Long careerId, Long stepId, String email) {
        AppUser user = profileService.findUserByEmail(email);
        Roadmap roadmap = roadmapRepository.findByCareerId(careerId)
                .orElseThrow(() -> new ResourceNotFoundException("Roadmap not found for careerId: " + careerId));
        RoadmapStep step = roadmapStepRepository.findById(stepId)
                .orElseThrow(() -> new ResourceNotFoundException("Roadmap step not found with id: " + stepId));
        if (!roadmap.getId().equals(step.getRoadmapId())) {
            throw new IllegalArgumentException("Step " + stepId + " does not belong to roadmap for career " + careerId);
        }

        Optional<RoadmapStepProgress> existing = roadmapStepProgressRepository
                .findByUserIdAndRoadmapIdAndStepId(user.getId(), roadmap.getId(), stepId);
        if (existing.isPresent()) {
            roadmapStepProgressRepository.delete(existing.get());
        } else {
            roadmapStepProgressRepository.save(RoadmapStepProgress.builder()
                    .userId(user.getId())
                    .roadmapId(roadmap.getId())
                    .careerId(careerId)
                    .stepId(stepId)
                    .build());
        }

        return buildProgressResponse(user.getId(), roadmap, careerId);
    }

    @Transactional(readOnly = true)
    public List<RoadmapProgressResponse> getAllUserProgress(Long userId) {
        List<RoadmapStepProgress> allProgress = roadmapStepProgressRepository.findByUserId(userId);
        return allProgress.stream()
                .map(RoadmapStepProgress::getCareerId)
                .distinct()
                .map(careerId -> roadmapRepository.findByCareerId(careerId)
                        .map(r -> buildProgressResponse(userId, r, careerId))
                        .orElse(null))
                .filter(java.util.Objects::nonNull)
                .toList();
    }

    private RoadmapProgressResponse buildProgressResponse(Long userId, Roadmap roadmap, Long careerId) {
        List<RoadmapStep> allSteps = roadmapStepRepository.findByRoadmapIdOrderByStepOrderAsc(roadmap.getId());
        List<Long> completedIds = roadmapStepProgressRepository
                .findByUserIdAndRoadmapId(userId, roadmap.getId())
                .stream()
                .map(RoadmapStepProgress::getStepId)
                .toList();
        int total = allSteps.size();
        int completed = completedIds.size();
        int pct = total == 0 ? 0 : (int) Math.round((completed * 100.0) / total);
        String careerTitle = careerDomainRepository.findById(careerId)
                .map(CareerDomain::getTitle)
                .orElse(roadmap.getTitle());

        return RoadmapProgressResponse.builder()
                .roadmapId(roadmap.getId())
                .careerId(careerId)
                .careerTitle(careerTitle)
                .totalSteps(total)
                .completedSteps(completed)
                .completionPercentage(pct)
                .completedStepIds(completedIds)
                .build();
    }

    private Set<String> loadUserSkillTokens(String email) {
        return profileService.findProfileOptionalByEmail(email)
                .map(UserProfile::getSkills)
                .map(SkillMatcher::extractNormalizedTokens)
                .orElse(Set.of());
    }
}
