package com.example.demo.repository;

import com.example.demo.entity.SideIncomeOption;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SideIncomeOptionRepository extends JpaRepository<SideIncomeOption, Long> {

    Optional<SideIncomeOption> findByCode(String code);

    List<SideIncomeOption> findByCategoryIgnoreCase(String category);
}
