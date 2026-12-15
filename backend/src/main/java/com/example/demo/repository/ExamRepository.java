package com.example.demo.repository;

import com.example.demo.entity.Exam;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ExamRepository extends JpaRepository<Exam, Long> {

    Optional<Exam> findByCode(String code);

    Optional<Exam> findByCodeIgnoreCase(String code);

    List<Exam> findByCategory(String category);

    List<Exam> findByCategoryIgnoreCase(String category);

    List<Exam> findByCodeIn(List<String> codes);
}
