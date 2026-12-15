package com.example.demo.controller;

import com.example.demo.dto.CareerCompareItem;
import com.example.demo.dto.CareerDetailResponse;
import com.example.demo.entity.CareerDomain;
import com.example.demo.service.CareerService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/careers")
@RequiredArgsConstructor
public class CareerController {

    private final CareerService careerService;

    @GetMapping
    public ResponseEntity<List<CareerDomain>> getCareers(
            @RequestParam(required = false) String branchCode,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String q
    ) {
        return ResponseEntity.ok(careerService.getCareers(branchCode, category, q));
    }

    @GetMapping("/compare")
    public ResponseEntity<List<CareerCompareItem>> compareCareers(@RequestParam String ids) {
        return ResponseEntity.ok(careerService.compareCareers(ids));
    }

    @GetMapping("/{id}")
    public ResponseEntity<CareerDetailResponse> getCareerById(@PathVariable Long id) {
        return ResponseEntity.ok(careerService.getCareerById(id));
    }
}
