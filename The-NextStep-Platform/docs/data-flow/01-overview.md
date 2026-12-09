# System Overview

## Architecture

```mermaid
flowchart LR
    A[Browser User] --> B[Next.js App<br/>apps/web]
    B --> C[Hooks and Zustand Store]
    C --> D[Service Layer<br/>src/services]
    D --> E[Axios Client<br/>src/lib/axios.ts]
    E --> F[Express API<br/>apps/api]
    F --> G[Route Modules]
    G --> H[Controllers]
    H --> I[Services]
    I --> J[(PostgreSQL)]
    H --> K[JSON Response]
    K --> E
    E --> C
    C --> B
```

## Shared Request Lifecycle

1. A page or component triggers a hook or service call.
2. The frontend service builds the request URL and payload.
3. `axios.ts` attaches the access token from `sessionStorage` when available.
4. Express receives the request under `/api/*`.
5. Middleware validates auth, role access, and request body where applicable.
6. The controller calls the relevant service and database operations.
7. The API returns a JSON envelope with `success`, `message`, and `data`.
8. The frontend hook/store updates UI state, cache, and navigation.

## Shared Auth and Session Flow

```mermaid
sequenceDiagram
    participant U as User
    participant W as Web App
    participant AX as Axios Client
    participant API as Express API

    U->>W: Trigger protected action
    W->>AX: Send request
    AX->>API: Authorization: Bearer access_token
    API-->>AX: 200 OK
    AX-->>W: data

    alt access token expired
        API-->>AX: 401 Unauthorized
        AX->>API: POST /auth/refresh with credentials
        alt refresh succeeds
            API-->>AX: 200 OK with new accessToken
            AX->>API: Retry original request
            API-->>AX: 200 OK
            AX-->>W: recovered response
        else refresh fails
            API-->>AX: 401 Unauthorized
            AX-->>W: clear session, redirect to /login
        end
    end
```

## Core Frontend Layers

- Pages in `apps/web/src/app/*` render route-level UI.
- Hooks in `apps/web/src/hooks/*` coordinate React Query mutations and queries.
- Services in `apps/web/src/services/*` map UI actions to API endpoints.
- `authStore.ts` persists user identity and route-protection cookies.
- `middleware.ts` guards frontend routes using `nextstep_auth` and `nextstep_role`.

## Core Backend Layers

- `src/index.ts` mounts all route groups under `/api`.
- Route files define path, HTTP verb, middleware, and controller binding.
- `authMiddleware` checks authentication.
- `rbacMiddleware` enforces role-specific access.
- `validateMiddleware` applies Zod schemas to body or query inputs.

## Response Shape

Most routes follow this shape:

```json
{
  "success": true,
  "message": "Operation completed",
  "data": {}
}
```

## Common Cross-Cutting Status Codes

- `200 OK`: read, update, or successful action
- `201 Created`: new resource created
- `400 Bad Request`: validation or malformed input
- `401 Unauthorized`: missing or expired auth
- `403 Forbidden`: wrong role or blocked action
- `404 Not Found`: target resource missing
- `500 Internal Server Error`: unexpected server failure
