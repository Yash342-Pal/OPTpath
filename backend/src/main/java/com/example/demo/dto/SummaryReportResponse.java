package com.example.demo.dto;

import com.example.demo.entity.Exam;
import com.example.demo.entity.SideIncomeOption;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SummaryReportResponse {

    private ProfileResponse profile;
    private List<CareerFitResponse> topCareerMatches;
    private List<RoadmapProgressResponse> roadmapProgress;
    private List<Exam> eligibleExams;
    private List<SideIncomeOption> recommendedSideIncomes;
    private long totalBookmarks;
}
