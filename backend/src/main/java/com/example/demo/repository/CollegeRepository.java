package com.example.demo.repository;

import com.example.demo.entity.College;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CollegeRepository extends JpaRepository<College, Long> {

    List<College> findByAcceptedExamsContainingIgnoreCase(String exam);

    List<College> findByCoursesOfferedContainingIgnoreCase(String course);

    List<College> findByAcceptedExamsContainingIgnoreCaseAndCoursesOfferedContainingIgnoreCase(
            String exam,
            String course
    );
}
