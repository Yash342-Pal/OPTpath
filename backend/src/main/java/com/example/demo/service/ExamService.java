package com.example.demo.service;

import com.example.demo.entity.Exam;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.ExamRepository;
import java.util.List;
import java.util.Locale;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ExamService {

    private final ExamRepository examRepository;

    @Transactional(readOnly = true)
    public List<Exam> getExams(String category, String query) {
        List<Exam> exams = (category != null && !category.isBlank())
                ? examRepository.findByCategoryIgnoreCase(category.trim())
                : examRepository.findAll();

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
    public Exam getExamById(Long id) {
        return examRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Exam not found with id: " + id));
    }

    private boolean containsIgnoreCase(String value, String lowerQuery) {
        return value != null && value.toLowerCase(Locale.ROOT).contains(lowerQuery);
    }
}
