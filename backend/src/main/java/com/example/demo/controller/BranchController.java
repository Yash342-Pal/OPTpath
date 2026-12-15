package com.example.demo.controller;

import com.example.demo.dto.BranchDetailResponse;
import com.example.demo.entity.Branch;
import com.example.demo.service.BranchService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/branches")
@RequiredArgsConstructor
public class BranchController {

    private final BranchService branchService;

    @GetMapping
    public ResponseEntity<List<Branch>> getBranches(
            @RequestParam(required = false) String degree
    ) {
        return ResponseEntity.ok(branchService.getBranches(degree));
    }

    @GetMapping("/{id}")
    public ResponseEntity<BranchDetailResponse> getBranchById(@PathVariable Long id) {
        return ResponseEntity.ok(branchService.getBranchById(id));
    }

    @GetMapping("/code/{code}")
    public ResponseEntity<BranchDetailResponse> getBranchByCode(@PathVariable String code) {
        return ResponseEntity.ok(branchService.getBranchByCode(code));
    }
}
