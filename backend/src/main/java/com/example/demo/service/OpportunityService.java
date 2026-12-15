package com.example.demo.service;

import com.example.demo.dto.OpportunityResponse;
import com.example.demo.entity.Branch;
import com.example.demo.entity.CareerDomain;
import com.example.demo.entity.CareerSwitch;
import com.example.demo.entity.Exam;
import com.example.demo.entity.PathwayNode;
import com.example.demo.entity.UserProfile;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.BranchRepository;
import com.example.demo.repository.CareerDomainRepository;
import com.example.demo.repository.CareerSwitchRepository;
import com.example.demo.repository.ExamRepository;
import com.example.demo.repository.PathwayNodeRepository;
import com.example.demo.repository.UserProfileRepository;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class OpportunityService {

    private final UserProfileRepository userProfileRepository;
    private final PathwayNodeRepository pathwayNodeRepository;
    private final BranchRepository branchRepository;
    private final CareerDomainRepository careerDomainRepository;
    private final ExamRepository examRepository;
    private final CareerSwitchRepository careerSwitchRepository;
    private final ProfileService profileService;

    @Transactional(readOnly = true)
    public OpportunityResponse getPersonalizedOpportunities(String email) {
        String normalizedEmail = email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
        UserProfile profile = userProfileRepository.findByUserEmail(normalizedEmail)
                .or(() -> userProfileRepository.findByUserEmail(email))
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found for user: " + email));

        String stage = profileService.normalizeStage(profile.getCurrentStage());
        String levelTag = profile.getLevelTag();
        String branchCode = profileService.extractBranchCode(
                safe(profile.getStreamOrBranch()) + " " + safe(profile.getCurrentClassOrDegree())
        );

        OpportunityResponse.ProfileSummary summary = OpportunityResponse.ProfileSummary.builder()
                .currentStage(stage)
                .streamOrBranch(profile.getStreamOrBranch())
                .levelTag(levelTag)
                .build();

        List<PathwayNode> pathways = findRecommendedPathways(stage, levelTag);
        List<Branch> branches = findRecommendedBranches(stage, levelTag, branchCode);
        List<CareerDomain> careers = findRecommendedCareers(profile, stage, levelTag, branchCode);
        List<Exam> exams = findRecommendedExams(stage, levelTag, branches);
        List<CareerSwitch> switches = findRecommendedSwitches(profile, stage);

        return OpportunityResponse.builder()
                .profileSummary(summary)
                .recommendedPathways(pathways)
                .recommendedBranches(branches)
                .recommendedCareers(careers)
                .recommendedExams(exams)
                .recommendedSwitches(switches)
                .build();
    }

    private List<PathwayNode> findRecommendedPathways(String stage, String levelTag) {
        Map<Long, PathwayNode> uniqueNodes = new LinkedHashMap<>();
        if (hasText(levelTag)) {
            pathwayNodeRepository.findByLevelTag(levelTag).forEach(n -> uniqueNodes.put(n.getId(), n));
        }
        if (hasText(stage)) {
            pathwayNodeRepository.findByLevelTag(stage).forEach(n -> uniqueNodes.put(n.getId(), n));
        }
        if (uniqueNodes.isEmpty()) {
            for (PathwayNode node : pathwayNodeRepository.findAll()) {
                String nodeTag = upper(node.getLevelTag());
                if ((hasText(levelTag) && nodeTag.contains(upper(levelTag)))
                        || (hasText(stage) && nodeTag.contains(upper(stage)))) {
                    uniqueNodes.put(node.getId(), node);
                }
            }
        }
        return new ArrayList<>(uniqueNodes.values());
    }

    private List<Branch> findRecommendedBranches(String stage, String levelTag, String branchCode) {
        boolean isClass12OrBtech = "CLASS_12".equals(stage)
                || "UG_STUDENT".equals(stage)
                || upper(levelTag).startsWith("CLASS_12")
                || upper(levelTag).startsWith("UG_BTECH");
        if (!isClass12OrBtech) {
            return List.of();
        }
        if (hasText(branchCode)) {
            return branchRepository.findByCodeIgnoreCase(branchCode)
                    .map(List::of)
                    .orElseGet(branchRepository::findAll);
        }
        return branchRepository.findAll();
    }

    private List<CareerDomain> findRecommendedCareers(
            UserProfile profile,
            String stage,
            String levelTag,
            String branchCode
    ) {
        Map<Long, CareerDomain> matched = new LinkedHashMap<>();
        if (hasText(levelTag)) {
            careerDomainRepository.findByEligibleLevelTagsContainingIgnoreCase(levelTag)
                    .forEach(c -> matched.put(c.getId(), c));
        }
        if (hasText(stage)) {
            careerDomainRepository.findByEligibleLevelTagsContainingIgnoreCase(stage)
                    .forEach(c -> matched.put(c.getId(), c));
        }
        if (hasText(branchCode)) {
            careerDomainRepository.findByBranchCodeIgnoreCase(branchCode)
                    .forEach(c -> matched.put(c.getId(), c));
        }

        List<String> keywords = extractKeywords(
                safe(profile.getInterests()) + "," + safe(profile.getSkills()) + "," + safe(profile.getCareerGoal())
        );
        if (!keywords.isEmpty() || matched.isEmpty()) {
            for (CareerDomain career : careerDomainRepository.findAll()) {
                if ("ALL".equalsIgnoreCase(career.getBranchCode())) {
                    matched.putIfAbsent(career.getId(), career);
                    continue;
                }
                String searchable = (safe(career.getTitle()) + " " + safe(career.getCategory()) + " "
                        + safe(career.getOverview()) + " " + safe(career.getRequiredSkills())).toLowerCase(Locale.ROOT);
                for (String keyword : keywords) {
                    if (searchable.contains(keyword)) {
                        matched.put(career.getId(), career);
                        break;
                    }
                }
            }
        }
        return new ArrayList<>(matched.values());
    }

    private List<Exam> findRecommendedExams(String stage, String levelTag, List<Branch> branches) {
        Map<Long, Exam> matched = new LinkedHashMap<>();

        Set<String> examCodes = new LinkedHashSet<>();
        for (Branch branch : branches) {
            if (hasText(branch.getRelevantExamCodes())) {
                Arrays.stream(branch.getRelevantExamCodes().split(","))
                        .map(String::trim)
                        .filter(s -> !s.isEmpty())
                        .forEach(examCodes::add);
            }
        }
        if (!examCodes.isEmpty()) {
            examRepository.findByCodeIn(new ArrayList<>(examCodes))
                    .forEach(e -> matched.put(e.getId(), e));
        }

        for (String category : categoriesForStage(stage, levelTag)) {
            examRepository.findByCategoryIgnoreCase(category)
                    .forEach(e -> matched.put(e.getId(), e));
        }

        return new ArrayList<>(matched.values());
    }

    private List<String> categoriesForStage(String stage, String levelTag) {
        String tag = upper(levelTag);
        if ("CLASS_10".equals(stage)) {
            return List.of("SCIENCE", "DEFENCE", "ENGINEERING");
        }
        if ("CLASS_12".equals(stage)) {
            if (tag.contains("MATH") || tag.contains("PCMB")) {
                return List.of("ENGINEERING", "DEFENCE", "SCIENCE", "MANAGEMENT");
            }
            if (tag.contains("BIO")) {
                return List.of("SCIENCE", "DEFENCE");
            }
            return List.of("MANAGEMENT", "GOVERNMENT");
        }
        if ("UG_STUDENT".equals(stage) || "GRADUATE".equals(stage)) {
            return List.of("ENGINEERING", "MANAGEMENT", "GOVERNMENT");
        }
        if ("WORKING_PROFESSIONAL".equals(stage)) {
            return List.of("MANAGEMENT", "GOVERNMENT", "ENGINEERING");
        }
        return List.of("ENGINEERING", "MANAGEMENT", "GOVERNMENT");
    }

    private List<CareerSwitch> findRecommendedSwitches(UserProfile profile, String stage) {
        if (!"WORKING_PROFESSIONAL".equals(stage) && !"GRADUATE".equals(stage)) {
            return List.of();
        }
        Map<Long, CareerSwitch> matched = new LinkedHashMap<>();
        if (hasText(profile.getCurrentProfession())) {
            for (String token : extractKeywords(profile.getCurrentProfession())) {
                careerSwitchRepository.findByFromProfessionContainingIgnoreCase(token)
                        .forEach(s -> matched.put(s.getId(), s));
            }
            careerSwitchRepository.findByFromProfessionContainingIgnoreCase(profile.getCurrentProfession().trim())
                    .forEach(s -> matched.put(s.getId(), s));
        }
        if (matched.isEmpty()) {
            return careerSwitchRepository.findAll();
        }
        return new ArrayList<>(matched.values());
    }

    private List<String> extractKeywords(String text) {
        if (!hasText(text)) {
            return List.of();
        }
        Set<String> tokens = new LinkedHashSet<>();
        for (String part : text.toLowerCase(Locale.ROOT).split("[,;/|\\s]+")) {
            String trimmed = part.trim();
            if (trimmed.length() >= 2) {
                tokens.add(trimmed);
            }
        }
        return new ArrayList<>(tokens);
    }

    private boolean hasText(String value) {
        return value != null && !value.isBlank();
    }

    private String safe(String value) {
        return value == null ? "" : value;
    }

    private String upper(String value) {
        return value == null ? "" : value.trim().toUpperCase(Locale.ROOT);
    }
}
