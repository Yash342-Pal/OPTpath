package com.example.demo.dto;

import com.example.demo.entity.Branch;
import com.example.demo.entity.CareerDomain;
import com.example.demo.entity.Exam;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class QuizRecommendResponse {

    private String primaryCluster;
    private String recommendedStream;
    private String summary;
    private List<Branch> recommendedBranches;
    private List<CareerDomain> recommendedCareers;
    private List<Exam> recommendedExams;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class QuizQuestion {
        private String id;
        private String question;
        private List<QuizOption> options;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class QuizOption {
        private String key;
        private String label;
    }
}
