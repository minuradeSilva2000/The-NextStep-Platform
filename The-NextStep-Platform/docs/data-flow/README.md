# Frontend-Backend Data Flow

This folder documents how data moves between the Next.js frontend in `apps/web` and the Express API in `apps/api`.

## Documents

- [00-full-system-data-flow.md](e:/3rd%20Year/The-NextStep-Platform/docs/data-flow/00-full-system-data-flow.md)
  Single-document full data flow reference covering frontend layers, backend layers, middleware, and feature-to-route mapping.
- [01-overview.md](e:/3rd%20Year/The-NextStep-Platform/docs/data-flow/01-overview.md)
  Overall request lifecycle, shared auth/token flow, and system boundaries.
- [02-auth-flow.md](e:/3rd%20Year/The-NextStep-Platform/docs/data-flow/02-auth-flow.md)
  Registration, login, refresh, logout, and protected-route behavior.
- [03-recruitment-flow.md](e:/3rd%20Year/The-NextStep-Platform/docs/data-flow/03-recruitment-flow.md)
  Jobs, applications, quiz, and exam flows from frontend to backend.
- [04-support-and-engagement-flow.md](e:/3rd%20Year/The-NextStep-Platform/docs/data-flow/04-support-and-engagement-flow.md)
  Appointments, notifications, notices, complaints, campaigns, freelance, CV, and payments.
- [05-status-codes.md](e:/3rd%20Year/The-NextStep-Platform/docs/data-flow/05-status-codes.md)
  Common HTTP status codes, where they appear, and recommended frontend handling.

## Scope

These docs describe:

- frontend entry points such as pages, hooks, stores, and service modules
- backend route groups and their responsibilities
- request and response direction
- common success and failure status codes
- important state changes like token refresh, role checks, and redirects

If you want one full end-to-end reference, start with `00-full-system-data-flow.md`.

## Primary Source Files

- Frontend API client: [apps/web/src/lib/axios.ts](e:/3rd%20Year/The-NextStep-Platform/apps/web/src/lib/axios.ts)
- Frontend auth state: [apps/web/src/stores/authStore.ts](e:/3rd%20Year/The-NextStep-Platform/apps/web/src/stores/authStore.ts)
- API server entry: [apps/api/src/index.ts](e:/3rd%20Year/The-NextStep-Platform/apps/api/src/index.ts)
- OpenAPI source: [apps/api/src/docs/openapi.ts](e:/3rd%20Year/The-NextStep-Platform/apps/api/src/docs/openapi.ts)

## Browser Docs

If the API server is running, the browser-facing API documentation is available at:

- `http://localhost:5000/api/docs`
- `http://localhost:5000/api/docs.json`
