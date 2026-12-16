package com.example.demo.controller;

import com.example.demo.dto.QuizRecommendRequest;
import com.example.demo.dto.QuizRecommendResponse;
import com.example.demo.dto.QuizRecommendResponse.QuizQuestion;
import com.example.demo.service.QuizService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/quiz")
@RequiredArgsConstructor
public class QuizController {

    private final QuizService quizService;

    @GetMapping("/questions")
    public ResponseEntity<List<QuizQuestion>> getQuestions() {
        return ResponseEntity.ok(quizService.getQuestions());
    }

    @PostMapping("/recommend")
    public ResponseEntity<QuizRecommendResponse> evaluateQuiz(
            @Valid @RequestBody QuizRecommendRequest request
    ) {
        return ResponseEntity.ok(quizService.evaluateQuiz(request));
    }
}
