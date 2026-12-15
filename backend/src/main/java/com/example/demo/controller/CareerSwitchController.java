package com.example.demo.controller;

import com.example.demo.dto.CareerSwitchOptionResponse;
import com.example.demo.service.CareerSwitchService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/switch")
@RequiredArgsConstructor
public class CareerSwitchController {

    private final CareerSwitchService careerSwitchService;

    @GetMapping("/options")
    public ResponseEntity<List<CareerSwitchOptionResponse>> getSwitchOptions(
            @RequestParam(required = false) String fromProfession
    ) {
        return ResponseEntity.ok(careerSwitchService.getSwitchOptions(fromProfession));
    }
}
