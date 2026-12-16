package com.example.demo.dto;

import com.example.demo.entity.Branch;
import com.example.demo.entity.CareerDomain;
import com.example.demo.entity.CareerSwitch;
import com.example.demo.entity.Exam;
import com.example.demo.entity.PathwayNode;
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
public class OpportunityResponse {

    private ProfileSummary profileSummary;
    private List<PathwayNode> recommendedPathways;
    private List<Branch> recommendedBranches;
    private List<CareerDomain> recommendedCareers;
    private List<Exam> recommendedExams;
    private List<CareerSwitch> recommendedSwitches;
    private List<SideIncomeOption> recommendedSideIncomes;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ProfileSummary {
        private String currentStage;
        private String streamOrBranch;
        private String levelTag;
    }
}
