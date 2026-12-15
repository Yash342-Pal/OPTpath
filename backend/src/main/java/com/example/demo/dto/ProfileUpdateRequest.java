package com.example.demo.dto;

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
    private Integer age;
    private String currentStage;
    private String highestQualification;
    private String currentClassOrDegree;
    private String streamOrBranch;
    private String currentProfession;
    private Integer yearsOfExperience;
    private String interests;
    private String skills;
    private String careerGoal;
}
