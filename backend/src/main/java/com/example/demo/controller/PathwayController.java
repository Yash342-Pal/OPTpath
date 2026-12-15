package com.example.demo.controller;

import com.example.demo.dto.PathwayNextResponse;
import com.example.demo.dto.PathwayStartResponse;
import com.example.demo.entity.PathwayNode;
import com.example.demo.service.PathwayService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/pathways")
@RequiredArgsConstructor
public class PathwayController {

    private final PathwayService pathwayService;

    @GetMapping("/stages")
    public ResponseEntity<List<PathwayNode>> getStages() {
        return ResponseEntity.ok(pathwayService.getStages());
    }

    @GetMapping("/start")
    public ResponseEntity<PathwayStartResponse> startPathway(
            @RequestParam(required = false) String level
    ) {
        return ResponseEntity.ok(pathwayService.startPathway(level));
    }

    @GetMapping("/{nodeId}/next")
    public ResponseEntity<PathwayNextResponse> getNextNodes(@PathVariable Long nodeId) {
        return ResponseEntity.ok(pathwayService.getNextNodes(nodeId));
    }
}
