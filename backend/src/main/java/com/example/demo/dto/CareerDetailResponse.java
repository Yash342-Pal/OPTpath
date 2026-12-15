package com.example.demo.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CareerDetailResponse {

    private Long id;
    private String code;
    private String title;
    private String branchCode;
    private String category;
    private String overview;
    private String requiredSkills;
    private String jobRoles;
    private String averageSalaryRange;
    private String growthOutlook;
    private String eligibleLevelTags;
    private RoadmapSummary roadmapSummary;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class RoadmapSummary {
        private Long id;
        private String title;
        private String summary;
        private String totalDuration;
        private String certifications;
        private String careerOpportunities;
    }
}
