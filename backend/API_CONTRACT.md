# Opt Your Path — Frontend REST API Contract

**Base URL:** `http://localhost:8080`  
**Swagger UI:** `http://localhost:8080/swagger-ui.html`  
**OpenAPI Spec:** `http://localhost:8080/v3/api-docs`  
**H2 Console:** `http://localhost:8080/h2-console` (JDBC URL: `jdbc:h2:file:./data/optyourpath_db;MODE=MySQL;DB_CLOSE_DELAY=-1;AUTO_SERVER=TRUE`, User: `sa`, Password: empty)

---

## Authentication & Headers

- **Content-Type:** `application/json`
- **Authorization Header (for authenticated endpoints):**
  ```http
  Authorization: Bearer <jwt_token>
  ```

## Standard Error Response Format

All error responses (`400`, `404`, `500`) follow this JSON shape:

```json
{
  "timestamp": "2026-12-15T11:45:00Z",
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed",
  "fieldErrors": {
    "email": "must be a well-formed email address"
  }
}
```
*(Note: `fieldErrors` is included only for `400` validation errors from `MethodArgumentNotValidException`.)*

---

## 0. Health Check

### `GET /api/health`
Check backend and database status.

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
Register a new user account and receive a JWT token.

**Request Body:**
```json
{
  "name": "Aarav Sharma",
  "email": "aarav@example.com",
  "password": "Password@123",
  "age": 18,
  "currentStatus": "CLASS_12_MATH"
}
```

**Response (`201 Created`):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "tokenType": "Bearer",
  "expiresInMs": 86400000,
  "user": {
    "id": 1,
    "name": "Aarav Sharma",
    "email": "aarav@example.com",
    "currentStatus": "CLASS_12_MATH"
  }
}
```

### `POST /api/auth/login`
Authenticate an existing user and receive a JWT token.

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
  "tokenType": "Bearer",
  "expiresInMs": 86400000,
  "user": {
    "id": 1,
    "name": "Aarav Sharma",
    "email": "aarav@example.com",
    "currentStatus": "CLASS_12_MATH"
  }
}
```

---

## 2. User Profile (`/api/profile`)

### `GET /api/profile`
Fetch the authenticated user's onboarding and academic/professional profile.  
**Auth:** Bearer token required.

**Response (`200 OK`):**
```json
{
  "id": 1,
  "name": "Aarav Sharma",
  "email": "aarav@example.com",
  "age": 20,
  "currentStatus": "UG_BTECH",
  "highestQualification": "Class 12 (PCM)",
  "currentCourseOrProfession": "B.Tech Information Technology",
  "streamOrSpecialization": "Information Technology",
  "interests": ["Data Science", "Backend Development", "Cloud Computing"],
  "skills": ["Java", "Python", "SQL"],
  "experienceYears": 0,
  "careerGoals": "Become a Data Scientist or Backend Engineer"
}
```

### `PUT /api/profile`
Update the authenticated user's profile details.  
**Auth:** Bearer token required.

**Request Body:**
```json
{
  "name": "Aarav Sharma",
  "age": 20,
  "currentStatus": "UG_BTECH",
  "highestQualification": "Class 12 (PCM)",
  "currentCourseOrProfession": "B.Tech Information Technology",
  "streamOrSpecialization": "Information Technology",
  "interests": ["Data Science", "AI/ML", "Backend Development"],
  "skills": ["Java", "Python", "SQL", "Spring Boot"],
  "experienceYears": 0,
  "careerGoals": "Transition into Data Science or AI Engineering"
}
```

**Response (`200 OK`):**
```json
{
  "id": 1,
  "name": "Aarav Sharma",
  "email": "aarav@example.com",
  "age": 20,
  "currentStatus": "UG_BTECH",
  "highestQualification": "Class 12 (PCM)",
  "currentCourseOrProfession": "B.Tech Information Technology",
  "streamOrSpecialization": "Information Technology",
  "interests": ["Data Science", "AI/ML", "Backend Development"],
  "skills": ["Java", "Python", "SQL", "Spring Boot"],
  "experienceYears": 0,
  "careerGoals": "Transition into Data Science or AI Engineering"
}
```

---

## 3. Personalized Opportunity Explorer (`/api/opportunities`)

### `GET /api/opportunities`
Returns personalized educational pathways, competitive exams, and career opportunities tailored to the authenticated user's profile (or query filters when exploring).  
**Auth:** Bearer token required.

**Response (`200 OK`):**
```json
{
  "profileSummary": {
    "currentStatus": "CLASS_12_MATH",
    "streamOrSpecialization": "Science (Mathematics)",
    "interests": ["Software", "Management"]
  },
  "recommendedPathways": [
    {
      "nodeId": 10,
      "title": "B.Tech / B.E. Engineering",
      "nodeType": "DEGREE",
      "description": "4-year undergraduate engineering degree across specialized branches."
    },
    {
      "nodeId": 11,
      "title": "Integrated Management (IPM / BBA + MBA)",
      "nodeType": "DEGREE",
      "description": "Direct pathway into management and IIM programs after Class 12."
    }
  ],
  "recommendedExams": [
    {
      "id": 1,
      "name": "JEE Main",
      "category": "ENGINEERING",
      "eligibilitySummary": "Class 12 with Physics, Chemistry, and Mathematics"
    },
    {
      "id": 5,
      "name": "NDA & NA",
      "category": "DEFENCE",
      "eligibilitySummary": "Class 12 (PCM required for Air Force & Navy)"
    }
  ],
  "recommendedCareers": [
    {
      "id": 1,
      "title": "Data Scientist",
      "domain": "Data & AI",
      "matchReason": "Matches Mathematics background and analytical interests"
    },
    {
      "id": 2,
      "title": "Full Stack Developer",
      "domain": "Software Engineering",
      "matchReason": "Strong demand for B.Tech / BCA graduates"
    }
  ]
}
```

---

## 4. Educational Pathway Explorer (`/api/pathways`)

Supports hierarchical tree navigation: `STAGE -> STREAM/DEGREE -> BRANCH -> CAREER_FIELD`.

### `GET /api/pathways/start?level=CLASS_10|CLASS_12_MATH|UG_BTECH|PROFESSIONAL`
Get the starting node and immediate next options for a given academic/career level.

**Allowed `level` values:** `CLASS_10`, `CLASS_12_MATH`, `UG_BTECH`, `PROFESSIONAL`

**Example Request:** `GET /api/pathways/start?level=CLASS_10`

**Response (`200 OK`):**
```json
{
  "currentNode": {
    "id": 1,
    "code": "CLASS_10",
    "title": "Class 10 Completed",
    "nodeType": "STAGE",
    "description": "Select your Class 11–12 stream or vocational pathway."
  },
  "nextOptions": [
    {
      "id": 2,
      "code": "STREAM_PCM",
      "title": "Science (Mathematics)",
      "nodeType": "STREAM",
      "description": "Physics, Chemistry, Mathematics — opens Engineering, Defence, Data Science, Architecture, and Finance.",
      "hasChildren": true
    },
    {
      "id": 3,
      "code": "STREAM_PCB",
      "title": "Science (Biology)",
      "nodeType": "STREAM",
      "description": "Physics, Chemistry, Biology — opens Medical, Biotechnology, Life Sciences, and Healthcare.",
      "hasChildren": true
    },
    {
      "id": 4,
      "code": "STREAM_PCMB",
      "title": "Science (Mathematics + Biology)",
      "nodeType": "STREAM",
      "description": "Keeps both Engineering and Medical/Biotech options open.",
      "hasChildren": true
    },
    {
      "id": 5,
      "code": "STREAM_COMMERCE",
      "title": "Commerce",
      "nodeType": "STREAM",
      "description": "Accountancy, Economics, Business Studies — opens CA, Finance, Management, and Economics.",
      "hasChildren": true
    },
    {
      "id": 6,
      "code": "STREAM_HUMANITIES",
      "title": "Humanities / Arts",
      "nodeType": "STREAM",
      "description": "Political Science, History, Psychology, Sociology — opens Law, Civil Services, Design, and Media.",
      "hasChildren": true
    }
  ]
}
```

### `GET /api/pathways/{nodeId}/next`
Navigate deeper along a selected pathway node (`STAGE -> STREAM/DEGREE -> BRANCH -> CAREER_FIELD`).

**Example Request:** `GET /api/pathways/10/next` (where `10` is `B.Tech` DEGREE node)

**Response (`200 OK`):**
```json
{
  "currentNode": {
    "id": 10,
    "code": "DEGREE_BTECH",
    "title": "B.Tech / B.E. Engineering",
    "nodeType": "DEGREE",
    "description": "4-year undergraduate engineering degree."
  },
  "breadcrumbs": [
    { "id": 1, "title": "Class 12 (Mathematics)", "nodeType": "STAGE" },
    { "id": 10, "title": "B.Tech / B.E. Engineering", "nodeType": "DEGREE" }
  ],
  "nextOptions": [
    {
      "id": 21,
      "code": "BRANCH_IT",
      "title": "Information Technology (IT)",
      "nodeType": "BRANCH",
      "branchId": 2,
      "description": "Software systems, web platforms, databases, cloud, and cybersecurity.",
      "hasChildren": true
    },
    {
      "id": 22,
      "code": "BRANCH_CSE",
      "title": "Computer Science & Engineering (CSE)",
      "nodeType": "BRANCH",
      "branchId": 1,
      "description": "Algorithms, systems programming, AI/ML, and distributed computing.",
      "hasChildren": true
    }
  ]
}
```

---

## 5. B.Tech Branches Explorer (`/api/branches`)

### `GET /api/branches`
List all B.Tech branches with their core subjects, relevant exams, and associated career fields.

**Response (`200 OK`):**
```json
[
  {
    "id": 1,
    "code": "CSE",
    "name": "Computer Science & Engineering",
    "description": "Focuses on computation, algorithms, software engineering, and intelligent systems.",
    "coreSubjects": [
      "Data Structures & Algorithms",
      "Operating Systems",
      "Database Management Systems",
      "Computer Networks",
      "Software Engineering"
    ],
    "relevantExams": ["JEE Main", "JEE Advanced", "GATE (CS)"],
    "careerFields": [
      { "id": 1, "title": "Data Scientist", "domain": "Data & AI" },
      { "id": 2, "title": "Full Stack Developer", "domain": "Software Engineering" },
      { "id": 3, "title": "Cloud & DevOps Engineer", "domain": "Cloud & Infrastructure" }
    ]
  },
  {
    "id": 2,
    "code": "IT",
    "name": "Information Technology",
    "description": "Focuses on enterprise software, web technologies, databases, networking, and security.",
    "coreSubjects": [
      "Object-Oriented Programming",
      "Web Technologies",
      "DBMS",
      "Information Security",
      "Cloud Computing"
    ],
    "relevantExams": ["JEE Main", "GATE (CS/IT)"],
    "careerFields": [
      { "id": 2, "title": "Full Stack Developer", "domain": "Software Engineering" },
      { "id": 4, "title": "Cybersecurity Analyst", "domain": "Security" },
      { "id": 5, "title": "Backend Developer", "domain": "Software Engineering" }
    ]
  }
]
```

### `GET /api/branches/{id}`
Get complete details for a single B.Tech branch including core subjects, relevant exams, and all career fields.

**Response (`200 OK`):**
```json
{
  "id": 2,
  "code": "IT",
  "name": "Information Technology",
  "description": "Focuses on enterprise software, web technologies, databases, networking, and security.",
  "duration": "4 Years (8 Semesters)",
  "coreSubjects": [
    "Data Structures & Algorithms",
    "Object-Oriented Programming",
    "Database Management Systems",
    "Computer Networks",
    "Web Technologies",
    "Information Security"
  ],
  "relevantExams": [
    { "id": 1, "name": "JEE Main", "purpose": "Undergraduate Admission" },
    { "id": 3, "name": "GATE", "purpose": "M.Tech / PSU Recruitment" }
  ],
  "careerFields": [
    {
      "id": 2,
      "title": "Full Stack Developer",
      "domain": "Software Engineering",
      "summary": "Build end-to-end web applications across frontend, backend, and databases."
    },
    {
      "id": 1,
      "title": "Data Scientist",
      "domain": "Data & AI",
      "summary": "Analyze complex datasets and build predictive ML models."
    },
    {
      "id": 4,
      "title": "Cybersecurity Analyst",
      "domain": "Security",
      "summary": "Protect networks, applications, and cloud infrastructure from threats."
    }
  ]
}
```

---

## 6. Competitive Examination Explorer (`/api/exams`)

### `GET /api/exams`
List all competitive examinations (optionally filterable by category or target stage).

**Response (`200 OK`):**
```json
[
  {
    "id": 1,
    "name": "JEE Main",
    "category": "ENGINEERING",
    "conductingBody": "National Testing Agency (NTA)",
    "targetLevel": "CLASS_12_MATH",
    "eligibilitySummary": "Class 12 pass/appearing with Physics, Chemistry, and Mathematics",
    "officialWebsite": "https://jeemain.nta.nic.in"
  },
  {
    "id": 3,
    "name": "GATE",
    "category": "ENGINEERING",
    "conductingBody": "IITs / IISc",
    "targetLevel": "UG_BTECH",
    "eligibilitySummary": "3rd year or graduate in Engineering / Technology / Science",
    "officialWebsite": "https://gate2026.iitg.ac.in"
  },
  {
    "id": 4,
    "name": "CAT",
    "category": "MANAGEMENT",
    "conductingBody": "IIMs",
    "targetLevel": "GRADUATE",
    "eligibilitySummary": "Bachelor's degree with at least 50% marks (45% for reserved categories)",
    "officialWebsite": "https://iimcat.ac.in"
  }
]
```

### `GET /api/exams/{id}`
Get full details of a specific competitive examination.

**Response (`200 OK`):**
```json
{
  "id": 1,
  "name": "JEE Main",
  "category": "ENGINEERING",
  "conductingBody": "National Testing Agency (NTA)",
  "overview": "National-level entrance examination for admission to NITs, IIITs, CFTIs, and eligibility for JEE Advanced.",
  "eligibilityCriteria": "Passed or appearing in Class 12 with Physics, Chemistry, and Mathematics.",
  "educationalRequirements": "10+2 with PCM",
  "examPattern": "Computer Based Test (CBT), 3 hours, 75 questions (300 marks) across Physics, Chemistry, Mathematics.",
  "importantSubjects": ["Physics", "Chemistry", "Mathematics"],
  "selectionProcess": "JEE Main NTA Score followed by JoSAA / CSAB centralized counselling.",
  "preparationResources": [
    "NCERT Class 11 & 12 Physics, Chemistry, Mathematics",
    "NTA Abhyas Mock Tests",
    "Previous Year Question Papers"
  ],
  "officialWebsite": "https://jeemain.nta.nic.in"
}
```

---

## 7. College & University Explorer (`/api/colleges`)

### `GET /api/colleges?exam=&course=`
Search/filter colleges and universities by accepted entrance exam and/or course name. Both query parameters are optional.

**Example Request:** `GET /api/colleges?exam=JEE%20Main&course=B.Tech`

**Response (`200 OK`):**
```json
[
  {
    "id": 1,
    "name": "National Institute of Technology (NIT) Trichy",
    "location": "Tiruchirappalli, Tamil Nadu",
    "courses": ["B.Tech CSE", "B.Tech IT", "B.Tech ECE", "M.Tech"],
    "examsAccepted": ["JEE Main", "GATE"],
    "admissionRequirements": "Class 12 (PCM) with >=75% or top 20 percentile + JEE Main rank via JoSAA",
    "approximateFees": "INR 1.6L - 1.8L per year",
    "placementInfo": "Median package ~INR 15-18 LPA for CSE/IT",
    "officialWebsite": "https://www.nitt.edu"
  },
  {
    "id": 2,
    "name": "IIIT Hyderabad",
    "location": "Hyderabad, Telangana",
    "courses": ["B.Tech CSE", "B.Tech ECE"],
    "examsAccepted": ["JEE Main", "UGEE"],
    "admissionRequirements": "Class 12 (PCM) + JEE Main percentile or IIIT-H UGEE",
    "approximateFees": "INR 4.0L per year",
    "placementInfo": "Strong product & AI research placements",
    "officialWebsite": "https://www.iiit.ac.in"
  }
]
```

---

## 8. Career Explorer & Comparison (`/api/careers`)

### `GET /api/careers`
List all available career domains and roles.

**Response (`200 OK`):**
```json
[
  {
    "id": 1,
    "title": "Data Scientist",
    "domain": "Data & AI",
    "summary": "Extract insights from data and build statistical and machine learning models.",
    "entryQualification": "B.Tech / B.Sc / BCA / Quantitative Degree",
    "averageSalaryRange": "INR 8 - 22 LPA",
    "demandLevel": "HIGH"
  },
  {
    "id": 2,
    "title": "Full Stack Developer",
    "domain": "Software Engineering",
    "summary": "Design and build frontend interfaces, backend APIs, and database layers.",
    "entryQualification": "B.Tech / BCA / B.Sc CS / Equivalent Portfolio",
    "averageSalaryRange": "INR 6 - 18 LPA",
    "demandLevel": "HIGH"
  }
]
```

### `GET /api/careers/{id}`
Get complete details for a single career option.

**Response (`200 OK`):**
```json
{
  "id": 1,
  "title": "Data Scientist",
  "domain": "Data & AI",
  "summary": "Extract insights from data and build statistical and machine learning models.",
  "requiredSkills": ["Python", "Statistics & Probability", "SQL", "Pandas", "Scikit-Learn", "Data Visualization"],
  "entryQualification": "B.Tech / B.Sc / BCA / Quantitative Degree",
  "typicalRoles": ["Junior Data Scientist", "ML Engineer", "Data Analyst"],
  "averageSalaryRange": "INR 8 - 22 LPA",
  "growthOutlook": "Strong demand across fintech, healthcare, e-commerce, and SaaS.",
  "relevantCertifications": ["Google Data Analytics", "AWS Certified Machine Learning"]
}
```

### `GET /api/careers/compare?ids=1,2`
Side-by-side comparison of two or more careers specified by comma-separated `ids`.

**Response (`200 OK`):**
```json
{
  "careers": [
    {
      "id": 1,
      "title": "Data Scientist",
      "domain": "Data & AI",
      "requiredSkills": ["Python", "Statistics", "SQL", "Machine Learning"],
      "estimatedPrepMonths": 8,
      "averageSalaryRange": "INR 8 - 22 LPA",
      "entryQualification": "B.Tech / B.Sc / Quantitative Degree",
      "demandLevel": "HIGH"
    },
    {
      "id": 2,
      "title": "Full Stack Developer",
      "domain": "Software Engineering",
      "requiredSkills": ["HTML/CSS/JS", "React", "Java / Spring Boot", "SQL"],
      "estimatedPrepMonths": 6,
      "averageSalaryRange": "INR 6 - 18 LPA",
      "entryQualification": "B.Tech / BCA / Portfolio-driven",
      "demandLevel": "HIGH"
    }
  ]
}
```

---

## 9. Personalized Career Roadmap Generator (`/api/roadmaps`)

### `GET /api/roadmaps/{careerId}?level=beginner|experienced`
Generate/fetch a structured learning roadmap for a career adapted to `beginner` or `experienced` learners.

**Example Request:** `GET /api/roadmaps/1?level=beginner`

**Response (`200 OK`):**
```json
{
  "careerId": 1,
  "careerTitle": "Data Scientist",
  "level": "beginner",
  "estimatedDuration": "6 - 9 Months",
  "requiredSkills": ["Python", "Statistics", "SQL", "Data Analysis", "Machine Learning"],
  "steps": [
    {
      "stepOrder": 1,
      "title": "Learn Python Programming",
      "description": "Master variables, functions, OOP, NumPy, and Pandas.",
      "estimatedWeeks": 4,
      "suggestedResources": ["Python.org Official Docs", "CS50P"],
      "practicalProject": "CLI Exploratory Data Analysis Script"
    },
    {
      "stepOrder": 2,
      "title": "Mathematics & Statistics",
      "description": "Probability distributions, hypothesis testing, linear algebra basics.",
      "estimatedWeeks": 4,
      "suggestedResources": ["Khan Academy Statistics", "StatQuest"],
      "practicalProject": "A/B Test Statistical Analyzer"
    },
    {
      "stepOrder": 3,
      "title": "SQL & Data Visualization",
      "description": "Complex joins, window functions, Matplotlib/Seaborn dashboards.",
      "estimatedWeeks": 4,
      "suggestedResources": ["SQLBolt", "Kaggle Learn"],
      "practicalProject": "E-commerce Sales Insights Notebook"
    },
    {
      "stepOrder": 4,
      "title": "Machine Learning & Portfolio",
      "description": "Supervised/unsupervised models with Scikit-Learn, model evaluation, GitHub portfolio.",
      "estimatedWeeks": 8,
      "suggestedResources": ["Hands-On ML", "Kaggle Competitions"],
      "practicalProject": "End-to-End Churn Prediction Web App"
    }
  ],
  "certifications": ["IBM Data Science Professional Certificate", "TensorFlow Developer"],
  "nextSteps": [
    "Publish 3 documented projects on GitHub",
    "Practice SQL + ML case-study interviews",
    "Apply for Data Analyst / Junior Data Scientist roles"
  ]
}
```

---

## 10. Career Switching & Alternative Pathways (`/api/switch`)

### `GET /api/switch/options?fromProfession=`
Discover transition pathways, transferable skills, skill gaps, and recommended target careers for working professionals looking to switch domains.

**Example Request:** `GET /api/switch/options?fromProfession=PSU%20Engineer`

**Response (`200 OK`):**
```json
{
  "fromProfession": "PSU Engineer",
  "transferableSkills": [
    "Analytical & Problem Solving",
    "Systems Operations & Process Reliability",
    "Project Management & Compliance",
    "Technical Documentation"
  ],
  "transitionOptions": [
    {
      "targetCareerId": 3,
      "targetCareerTitle": "Cloud & DevOps Engineer",
      "transitionDifficulty": "MODERATE",
      "estimatedTransitionMonths": 5,
      "whyItFits": "Leverages systems reliability, infrastructure discipline, and engineering fundamentals.",
      "skillGaps": ["Linux Administration", "Docker & Kubernetes", "AWS/GCP Cloud", "CI/CD Pipelines"],
      "recommendedCertifications": ["AWS Certified Solutions Architect", "CKA"],
      "roadmapUrl": "/api/roadmaps/3?level=experienced"
    },
    {
      "targetCareerId": 6,
      "targetCareerTitle": "Product / Engineering Management (MBA)",
      "transitionDifficulty": "MODERATE",
      "estimatedTransitionMonths": 6,
      "whyItFits": "Values PSU operational leadership, stakeholder coordination, and domain maturity.",
      "skillGaps": ["Product Strategy", "Financial Modeling", "Agile Delivery"],
      "recommendedExams": ["CAT", "GMAT", "XAT (Executive / 1-Year MBA)"],
      "roadmapUrl": "/api/roadmaps/6?level=experienced"
    }
  ]
}
```
