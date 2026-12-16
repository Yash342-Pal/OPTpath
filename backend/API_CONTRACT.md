# OPT YOUR PATH - Backend REST API Contract

## 1. Base Configuration

**Base URL:** `http://localhost:8080`

**Content-Type:** `application/json`

**Database:** H2 (MySQL compatibility mode)

**H2 JDBC URL:**
`jdbc:h2:file:./data/optyourpath_db;MODE=MySQL;DB_CLOSE_DELAY=-1`

## 2. Authentication

The application uses JWT-based authentication.

For protected endpoints, include:

```http
Authorization: Bearer <jwt_token>
```

### Public endpoints

- `GET /api/health`
- `POST /api/auth/register`
- `POST /api/auth/login`
- All GET endpoints under `/api/pathways`
- All GET endpoints under `/api/branches`
- All GET endpoints under `/api/exams`
- All GET endpoints under `/api/colleges`
- All GET endpoints under `/api/careers`
- All GET endpoints under `/api/roadmaps`
- All GET endpoints under `/api/switch`

### Protected endpoints

- `GET /api/profile`
- `PUT /api/profile`
- `GET /api/opportunities`

These endpoints require a valid JWT token.

---

## 3. Health Check

### GET `/api/health`

Checks backend availability.

**Authentication:** Not required.

**Response: 200 OK**

```json
{
  "status": "UP",
  "app": "Opt Your Path Backend",
  "database": "H2 (MySQL Mode)"
}
```

---

## 4. Authentication APIs

### POST `/api/auth/register`

Registers a new user and returns a JWT token.

**Authentication:** Not required.

**Request Body:**

```json
{
  "name": "Aarav Sharma",
  "email": "aarav@example.com",
  "password": "Password@123",
  "age": 20,
  "currentStage": "UG_STUDENT",
  "highestQualification": "Class 12",
  "currentClassOrDegree": "B.Tech IT",
  "streamOrBranch": "Information Technology",
  "currentProfession": null,
  "yearsOfExperience": 0,
  "interests": "Java, Backend Development",
  "skills": "Java, SQL",
  "careerGoal": "Become a Java Backend Developer"
}
```

**Required fields:**

- name
- email
- password

**Validation:**

- Name cannot be blank.
- Email must be valid.
- Password must contain at least 6 characters.

Other registration fields are optional.

**Response: 201 Created**

```json
{
  "token": "<jwt_token>",
  "userId": 1,
  "name": "Aarav Sharma",
  "email": "aarav@example.com",
  "levelTag": "UG_BTECH_IT"
}
```

### POST `/api/auth/login`

Authenticates an existing user.

**Authentication:** Not required.

**Request Body:**

```json
{
  "email": "aarav@example.com",
  "password": "Password@123"
}
```

Both fields are required. Email must be valid.

**Response: 200 OK**

```json
{
  "token": "<jwt_token>",
  "userId": 1,
  "name": "Aarav Sharma",
  "email": "aarav@example.com",
  "levelTag": "UG_BTECH_IT"
}
```

The returned token must be used in subsequent protected requests.

---

## 5. User Profile APIs

### GET `/api/profile`

Returns the authenticated user's profile.

**Authentication:** Required.

**Response: 200 OK**

```json
{
  "userId": 1,
  "name": "Aarav Sharma",
  "email": "aarav@example.com",
  "age": 20,
  "currentStage": "UG_STUDENT",
  "highestQualification": "Class 12",
  "currentClassOrDegree": "B.Tech IT",
  "streamOrBranch": "Information Technology",
  "currentProfession": null,
  "yearsOfExperience": 0,
  "interests": "Java, Backend Development",
  "skills": "Java, SQL, Spring Boot",
  "careerGoal": "Become a Java Backend Developer",
  "levelTag": "UG_BTECH_IT"
}
```

### PUT `/api/profile`

Updates the authenticated user's profile.

**Authentication:** Required.

**Request Body:**

```json
{
  "name": "Aarav Sharma",
  "age": 21,
  "currentStage": "UG_STUDENT",
  "highestQualification": "Class 12",
  "currentClassOrDegree": "B.Tech IT",
  "streamOrBranch": "Information Technology",
  "currentProfession": null,
  "yearsOfExperience": 0,
  "interests": "Java, Backend Development, Cloud",
  "skills": "Java, SQL, Spring Boot",
  "careerGoal": "Become a Java Backend Developer"
}
```

All fields are optional in the update DTO.

**Response:** Same structure as GET `/api/profile`.

---

## 6. Personalized Opportunities API

### GET `/api/opportunities`

Returns personalized recommendations based on the authenticated user's profile.

**Authentication:** Required.

**Response: 200 OK**

```json
{
  "profileSummary": {
    "currentStage": "UG_STUDENT",
    "streamOrBranch": "Information Technology",
    "levelTag": "UG_BTECH_IT"
  },
  "recommendedPathways": [
    {
      "id": 1,
      "code": "PATHWAY_CODE",
      "type": "STAGE",
      "title": "Example Pathway",
      "subtitle": "Example subtitle",
      "description": "Pathway description",
      "levelTag": "UG_BTECH_IT",
      "linkedBranchId": null,
      "linkedCareerId": null,
      "linkedExamId": null
    }
  ],
  "recommendedBranches": [],
  "recommendedCareers": [],
  "recommendedExams": [],
  "recommendedSwitches": []
}
```

The arrays contain the corresponding entity objects. Their contents depend on the user's profile and available database records.

---

## 7. Educational Pathway APIs

Base path: `/api/pathways`

### GET `/api/pathways/stages`

Returns available pathway stage nodes.

**Authentication:** Not required.

**Response:** Array of PathwayNode objects.

### GET `/api/pathways/start`

Returns starting pathway nodes.

**Query parameter:**

| Parameter | Required | Description |
|---|---|---|
| level | No | Filters starting nodes by level tag |

**Example:**

`GET /api/pathways/start?level=UG_BTECH_IT`

**Response: 200 OK**

```json
{
  "level": "UG_BTECH_IT",
  "startNodes": [
    {
      "node": {
        "id": 1,
        "code": "EXAMPLE_NODE",
        "type": "STAGE",
        "title": "Example Stage",
        "subtitle": "Example subtitle",
        "description": "Example description",
        "levelTag": "UG_BTECH_IT",
        "linkedBranchId": null,
        "linkedCareerId": null,
        "linkedExamId": null
      },
      "edges": [],
      "children": [],
      "linkedBranch": null,
      "linkedCareer": null,
      "linkedExam": null
    }
  ]
}
```

Each start node contains:

- node
- edges
- children
- linkedBranch
- linkedCareer
- linkedExam

### GET `/api/pathways/{nodeId}/next`

Returns the next available nodes for a selected pathway node.

**Example:**

`GET /api/pathways/3/next`

**Response: 200 OK**

```json
{
  "currentNode": {
    "id": 3,
    "code": "EXAMPLE_NODE",
    "type": "DEGREE",
    "title": "Example Degree",
    "subtitle": "Example subtitle",
    "description": "Example description",
    "levelTag": "UG_BTECH_IT",
    "linkedBranchId": null,
    "linkedCareerId": null,
    "linkedExamId": null
  },
  "edges": [],
  "nextNodes": [],
  "linkedBranch": null,
  "linkedCareer": null,
  "linkedExam": null
}
```

---

## 8. Branch Explorer APIs

Base path: `/api/branches`

### GET `/api/branches`

Returns available academic branches.

**Optional query parameter:**

| Parameter | Description |
|---|---|
| degree | Filters branches by degree |

**Example:** `/api/branches?degree=B.Tech`

**Response:** Array of Branch objects.

Each Branch contains:

```json
{
  "id": 2,
  "code": "IT",
  "name": "Information Technology",
  "degreeName": "B.Tech",
  "overview": "Branch overview",
  "coreSubjects": "DBMS, Operating Systems, Computer Networks",
  "higherStudyOptions": "M.Tech, MS",
  "relevantExamCodes": "GATE"
}
```

### GET `/api/branches/{id}`

Returns detailed information about a branch.

**Example:** `GET /api/branches/2`

**Response: 200 OK**

```json
{
  "id": 2,
  "code": "IT",
  "name": "Information Technology",
  "degreeName": "B.Tech",
  "overview": "Branch overview",
  "coreSubjects": "DBMS, Operating Systems",
  "higherStudyOptions": "M.Tech, MS",
  "relevantExamCodes": "GATE",
  "careers": [],
  "relevantExams": []
}
```

The careers and relevantExams fields contain corresponding entity objects.

### GET `/api/branches/code/{code}`

Returns branch details using its unique branch code.

**Example:** `GET /api/branches/code/IT`

**Response:** Same structure as `/api/branches/{id}`.

---

## 9. Career Explorer APIs

Base path: `/api/careers`

### GET `/api/careers`

Returns available career domains.

**Optional query parameters:**

| Parameter | Description |
|---|---|
| branchCode | Filter by branch code |
| category | Filter by career category |
| q | Search careers |

**Examples:**

- `/api/careers`
- `/api/careers?branchCode=IT`
- `/api/careers?category=TECHNOLOGY`
- `/api/careers?q=Backend`

**Response:** Array of CareerDomain objects.

Each object contains:

- id
- code
- title
- branchCode
- category
- overview
- requiredSkills
- jobRoles
- averageSalaryRange
- growthOutlook
- eligibleLevelTags

### GET `/api/careers/{id}`

Returns detailed information about a career.

**Example:** `/api/careers/3`

**Response: 200 OK**

```json
{
  "id": 3,
  "code": "BACKEND",
  "title": "Backend Development",
  "branchCode": "IT",
  "category": "TECHNOLOGY",
  "overview": "Career overview",
  "requiredSkills": "Java, SQL, Spring Boot",
  "jobRoles": "Backend Developer, Java Developer",
  "averageSalaryRange": "Salary range",
  "growthOutlook": "Growth information",
  "eligibleLevelTags": "UG_BTECH_IT",
  "roadmapSummary": {
    "id": 1,
    "title": "Backend Development Roadmap",
    "summary": "Roadmap summary",
    "totalDuration": "6 Months",
    "certifications": "Relevant certifications",
    "careerOpportunities": "Career opportunities"
  }
}
```

### GET `/api/careers/compare`

Compares multiple careers.

**Required query parameter:** `ids`

Provide comma-separated career IDs.

**Example:** `GET /api/careers/compare?ids=2,3,4`

**Response: 200 OK**

Returns a JSON array of CareerCompareItem objects.

```json
[
  {
    "id": 2,
    "title": "Full Stack Development",
    "branchCode": "IT",
    "category": "TECHNOLOGY",
    "requiredSkills": "HTML, CSS, JavaScript",
    "jobRoles": "Full Stack Developer",
    "averageSalaryRange": "Salary range",
    "growthOutlook": "Growth information",
    "roadmapDuration": "6 Months"
  }
]
```

---

## 10. Competitive Examination APIs

Base path: `/api/exams`

### GET `/api/exams`

Returns available competitive examinations.

**Optional query parameters:**

| Parameter | Description |
|---|---|
| category | Filter by examination category |
| q | Search examinations |

**Examples:**

- `/api/exams`
- `/api/exams?category=ENGINEERING`
- `/api/exams?q=GATE`

**Response:** Array of Exam objects.

Each object contains:

- id
- code
- name
- category
- overview
- eligibility
- educationalRequirements
- examPattern
- importantSubjects
- selectionProcess
- preparationResources
- officialUrl

### GET `/api/exams/{id}`

Returns information about a specific examination.

**Example:** `/api/exams/3`

**Response:** Exam object containing the fields listed above.

---

## 11. College Explorer APIs

Base path: `/api/colleges`

### GET `/api/colleges`

Returns available colleges and universities.

**Optional query parameters:**

| Parameter | Description |
|---|---|
| exam | Filter by accepted entrance examination |
| course | Filter by course |
| location | Filter by location |

**Example:** `/api/colleges?location=Delhi`

**Response:** Array of College objects.

Each object contains:

- id
- name
- location
- coursesOffered
- acceptedExams
- admissionRequirements
- approximateFees
- placementHighlights
- officialUrl

### GET `/api/colleges/{id}`

Returns details of a specific college.

**Example:** `/api/colleges/1`

**Response:** College object containing the fields listed above.

---

## 12. Personalized Career Roadmap APIs

Base path: `/api/roadmaps`

### GET `/api/roadmaps/{careerId}`

Returns the learning roadmap for a selected career.

**Authentication:** Optional.

**Path parameter:**

| Parameter | Description |
|---|---|
| careerId | ID of the selected career |

**Query parameter:**

| Parameter | Required | Default |
|---|---|---|
| level | No | beginner |

**Example:** `/api/roadmaps/3?level=beginner`

**Response: 200 OK**

```json
{
  "roadmapId": 1,
  "careerId": 3,
  "careerTitle": "Backend Development",
  "level": "beginner",
  "title": "Backend Development Roadmap",
  "summary": "Roadmap summary",
  "totalDuration": "6 Months",
  "certifications": "Relevant certifications",
  "careerOpportunities": "Backend Developer, Java Developer",
  "personalized": false,
  "steps": [
    {
      "id": 1,
      "stepOrder": 1,
      "title": "Learn Java",
      "description": "Learn Java fundamentals and OOP.",
      "skillsCovered": "Java, OOP",
      "suggestedResources": "Java documentation",
      "practicalProjects": "Build a Java application",
      "estimatedDuration": "4 Weeks",
      "targetLevel": "Beginner",
      "alreadyCovered": false
    }
  ]
}
```

The personalized field indicates whether the roadmap has been personalized using the authenticated user's profile.

---

## 13. Career Switching APIs

Base path: `/api/switch`

### GET `/api/switch/options`

Returns career transition options.

**Optional query parameter:**

| Parameter | Description |
|---|---|
| fromProfession | Filter options by current profession |

**Example:** `/api/switch/options?fromProfession=Software%20Developer`

**Authentication:** Not required.

**Response:** Array of CareerSwitchOptionResponse objects.

Each object contains:

- id
- fromProfession
- fromBackground
- toCareerId
- toCareerTitle
- transferableSkills
- skillsToAcquire
- transitionStrategy
- estimatedDuration
- roadmapId
- targetCareer

---

## 14. Error Handling

The backend uses HTTP status codes to communicate request results.

Common status codes:

| Status | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource created successfully |
| 400 | Invalid request or validation error |
| 401 | Authentication required or invalid credentials |
| 403 | Access forbidden |
| 404 | Requested resource not found |
| 500 | Internal server error |

The exact error response body depends on the exception handler.

---

## 15. Important Implementation Notes

1. Authentication uses JWT tokens.
2. Passwords are stored as BCrypt hashes.
3. The application uses stateless session management.
4. Profile and opportunity APIs require authentication.
5. Roadmap APIs support both authenticated and unauthenticated requests.
6. Interests and skills are represented as strings, not JSON arrays.
7. Career comparison returns a JSON array.
8. Pathway APIs return structured node, edge and linked-entity information.
9. The database uses H2 in MySQL compatibility mode.
10. The application backend is built using Java and Spring Boot.
