package com.example.demo.service;

import com.example.demo.entity.College;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.CollegeRepository;
import java.util.List;
import java.util.Locale;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CollegeService {

    private final CollegeRepository collegeRepository;

    @Transactional(readOnly = true)
    public List<College> getColleges(String exam, String course, String location) {
        return getColleges(exam, course, location, null, null);
    }

    @Transactional(readOnly = true)
    public List<College> getColleges(String exam, String course, String location, String type, String query) {
        return collegeRepository.findAll().stream()
                .filter(c -> matchesFilter(c.getAcceptedExams(), exam))
                .filter(c -> matchesFilter(c.getCoursesOffered(), course))
                .filter(c -> matchesFilter(c.getLocation(), location))
                .filter(c -> matchesType(c, type))
                .filter(c -> matchesKeyword(c, query))
                .toList();
    }

    private boolean matchesType(College college, String type) {
        if (type == null || type.isBlank()) {
            return true;
        }
        String t = type.trim().toLowerCase(Locale.ROOT);
        return matchesFilter(college.getName(), t) || matchesFilter(college.getPlacementHighlights(), t);
    }

    private boolean matchesKeyword(College college, String query) {
        if (query == null || query.isBlank()) {
            return true;
        }
        String q = query.trim().toLowerCase(Locale.ROOT);
        return matchesFilter(college.getName(), q)
                || matchesFilter(college.getLocation(), q)
                || matchesFilter(college.getCoursesOffered(), q)
                || matchesFilter(college.getAcceptedExams(), q);
    }

    @Transactional(readOnly = true)
    public College getCollegeById(Long id) {
        return collegeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("College not found with id: " + id));
    }

    private boolean matchesFilter(String fieldValue, String filter) {
        if (filter == null || filter.isBlank()) {
            return true;
        }
        return fieldValue != null
                && fieldValue.toLowerCase(Locale.ROOT).contains(filter.trim().toLowerCase(Locale.ROOT));
    }
}
