package com.example.demo;

import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.example.demo.repository.CareerDomainRepository;
import com.example.demo.repository.RoadmapStepRepository;
import com.example.demo.repository.RoadmapRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@SpringBootTest(properties = {
    "spring.datasource.url=jdbc:h2:mem:testdb;MODE=MySQL;DB_CLOSE_DELAY=-1",
    "spring.jpa.hibernate.ddl-auto=create-drop",
    "app.jwt.secret=TestJwtSecretKeyForIntegrationTestsMustBeAtLeast256BitsLong2026"
})
class DemoApplicationTests {

    @Autowired
    private WebApplicationContext context;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private CareerDomainRepository careerDomainRepository;

    @Autowired
    private RoadmapRepository roadmapRepository;

    @Autowired
    private RoadmapStepRepository roadmapStepRepository;

    private MockMvc mockMvc;

    @BeforeEach
    void setup() {
        this.mockMvc = MockMvcBuilders.webAppContextSetup(context)
                .apply(springSecurity())
                .build();
    }

    @Test
    void contextLoadsAndPublicCatalogEndpointsWork() throws Exception {
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/branches"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(8)));

        mockMvc.perform(get("/api/careers"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(53))));

        mockMvc.perform(get("/api/exams"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(10)));

        mockMvc.perform(get("/api/colleges").param("type", "IIT"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(1))));

        mockMvc.perform(get("/api/side-income"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(8)));

        mockMvc.perform(get("/api/quiz/questions"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(5)));

        mockMvc.perform(post("/api/quiz/recommend")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"currentStage":"CLASS_10","answers":{"q1":"SOFTWARE","q2":"SOFTWARE","q3":"SOFTWARE"}}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.primaryCluster").value("SOFTWARE"))
                .andExpect(jsonPath("$.recommendedCareers", hasSize(greaterThanOrEqualTo(1))));
    }

    @Test
    void authenticatedPersonalizationFlowAndAiFallbackWork() throws Exception {
        String email = "student_" + System.currentTimeMillis() + "@example.com";
        MvcResult registerResult = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Test User","email":"%s","password":"Password123"}
                                """.formatted(email)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andReturn();

        JsonNode regJson = objectMapper.readTree(registerResult.getResponse().getContentAsString());
        String token = regJson.get("token").asText();
        String authHeader = "Bearer " + token;

        mockMvc.perform(put("/api/profile")
                        .header("Authorization", authHeader)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "age": 24,
                                  "currentStage": "WORKING_PROFESSIONAL",
                                  "streamOrBranch": "IT",
                                  "currentProfession": "Software Engineer",
                                  "skills": "Java, Spring Boot, SQL, Git",
                                  "interests": "Backend, Cloud, Freelancing",
                                  "careerGoal": "Full Stack & Side Income"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.currentStage").value("WORKING_PROFESSIONAL"));

        mockMvc.perform(get("/api/opportunities").header("Authorization", authHeader))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.recommendedSideIncomes", hasSize(greaterThanOrEqualTo(1))));

        mockMvc.perform(get("/api/side-income/recommended").header("Authorization", authHeader))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(1))));

        mockMvc.perform(get("/api/exams/eligible").header("Authorization", authHeader))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(1))));

        Long careerId = careerDomainRepository.findByCode("IT_FULL_STACK").orElseThrow().getId();
        Long roadmapId = roadmapRepository.findByCareerId(careerId).orElseThrow().getId();
        Long firstStepId = roadmapStepRepository.findByRoadmapIdOrderByStepOrderAsc(roadmapId).get(0).getId();

        mockMvc.perform(get("/api/careers/" + careerId + "/fit").header("Authorization", authHeader))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.matchPercentage").isNumber());

        mockMvc.perform(post("/api/roadmaps/" + careerId + "/steps/" + firstStepId + "/toggle")
                        .header("Authorization", authHeader))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.completedSteps").value(1));

        mockMvc.perform(get("/api/roadmaps/" + careerId + "/progress").header("Authorization", authHeader))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.completedSteps").value(1));

        mockMvc.perform(post("/api/bookmarks")
                        .header("Authorization", authHeader)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"itemType":"CAREER","itemId":%d}
                                """.formatted(careerId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.itemType").value("CAREER"));

        mockMvc.perform(get("/api/profile/summary-report").header("Authorization", authHeader))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalBookmarks").value(1))
                .andExpect(jsonPath("$.roadmapProgress", hasSize(1)));

        mockMvc.perform(delete("/api/bookmarks/CAREER/" + careerId).header("Authorization", authHeader))
                .andExpect(status().isNoContent());

        mockMvc.perform(post("/api/ai/ask")
                        .header("Authorization", authHeader)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"question":"How can I start a side income with Java and SQL?"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.answer").isNotEmpty());

        mockMvc.perform(post("/api/ai/action-plan")
                        .header("Authorization", authHeader)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"targetRole":"Full Stack Developer","timeframeDays":30}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.answer").isNotEmpty());

        mockMvc.perform(post("/api/ai/mock-interview")
                        .header("Authorization", authHeader)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"targetRole":"Data & Business Analyst","difficulty":"Beginner"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.answer").isNotEmpty());
    }

    @Test
    void errorHandlingValidationAndSecurityHardeningWork() throws Exception {
        // 1. Unauthenticated access returns 401 JSON (not 403)
        mockMvc.perform(get("/api/profile"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));

        // 2. CORS allows localhost and rejects arbitrary untrusted origins
        mockMvc.perform(options("/api/health")
                        .header("Origin", "http://localhost:3000")
                        .header("Access-Control-Request-Method", "GET"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:3000"));

        mockMvc.perform(options("/api/health")
                        .header("Origin", "https://evil-attacker.example.com")
                        .header("Access-Control-Request-Method", "GET"))
                .andExpect(status().isForbidden());

        // 3. Proper 4xx statuses instead of 500
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{bad json"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));

        mockMvc.perform(get("/api/careers/abc"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));

        mockMvc.perform(get("/api/careers/compare"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));

        mockMvc.perform(delete("/api/health"))
                .andExpect(status().isMethodNotAllowed())
                .andExpect(jsonPath("$.status").value(405));

        // 4. Quiz rejects bogus answer options and AI action-plan rejects negative timeframeDays
        mockMvc.perform(post("/api/quiz/recommend")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"currentStage":"CLASS_10","answers":{"q1":"BOGUS_VALUE"}}
                                """))
                .andExpect(status().isBadRequest());

        mockMvc.perform(post("/api/ai/action-plan")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"targetRole":"Backend Engineer","timeframeDays":-5}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.timeframeDays").exists());

        // 5. Register user, verify 404 on unknown endpoint when authenticated, and verify profile validation + partial PUT safety
        String email = "hardening_" + System.currentTimeMillis() + "@example.com";
        MvcResult regResult = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Hardening User","email":"%s","password":"Password123","age":21,"currentStage":"UG_STUDENT","streamOrBranch":"CSE","skills":"Java"}
                                """.formatted(email)))
                .andExpect(status().isCreated())
                .andReturn();
        String authHeader = "Bearer " + objectMapper.readTree(regResult.getResponse().getContentAsString()).get("token").asText();

        mockMvc.perform(get("/api/does-not-exist").header("Authorization", authHeader))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));

        mockMvc.perform(put("/api/profile")
                        .header("Authorization", authHeader)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"age":-5,"yearsOfExperience":-2}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.age").exists())
                .andExpect(jsonPath("$.fieldErrors.yearsOfExperience").exists());

        // Partial update preserves age, currentStage, and levelTag
        mockMvc.perform(put("/api/profile")
                        .header("Authorization", authHeader)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"skills":"Java, Spring Boot"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.age").value(21))
                .andExpect(jsonPath("$.currentStage").value("UG_STUDENT"))
                .andExpect(jsonPath("$.levelTag").value("UG_BTECH_CSE"))
                .andExpect(jsonPath("$.skills").value("Java, Spring Boot"));
    }
}
