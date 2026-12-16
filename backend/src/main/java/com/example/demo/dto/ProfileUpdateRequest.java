package com.example.demo.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProfileUpdateRequest {

    private String name;

    @Min(value = 5, message = "Age must be at least 5")
    @Max(value = 120, message = "Age must be at most 120")
    private Integer age;

    private String currentStage;
    private String highestQualification;
    private String currentClassOrDegree;
    private String streamOrBranch;
    private String currentProfession;

    @Min(value = 0, message = "Years of experience cannot be negative")
    @Max(value = 80, message = "Years of experience must be at most 80")
    private Integer yearsOfExperience;

    private String interests;
    private String skills;
    private String careerGoal;
}
