package com.example.demo.service;

import com.example.demo.dto.QuizRecommendRequest;
import com.example.demo.dto.QuizRecommendResponse;
import com.example.demo.dto.QuizRecommendResponse.QuizOption;
import com.example.demo.dto.QuizRecommendResponse.QuizQuestion;
import com.example.demo.entity.Branch;
import com.example.demo.entity.CareerDomain;
import com.example.demo.entity.Exam;
import com.example.demo.repository.BranchRepository;
import com.example.demo.repository.CareerDomainRepository;
import com.example.demo.repository.ExamRepository;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Provides a 5-question career aptitude quiz and maps answers to streams, branches, careers, and exams.
 */
@Service
@RequiredArgsConstructor
public class QuizService {

    private static final List<QuizQuestion> QUESTIONS = List.of(
            QuizQuestion.builder()
                    .id("q1")
                    .question("Which type of problem excites you the most?")
                    .options(List.of(
                            new QuizOption("SOFTWARE", "Building apps, AI models, websites, or solving coding puzzles"),
                            new QuizOption("HARDWARE_CORE", "Machines, electronics, circuits, robotics, or infrastructure"),
                            new QuizOption("BIO_HEALTH", "Biology, genetics, healthcare tech, or chemistry"),
                            new QuizOption("BUSINESS_GOVT", "Finance, business strategy, leadership, or civil services")
                    ))
                    .build(),
            QuizQuestion.builder()
                    .id("q2")
                    .question("Which Class 10/12 subject do you enjoy most?")
                    .options(List.of(
                            new QuizOption("SOFTWARE", "Mathematics & Computer Science"),
                            new QuizOption("HARDWARE_CORE", "Physics & Practical Engineering"),
                            new QuizOption("BIO_HEALTH", "Biology & Chemistry"),
                            new QuizOption("BUSINESS_GOVT", "Economics, Commerce, or Social Studies")
                    ))
                    .build(),
            QuizQuestion.builder()
                    .id("q3")
                    .question("What kind of work environment fits you best?")
                    .options(List.of(
                            new QuizOption("SOFTWARE", "Tech product company, startup, or remote software team"),
                            new QuizOption("HARDWARE_CORE", "R&D lab, semiconductor/EV firm, manufacturing, or PSU"),
                            new QuizOption("BIO_HEALTH", "Biotech lab, pharma R&D, or healthcare analytics"),
                            new QuizOption("BUSINESS_GOVT", "Corporate management, finance desk, or government service")
                    ))
                    .build(),
            QuizQuestion.builder()
                    .id("q4")
                    .question("What is your top priority in the next 3-5 years?")
                    .options(List.of(
                            new QuizOption("SOFTWARE", "High-growth tech salary, global jobs, or freelancing"),
                            new QuizOption("HARDWARE_CORE", "Deep core engineering expertise or GATE/PSU stability"),
                            new QuizOption("BIO_HEALTH", "Research impact in life sciences and medical innovation"),
                            new QuizOption("BUSINESS_GOVT", "MBA/CAT leadership, finance, or prestigious govt exams")
                    ))
                    .build(),
            QuizQuestion.builder()
                    .id("q5")
                    .question("How do you prefer to learn new skills?")
                    .options(List.of(
                            new QuizOption("SOFTWARE", "Writing code, shipping web/AI projects, and hackathons"),
                            new QuizOption("HARDWARE_CORE", "Designing CAD/circuits, simulations, and physical prototypes"),
                            new QuizOption("BIO_HEALTH", "Lab experiments, clinical data analysis, and research papers"),
                            new QuizOption("BUSINESS_GOVT", "Case studies, spreadsheets, current affairs, and debates")
                    ))
                    .build()
    );

    private final BranchRepository branchRepository;
    private final CareerDomainRepository careerDomainRepository;
    private final ExamRepository examRepository;

    public List<QuizQuestion> getQuestions() {
        return QUESTIONS;
    }

    @Transactional(readOnly = true)
    public QuizRecommendResponse evaluateQuiz(QuizRecommendRequest request) {
        Map<String, Integer> scores = new LinkedHashMap<>();
        scores.put("SOFTWARE", 0);
        scores.put("HARDWARE_CORE", 0);
        scores.put("BIO_HEALTH", 0);
        scores.put("BUSINESS_GOVT", 0);

        java.util.Set<String> validQuestionIds = java.util.Set.of("q1", "q2", "q3", "q4", "q5");
        for (Map.Entry<String, String> entry : request.getAnswers().entrySet()) {
            String qId = entry.getKey() == null ? "" : entry.getKey().trim().toLowerCase(Locale.ROOT);
            if (!validQuestionIds.contains(qId)) {
                throw new IllegalArgumentException("Unknown quiz question id: " + entry.getKey()
                        + ". Allowed: q1, q2, q3, q4, q5");
            }
            String answer = entry.getValue();
            if (answer == null || answer.isBlank()) {
                throw new IllegalArgumentException("Answer for " + qId + " cannot be blank");
            }
            String key = answer.trim().toUpperCase(Locale.ROOT);
            if (!scores.containsKey(key)) {
                throw new IllegalArgumentException("Invalid quiz answer '" + answer + "' for " + qId
                        + ". Allowed: SOFTWARE, HARDWARE_CORE, BIO_HEALTH, BUSINESS_GOVT");
            }
            scores.put(key, scores.get(key) + 1);
        }

        String primaryCluster = scores.entrySet().stream()
                .max(Comparator.comparingInt(Map.Entry::getValue))
                .map(Map.Entry::getKey)
                .orElse("SOFTWARE");

        List<String> branchCodes = switch (primaryCluster) {
            case "HARDWARE_CORE" -> List.of("ECE", "EE", "MECH", "CIVIL");
            case "BIO_HEALTH" -> List.of("BIOTECH", "CHEM");
            case "BUSINESS_GOVT" -> List.of("IT", "CSE");
            default -> List.of("IT", "CSE");
        };

        String recommendedStream = switch (primaryCluster) {
            case "BIO_HEALTH" -> "Science (Biology / PCB or PCMB) -> B.Tech Biotech / Chemical / B.Sc.";
            case "BUSINESS_GOVT" -> "Commerce or Science (Math) -> B.Com / IPM-BBA / Economics / B.Tech + MBA";
            case "HARDWARE_CORE" -> "Science (PCM) -> B.Tech ECE / EE / Mechanical / Civil";
            default -> "Science (PCM) -> B.Tech IT / CSE / BCA / B.Sc. CS";
        };

        List<Branch> branches = branchRepository.findAll().stream()
                .filter(b -> branchCodes.contains(b.getCode()))
                .toList();

        List<CareerDomain> careers = new ArrayList<>();
        for (CareerDomain career : careerDomainRepository.findAll()) {
            boolean matchesCluster = switch (primaryCluster) {
                case "HARDWARE_CORE" -> List.of("ECE", "EE", "MECH", "CIVIL").contains(career.getBranchCode());
                case "BIO_HEALTH" -> List.of("BIOTECH", "CHEM").contains(career.getBranchCode());
                case "BUSINESS_GOVT" -> "ALL".equals(career.getBranchCode()) || "IT_ANALYST".equals(career.getCode());
                default -> List.of("IT", "CSE").contains(career.getBranchCode());
            };
            if (matchesCluster) {
                careers.add(career);
            }
            if (careers.size() >= 6) {
                break;
            }
        }

        List<String> examCategories = switch (primaryCluster) {
            case "BIO_HEALTH" -> List.of("SCIENCE", "ENGINEERING");
            case "BUSINESS_GOVT" -> List.of("MANAGEMENT", "GOVERNMENT");
            default -> List.of("ENGINEERING", "DEFENCE");
        };
        List<Exam> exams = examRepository.findAll().stream()
                .filter(e -> e.getCategory() != null && examCategories.contains(e.getCategory().toUpperCase(Locale.ROOT)))
                .limit(5)
                .toList();

        String summary = "Your aptitude leans strongest toward " + primaryCluster.replace('_', ' ')
                + ". Recommended stream: " + recommendedStream + ".";

        return QuizRecommendResponse.builder()
                .primaryCluster(primaryCluster)
                .recommendedStream(recommendedStream)
                .summary(summary)
                .recommendedBranches(branches)
                .recommendedCareers(careers)
                .recommendedExams(exams)
                .build();
    }
}
