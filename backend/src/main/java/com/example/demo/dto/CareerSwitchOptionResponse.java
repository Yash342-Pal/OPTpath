package com.example.demo.dto;

import com.example.demo.entity.CareerDomain;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CareerSwitchOptionResponse {

    private Long id;
    private String fromProfession;
    private String fromBackground;
    private Long toCareerId;
    private String toCareerTitle;
    private String transferableSkills;
    private String skillsToAcquire;
    private String transitionStrategy;
    private String estimatedDuration;
    private Long roadmapId;
    private CareerDomain targetCareer;
}
