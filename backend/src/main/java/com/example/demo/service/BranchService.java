package com.example.demo.service;

import com.example.demo.dto.BranchDetailResponse;
import com.example.demo.entity.Branch;
import com.example.demo.entity.CareerDomain;
import com.example.demo.entity.Exam;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.BranchRepository;
import com.example.demo.repository.CareerDomainRepository;
import com.example.demo.repository.ExamRepository;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class BranchService {

    private final BranchRepository branchRepository;
    private final CareerDomainRepository careerDomainRepository;
    private final ExamRepository examRepository;

    @Transactional(readOnly = true)
    public List<Branch> getBranches(String degree) {
        List<Branch> all = branchRepository.findAll();
        if (degree == null || degree.isBlank()) {
            return all;
        }
        String normalizedDegree = degree.trim();
        return all.stream()
                .filter(b -> b.getDegreeName() != null && b.getDegreeName().equalsIgnoreCase(normalizedDegree))
                .toList();
    }

    @Transactional(readOnly = true)
    public BranchDetailResponse getBranchById(Long id) {
        Branch branch = branchRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Branch not found with id: " + id));
        return buildBranchDetail(branch);
    }

    @Transactional(readOnly = true)
    public BranchDetailResponse getBranchByCode(String code) {
        Branch branch = branchRepository.findByCodeIgnoreCase(code.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Branch not found with code: " + code));
        return buildBranchDetail(branch);
    }

    private BranchDetailResponse buildBranchDetail(Branch branch) {
        Map<Long, CareerDomain> careersMap = new LinkedHashMap<>();
        if (branch.getCode() != null && !branch.getCode().isBlank()) {
            careerDomainRepository.findByBranchCodeIgnoreCase(branch.getCode())
                    .forEach(c -> careersMap.put(c.getId(), c));
        }
        careerDomainRepository.findByBranchCodeIgnoreCase("ALL")
                .forEach(c -> careersMap.putIfAbsent(c.getId(), c));

        List<Exam> relevantExams = resolveExams(branch.getRelevantExamCodes());

        return BranchDetailResponse.builder()
                .id(branch.getId())
                .code(branch.getCode())
                .name(branch.getName())
                .degreeName(branch.getDegreeName())
                .overview(branch.getOverview())
                .coreSubjects(branch.getCoreSubjects())
                .higherStudyOptions(branch.getHigherStudyOptions())
                .relevantExamCodes(branch.getRelevantExamCodes())
                .careers(new ArrayList<>(careersMap.values()))
                .relevantExams(relevantExams)
                .build();
    }

    private List<Exam> resolveExams(String relevantExamCodes) {
        if (relevantExamCodes == null || relevantExamCodes.isBlank()) {
            return List.of();
        }
        List<String> codes = Arrays.stream(relevantExamCodes.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();
        if (codes.isEmpty()) {
            return List.of();
        }
        Map<Long, Exam> examsMap = new LinkedHashMap<>();
        examRepository.findByCodeIn(codes).forEach(e -> examsMap.put(e.getId(), e));
        if (examsMap.size() < codes.size()) {
            for (String code : codes) {
                examRepository.findByCodeIgnoreCase(code)
                        .ifPresent(e -> examsMap.putIfAbsent(e.getId(), e));
            }
        }
        return new ArrayList<>(examsMap.values());
    }
}
