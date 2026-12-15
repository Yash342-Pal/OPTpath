package com.example.demo.repository;

import com.example.demo.entity.CareerSwitch;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CareerSwitchRepository extends JpaRepository<CareerSwitch, Long> {

    List<CareerSwitch> findByFromProfessionContainingIgnoreCase(String fromProfession);

    List<CareerSwitch> findByToCareerId(Long toCareerId);
}
