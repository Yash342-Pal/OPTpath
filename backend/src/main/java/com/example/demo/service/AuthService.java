package com.example.demo.service;

import com.example.demo.dto.AuthResponse;
import com.example.demo.dto.LoginRequest;
import com.example.demo.dto.RegisterRequest;
import com.example.demo.entity.AppUser;
import com.example.demo.entity.UserProfile;
import com.example.demo.repository.AppUserRepository;
import com.example.demo.repository.UserProfileRepository;
import com.example.demo.security.JwtUtil;
import java.util.Locale;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AppUserRepository appUserRepository;
    private final UserProfileRepository userProfileRepository;
    private final BCryptPasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final ProfileService profileService;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase(Locale.ROOT);
        if (appUserRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalArgumentException("Email is already registered: " + normalizedEmail);
        }

        AppUser user = AppUser.builder()
                .name(request.getName().trim())
                .email(normalizedEmail)
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role("USER")
                .build();
        AppUser savedUser = appUserRepository.save(user);

        String normalizedStage = profileService.normalizeStage(request.getCurrentStage());
        String levelTag = profileService.computeLevelTag(
                normalizedStage,
                request.getHighestQualification(),
                request.getCurrentClassOrDegree(),
                request.getStreamOrBranch(),
                request.getCurrentProfession()
        );

        UserProfile profile = UserProfile.builder()
                .user(savedUser)
                .age(request.getAge())
                .currentStage(normalizedStage)
                .highestQualification(request.getHighestQualification())
                .currentClassOrDegree(request.getCurrentClassOrDegree())
                .streamOrBranch(request.getStreamOrBranch())
                .currentProfession(request.getCurrentProfession())
                .yearsOfExperience(request.getYearsOfExperience())
                .interests(request.getInterests())
                .skills(request.getSkills())
                .careerGoal(request.getCareerGoal())
                .levelTag(levelTag)
                .build();
        userProfileRepository.save(profile);

        String token = jwtUtil.generateToken(savedUser.getEmail(), savedUser.getId());
        return AuthResponse.builder()
                .token(token)
                .userId(savedUser.getId())
                .name(savedUser.getName())
                .email(savedUser.getEmail())
                .levelTag(levelTag)
                .build();
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase(Locale.ROOT);
        AppUser user = appUserRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new BadCredentialsException("Invalid email or password");
        }

        String levelTag = userProfileRepository.findByUserId(user.getId())
                .map(UserProfile::getLevelTag)
                .orElse("EXPLORER");

        String token = jwtUtil.generateToken(user.getEmail(), user.getId());
        return AuthResponse.builder()
                .token(token)
                .userId(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .levelTag(levelTag)
                .build();
    }
}
