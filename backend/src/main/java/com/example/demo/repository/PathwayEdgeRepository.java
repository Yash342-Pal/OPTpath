package com.example.demo.repository;

import com.example.demo.entity.PathwayEdge;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PathwayEdgeRepository extends JpaRepository<PathwayEdge, Long> {

    List<PathwayEdge> findByFromNodeIdOrderByDisplayOrderAsc(Long fromNodeId);

    List<PathwayEdge> findByToNodeId(Long toNodeId);

    boolean existsByFromNodeIdAndToNodeId(Long fromNodeId, Long toNodeId);
}
