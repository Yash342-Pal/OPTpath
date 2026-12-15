package com.example.demo.dto;

import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RoadmapDetailResponse {

    private Long roadmapId;
    private Long careerId;
    private String careerTitle;
    private String level;
    private String title;
    private String summary;
    private String totalDuration;
    private String certifications;
    private String careerOpportunities;
    private boolean personalized;
    private List<RoadmapStepItem> steps;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class RoadmapStepItem {
        private Long id;
        private Integer stepOrder;
        private String title;
        private String description;
        private String skillsCovered;
        private String suggestedResources;
        private String practicalProjects;
        private String estimatedDuration;
        private String targetLevel;
        private boolean alreadyCovered;
    }
}
