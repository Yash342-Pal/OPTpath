package com.example.demo.service;

import com.example.demo.dto.PathwayNextResponse;
import com.example.demo.dto.PathwayStartResponse;
import com.example.demo.entity.Branch;
import com.example.demo.entity.CareerDomain;
import com.example.demo.entity.Exam;
import com.example.demo.entity.PathwayEdge;
import com.example.demo.entity.PathwayNode;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.BranchRepository;
import com.example.demo.repository.CareerDomainRepository;
import com.example.demo.repository.ExamRepository;
import com.example.demo.repository.PathwayEdgeRepository;
import com.example.demo.repository.PathwayNodeRepository;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class PathwayService {

    private final PathwayNodeRepository pathwayNodeRepository;
    private final PathwayEdgeRepository pathwayEdgeRepository;
    private final BranchRepository branchRepository;
    private final CareerDomainRepository careerDomainRepository;
    private final ExamRepository examRepository;

    @Transactional(readOnly = true)
    public List<PathwayNode> getStages() {
        return pathwayNodeRepository.findByType("STAGE");
    }

    @Transactional(readOnly = true)
    public PathwayStartResponse startPathway(String level) {
        List<PathwayNode> startNodes;
       if (level == null
        || level.isBlank()
        || "EXPLORER".equalsIgnoreCase(level.trim())) {

    startNodes = pathwayNodeRepository.findByType("STAGE");

}else {
            String normalized = level.trim().toUpperCase(Locale.ROOT);
            Map<Long, PathwayNode> matched = new LinkedHashMap<>();

            pathwayNodeRepository.findByLevelTag(normalized)
                    .forEach(n -> matched.put(n.getId(), n));
            pathwayNodeRepository.findByCode(normalized)
                    .ifPresent(n -> matched.put(n.getId(), n));

            if (matched.isEmpty()) {
                for (PathwayNode node : pathwayNodeRepository.findAll()) {
                    String nodeTag = node.getLevelTag() == null ? "" : node.getLevelTag().toUpperCase(Locale.ROOT);
                    String nodeCode = node.getCode() == null ? "" : node.getCode().toUpperCase(Locale.ROOT);
                    if (nodeTag.contains(normalized) || nodeCode.contains(normalized)) {
                        matched.put(node.getId(), node);
                    }
                }
            }
            if (matched.isEmpty()) {
                throw new ResourceNotFoundException("No pathway starting node found for level: " + level);
            }
            startNodes = new ArrayList<>(matched.values());
        }

        List<PathwayStartResponse.PathwayNodeItem> items = startNodes.stream()
                .map(this::buildNodeItem)
                .toList();

        return PathwayStartResponse.builder()
                .level(level)
                .startNodes(items)
                .build();
    }

    @Transactional(readOnly = true)
    public PathwayNextResponse getNextNodes(Long nodeId) {
        PathwayNode node = pathwayNodeRepository.findById(nodeId)
                .orElseThrow(() -> new ResourceNotFoundException("Pathway node not found with id: " + nodeId));

        List<PathwayEdge> edges = pathwayEdgeRepository.findByFromNodeIdOrderByDisplayOrderAsc(nodeId);
        List<PathwayNode> children = resolveOrderedChildren(edges);

        return PathwayNextResponse.builder()
                .currentNode(node)
                .edges(edges)
                .nextNodes(children)
                .linkedBranch(resolveBranch(node.getLinkedBranchId()))
                .linkedCareer(resolveCareer(node.getLinkedCareerId()))
                .linkedExam(resolveExam(node.getLinkedExamId()))
                .build();
    }

    private PathwayStartResponse.PathwayNodeItem buildNodeItem(PathwayNode node) {
        List<PathwayEdge> edges = pathwayEdgeRepository.findByFromNodeIdOrderByDisplayOrderAsc(node.getId());
        List<PathwayNode> children = resolveOrderedChildren(edges);
        return PathwayStartResponse.PathwayNodeItem.builder()
                .node(node)
                .edges(edges)
                .children(children)
                .linkedBranch(resolveBranch(node.getLinkedBranchId()))
                .linkedCareer(resolveCareer(node.getLinkedCareerId()))
                .linkedExam(resolveExam(node.getLinkedExamId()))
                .build();
    }

    private List<PathwayNode> resolveOrderedChildren(List<PathwayEdge> edges) {
        if (edges.isEmpty()) {
            return List.of();
        }
        List<Long> targetIds = edges.stream().map(PathwayEdge::getToNodeId).distinct().toList();
        Map<Long, PathwayNode> nodesById = pathwayNodeRepository.findByIdIn(targetIds).stream()
                .collect(Collectors.toMap(PathwayNode::getId, Function.identity()));

        List<PathwayNode> ordered = new ArrayList<>();
        for (PathwayEdge edge : edges) {
            PathwayNode child = nodesById.get(edge.getToNodeId());
            if (child != null) {
                ordered.add(child);
            }
        }
        return ordered;
    }

    private Branch resolveBranch(Long branchId) {
        return branchId == null ? null : branchRepository.findById(branchId).orElse(null);
    }

    private CareerDomain resolveCareer(Long careerId) {
        return careerId == null ? null : careerDomainRepository.findById(careerId).orElse(null);
    }

    private Exam resolveExam(Long examId) {
        return examId == null ? null : examRepository.findById(examId).orElse(null);
    }
}
