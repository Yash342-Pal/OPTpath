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
public class CareerFitResponse {

    private Long careerId;
    private String careerCode;
    private String careerTitle;
    private int matchPercentage;
    private List<String> matchedSkills;
    private List<String> missingSkills;
    private String recommendation;
}
