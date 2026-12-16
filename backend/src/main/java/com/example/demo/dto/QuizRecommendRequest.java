package com.example.demo.dto;

import jakarta.validation.constraints.NotEmpty;
import java.util.Map;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class QuizRecommendRequest {

    private String currentStage;

    @NotEmpty(message = "answers map is required")
    private Map<String, String> answers;
}
