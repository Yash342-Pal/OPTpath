package com.example.demo.service;

import com.example.demo.dto.CareerCompareItem;
import com.example.demo.dto.CareerDetailResponse;
import com.example.demo.dto.CareerFitResponse;
import com.example.demo.entity.CareerDomain;
import com.example.demo.entity.Roadmap;
import com.example.demo.entity.UserProfile;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.CareerDomainRepository;
import com.example.demo.repository.RoadmapRepository;
import com.example.demo.util.SkillMatcher;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CareerService {

    private final CareerDomainRepository careerDomainRepository;
    private final RoadmapRepository roadmapRepository;
    private final ProfileService profileService;

    @Transactional(readOnly = true)
    public CareerFitResponse getCareerFit(Long careerId, String email) {
        CareerDomain career = careerDomainRepository.findById(careerId)
                .orElseThrow(() -> new ResourceNotFoundException("Career not found with id: " + careerId));
        UserProfile profile = profileService.findProfileByEmail(email);
        return buildCareerFit(career, profile.getSkills());
    }

    public CareerFitResponse buildCareerFit(CareerDomain career, String userSkills) {
        SkillMatcher.SkillMatchResult match = SkillMatcher.evaluateFit(career.getRequiredSkills(), userSkills);
        String recommendation;
        if (userSkills == null || userSkills.isBlank()) {
            recommendation = "Add your current skills in Profile to calculate an accurate skill-gap score.";
        } else if (match.matchPercentage() >= 70) {
            recommendation = "Strong match! Focus on building portfolio projects and mock interviews.";
        } else if (match.matchPercentage() >= 35) {
            recommendation = "Good foundation. Follow the career roadmap to close your remaining skill gaps.";
        } else {
            recommendation = "Starting fresh — begin with Step 1 of the beginner roadmap to build core skills.";
        }
        return CareerFitResponse.builder()
                .careerId(career.getId())
                .careerCode(career.getCode())
                .careerTitle(career.getTitle())
                .matchPercentage(match.matchPercentage())
                .matchedSkills(match.matchedSkills())
                .missingSkills(match.missingSkills())
                .recommendation(recommendation)
                .build();
    }

    @Transactional(readOnly = true)
    public List<CareerDomain> getCareers(String branchCode, String category, String query) {
        return careerDomainRepository.findAll().stream()
                .filter(c -> equalsIgnoreCaseOrBlank(c.getBranchCode(), branchCode))
                .filter(c -> equalsIgnoreCaseOrBlank(c.getCategory(), category))
                .filter(c -> matchesKeyword(c, query))
                .toList();
    }

    @Transactional(readOnly = true)
    public CareerDetailResponse getCareerById(Long id) {
        CareerDomain career = careerDomainRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Career not found with id: " + id));

        CareerDetailResponse.RoadmapSummary roadmapSummary = roadmapRepository.findByCareerId(career.getId())
                .map(r -> CareerDetailResponse.RoadmapSummary.builder()
                        .id(r.getId())
                        .title(r.getTitle())
                        .summary(r.getSummary())
                        .totalDuration(r.getTotalDuration())
                        .certifications(r.getCertifications())
                        .careerOpportunities(r.getCareerOpportunities())
                        .build())
                .orElse(null);

        return CareerDetailResponse.builder()
                .id(career.getId())
                .code(career.getCode())
                .title(career.getTitle())
                .branchCode(career.getBranchCode())
                .category(career.getCategory())
                .overview(career.getOverview())
                .requiredSkills(career.getRequiredSkills())
                .jobRoles(career.getJobRoles())
                .averageSalaryRange(career.getAverageSalaryRange())
                .growthOutlook(career.getGrowthOutlook())
                .eligibleLevelTags(career.getEligibleLevelTags())
                .roadmapSummary(roadmapSummary)
                .build();
    }

    @Transactional(readOnly = true)
    public List<CareerCompareItem> compareCareers(String idsParam) {
        if (idsParam == null || idsParam.isBlank()) {
            throw new IllegalArgumentException("Parameter 'ids' is required (provide 2 to 4 career IDs)");
        }

        List<Long> parsedIds = new ArrayList<>();
        for (String token : idsParam.split(",")) {
            String trimmed = token.trim();
            if (!trimmed.isEmpty()) {
                try {
                    Long id = Long.valueOf(trimmed);
                    if (!parsedIds.contains(id)) {
                        parsedIds.add(id);
                    }
                } catch (NumberFormatException ex) {
                    throw new IllegalArgumentException("Invalid career ID: " + trimmed);
                }
            }
        }

        if (parsedIds.size() < 2 || parsedIds.size() > 4) {
            throw new IllegalArgumentException("Please provide between 2 and 4 distinct career IDs to compare");
        }

        Map<Long, CareerDomain> careersById = careerDomainRepository.findByIdIn(parsedIds).stream()
                .collect(Collectors.toMap(CareerDomain::getId, Function.identity()));

        List<CareerCompareItem> comparison = new ArrayList<>();
        for (Long id : parsedIds) {
            CareerDomain career = careersById.get(id);
            if (career == null) {
                throw new ResourceNotFoundException("Career not found with id: " + id);
            }
            String roadmapDuration = roadmapRepository.findByCareerId(career.getId())
                    .map(Roadmap::getTotalDuration)
                    .orElse(null);

            comparison.add(CareerCompareItem.builder()
                    .id(career.getId())
                    .title(career.getTitle())
                    .branchCode(career.getBranchCode())
                    .category(career.getCategory())
                    .requiredSkills(career.getRequiredSkills())
                    .jobRoles(career.getJobRoles())
                    .averageSalaryRange(career.getAverageSalaryRange())
                    .growthOutlook(career.getGrowthOutlook())
                    .roadmapDuration(roadmapDuration)
                    .build());
        }
        return comparison;
    }

    private boolean equalsIgnoreCaseOrBlank(String fieldValue, String filter) {
        if (filter == null || filter.isBlank()) {
            return true;
        }
        return fieldValue != null && fieldValue.equalsIgnoreCase(filter.trim());
    }

    private boolean matchesKeyword(CareerDomain career, String query) {
        if (query == null || query.isBlank()) {
            return true;
        }
        String q = query.trim().toLowerCase(Locale.ROOT);
        return containsIgnoreCase(career.getTitle(), q)
                || containsIgnoreCase(career.getCode(), q)
                || containsIgnoreCase(career.getOverview(), q)
                || containsIgnoreCase(career.getRequiredSkills(), q)
                || containsIgnoreCase(career.getJobRoles(), q)
                || containsIgnoreCase(career.getCategory(), q);
    }

    private boolean containsIgnoreCase(String value, String lowerQuery) {
        return value != null && value.toLowerCase(Locale.ROOT).contains(lowerQuery);
    }
}
