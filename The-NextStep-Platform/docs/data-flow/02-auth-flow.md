# Authentication Flow

## Frontend Entry Points

- Service: [apps/web/src/services/auth.service.ts](e:/3rd%20Year/The-NextStep-Platform/apps/web/src/services/auth.service.ts)
- Hooks: `useLogin`, `useRegister`, `useLogout`
- Store: [apps/web/src/stores/authStore.ts](e:/3rd%20Year/The-NextStep-Platform/apps/web/src/stores/authStore.ts)
- API client: [apps/web/src/lib/axios.ts](e:/3rd%20Year/The-NextStep-Platform/apps/web/src/lib/axios.ts)

## Backend Entry Points

- Routes: [apps/api/src/modules/auth/auth.module.ts](e:/3rd%20Year/The-NextStep-Platform/apps/api/src/modules/auth/auth.module.ts)
- Mounted at `/api/auth/*`

## Auth Data Flow

```mermaid
flowchart TD
    A[Register or Login Page] --> B[auth.service.ts]
    B --> C[POST /api/auth/register or /login]
    C --> D[Auth Controller]
    D --> E[Auth Service]
    E --> F[(Database)]
    F --> E --> D --> C
    C --> G[Frontend Hook]
    G --> H[authStore.setAuth]
    H --> I[sessionStorage access_token]
    H --> J[Cookies nextstep_auth and nextstep_role]
    J --> K[Frontend middleware route access]
```

## Login Flow

1. User submits email and password from `/login`.
2. `useLogin` calls `auth.service.login`.
3. Frontend sends `POST /api/auth/login`.
4. API validates credentials and returns user plus `accessToken`.
5. `authStore.setAuth` stores:
   - `access_token` in `sessionStorage`
   - role cookies for frontend middleware
   - user snapshot in persisted Zustand state
6. Frontend redirects either to:
   - the `from` route query param
   - or the role dashboard fallback

## Registration Flow

1. User completes the multi-step register form.
2. `useRegister` sends `POST /api/auth/register`.
3. API creates the account in `pending_verification` state.
4. Frontend redirects to `/verify-email?email=...`.
5. User submits OTP via `POST /api/auth/verify-email`.

## Refresh Flow

`axios.ts` handles token refresh automatically:

- original request returns `401`
- axios sends `POST /api/auth/refresh`
- on success:
  - new access token is written to `sessionStorage`
  - original request is retried
- on failure:
  - session data and cookies are cleared
  - browser redirects to `/login`

## Protected Route Decision Flow

```mermaid
flowchart TD
    A[User visits protected page] --> B[Next middleware]
    B --> C{nextstep_auth cookie exists?}
    C -- No --> D[Redirect to /login?from=...]
    C -- Yes --> E{Role matches route prefix?}
    E -- No --> F[Redirect to own role dashboard]
    E -- Yes --> G[Page loads]
```

## Main Auth Endpoints and Status Codes

| Endpoint                         | Purpose              | Success | Common Errors |
| -------------------------------- | -------------------- | ------: | ------------: |
| `POST /api/auth/register`        | Create account       |   `201` |         `400` |
| `POST /api/auth/login`           | Sign in              |   `200` |         `401` |
| `POST /api/auth/verify-email`    | Verify OTP           |   `200` |         `400` |
| `POST /api/auth/forgot-password` | Send reset OTP       |   `200` |         `400` |
| `POST /api/auth/reset-password`  | Reset password       |   `200` |         `400` |
| `POST /api/auth/refresh`         | Refresh access token |   `200` |         `401` |
| `POST /api/auth/logout`          | End session          |   `200` |         `401` |
| `POST /api/auth/change-password` | Change password      |   `200` |  `400`, `401` |
| `GET /api/auth/me`               | Current user profile |   `200` |         `401` |

## Frontend Handling Notes

- Treat `401` as recoverable once because axios retries after refresh.
- Treat repeated `401` as a hard logout case.
- Treat `403` as a role or policy problem, not a session-expiry problem.
- Preserve `from` query parameters so users return to the intended page after login.
