package com.example.demo.repository;

import com.example.demo.entity.RoadmapStep;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RoadmapStepRepository extends JpaRepository<RoadmapStep, Long> {

    List<RoadmapStep> findByRoadmapIdOrderByStepOrderAsc(Long roadmapId);

    List<RoadmapStep> findByRoadmapIdAndTargetLevelInOrderByStepOrderAsc(
            Long roadmapId,
            List<String> targetLevels
    );
}
