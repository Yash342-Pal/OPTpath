# Opt Your Path — Frontend REST API Contract

**Base URL:** `http://localhost:8080`  
**Swagger UI:** `http://localhost:8080/swagger-ui.html`  
**OpenAPI Spec:** `http://localhost:8080/v3/api-docs`  
**H2 Console (opt-in local dev via `H2_CONSOLE_ENABLED=true`):** `http://localhost:8080/h2-console`

---

## Authentication & Headers

- **Content-Type:** `application/json`
- **Authorization Header (for authenticated endpoints):**
  ```http
  Authorization: Bearer <jwt_token>
  ```

## Standard Error Response Format

All error responses (`400`, `401`, `403`, `404`, `405`, `500`) follow this JSON shape:

```json
{
  "timestamp": "2026-12-16T18:15:00Z",
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed",
  "fieldErrors": {
    "email": "Email must be valid"
  }
}
```
*(Note: `fieldErrors` is included only for `400` validation errors from `MethodArgumentNotValidException`.)*

---

## 0. Health Check

### `GET /api/health`
Check backend and database status. **Auth:** Public.

**Response (`200 OK`):**
```json
{
  "status": "UP",
  "app": "Opt Your Path Backend",
  "database": "H2 (MySQL Mode)"
}
```

---

## 1. Authentication (`/api/auth`)

### `POST /api/auth/register`
Register a new user account and receive a JWT token. **Auth:** Public.

**Request Body:**
```json
{
  "name": "Aarav Sharma",
  "email": "aarav@example.com",
  "password": "Password@123",
  "age": 18,
  "currentStage": "CLASS_12",
  "highestQualification": "Class 10",
  "currentClassOrDegree": "Class 12",
  "streamOrBranch": "Science Mathematics",
  "currentProfession": null,
  "yearsOfExperience": 0,
  "interests": "Software, AI",
  "skills": "Python, SQL",
  "careerGoal": "Backend Engineer"
}
```
*(Required: `name`, `email`, `password` min 6 chars. Optional bounds: `age` 5–120, `yearsOfExperience` 0–80.)*

**Response (`201 Created`):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "userId": 1,
  "name": "Aarav Sharma",
  "email": "aarav@example.com",
  "levelTag": "CLASS_12_MATH"
}
```

### `POST /api/auth/login`
Authenticate an existing user and receive a JWT token. **Auth:** Public.

**Request Body:**
```json
{
  "email": "aarav@example.com",
  "password": "Password@123"
}
```

**Response (`200 OK`):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "userId": 1,
  "name": "Aarav Sharma",
  "email": "aarav@example.com",
  "levelTag": "CLASS_12_MATH"
}
```

---

## 2. User Profile (`/api/profile`)

### `GET /api/profile`
Fetch the authenticated user's onboarding and academic/professional profile. **Auth:** Bearer token required.

**Response (`200 OK`):**
```json
{
  "userId": 1,
  "name": "Aarav Sharma",
  "email": "aarav@example.com",
  "age": 20,
  "currentStage": "UG_STUDENT",
  "highestQualification": "Class 12 (PCM)",
  "currentClassOrDegree": "B.Tech",
  "streamOrBranch": "Information Technology",
  "currentProfession": null,
  "yearsOfExperience": 0,
  "interests": "Data Science, Backend Development, Cloud Computing",
  "skills": "Java, Python, SQL",
  "careerGoal": "Become a Data Scientist or Backend Engineer",
  "levelTag": "UG_BTECH_IT"
}
```

### `PUT /api/profile`
Update the authenticated user's profile details. Omitted (`null`) fields preserve their existing saved values, and `levelTag` is recomputed automatically. **Auth:** Bearer token required.

**Request Body:**
```json
{
  "name": "Aarav Sharma",
  "age": 20,
  "currentStage": "UG_STUDENT",
  "highestQualification": "Class 12 (PCM)",
  "currentClassOrDegree": "B.Tech",
  "streamOrBranch": "Information Technology",
  "currentProfession": null,
  "yearsOfExperience": 0,
  "interests": "Data Science, AI/ML, Backend Development",
  "skills": "Java, Python, SQL, Spring Boot",
  "careerGoal": "Transition into Data Science or AI Engineering"
}
```

**Response (`200 OK`):** Returns updated `ProfileResponse`.

### `GET /api/profile/summary-report`
Combined profile, top career matches, roadmap progress, eligible exams, recommended side incomes, and bookmark count. **Auth:** Bearer token required.

---

## 3. Personalized Opportunity Explorer (`/api/opportunities`)

### `GET /api/opportunities`
Returns personalized educational pathways, B.Tech branches, career domains, competitive exams, career switch options, and side-income recommendations tailored to the authenticated user's profile. **Auth:** Bearer token required.

**Response (`200 OK`):**
```json
{
  "profileSummary": {
    "currentStage": "UG_STUDENT",
    "streamOrBranch": "Information Technology",
    "levelTag": "UG_BTECH_IT"
  },
  "recommendedPathways": [],
  "recommendedBranches": [],
  "recommendedCareers": [],
  "recommendedExams": [],
  "recommendedSwitches": [],
  "recommendedSideIncomes": []
}
```

---

## 4. Educational Pathway Explorer (`/api/pathways`)

Supports hierarchical tree navigation: `STAGE -> STREAM/DEGREE -> BRANCH -> CAREER_FIELD`.

### `GET /api/pathways/stages`
List all top-level pathway `STAGE` nodes. **Auth:** Public.

### `GET /api/pathways/start?level=CLASS_10|CLASS_12_MATH|UG_BTECH|PROFESSIONAL`
Get starting nodes, outgoing edges, child nodes, and linked branch/career/exam metadata (`level` is optional). **Auth:** Public.

**Response (`200 OK`):**
```json
{
  "level": "CLASS_10",
  "startNodes": [
    {
      "node": { "id": 1, "code": "CLASS_10", "type": "STAGE", "title": "Class 10 Completed", "levelTag": "CLASS_10" },
      "edges": [],
      "children": [],
      "linkedBranch": null,
      "linkedCareer": null,
      "linkedExam": null
    }
  ]
}
```

### `GET /api/pathways/{nodeId}/next`
Navigate deeper along a selected pathway node. **Auth:** Public.

**Response (`200 OK`):**
```json
{
  "currentNode": { "id": 1, "code": "CLASS_10", "type": "STAGE", "title": "Class 10 Completed" },
  "edges": [],
  "nextNodes": [],
  "linkedBranch": null,
  "linkedCareer": null,
  "linkedExam": null
}
```

---

## 5. B.Tech Branches Explorer (`/api/branches`)

### `GET /api/branches?degree=`
List all engineering branches (optionally filtered by `degree`). **Auth:** Public.

### `GET /api/branches/{id}`
Get complete details for a branch including `careers` and `relevantExams`. **Auth:** Public.

### `GET /api/branches/code/{code}`
Get complete details for a branch by case-insensitive code (e.g. `CSE`, `IT`). **Auth:** Public.

---

## 6. Competitive Examination Explorer (`/api/exams`)

### `GET /api/exams?category=&q=&stage=`
List competitive examinations with optional `category`, keyword `q`, and `stage` filters. **Auth:** Public.

### `GET /api/exams/eligible`
Return exams matching the authenticated user's stage and age. **Auth:** Bearer token required.

### `GET /api/exams/{id}`
Get full details of a specific competitive examination. **Auth:** Public.

---

## 7. College & University Explorer (`/api/colleges`)

### `GET /api/colleges?exam=&course=&location=&type=&q=`
Search/filter colleges and universities by accepted entrance exam, course, location, institute type, or keyword. All query parameters are optional. **Auth:** Public.

### `GET /api/colleges/{id}`
Get full details of a specific college. **Auth:** Public.

---

## 8. Career Explorer & Comparison (`/api/careers`)

### `GET /api/careers?branchCode=&category=&q=`
List career domains with optional `branchCode`, `category`, and keyword `q` filters. **Auth:** Public.

### `GET /api/careers/{id}`
Get complete career details including `roadmapSummary`. **Auth:** Public.

### `GET /api/careers/compare?ids=1,2`
Side-by-side comparison of 2 to 4 distinct career IDs (returns a JSON array of `CareerCompareItem`). **Auth:** Public.

### `GET /api/careers/{id}/fit`
Compare the authenticated user's profile skills against a career's `requiredSkills` (`matchPercentage`, `matchedSkills`, `missingSkills`, `recommendation`). **Auth:** Bearer token required.

---

## 9. Personalized Career Roadmap Generator (`/api/roadmaps`)

### `GET /api/roadmaps/{careerId}?level=beginner|experienced`
Fetch a structured learning roadmap for a career adapted to `beginner` or `experienced` learners. **Auth:** Optional Bearer token (`personalized: true` + `alreadyCovered` skill matching when authenticated).

### `GET /api/roadmaps/{careerId}/progress`
Get completed roadmap steps and percentage progress for the authenticated user. **Auth:** Bearer token required.

### `POST /api/roadmaps/{careerId}/steps/{stepId}/toggle`
Mark or unmark a roadmap step as completed and return updated progress. **Auth:** Bearer token required.

---

## 10. Career Switching & Alternative Pathways (`/api/switch`)

### `GET /api/switch/options?fromProfession=`
Discover transition pathways (returns a JSON array of `CareerSwitchOptionResponse` with `roadmapId` and `targetCareer`). **Auth:** Public.

---

## 11. AI Career Advisor (`/api/ai`)

### `POST /api/ai/ask`
Ask the Gemini-powered Opt Your Path Career Advisor a question (`{ "question": "...", "contextStage": "..." }`). **Auth:** Optional Bearer token.

### `POST /api/ai/action-plan`
Generate a structured action plan (`{ "targetRole": "...", "timeframeDays": 30, "focusArea": "..." }`, `timeframeDays` 1–365). **Auth:** Optional Bearer token.

### `POST /api/ai/mock-interview`
Generate 5 role-specific interview questions, or evaluate your answer when `question` + `userAnswer` are provided. **Auth:** Optional Bearer token.

---

## 12. Side-Income Suggestions (`/api/side-income`)

### `GET /api/side-income?category=&q=`
Browse side-income & freelance paths. **Auth:** Public.

### `GET /api/side-income/recommended`
Get top 5 side-income options ranked by the authenticated user's profile stage and skills. **Auth:** Bearer token required.

---

## 13. Bookmarks (`/api/bookmarks`)

- `GET /api/bookmarks?type=CAREER|EXAM|COLLEGE|SIDE_INCOME` — List saved bookmarks. **Auth:** Bearer token required.
- `POST /api/bookmarks` — Save item `{ "itemType": "CAREER", "itemId": 1 }`. **Auth:** Bearer token required.
- `DELETE /api/bookmarks/{itemType}/{itemId}` — Remove bookmark (`204 No Content`). **Auth:** Bearer token required.

---

## 14. Career Aptitude Quiz (`/api/quiz`)

- `GET /api/quiz/questions` — Fetch the 5-question aptitude quiz (`q1`–`q5`). **Auth:** Public.
- `POST /api/quiz/recommend` — Submit `{ "currentStage": "CLASS_10", "answers": { "q1": "SOFTWARE", ... } }` where keys are `q1`–`q5` and values are `SOFTWARE`, `HARDWARE_CORE`, `BIO_HEALTH`, or `BUSINESS_GOVT`. **Auth:** Public.
