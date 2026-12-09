# Full Frontend-Backend Data Flow

This document gives a complete high-level data flow from the frontend in `apps/web` to the backend in `apps/api`, including middleware, route groups, common response patterns, and where status codes are introduced.

## 1. End-to-End System Flow

```mermaid
flowchart LR
    U[User in Browser]
    P[Next.js Page or Component]
    H[Hook or UI Action]
    S[Frontend Service Layer]
    A[Axios Client]
    M1[Frontend Route Middleware]
    API[Express API Entry]
    M2[authMiddleware]
    M3[rbacMiddleware]
    M4[validateMiddleware]
    R[Route Module]
    C[Controller]
    SV[Backend Service]
    DB[(PostgreSQL)]
    RES[JSON Response]
    UI[Updated UI State]

    U --> P
    P --> H
    H --> S
    S --> A
    U --> M1
    A --> API
    API --> R
    R --> M2
    M2 --> M3
    M3 --> M4
    M4 --> C
    C --> SV
    SV --> DB
    DB --> SV
    SV --> C
    C --> RES
    RES --> A
    A --> H
    H --> UI
```

## 2. Frontend Layer Flow

### Route and UI Layer

- `apps/web/src/app/*`
- Responsible for page rendering, route params, and user interactions.

### Hook Layer

- `apps/web/src/hooks/*`
- Usually wraps React Query or mutation behavior.
- Responsible for:
  - calling service methods
  - invalidating cache
  - showing success or error toasts
  - redirecting on success in some flows

### Service Layer

- `apps/web/src/services/*`
- Responsible for:
  - endpoint path construction
  - query-string building
  - request body mapping
  - extracting `response.data.data`

### API Client Layer

- [apps/web/src/lib/axios.ts](e:/3rd%20Year/The-NextStep-Platform/apps/web/src/lib/axios.ts)
- Responsibilities:
  - set API base URL
  - attach `Authorization: Bearer <token>`
  - send `withCredentials: true`
  - auto-refresh on `401`
  - redirect to `/login` if refresh fails

### Local Auth State

- [apps/web/src/stores/authStore.ts](e:/3rd%20Year/The-NextStep-Platform/apps/web/src/stores/authStore.ts)
- Responsibilities:
  - store user snapshot
  - persist `isAuthenticated`
  - store `access_token` in `sessionStorage`
  - set route-protection cookies:
    - `nextstep_auth`
    - `nextstep_role`

## 3. Frontend Route Protection Flow

```mermaid
flowchart TD
    A[User requests page] --> B[Next middleware.ts]
    B --> C{Public route?}
    C -- Yes --> D[Allow request]
    C -- No --> E{nextstep_auth cookie exists?}
    E -- No --> F[Redirect to /login?from=path]
    E -- Yes --> G{Role prefix matches cookie role?}
    G -- No --> H[Redirect to role dashboard]
    G -- Yes --> I[Render protected page]
```

## 4. Backend Layer Flow

### Entry and Mounting

- [apps/api/src/index.ts](e:/3rd%20Year/The-NextStep-Platform/apps/api/src/index.ts)
- Responsibilities:
  - mount all route modules
  - expose `/api/health`
  - expose `/api/docs` and `/api/docs.json`
  - register global error handling

### Route Layer

- `apps/api/src/modules/*/*.routes.ts`
- Responsibilities:
  - define HTTP method and path
  - attach middleware chain
  - map to controller handlers

### Middleware Layer

#### Authentication

- [apps/api/src/middlewares/auth.ts](e:/3rd%20Year/The-NextStep-Platform/apps/api/src/middlewares/auth.ts)
- If missing or bad bearer token:
  - returns `401`

#### Role Access

- [apps/api/src/middlewares/rbac.ts](e:/3rd%20Year/The-NextStep-Platform/apps/api/src/middlewares/rbac.ts)
- If authenticated but role is not allowed:
  - returns `403`

#### Validation

- [apps/api/src/middlewares/validate.ts](e:/3rd%20Year/The-NextStep-Platform/apps/api/src/middlewares/validate.ts)
- If Zod schema parsing fails:
  - returns `400`
  - includes field-level `errors`

### Controller Layer

- `apps/api/src/modules/*/*.controller.ts`
- Responsibilities:
  - read params, query, body, and authenticated user
  - call service methods
  - map business result to JSON response

### Service Layer

- `apps/api/src/modules/*/*.service.ts`
- Responsibilities:
  - perform database operations
  - apply business rules
  - compute state transitions

## 5. Shared Response and Error Flow

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant AX as Axios
    participant API as Express
    participant MW as Middleware
    participant CT as Controller
    participant SV as Service
    participant DB as Database

    FE->>AX: request
    AX->>API: HTTP call
    API->>MW: auth / role / validation
    alt middleware fails
        MW-->>AX: 400 / 401 / 403
        AX-->>FE: error
    else middleware passes
        API->>CT: controller
        CT->>SV: business action
        SV->>DB: query
        DB-->>SV: result
        SV-->>CT: domain result
        CT-->>AX: 200 / 201 with data
        AX-->>FE: data
    end
```

## 6. Frontend Service to Backend Route Map

| Frontend Service           | Main Backend Route Group                                                                                | Typical Frontend Consumers                      |
| -------------------------- | ------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| `auth.service.ts`          | `/api/auth/*`                                                                                           | login, register, verify-email, settings         |
| `jobs.service.ts`          | `/api/jobs/*`                                                                                           | jobs page, company jobs, admin jobs             |
| `applications.service.ts`  | `/api/jobs/:id/apply`, `/api/applications/*`                                                            | student applications, company applicants        |
| `quiz.service.ts`          | `/api/jobs/:id/quiz`, `/api/quiz/*`                                                                     | company quiz builder, student quiz attempt      |
| `exam.service.ts`          | `/api/jobs/:id/exam`, `/api/exam/*`                                                                     | company exam builder, student exam attempt      |
| `users.service.ts`         | `/api/student/profile`, `/api/company/profile`, `/api/admin/*`                                          | profile pages, admin users                      |
| `cv.service.ts`            | `/api/cv/*`                                                                                             | student CV builder                              |
| `appointments.service.ts`  | `/api/consultants/*`, `/api/appointments/*`                                                             | appointment booking and consultant availability |
| `notifications.service.ts` | `/api/notifications/*`                                                                                  | dashboard header, notifications page            |
| `notices.service.ts`       | `/api/notices/*`, `/api/admin/notices/*`                                                                | notice feed and admin notice management         |
| `complaints.service.ts`    | `/api/complaints/*`                                                                                     | complaint submission and tracking               |
| `campaigns.service.ts`     | `/api/campaigns/*`, `/api/admin/campaigns/*`                                                            | public campaigns, admin campaigns               |
| `freelance.service.ts`     | `/api/freelance/*`, `/api/milestones/*`                                                                 | freelance marketplace                           |
| `analytics.service.ts`     | `/api/admin/analytics`, `/api/company/analytics`, `/api/student/analytics`, `/api/consultant/analytics` | dashboards                                      |
| `upload.service.ts`        | `/api/upload/avatar`, `/api/jobs/upload/poster`                                                         | avatar and job poster uploads                   |
| `password.service.ts`      | `/api/auth/change-password`                                                                             | account settings                                |

## 7. Full Feature Matrix

| Feature Area    | Frontend Trigger                 | Backend Path Pattern                                                                                    | Auth       | Role Check         | Validation                     | Success Codes | Common Failure Codes       |
| --------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------- | ---------- | ------------------ | ------------------------------ | ------------- | -------------------------- |
| Health and docs | browser/direct                   | `/api/health`, `/api/docs*`                                                                             | no         | no                 | no                             | `200`         | `500`                      |
| Authentication  | forms and settings               | `/api/auth/*`                                                                                           | mixed      | mixed              | yes                            | `200`, `201`  | `400`, `401`               |
| Profiles        | dashboard/profile pages          | `/api/student/profile`, `/api/company/profile`, `/api/consultant/profile`, `/api/admin/profile`         | yes        | yes                | yes                            | `200`         | `400`, `401`, `403`        |
| User admin      | admin pages                      | `/api/admin/users*`, `/api/admin/companies*`                                                            | yes        | admin              | yes on mutating routes         | `200`         | `400`, `401`, `403`, `404` |
| Jobs            | jobs pages                       | `/api/jobs*`                                                                                            | mixed      | mixed              | yes on mutating routes         | `200`, `201`  | `400`, `401`, `403`, `404` |
| Applications    | apply and applicant views        | `/api/jobs/:id/apply`, `/api/applications*`                                                             | yes        | student/company    | yes on writes                  | `200`, `201`  | `400`, `401`, `403`, `404` |
| Quiz            | quiz builder and quiz page       | `/api/jobs/:id/quiz`, `/api/quiz*`                                                                      | yes        | student/company    | yes on writes                  | `200`, `201`  | `400`, `401`, `403`, `404` |
| Exams           | exam builder and exam page       | `/api/jobs/:id/exam`, `/api/exam*`                                                                      | yes        | student/company    | yes on writes                  | `200`, `201`  | `400`, `401`, `403`, `404` |
| CV              | student CV builder               | `/api/cv*`                                                                                              | yes        | student            | yes on writes                  | `200`, `201`  | `400`, `401`, `403`, `404` |
| Appointments    | student and consultant flows     | `/api/consultants*`, `/api/appointments*`, `/api/consultant/*`                                          | mixed      | student/consultant | yes on writes                  | `200`, `201`  | `400`, `401`, `403`, `404` |
| Freelance       | project and milestone flows      | `/api/freelance*`, `/api/milestones*`                                                                   | mixed      | student/company    | yes on writes                  | `200`, `201`  | `400`, `401`, `403`, `404` |
| Campaigns       | public and admin campaign pages  | `/api/campaigns*`, `/api/admin/campaigns*`, `/api/contributions*`                                       | mixed      | mixed              | yes on writes                  | `200`, `201`  | `400`, `401`, `403`, `404` |
| Notices         | notice feed and admin management | `/api/notices*`, `/api/admin/notices*`                                                                  | yes        | mixed              | yes on writes                  | `200`, `201`  | `400`, `401`, `403`, `404` |
| Complaints      | support flows                    | `/api/complaints*`                                                                                      | yes        | mixed              | partial                        | `200`, `201`  | `400`, `401`, `403`, `404` |
| Notifications   | header and notification page     | `/api/notifications*`                                                                                   | mostly yes | no extra role      | query/body rules by controller | `200`         | `401`, `403`               |
| Payments        | payment initiation and sync      | `/api/payments*`                                                                                        | mixed      | mixed              | yes                            | `200`         | `400`, `401`, `403`, `500` |
| Analytics       | dashboard widgets                | `/api/admin/analytics`, `/api/company/analytics`, `/api/student/analytics`, `/api/consultant/analytics` | yes        | role-specific      | no                             | `200`         | `401`, `403`, `500`        |

## 8. Where Status Codes Are Produced

### `400 Bad Request`

Most commonly introduced by:

- `validateMiddleware`
- schema validation failures
- malformed request payloads

### `401 Unauthorized`

Most commonly introduced by:

- missing bearer token in `authMiddleware`
- expired or invalid access token
- failed token refresh flow on the frontend

### `403 Forbidden`

Most commonly introduced by:

- `rbacMiddleware`
- authenticated user attempting a route for another role

### `404 Not Found`

Most commonly introduced by:

- controller/service lookup by missing resource ID
- resource exists but does not belong to the caller

### `500 Internal Server Error`

Most commonly introduced by:

- unhandled controller or service errors
- database issues
- downstream integration failures

## 9. Full Auth Recovery Flow

```mermaid
flowchart TD
    A[Frontend request with access token] --> B{API returns 401?}
    B -- No --> C[Normal success or non-401 error]
    B -- Yes --> D[Axios calls POST /api/auth/refresh]
    D --> E{Refresh succeeds?}
    E -- Yes --> F[Store new access token]
    F --> G[Retry original request]
    G --> H[Return recovered response]
    E -- No --> I[Clear sessionStorage token]
    I --> J[Clear auth cookies]
    J --> K[Redirect to /login]
```

## 10. Practical Reading Order

If you want the full picture quickly:

1. Read [01-overview.md](e:/3rd%20Year/The-NextStep-Platform/docs/data-flow/01-overview.md)
2. Read [02-auth-flow.md](e:/3rd%20Year/The-NextStep-Platform/docs/data-flow/02-auth-flow.md)
3. Read [03-recruitment-flow.md](e:/3rd%20Year/The-NextStep-Platform/docs/data-flow/03-recruitment-flow.md)
4. Read [04-support-and-engagement-flow.md](e:/3rd%20Year/The-NextStep-Platform/docs/data-flow/04-support-and-engagement-flow.md)
5. Use [05-status-codes.md](e:/3rd%20Year/The-NextStep-Platform/docs/data-flow/05-status-codes.md) as the error-handling reference

If you want the single complete reference, stay on this document.
