package com.example.demo.service;

import com.example.demo.dto.AiActionPlanRequest;
import com.example.demo.dto.AiAskRequest;
import com.example.demo.dto.AiAskResponse;
import com.example.demo.dto.AiMockInterviewRequest;
import com.example.demo.entity.UserProfile;
import com.google.genai.Client;
import com.google.genai.gaos.models.interactions.CreateModelInteraction;
import com.google.genai.gaos.models.interactions.Interaction;
import com.google.genai.gaos.models.interactions.InteractionsInput;
import com.google.genai.gaos.models.interactions.Model;
import com.google.genai.gaos.models.operations.CreateInteractionRequestBody;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/**
 * Integrates Gemini AI for career advising, 30-day action plans, and mock interviews with a safe demo fallback.
 */
@Slf4j
@Service
public class GeminiService {

    private final String apiKey;
    private final String model;

    public GeminiService(
            @Value("${app.gemini.api-key:}") String apiKey,
            @Value("${app.gemini.model:gemini-3.5-flash-lite}") String model
    ) {
        this.apiKey = apiKey;
        this.model = model;
    }

    public AiAskResponse askCareerAdvisor(AiAskRequest request, UserProfile profile) {
        String prompt = buildAdvisorPrompt(request.getQuestion(), request.getContextStage(), profile);
        String fallback = buildAskFallback(request, profile);
        return executeWithFallback(prompt, fallback);
    }

    public AiAskResponse generateActionPlan(AiActionPlanRequest request, UserProfile profile) {
        int days = request.getTimeframeDays() != null && request.getTimeframeDays() > 0
                ? request.getTimeframeDays()
                : 30;
        StringBuilder sb = new StringBuilder();
        sb.append("You are the Opt Your Path AI Career Planner. Create a realistic, week-by-week ")
                .append(days).append("-day action plan.\n");
        sb.append("Target Role: ").append(request.getTargetRole().trim()).append('\n');
        if (hasText(request.getFocusArea())) {
            sb.append("Focus Area: ").append(request.getFocusArea().trim()).append('\n');
        }
        appendProfileContext(sb, profile);
        sb.append("\nOutput clear weekly milestones, daily study hours, 1 practical project, and interview prep.");

        String fallback = buildActionPlanFallback(request.getTargetRole(), days, request.getFocusArea(), profile);
        return executeWithFallback(sb.toString(), fallback);
    }

    public AiAskResponse runMockInterview(AiMockInterviewRequest request, UserProfile profile) {
        String difficulty = hasText(request.getDifficulty()) ? request.getDifficulty().trim() : "Intermediate";
        boolean evaluatingAnswer = hasText(request.getQuestion()) && hasText(request.getUserAnswer());

        StringBuilder sb = new StringBuilder();
        sb.append("You are the Opt Your Path AI Technical & Career Interviewer.\n");
        sb.append("Target Role: ").append(request.getTargetRole().trim())
                .append(" | Difficulty: ").append(difficulty).append('\n');
        appendProfileContext(sb, profile);

        if (evaluatingAnswer) {
            sb.append("\nInterview Question: ").append(request.getQuestion().trim()).append('\n');
            sb.append("Candidate Answer: ").append(request.getUserAnswer().trim()).append('\n');
            sb.append("Evaluate the answer out of 10, list 2 strengths, 2 gaps, and give a strong sample answer.");
        } else {
            sb.append("\nGenerate 5 realistic interview questions (3 technical/domain, 1 scenario, 1 behavioral) ")
                    .append("with brief hints on what interviewers look for.");
        }

        String fallback = buildMockInterviewFallback(request, difficulty, evaluatingAnswer);
        return executeWithFallback(sb.toString(), fallback);
    }

    private AiAskResponse executeWithFallback(String prompt, String fallbackAnswer) {
        if (!hasText(apiKey)) {
            log.warn("GEMINI_API_KEY not configured; returning offline career advisor fallback response.");
            return AiAskResponse.builder()
                    .answer(fallbackAnswer)
                    .modelUsed("offline-fallback")
                    .fallbackUsed(true)
                    .build();
        }

        try (Client client = Client.builder().apiKey(apiKey).build()) {
            CreateModelInteraction params = CreateModelInteraction.builder()
                    .model(Model.of(model))
                    .input(InteractionsInput.of(prompt))
                    .build();
            Interaction interaction = client.interactions
                    .create(CreateInteractionRequestBody.of(params))
                    .interaction()
                    .orElseThrow(() -> new IllegalStateException("Gemini returned an empty interaction response."));

            String answer = interaction.outputText().orElse("");
            if (answer.isBlank()) {
                return AiAskResponse.builder()
                        .answer(fallbackAnswer)
                        .modelUsed(model + " (fallback)")
                        .fallbackUsed(true)
                        .build();
            }
            return AiAskResponse.builder()
                    .answer(answer)
                    .modelUsed(model)
                    .fallbackUsed(false)
                    .build();
        } catch (Exception ex) {
            log.warn("Gemini API call failed ({}); serving offline fallback response.", ex.getMessage());
            return AiAskResponse.builder()
                    .answer(fallbackAnswer)
                    .modelUsed("offline-fallback")
                    .fallbackUsed(true)
                    .build();
        }
    }

    private String buildAdvisorPrompt(String question, String contextStage, UserProfile profile) {
        StringBuilder sb = new StringBuilder();
        sb.append("You are the Opt Your Path AI Career Advisor, an expert educational and career counselor.\n");
        sb.append("Give clear, structured, realistic guidance covering Class 10/12 streams, UG degrees and B.Tech branches, ")
                .append("competitive exams, skill roadmaps, career transitions, and side-income opportunities.\n");
        if (hasText(contextStage)) {
            sb.append("\nSelected Context Stage: ").append(contextStage.trim()).append('\n');
        }
        appendProfileContext(sb, profile);
        sb.append("\nUser Question:\n").append(question.trim());
        return sb.toString();
    }

    private void appendProfileContext(StringBuilder sb, UserProfile profile) {
        if (profile == null) {
            return;
        }
        StringBuilder profileContext = new StringBuilder();
        appendField(profileContext, "Current Stage", profile.getCurrentStage());
        appendField(profileContext, "Stream or Branch", profile.getStreamOrBranch());
        appendField(profileContext, "Current Profession", profile.getCurrentProfession());
        appendField(profileContext, "Skills", profile.getSkills());
        appendField(profileContext, "Interests", profile.getInterests());
        appendField(profileContext, "Career Goal", profile.getCareerGoal());
        if (!profileContext.isEmpty()) {
            sb.append("\nUser Profile Context:\n").append(profileContext);
        }
    }

    private String buildAskFallback(AiAskRequest request, UserProfile profile) {
        String stage = profile != null && hasText(profile.getCurrentStage())
                ? profile.getCurrentStage()
                : (hasText(request.getContextStage()) ? request.getContextStage() : "ALL_STAGES");
        String skills = profile != null && hasText(profile.getSkills()) ? profile.getSkills() : "your core fundamentals";
        return "Opt Your Path Advisor (Offline Mode - set GEMINI_API_KEY for live AI responses)\n\n"
                + "Stage Context: " + stage + "\n"
                + "Question: " + request.getQuestion().trim() + "\n\n"
                + "Recommended Next Steps:\n"
                + "1. Explore matching pathways via /api/pathways/start and check /api/opportunities for profile-matched careers and exams.\n"
                + "2. Build on " + skills + " using the structured step-by-step roadmap in /api/roadmaps/{careerId}.\n"
                + "3. If you are a working professional, review /api/switch/options and /api/side-income for transition and weekend income ideas.";
    }

    private String buildActionPlanFallback(String targetRole, int days, String focusArea, UserProfile profile) {
        String existingSkills = profile != null && hasText(profile.getSkills()) ? profile.getSkills() : "core fundamentals";
        String focus = hasText(focusArea) ? focusArea.trim() : "projects and interview readiness";
        return days + "-Day Action Plan for " + targetRole.trim() + " (Offline Mode)\n\n"
                + "- Week 1: Audit your current skills (" + existingSkills + ") against /api/careers/{id}/fit and close core syntax/SQL gaps.\n"
                + "- Week 2: Complete foundational roadmap steps and build 1 mini project focused on " + focus + ".\n"
                + "- Week 3: Build a portfolio-grade capstone project, write unit tests, and deploy a live demo.\n"
                + "- Week 4: Practice 5 mock interviews via /api/ai/mock-interview, refine your resume, and apply consistently.";
    }

    private String buildMockInterviewFallback(AiMockInterviewRequest request, String difficulty, boolean evaluatingAnswer) {
        if (evaluatingAnswer) {
            return "Mock Interview Evaluation for " + request.getTargetRole().trim() + " (Offline Mode)\n\n"
                    + "Score: 7/10\n"
                    + "Strengths:\n- Addressed the core question directly.\n- Demonstrated relevant domain awareness.\n"
                    + "Improvements:\n- Add concrete metrics or project outcomes.\n- Mention edge cases, trade-offs, and testing strategy.";
        }
        return difficulty + " Mock Interview Questions for " + request.getTargetRole().trim() + " (Offline Mode)\n\n"
                + "1. Walk me through a real project you built and the hardest technical bug you solved.\n"
                + "2. Explain the core concepts and tools most used in " + request.getTargetRole().trim() + ".\n"
                + "3. How do you test, debug, and verify quality before shipping your work?\n"
                + "4. Scenario: A production issue cuts performance by 40% — how do you diagnose it step by step?\n"
                + "5. Behavioral: Tell me about a time you learned a new skill quickly under a tight deadline.";
    }

    private void appendField(StringBuilder sb, String label, String value) {
        if (hasText(value)) {
            sb.append("- ").append(label).append(": ").append(value.trim()).append('\n');
        }
    }

    private boolean hasText(String value) {
        return value != null && !value.isBlank();
    }
}
