package com.example.demo.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "career_switches")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CareerSwitch {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String fromProfession;

    private String fromBackground;

    @Column(nullable = false)
    private Long toCareerId;

    @Column(nullable = false)
    private String toCareerTitle;

    @Column(columnDefinition = "TEXT")
    private String transferableSkills;

    @Column(columnDefinition = "TEXT")
    private String skillsToAcquire;

    @Column(columnDefinition = "TEXT")
    private String transitionStrategy;

    private String estimatedDuration;
}
