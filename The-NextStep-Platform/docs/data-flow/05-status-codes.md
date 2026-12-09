# HTTP Status Codes and Frontend Handling

## Core Status Codes

| Status                      | Meaning                       | Typical Backend Cause                                            | Frontend Handling                                     |
| --------------------------- | ----------------------------- | ---------------------------------------------------------------- | ----------------------------------------------------- |
| `200 OK`                    | Request succeeded             | read, patch, submit, confirm, approve                            | update UI and cache                                   |
| `201 Created`               | Resource created              | register, create job, apply, create quiz, create exam, create CV | save returned IDs and move to next step               |
| `400 Bad Request`           | Invalid input                 | Zod validation failed or malformed body                          | show field-level or form-level error                  |
| `401 Unauthorized`          | Missing or expired auth       | no token, expired access token, invalid refresh                  | let axios refresh once, otherwise logout and redirect |
| `403 Forbidden`             | Authenticated but not allowed | wrong role or protected resource                                 | show permission message or redirect                   |
| `404 Not Found`             | Missing resource              | bad ID, deleted resource, inaccessible target                    | show empty/error state                                |
| `409 Conflict`              | state conflict                | duplicate or invalid state transition where implemented          | keep current view and explain conflict                |
| `422 Unprocessable Entity`  | semantic validation failure   | business-rule failure where implemented                          | show actionable user error                            |
| `500 Internal Server Error` | unexpected failure            | server exception, downstream issue                               | show generic error and allow retry                    |

## Frontend Behavior Rules

### `400 Bad Request`

- Use for invalid forms, missing fields, bad query params, and invalid payload shapes.
- Best frontend response:
  - keep user on the same page
  - surface exact validation message
  - do not clear entered form data

### `401 Unauthorized`

- First response path:
  - axios tries `POST /auth/refresh`
  - if refresh succeeds, original request retries automatically
- Fallback path:
  - clear token and cookies
  - redirect to `/login`

### `403 Forbidden`

- Means the user is signed in but not allowed.
- Examples:
  - student calling company-only route
  - company calling admin-only route
- Best frontend response:
  - show permission-aware UI
  - avoid retry loops

### `404 Not Found`

- Typical for:
  - job not found
  - quiz or exam ID invalid
  - deleted notice or complaint
- Best frontend response:
  - use dedicated empty/error page
  - offer navigation back to the relevant list

### `500 Internal Server Error`

- Treat as a backend failure, not user fault.
- Best frontend response:
  - show generic message
  - keep retry option available
  - preserve local form state when possible

## Recommended UI Mapping

| Status Group | UI Pattern                                       |
| ------------ | ------------------------------------------------ |
| `2xx`        | toast success, refresh cache, navigate if needed |
| `400`        | inline form error or validation toast            |
| `401`        | silent refresh once, then login redirect         |
| `403`        | role or access denied message                    |
| `404`        | not-found page or empty state                    |
| `5xx`        | generic error banner or retry state              |

## Important Project-Specific Notes

- This project uses JSON success envelopes rather than raw payloads in most routes.
- Some create routes return `200` in implementation even when they conceptually create resources.
- Swagger, Postman, and runtime behavior should be kept aligned where possible.
- Frontend route access is enforced twice:
  - browser route middleware using cookies
  - backend route middleware using auth and RBAC
