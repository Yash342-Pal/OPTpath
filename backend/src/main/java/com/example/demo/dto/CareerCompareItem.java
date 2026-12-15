package com.example.demo.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CareerCompareItem {

    private Long id;
    private String title;
    private String branchCode;
    private String category;
    private String requiredSkills;
    private String jobRoles;
    private String averageSalaryRange;
    private String growthOutlook;
    private String roadmapDuration;
}
