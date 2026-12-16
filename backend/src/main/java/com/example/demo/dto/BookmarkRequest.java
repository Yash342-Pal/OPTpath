package com.example.demo.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BookmarkRequest {

    @NotBlank(message = "itemType is required (CAREER, EXAM, COLLEGE, SIDE_INCOME)")
    private String itemType;

    @NotNull(message = "itemId is required")
    private Long itemId;
}
