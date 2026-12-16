package com.example.demo.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AiActionPlanRequest {

    @NotBlank(message = "targetRole is required")
    private String targetRole;

    @Min(value = 1, message = "timeframeDays must be at least 1")
    @Max(value = 365, message = "timeframeDays must be at most 365")
    private Integer timeframeDays;

    private String focusArea;
}
