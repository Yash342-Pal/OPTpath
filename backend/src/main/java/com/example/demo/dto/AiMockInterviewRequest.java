package com.example.demo.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AiMockInterviewRequest {

    @NotBlank(message = "targetRole is required")
    private String targetRole;

    private String difficulty;

    private String question;

    private String userAnswer;
}
