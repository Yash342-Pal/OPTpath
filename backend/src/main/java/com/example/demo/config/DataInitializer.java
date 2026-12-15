package com.example.demo.config;

import com.example.demo.entity.Branch;
import com.example.demo.entity.CareerDomain;
import com.example.demo.entity.CareerSwitch;
import com.example.demo.entity.College;
import com.example.demo.entity.Exam;
import com.example.demo.entity.PathwayEdge;
import com.example.demo.entity.PathwayNode;
import com.example.demo.entity.Roadmap;
import com.example.demo.entity.RoadmapStep;
import com.example.demo.repository.BranchRepository;
import com.example.demo.repository.CareerDomainRepository;
import com.example.demo.repository.CareerSwitchRepository;
import com.example.demo.repository.CollegeRepository;
import com.example.demo.repository.ExamRepository;
import com.example.demo.repository.PathwayEdgeRepository;
import com.example.demo.repository.PathwayNodeRepository;
import com.example.demo.repository.RoadmapRepository;
import com.example.demo.repository.RoadmapStepRepository;
import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final ObjectMapper objectMapper;
    private final ExamRepository examRepository;
    private final BranchRepository branchRepository;
    private final CareerDomainRepository careerDomainRepository;
    private final RoadmapRepository roadmapRepository;
    private final RoadmapStepRepository roadmapStepRepository;
    private final CollegeRepository collegeRepository;
    private final CareerSwitchRepository careerSwitchRepository;
    private final PathwayNodeRepository pathwayNodeRepository;
    private final PathwayEdgeRepository pathwayEdgeRepository;

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        if (branchRepository.count() > 0) {
            log.info("Database already seeded ({} branches found). Skipping seed initialization.",
                    branchRepository.count());
            return;
        }

        log.info("Starting Opt Your Path database seeding from classpath:seed/ ...");

        Map<String, Long> examIdsByCode = seedExams();
        Map<String, Long> branchIdsByCode = seedBranches();
        Map<String, Long> careerIdsByCode = seedCareers();
        seedRoadmaps(careerIdsByCode);
        seedColleges();
        seedCareerSwitches(careerIdsByCode);
        seedPathways(branchIdsByCode, careerIdsByCode, examIdsByCode);

        log.info("Database seeding completed successfully.");
    }

    private Map<String, Long> seedExams() throws IOException {
        List<Exam> exams = readJson("seed/exams.json", new TypeReference<>() {});
        List<Exam> saved = examRepository.saveAll(exams);
        Map<String, Long> codeToId = new HashMap<>();
        for (Exam exam : saved) {
            codeToId.put(exam.getCode(), exam.getId());
        }
        log.info("Seeded {} exams.", saved.size());
        return codeToId;
    }

    private Map<String, Long> seedBranches() throws IOException {
        List<Branch> branches = readJson("seed/branches.json", new TypeReference<>() {});
        List<Branch> saved = branchRepository.saveAll(branches);
        Map<String, Long> codeToId = new HashMap<>();
        for (Branch branch : saved) {
            codeToId.put(branch.getCode(), branch.getId());
        }
        log.info("Seeded {} branches.", saved.size());
        return codeToId;
    }

    private Map<String, Long> seedCareers() throws IOException {
        List<CareerDomain> careers = readJson("seed/careers.json", new TypeReference<>() {});
        List<CareerDomain> saved = careerDomainRepository.saveAll(careers);
        Map<String, Long> codeToId = new HashMap<>();
        for (CareerDomain career : saved) {
            codeToId.put(career.getCode(), career.getId());
        }
        log.info("Seeded {} career domains.", saved.size());
        return codeToId;
    }

    private void seedRoadmaps(Map<String, Long> careerIdsByCode) throws IOException {
        List<RoadmapSeed> seeds = readJson("seed/roadmaps.json", new TypeReference<>() {});
        int roadmapCount = 0;
        int stepCount = 0;

        for (RoadmapSeed seed : seeds) {
            Long careerId = requireId(careerIdsByCode, seed.getCareerCode(), "career");
            Roadmap roadmap = Roadmap.builder()
                    .careerId(careerId)
                    .title(seed.getTitle())
                    .summary(seed.getSummary())
                    .totalDuration(seed.getTotalDuration())
                    .certifications(seed.getCertifications())
                    .careerOpportunities(seed.getCareerOpportunities())
                    .build();
            Roadmap savedRoadmap = roadmapRepository.save(roadmap);
            roadmapCount++;

            if (seed.getSteps() != null) {
                List<RoadmapStep> steps = seed.getSteps().stream()
                        .map(step -> RoadmapStep.builder()
                                .roadmapId(savedRoadmap.getId())
                                .stepOrder(step.getStepOrder())
                                .title(step.getTitle())
                                .description(step.getDescription())
                                .skillsCovered(step.getSkillsCovered())
                                .suggestedResources(step.getSuggestedResources())
                                .practicalProjects(step.getPracticalProjects())
                                .estimatedDuration(step.getEstimatedDuration())
                                .targetLevel(step.getTargetLevel())
                                .build())
                        .toList();
                roadmapStepRepository.saveAll(steps);
                stepCount += steps.size();
            }
        }
        log.info("Seeded {} roadmaps with {} steps.", roadmapCount, stepCount);
    }

    private void seedColleges() throws IOException {
        List<College> colleges = readJson("seed/colleges.json", new TypeReference<>() {});
        collegeRepository.saveAll(colleges);
        log.info("Seeded {} colleges.", colleges.size());
    }

    private void seedCareerSwitches(Map<String, Long> careerIdsByCode) throws IOException {
        List<CareerSwitchSeed> seeds = readJson("seed/career_switches.json", new TypeReference<>() {});
        List<CareerSwitch> switches = seeds.stream()
                .map(seed -> CareerSwitch.builder()
                        .fromProfession(seed.getFromProfession())
                        .fromBackground(seed.getFromBackground())
                        .toCareerId(requireId(careerIdsByCode, seed.getToCareerCode(), "career"))
                        .toCareerTitle(seed.getToCareerTitle())
                        .transferableSkills(seed.getTransferableSkills())
                        .skillsToAcquire(seed.getSkillsToAcquire())
                        .transitionStrategy(seed.getTransitionStrategy())
                        .estimatedDuration(seed.getEstimatedDuration())
                        .build())
                .toList();
        careerSwitchRepository.saveAll(switches);
        log.info("Seeded {} career switch options.", switches.size());
    }

    private void seedPathways(
            Map<String, Long> branchIdsByCode,
            Map<String, Long> careerIdsByCode,
            Map<String, Long> examIdsByCode
    ) throws IOException {
        PathwaysSeed seed = readJson("seed/pathways.json", new TypeReference<>() {});
        Map<String, Long> nodeIdsByCode = new HashMap<>();

        if (seed.getNodes() != null) {
            List<PathwayNode> nodes = seed.getNodes().stream()
                    .map(n -> PathwayNode.builder()
                            .code(n.getCode())
                            .type(n.getType())
                            .title(n.getTitle())
                            .subtitle(n.getSubtitle())
                            .description(n.getDescription())
                            .levelTag(n.getLevelTag())
                            .linkedBranchId(optionalId(branchIdsByCode, n.getLinkedBranchCode(), "branch"))
                            .linkedCareerId(optionalId(careerIdsByCode, n.getLinkedCareerCode(), "career"))
                            .linkedExamId(optionalId(examIdsByCode, n.getLinkedExamCode(), "exam"))
                            .build())
                    .toList();
            List<PathwayNode> savedNodes = pathwayNodeRepository.saveAll(nodes);
            for (PathwayNode savedNode : savedNodes) {
                nodeIdsByCode.put(savedNode.getCode(), savedNode.getId());
            }
        }

        int edgeCount = 0;
        if (seed.getEdges() != null) {
            List<PathwayEdge> edges = seed.getEdges().stream()
                    .map(e -> PathwayEdge.builder()
                            .fromNodeId(requireId(nodeIdsByCode, e.getFromCode(), "pathway node"))
                            .toNodeId(requireId(nodeIdsByCode, e.getToCode(), "pathway node"))
                            .relationLabel(e.getRelationLabel())
                            .displayOrder(e.getDisplayOrder())
                            .build())
                    .toList();
            pathwayEdgeRepository.saveAll(edges);
            edgeCount = edges.size();
        }
        log.info("Seeded {} pathway nodes and {} pathway edges.", nodeIdsByCode.size(), edgeCount);
    }

    private <T> T readJson(String classpathLocation, TypeReference<T> typeRef) throws IOException {
        ClassPathResource resource = new ClassPathResource(classpathLocation);
        try (InputStream is = resource.getInputStream()) {
            return objectMapper.readValue(is, typeRef);
        }
    }

    private Long requireId(Map<String, Long> lookup, String code, String entityType) {
        if (code == null || code.isBlank()) {
            throw new IllegalStateException("Missing required " + entityType + " code in seed data");
        }
        Long id = lookup.get(code);
        if (id == null) {
            throw new IllegalStateException("Unresolved " + entityType + " code in seed data: " + code);
        }
        return id;
    }

    private Long optionalId(Map<String, Long> lookup, String code, String entityType) {
        if (code == null || code.isBlank()) {
            return null;
        }
        return requireId(lookup, code, entityType);
    }

    @Data
    private static class RoadmapSeed {
        private String careerCode;
        private String title;
        private String summary;
        private String totalDuration;
        private String certifications;
        private String careerOpportunities;
        private List<RoadmapStepSeed> steps;
    }

    @Data
    private static class RoadmapStepSeed {
        private Integer stepOrder;
        private String title;
        private String description;
        private String skillsCovered;
        private String suggestedResources;
        private String practicalProjects;
        private String estimatedDuration;
        private String targetLevel;
    }

    @Data
    private static class CareerSwitchSeed {
        private String fromProfession;
        private String fromBackground;
        private String toCareerCode;
        private String toCareerTitle;
        private String transferableSkills;
        private String skillsToAcquire;
        private String transitionStrategy;
        private String estimatedDuration;
    }

    @Data
    private static class PathwaysSeed {
        private List<PathwayNodeSeed> nodes;
        private List<PathwayEdgeSeed> edges;
    }

    @Data
    private static class PathwayNodeSeed {
        private String code;
        private String type;
        private String title;
        private String subtitle;
        private String description;
        private String levelTag;
        private String linkedBranchCode;
        private String linkedCareerCode;
        private String linkedExamCode;
    }

    @Data
    private static class PathwayEdgeSeed {
        private String fromCode;
        private String toCode;
        private String relationLabel;
        private Integer displayOrder;
    }
}
