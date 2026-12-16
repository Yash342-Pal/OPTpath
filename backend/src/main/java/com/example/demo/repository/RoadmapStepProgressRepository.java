package com.example.demo.repository;

import com.example.demo.entity.RoadmapStepProgress;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RoadmapStepProgressRepository extends JpaRepository<RoadmapStepProgress, Long> {

    List<RoadmapStepProgress> findByUserIdAndRoadmapId(Long userId, Long roadmapId);

    List<RoadmapStepProgress> findByUserId(Long userId);

    Optional<RoadmapStepProgress> findByUserIdAndRoadmapIdAndStepId(Long userId, Long roadmapId, Long stepId);
}
