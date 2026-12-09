# Recruitment Flow

This document covers the main hiring pipeline:

- jobs
- applications
- quiz
- exam

## Jobs Flow

### Frontend

- Service: [apps/web/src/services/jobs.service.ts](e:/3rd%20Year/The-NextStep-Platform/apps/web/src/services/jobs.service.ts)
- Pages: public jobs listing, job detail, company job management, admin approval

### Backend

- Routes: [apps/api/src/modules/jobs/jobs.routes.ts](e:/3rd%20Year/The-NextStep-Platform/apps/api/src/modules/jobs/jobs.routes.ts)
- Base path: `/api/jobs`

### Data Flow

```mermaid
flowchart TD
    A[Jobs Page or Company Dashboard] --> B[jobs.service.ts]
    B --> C[GET or POST or PUT or PATCH /api/jobs...]
    C --> D[Jobs Routes]
    D --> E[Auth and RBAC if protected]
    E --> F[Jobs Controller]
    F --> G[Jobs Service]
    G --> H[(Database)]
    H --> G --> F --> D --> C
    C --> I[React Query Cache]
    I --> J[Job Cards Tables Filters]
```

### Key Job Endpoints

| Endpoint                            | Actor   | Success |              Common Errors |
| ----------------------------------- | ------- | ------: | -------------------------: |
| `GET /api/jobs`                     | public  |   `200` |                      `500` |
| `GET /api/jobs/:id`                 | public  |   `200` |                      `404` |
| `POST /api/jobs`                    | company |   `201` |        `400`, `401`, `403` |
| `PUT /api/jobs/:id`                 | company |   `200` | `400`, `401`, `403`, `404` |
| `PATCH /api/jobs/:id/close`         | company |   `200` |        `401`, `403`, `404` |
| `GET /api/jobs/company/list`        | company |   `200` |               `401`, `403` |
| `GET /api/jobs/admin/pending`       | admin   |   `200` |               `401`, `403` |
| `PATCH /api/jobs/admin/:id/approve` | admin   |   `200` |        `401`, `403`, `404` |
| `PATCH /api/jobs/admin/:id/reject`  | admin   |   `200` | `400`, `401`, `403`, `404` |

## Application Flow

### Frontend

- Service: [apps/web/src/services/applications.service.ts](e:/3rd%20Year/The-NextStep-Platform/apps/web/src/services/applications.service.ts)

### Backend

- Routes: [apps/api/src/modules/applications/applications.routes.ts](e:/3rd%20Year/The-NextStep-Platform/apps/api/src/modules/applications/applications.routes.ts)

### Data Flow

```mermaid
sequenceDiagram
    participant S as Student UI
    participant FE as applications.service.ts
    participant API as /api/jobs/:id/apply
    participant DB as Database

    S->>FE: Submit CV and cover letter
    FE->>API: POST application
    API->>DB: Create application row
    DB-->>API: application created
    API-->>FE: 201 Created
    FE-->>S: success toast and refresh list
```

### Application State Flow

`submitted -> quiz_pending -> quiz_completed -> shortlisted -> interview -> hired/rejected`

### Key Application Endpoints

| Endpoint                             | Actor              | Success |              Common Errors |
| ------------------------------------ | ------------------ | ------: | -------------------------: |
| `POST /api/jobs/:id/apply`           | student            |   `201` |        `400`, `401`, `403` |
| `GET /api/applications`              | student            |   `200` |               `401`, `403` |
| `GET /api/applications/:id`          | student or company |   `200` |        `401`, `403`, `404` |
| `GET /api/jobs/:id/applications`     | company            |   `200` |        `401`, `403`, `404` |
| `PATCH /api/applications/:id/status` | company            |   `200` | `400`, `401`, `403`, `404` |

## Quiz Flow

### Frontend

- Service: [apps/web/src/services/quiz.service.ts](e:/3rd%20Year/The-NextStep-Platform/apps/web/src/services/quiz.service.ts)

### Backend

- Routes: [apps/api/src/modules/quiz/quiz.routes.ts](e:/3rd%20Year/The-NextStep-Platform/apps/api/src/modules/quiz/quiz.routes.ts)

### Quiz Management and Attempt Flow

```mermaid
flowchart TD
    A[Company creates quiz] --> B[POST /api/jobs/:id/quiz]
    B --> C[Quiz stored]
    C --> D[Company adds questions]
    D --> E[POST /api/quiz/:id/questions]

    F[Student opens quiz page] --> G[GET /api/quiz/:id]
    G --> H[Quiz rendered]
    H --> I[POST /api/quiz/:id/attempt]
    I --> J[Attempt created]
    J --> K[POST /api/quiz/attempt/:id/submit]
    K --> L[Score saved]
```

### Key Quiz Endpoints

| Endpoint                              | Actor   | Success |              Common Errors |
| ------------------------------------- | ------- | ------: | -------------------------: |
| `GET /api/jobs/:id/quiz`              | company |   `200` |               `401`, `403` |
| `POST /api/jobs/:id/quiz`             | company |   `201` |        `400`, `401`, `403` |
| `POST /api/quiz/:id/questions`        | company |   `201` |        `400`, `401`, `403` |
| `PUT /api/quiz/:id/questions/:qid`    | company |   `200` | `400`, `401`, `403`, `404` |
| `DELETE /api/quiz/:id/questions/:qid` | company |   `200` |        `401`, `403`, `404` |
| `GET /api/quiz/:id`                   | student |   `200` |        `401`, `403`, `404` |
| `POST /api/quiz/:id/attempt`          | student |   `201` |        `400`, `401`, `403` |
| `POST /api/quiz/attempt/:id/submit`   | student |   `200` |        `400`, `401`, `403` |
| `GET /api/quiz/:id/attempts`          | student |   `200` |               `401`, `403` |

## Exam Flow

### Frontend

- Service: [apps/web/src/services/exam.service.ts](e:/3rd%20Year/The-NextStep-Platform/apps/web/src/services/exam.service.ts)

### Backend

- Routes: [apps/api/src/modules/exams/exams.routes.ts](e:/3rd%20Year/The-NextStep-Platform/apps/api/src/modules/exams/exams.routes.ts)

### Exam Management and Attempt Flow

```mermaid
sequenceDiagram
    participant C as Company UI
    participant FE as exam.service.ts
    participant API as Exam API
    participant S as Student UI

    C->>API: POST /jobs/:id/exam
    API-->>C: 201 Created
    C->>API: POST /exam/:id/questions
    API-->>C: 200 OK
    C->>API: POST /exam/:id/schedule
    API-->>C: 200 OK

    S->>API: GET /exam/:id
    API-->>S: 200 OK
    S->>API: POST /exam/:id/attempt
    API-->>S: 201 Created
    S->>API: POST /exam/attempt/:id/submit
    API-->>S: 200 OK with score
```

### Key Exam Endpoints

| Endpoint                                | Actor   | Success |       Common Errors |
| --------------------------------------- | ------- | ------: | ------------------: |
| `GET /api/jobs/:id/exam`                | company |   `200` |        `401`, `403` |
| `POST /api/jobs/:id/exam`               | company |   `201` | `400`, `401`, `403` |
| `POST /api/exam/:id/questions`          | company |   `200` | `400`, `401`, `403` |
| `POST /api/exam/:id/schedule`           | company |   `200` | `400`, `401`, `403` |
| `GET /api/exam/:id/results`             | company |   `200` |        `401`, `403` |
| `POST /api/exam/:id/shortlist`          | company |   `200` | `400`, `401`, `403` |
| `GET /api/exam/:id`                     | student |   `200` | `401`, `403`, `404` |
| `POST /api/exam/:id/attempt`            | student |   `201` | `400`, `401`, `403` |
| `POST /api/exam/attempt/:id/submit`     | student |   `200` | `400`, `401`, `403` |
| `POST /api/exam/attempt/:id/violations` | student |   `200` | `400`, `401`, `403` |

## Frontend Notes

- Job listing uses query-string filters and paginated responses.
- Applications depend on role and often lead into quiz or exam status changes.
- Quiz and exam flows are tightly coupled to `application_id`.
- Both quiz and exam pages need stable `401` handling because attempts are protected routes.
