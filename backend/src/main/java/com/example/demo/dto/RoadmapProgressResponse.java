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
public class RoadmapProgressResponse {

    private Long roadmapId;
    private Long careerId;
    private String careerTitle;
    private int totalSteps;
    private int completedSteps;
    private int completionPercentage;
    private List<Long> completedStepIds;
}
