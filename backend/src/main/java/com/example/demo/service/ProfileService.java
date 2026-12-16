package com.example.demo.service;

import com.example.demo.dto.ProfileResponse;
import com.example.demo.dto.ProfileUpdateRequest;
import com.example.demo.entity.AppUser;
import com.example.demo.entity.UserProfile;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.AppUserRepository;
import com.example.demo.repository.UserProfileRepository;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Pattern;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ProfileService {

    private static final List<Map.Entry<String, Pattern>> BRANCH_PATTERNS = List.of(
            Map.entry("IT", Pattern.compile("\\b(IT|INFORMATION TECHNOLOGY)\\b")),
            Map.entry("CSE", Pattern.compile("\\b(CSE|CS|COMPUTER SCIENCE|COMPUTER ENGINEERING)\\b")),
            Map.entry("ECE", Pattern.compile("\\b(ECE|ELECTRONICS AND COMMUNICATION|ELECTRONICS)\\b")),
            Map.entry("EE", Pattern.compile("\\b(EE|EEE|ELECTRICAL)\\b")),
            Map.entry("MECH", Pattern.compile("\\b(MECH|MECHANICAL)\\b")),
            Map.entry("CIVIL", Pattern.compile("\\b(CIVIL)\\b")),
            Map.entry("CHEM", Pattern.compile("\\b(CHEM|CHEMICAL)\\b")),
            Map.entry("BIOTECH", Pattern.compile("\\b(BIOTECH|BIOTECHNOLOGY)\\b"))
    );

    private final AppUserRepository appUserRepository;
    private final UserProfileRepository userProfileRepository;

    @Transactional(readOnly = true)
    public ProfileResponse getProfileByEmail(String email) {
        AppUser user = findUserByEmail(email);
        UserProfile profile = userProfileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found for user: " + email));
        return toProfileResponse(user, profile);
    }

    @Transactional
    public ProfileResponse updateProfile(String email, ProfileUpdateRequest request) {
        AppUser user = findUserByEmail(email);
        if (request.getName() != null && !request.getName().isBlank()) {
            user.setName(request.getName().trim());
            appUserRepository.save(user);
        }

        UserProfile profile = userProfileRepository.findByUserId(user.getId())
                .orElseGet(() -> UserProfile.builder().user(user).build());

        if (request.getAge() != null) {
            profile.setAge(request.getAge());
        }
        if (request.getCurrentStage() != null) {
            profile.setCurrentStage(normalizeStage(request.getCurrentStage()));
        }
        if (request.getHighestQualification() != null) {
            profile.setHighestQualification(request.getHighestQualification());
        }
        if (request.getCurrentClassOrDegree() != null) {
            profile.setCurrentClassOrDegree(request.getCurrentClassOrDegree());
        }
        if (request.getStreamOrBranch() != null) {
            profile.setStreamOrBranch(request.getStreamOrBranch());
        }
        if (request.getCurrentProfession() != null) {
            profile.setCurrentProfession(request.getCurrentProfession());
        }
        if (request.getYearsOfExperience() != null) {
            profile.setYearsOfExperience(request.getYearsOfExperience());
        }
        if (request.getInterests() != null) {
            profile.setInterests(request.getInterests());
        }
        if (request.getSkills() != null) {
            profile.setSkills(request.getSkills());
        }
        if (request.getCareerGoal() != null) {
            profile.setCareerGoal(request.getCareerGoal());
        }
        profile.setLevelTag(computeLevelTag(
                profile.getCurrentStage(),
                profile.getHighestQualification(),
                profile.getCurrentClassOrDegree(),
                profile.getStreamOrBranch(),
                profile.getCurrentProfession()
        ));

        UserProfile saved = userProfileRepository.save(profile);
        return toProfileResponse(user, saved);
    }

    public String computeLevelTag(
            String currentStage,
            String highestQualification,
            String currentClassOrDegree,
            String streamOrBranch,
            String currentProfession
    ) {
        String stage = normalizeStage(currentStage);
        String stream = upper(streamOrBranch);
        String degree = upper(currentClassOrDegree);
        String qualification = upper(highestQualification);
        String profession = upper(currentProfession);

        if ("CLASS_10".equals(stage)) {
            return "CLASS_10";
        }

        if ("CLASS_12".equals(stage)) {
            String combined = stream + " " + degree + " " + qualification;
            boolean hasMath = combined.contains("MATH") || combined.contains("PCM");
            boolean hasBio = combined.contains("BIO") || combined.contains("PCB");
            if ((hasMath && hasBio) || combined.contains("PCMB")) {
                return "CLASS_12_PCMB";
            }
            if (hasMath) {
                return "CLASS_12_MATH";
            }
            if (hasBio) {
                return "CLASS_12_BIO";
            }
            if (combined.contains("COMMERCE")) {
                return "CLASS_12_COMMERCE";
            }
            if (combined.contains("ARTS") || combined.contains("HUMANITIES")) {
                return "CLASS_12_HUMANITIES";
            }
            return "CLASS_12";
        }

        if ("UG_STUDENT".equals(stage)) {
            String combined = degree + " " + stream;
            if (combined.contains("B.TECH") || combined.contains("BTECH")
                    || combined.contains("B.E") || combined.contains("ENGINEERING")) {
                String branchCode = extractBranchCode(combined);
                return branchCode != null ? "UG_BTECH_" + branchCode : "UG_BTECH";
            }
            if (combined.contains("BCA")) {
                return "UG_BCA";
            }
            if (combined.contains("B.SC") || combined.contains("BSC")) {
                return "UG_BSC";
            }
            if (combined.contains("BBA") || combined.contains("B.COM") || combined.contains("BCOM")) {
                return "UG_COMMERCE_MGMT";
            }
            String branchCode = extractBranchCode(stream);
            return branchCode != null ? "UG_BTECH_" + branchCode : "UG_STUDENT";
        }

        if ("GRADUATE".equals(stage)) {
            String branchCode = extractBranchCode(stream + " " + degree + " " + qualification);
            if (branchCode != null) {
                return "GRADUATE_" + branchCode;
            }
            return "GRADUATE";
        }

        if ("WORKING_PROFESSIONAL".equals(stage)) {
            if (profession.contains("PSU") || profession.contains("PUBLIC SECTOR")) {
                return "PROFESSIONAL_PSU";
            }
            if (profession.contains("SOFTWARE") || profession.contains("DEVELOPER")
                    || profession.contains("ENGINEER") || profession.contains("IT")) {
                return "PROFESSIONAL_TECH";
            }
            return "WORKING_PROFESSIONAL";
        }

        return "EXPLORER";
    }

    public String extractBranchCode(String text) {
        String normalized = upper(text);
        if (normalized.isEmpty()) {
            return null;
        }
        for (Map.Entry<String, Pattern> entry : BRANCH_PATTERNS) {
            if (entry.getValue().matcher(normalized).find()) {
                return entry.getKey();
            }
        }
        return null;
    }

    public String normalizeStage(String currentStage) {
        if (currentStage == null || currentStage.isBlank()) {
            return null;
        }
        return currentStage.trim().toUpperCase(Locale.ROOT).replace(' ', '_');
    }

    @Transactional(readOnly = true)
    public AppUser findUserByEmail(String email) {
        String normalized = email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
        return appUserRepository.findByEmail(normalized)
                .or(() -> appUserRepository.findByEmail(email))
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));
    }

    @Transactional(readOnly = true)
    public UserProfile findProfileByEmail(String email) {
        AppUser user = findUserByEmail(email);
        return userProfileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found for user: " + email));
    }

    @Transactional(readOnly = true)
    public java.util.Optional<UserProfile> findProfileOptionalByEmail(String email) {
        if (email == null || email.isBlank() || "anonymousUser".equals(email)) {
            return java.util.Optional.empty();
        }
        String normalized = email.trim().toLowerCase(Locale.ROOT);
        return userProfileRepository.findByUserEmail(normalized)
                .or(() -> userProfileRepository.findByUserEmail(email));
    }

    public ProfileResponse toProfileResponse(AppUser user, UserProfile profile) {
        return ProfileResponse.builder()
                .userId(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .age(profile.getAge())
                .currentStage(profile.getCurrentStage())
                .highestQualification(profile.getHighestQualification())
                .currentClassOrDegree(profile.getCurrentClassOrDegree())
                .streamOrBranch(profile.getStreamOrBranch())
                .currentProfession(profile.getCurrentProfession())
                .yearsOfExperience(profile.getYearsOfExperience())
                .interests(profile.getInterests())
                .skills(profile.getSkills())
                .careerGoal(profile.getCareerGoal())
                .levelTag(profile.getLevelTag())
                .build();
    }

    private String upper(String value) {
        return value == null ? "" : value.trim().toUpperCase(Locale.ROOT);
    }
}
