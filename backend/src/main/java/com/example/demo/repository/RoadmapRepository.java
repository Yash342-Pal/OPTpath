package com.example.demo.repository;

import com.example.demo.entity.Roadmap;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RoadmapRepository extends JpaRepository<Roadmap, Long> {

    Optional<Roadmap> findByCareerId(Long careerId);

    List<Roadmap> findAllByCareerId(Long careerId);
}
