package com.example.demo.service;

import com.example.demo.dto.RoadmapDetailResponse;
import com.example.demo.entity.CareerDomain;
import com.example.demo.entity.Roadmap;
import com.example.demo.entity.RoadmapStep;
import com.example.demo.entity.UserProfile;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.CareerDomainRepository;
import com.example.demo.repository.RoadmapRepository;
import com.example.demo.repository.RoadmapStepRepository;
import com.example.demo.repository.UserProfileRepository;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class RoadmapService {

    private static final Set<String> STOP_WORDS = Set.of("and", "or", "with", "the", "for", "in", "of", "to", "basics");

    private final RoadmapRepository roadmapRepository;
    private final RoadmapStepRepository roadmapStepRepository;
    private final CareerDomainRepository careerDomainRepository;
    private final UserProfileRepository userProfileRepository;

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
                        .alreadyCovered(isStepCovered(step.getSkillsCovered(), userSkillTokens))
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

    private Set<String> loadUserSkillTokens(String email) {
        if (email == null || email.isBlank()) {
            return Set.of();
        }
        String normalized = email.trim().toLowerCase(Locale.ROOT);
        return userProfileRepository.findByUserEmail(normalized)
                .or(() -> userProfileRepository.findByUserEmail(email))
                .map(UserProfile::getSkills)
                .map(this::extractSkillTokens)
                .orElse(Set.of());
    }

    private boolean isStepCovered(String skillsCovered, Set<String> userSkillTokens) {
        if (userSkillTokens.isEmpty() || skillsCovered == null || skillsCovered.isBlank()) {
            return false;
        }
        String lowerSkillsCovered = skillsCovered.toLowerCase(Locale.ROOT);
        Set<String> stepTokens = extractSkillTokens(skillsCovered);
        for (String userToken : userSkillTokens) {
            if (stepTokens.contains(userToken) || (userToken.length() >= 3 && lowerSkillsCovered.contains(userToken))) {
                return true;
            }
        }
        return false;
    }

    private Set<String> extractSkillTokens(String rawSkills) {
        if (rawSkills == null || rawSkills.isBlank()) {
            return Set.of();
        }
        Set<String> tokens = new LinkedHashSet<>();
        for (String phrase : rawSkills.toLowerCase(Locale.ROOT).split("[,;/|]+")) {
            String trimmedPhrase = phrase.trim();
            if (trimmedPhrase.length() >= 2 && !STOP_WORDS.contains(trimmedPhrase)) {
                tokens.add(trimmedPhrase);
            }
            for (String word : trimmedPhrase.split("[\\s()&]+")) {
                String trimmedWord = word.trim();
                if (trimmedWord.length() >= 2 && !STOP_WORDS.contains(trimmedWord)) {
                    tokens.add(trimmedWord);
                }
            }
        }
        return tokens;
    }
}
