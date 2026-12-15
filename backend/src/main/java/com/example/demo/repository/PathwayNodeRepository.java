package com.example.demo.repository;

import com.example.demo.entity.PathwayNode;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PathwayNodeRepository extends JpaRepository<PathwayNode, Long> {

    Optional<PathwayNode> findByCode(String code);

    List<PathwayNode> findByLevelTag(String levelTag);

    List<PathwayNode> findByType(String type);

    List<PathwayNode> findByIdIn(List<Long> ids);
}
