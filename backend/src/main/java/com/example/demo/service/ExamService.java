package com.example.demo.service;

import com.example.demo.entity.Exam;
import com.example.demo.entity.UserProfile;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.ExamRepository;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ExamService {

    private final ExamRepository examRepository;
    private final ProfileService profileService;

    @Transactional(readOnly = true)
    public List<Exam> getExams(String category, String query) {
        return getExams(category, query, null);
    }

    @Transactional(readOnly = true)
    public List<Exam> getExams(String category, String query, String stage) {
        List<Exam> exams = (category != null && !category.isBlank())
                ? examRepository.findByCategoryIgnoreCase(category.trim())
                : examRepository.findAll();

        if (stage != null && !stage.isBlank()) {
            String normalizedStage = profileService.normalizeStage(stage);
            exams = exams.stream()
                    .filter(e -> isExamEligibleForStage(e, normalizedStage, null))
                    .toList();
        }

        if (query == null || query.isBlank()) {
            return exams;
        }

        String q = query.trim().toLowerCase(Locale.ROOT);
        return exams.stream()
                .filter(e -> containsIgnoreCase(e.getName(), q)
                        || containsIgnoreCase(e.getCode(), q)
                        || containsIgnoreCase(e.getOverview(), q)
                        || containsIgnoreCase(e.getImportantSubjects(), q))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<Exam> getEligibleExams(String email) {
        UserProfile profile = profileService.findProfileByEmail(email);
        String stage = profileService.normalizeStage(profile.getCurrentStage());
        Integer age = profile.getAge();
        return examRepository.findAll().stream()
                .filter(e -> isExamEligibleForStage(e, stage, age))
                .toList();
    }

    private boolean isExamEligibleForStage(Exam exam, String stage, Integer age) {
        String code = exam.getCode() == null ? "" : exam.getCode().toUpperCase(Locale.ROOT);
        if ("NDA".equals(code) && age != null && (age < 15 || age > 19)) {
            return false;
        }
        if ("CLASS_10".equals(stage)) {
            return Set.of("JEE_MAIN", "JEE_ADV", "BITSAT", "NDA", "CUET_UG").contains(code);
        }
        if ("CLASS_12".equals(stage)) {
            return Set.of("JEE_MAIN", "JEE_ADV", "BITSAT", "NDA", "CUET_UG").contains(code);
        }
        if ("UG_STUDENT".equals(stage)) {
            return Set.of("GATE", "CAT", "XAT", "UPSC_CSE", "SSC_CGL", "CDS").contains(code);
        }
        if ("GRADUATE".equals(stage) || "WORKING_PROFESSIONAL".equals(stage)) {
            if ("CDS".equals(code) && age != null && age > 25) {
                return false;
            }
            return Set.of("GATE", "CAT", "XAT", "UPSC_CSE", "SSC_CGL", "CDS").contains(code);
        }
        return true;
    }

    @Transactional(readOnly = true)
    public Exam getExamById(Long id) {
        return examRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Exam not found with id: " + id));
    }

    private boolean containsIgnoreCase(String value, String lowerQuery) {
        return value != null && value.toLowerCase(Locale.ROOT).contains(lowerQuery);
    }
}
