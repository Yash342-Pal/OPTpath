package com.example.demo.controller;

import com.example.demo.entity.SideIncomeOption;
import com.example.demo.service.SideIncomeService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/side-income")
@RequiredArgsConstructor
public class SideIncomeController {

    private final SideIncomeService sideIncomeService;

    @GetMapping
    public ResponseEntity<List<SideIncomeOption>> getAllOptions(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String q
    ) {
        return ResponseEntity.ok(sideIncomeService.getAllOptions(category, q));
    }

    @GetMapping("/recommended")
    public ResponseEntity<List<SideIncomeOption>> getRecommended(Authentication authentication) {
        return ResponseEntity.ok(sideIncomeService.getRecommendedForUser(authentication.getName()));
    }
}
