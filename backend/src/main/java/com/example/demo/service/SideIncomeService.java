package com.example.demo.service;

import com.example.demo.entity.SideIncomeOption;
import com.example.demo.entity.UserProfile;
import com.example.demo.repository.SideIncomeOptionRepository;
import com.example.demo.util.SkillMatcher;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Provides side-income and freelance suggestions, both catalog-wide and personalized to a user profile.
 */
@Service
@RequiredArgsConstructor
public class SideIncomeService {

    private final SideIncomeOptionRepository sideIncomeOptionRepository;
    private final ProfileService profileService;

    @Transactional(readOnly = true)
    public List<SideIncomeOption> getAllOptions(String category, String query) {
        List<SideIncomeOption> options = (category != null && !category.isBlank())
                ? sideIncomeOptionRepository.findByCategoryIgnoreCase(category.trim())
                : sideIncomeOptionRepository.findAll();

        if (query == null || query.isBlank()) {
            return options;
        }
        String q = query.trim().toLowerCase(Locale.ROOT);
        return options.stream()
                .filter(o -> containsIgnoreCase(o.getTitle(), q)
                        || containsIgnoreCase(o.getOverview(), q)
                        || containsIgnoreCase(o.getRequiredSkills(), q)
                        || containsIgnoreCase(o.getCategory(), q))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<SideIncomeOption> getRecommendedForUser(String email) {
        UserProfile profile = profileService.findProfileByEmail(email);
        return getRecommendedForProfile(profile);
    }

    @Transactional(readOnly = true)
    public List<SideIncomeOption> getRecommendedForProfile(UserProfile profile) {
        String stage = profileService.normalizeStage(profile.getCurrentStage());
        String combinedSkills = safe(profile.getSkills()) + "," + safe(profile.getInterests())
                + "," + safe(profile.getStreamOrBranch()) + "," + safe(profile.getCurrentProfession());
        Set<String> userTokens = SkillMatcher.extractNormalizedTokens(combinedSkills);

        return sideIncomeOptionRepository.findAll().stream()
                .sorted(Comparator.comparingInt((SideIncomeOption o) -> scoreOption(o, stage, userTokens)).reversed())
                .limit(5)
                .toList();
    }

    private int scoreOption(SideIncomeOption option, String stage, Set<String> userTokens) {
        int score = 0;
        if (stage != null && option.getTargetStages() != null
                && option.getTargetStages().toUpperCase(Locale.ROOT).contains(stage)) {
            score += 20;
        }
        if (!userTokens.isEmpty()) {
            for (String skill : SkillMatcher.splitSkillList(option.getRequiredSkills())) {
                if (SkillMatcher.matchesAnyToken(skill, userTokens)) {
                    score += 10;
                }
            }
        }
        return score;
    }

    private boolean containsIgnoreCase(String value, String lowerQuery) {
        return value != null && value.toLowerCase(Locale.ROOT).contains(lowerQuery);
    }

    private String safe(String value) {
        return value == null ? "" : value;
    }
}
