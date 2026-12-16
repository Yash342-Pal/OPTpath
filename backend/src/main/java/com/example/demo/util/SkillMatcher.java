package com.example.demo.util;

import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

/**
 * Shared skill tokenization and overlap matching utility used across career fit, roadmaps, and side-income matching.
 */
public final class SkillMatcher {

    private static final Set<String> STOP_WORDS = Set.of(
            "and", "or", "with", "the", "for", "in", "of", "to", "basics", "fundamentals"
    );

    private SkillMatcher() {
    }

    public static List<String> splitSkillList(String rawSkills) {
        if (rawSkills == null || rawSkills.isBlank()) {
            return List.of();
        }
        Set<String> items = new LinkedHashSet<>();
        for (String part : rawSkills.split("[,;/|]+")) {
            String trimmed = part.trim();
            if (!trimmed.isEmpty()) {
                items.add(trimmed);
            }
        }
        return new ArrayList<>(items);
    }

    public static Set<String> extractNormalizedTokens(String rawText) {
        if (rawText == null || rawText.isBlank()) {
            return Set.of();
        }
        Set<String> tokens = new LinkedHashSet<>();
        for (String phrase : rawText.toLowerCase(Locale.ROOT).split("[,;/|]+")) {
            String trimmedPhrase = phrase.trim();
            if (trimmedPhrase.length() >= 2 && !STOP_WORDS.contains(trimmedPhrase)) {
                tokens.add(trimmedPhrase);
            }
            for (String word : trimmedPhrase.split("[\\s()]+")) {
                String cleanWord = word.trim();
                if (cleanWord.length() >= 2 && !STOP_WORDS.contains(cleanWord)) {
                    tokens.add(cleanWord);
                }
            }
        }
        return tokens;
    }

    public static boolean matchesAnyToken(String requiredItem, Set<String> userTokens) {
        if (requiredItem == null || requiredItem.isBlank() || userTokens == null || userTokens.isEmpty()) {
            return false;
        }
        String lowerItem = requiredItem.toLowerCase(Locale.ROOT);
        Set<String> itemTokens = extractNormalizedTokens(requiredItem);
        for (String userToken : userTokens) {
            if (itemTokens.contains(userToken) || (userToken.length() >= 3 && lowerItem.contains(userToken))) {
                return true;
            }
        }
        return false;
    }

    public static SkillMatchResult evaluateFit(String requiredSkillsRaw, String userSkillsRaw) {
        List<String> required = splitSkillList(requiredSkillsRaw);
        Set<String> userTokens = extractNormalizedTokens(userSkillsRaw);

        List<String> matched = new ArrayList<>();
        List<String> missing = new ArrayList<>();
        for (String req : required) {
            if (matchesAnyToken(req, userTokens)) {
                matched.add(req);
            } else {
                missing.add(req);
            }
        }

        int percentage = required.isEmpty() ? 0 : (int) Math.round((matched.size() * 100.0) / required.size());
        return new SkillMatchResult(percentage, matched, missing);
    }

    public record SkillMatchResult(int matchPercentage, List<String> matchedSkills, List<String> missingSkills) {
    }
}
