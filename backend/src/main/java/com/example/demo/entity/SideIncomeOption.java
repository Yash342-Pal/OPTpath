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

/**
 * Represents a curated side-income or freelance opportunity for working professionals and students.
 */
@Entity
@Table(name = "side_income_options")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SideIncomeOption {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String code;

    @Column(nullable = false)
    private String title;

    private String category;

    @Column(columnDefinition = "TEXT")
    private String overview;

    private String targetStages;

    @Column(columnDefinition = "TEXT")
    private String requiredSkills;

    private String estimatedMonthlyIncome;

    private String timeCommitmentHoursPerWeek;

    private String difficultyLevel;

    @Column(columnDefinition = "TEXT")
    private String starterSteps;

    private String platforms;
}
