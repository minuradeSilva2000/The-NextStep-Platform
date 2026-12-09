# NextStep Platform — Full Development Task List

> **Stack:** Next.js 16 (App Router) · Node.js 22 · Express 4 · PostgreSQL (Neon) · TypeScript · ESM
> **Total Estimated Time:** ~480 hours | 4 Engineers | 12 Weeks
> **Deployed:** https://the-nextstep-platform-production.up.railway.app/

---

## Progress Overview

| Phase | Description                          | Status         |
| ----- | ------------------------------------ | -------------- |
| 0     | Project Initialization               | ✅ Complete    |
| 1     | Authentication Module                | ✅ Complete    |
| 2     | User Profiles & Admin                | ✅ Complete    |
| 3     | Job Vacancy Management               | ✅ Complete    |
| 4     | Applications Module                  | ✅ Complete    |
| 5     | Quiz System                          | ✅ Complete    |
| 6     | Mock Examination System              | ✅ Complete    |
| 7     | Freelance & Payments                 | ✅ Complete    |
| 8     | Career Guidance & Appointments       | ✅ Complete    |
| 9     | CV / Resume Builder                  | ✅ Complete    |
| 10    | Event Fund Collection                | ✅ Complete    |
| 11    | Notice Management                    | ✅ Complete    |
| 12    | Complaint Tracking                   | ✅ Complete    |
| 13    | Notifications, Dashboard & Reporting | ✅ Complete    |
| 14    | Testing, Security & Optimization     | 🔄 In Progress |
| 15    | Railway Production Deployment        | ✅ Complete    |

---

## PHASE 0 — PROJECT INITIALIZATION ✅ COMPLETE

> Key notes: ESM modules throughout API, `tsx watch` for dev, `tsup` for builds, Neon DB with 44 tables confirmed.

### 0.1 Repository & Monorepo Setup ✅

- [x] Monorepo: `/apps/web`, `/apps/api`, `/packages/shared`
- [x] `.gitignore`, `.editorconfig`, `.prettierrc`, `.eslintrc.json`, `.lintstagedrc.json`
- [x] Husky v9 pre-commit hooks with lint-staged
- [x] Environment variable templates `apps/api/.env.example`

### 0.2 Backend (Express API) Initialization ✅

- [x] TypeScript + tsconfig.json (ESNext, Bundler resolution)
- [x] Dev: `tsx watch` | Build: `tsup --format esm` | Type-check: `tsc --noEmit`
- [x] Core deps: express, pg, @neondatabase/serverless, bcryptjs, jsonwebtoken, zod, cors, helmet, morgan, multer, nodemailer, dotenv, stripe, pdf-lib, swagger-ui-express
- [x] Project structure: config/, middlewares/, modules/, utils/, index.ts
- [x] Neon PostgreSQL pool with SSL, max:10, startup connectivity test
- [x] Global error handler (AppError + 4-param handler)
- [x] Morgan request logger, CORS, Helmet, cookie-parser
- [x] Health check: `GET /api/health`
- [x] Swagger UI at `/api/docs`, spec at `/api/docs.json`

### 0.3 Frontend (Next.js 16) Initialization ✅

- [x] Next.js 16 + React 19 + TypeScript + Tailwind v4 + App Router + src/ dir
- [x] Deps: axios, @tanstack/react-query, zustand, react-hook-form, zod, @hookform/resolvers, react-hot-toast, lucide-react, date-fns, recharts
- [x] Axios instance with JWT interceptors + refresh on 401
- [x] React Query client (staleTime 5min, retry 1)
- [x] Zustand authStore with localStorage persistence
- [x] Next.js middleware with role-based route protection

### 0.4 Database Setup — Neon PostgreSQL ✅

- [x] Neon project (ap-southeast-1), 44 tables confirmed
- [x] DATABASE_URL (pooled) + DATABASE_URL_UNPOOLED (direct) configured
- [x] Schema applied, seed data verified (admin@nextstep.lk, job_categories)
- [x] `db:migrate`, `db:seed`, `db:clean` scripts

---

## PHASE 1 — AUTHENTICATION MODULE ✅ COMPLETE

### 1.1 Backend — Auth APIs ✅

- [x] POST /api/auth/register — Zod validate, bcrypt hash, create user + role profile, send OTP email
- [x] POST /api/auth/login — Verify creds, JWT access (15min) + refresh (7d), store refresh in DB
- [x] POST /api/auth/logout — Revoke refresh token
- [x] POST /api/auth/refresh — Validate refresh, issue new access token
- [x] POST /api/auth/verify-email — OTP validation, set email_verified=true
- [x] POST /api/auth/forgot-password — Generate OTP, send email
- [x] POST /api/auth/reset-password — Validate OTP, update password hash
- [x] POST /api/auth/change-password — Authenticated, verify old password
- [x] GET /api/auth/me — Return current user + role profile
- [x] authMiddleware, rbacMiddleware, validateMiddleware
- [x] Nodemailer HTML email templates (verify, OTP reset)
- [x] Rate limiting on auth endpoints (5/15min), account lock after 5 fails

### 1.2 Frontend — Auth Pages ✅

- [x] /register — Multi-step form (role → credentials → profile)
- [x] /login — Email/password, JWT stored in memory + refresh cookie
- [x] /forgot-password — Email → OTP → new password flow
- [x] /verify-email — OTP verification screen
- [x] Next.js middleware route guard + role-based redirects
- [x] useAuth hook, Axios token refresh interceptor

---

## PHASE 2 — USER PROFILES & ADMIN ✅ COMPLETE

### 2.1 Backend — Profile APIs ✅

- [x] GET/PUT /api/student/profile
- [x] GET/PUT /api/company/profile
- [x] GET/PUT /api/consultant/profile
- [x] GET/PUT /api/admin/profile + /admin/profile/details
- [x] POST /api/upload/avatar — Multer, MIME validation, 10MB limit
- [x] DELETE /profile — Delete own account
- [x] GET /api/admin/users — List all users (role/status/search filters)
- [x] GET /api/admin/users/:id — User detail + audit timeline
- [x] PATCH /api/admin/users/:id/activate|lock|archive
- [x] GET /api/admin/users/export — CSV export
- [x] GET /api/admin/companies/pending — Pending company verification queue
- [x] PATCH /api/admin/companies/:id/verify|reject
- [x] GET /api/admin/stats, GET /api/admin/list

### 2.2 Frontend — Profile Pages ✅

- [x] /student/profile — Avatar, personal info, skills multi-select, social links
- [x] /company/profile — Company info, logo uploader, verification badge
- [x] /consultant/profile — Bio, specializations, qualifications, rate
- [x] /admin/users — DataTable with filters, role badges, status toggles, CSV export
- [x] /admin/users/[id] — User detail + audit timeline
- [x] /admin/companies/pending — Verification queue with document viewer

---

## PHASE 3 — JOB VACANCY MANAGEMENT ✅ COMPLETE

### 3.1 Backend — Job APIs ✅

- [x] GET /api/jobs — Public, search/filter/pagination
- [x] GET /api/jobs/:id — Public, increments views_count
- [x] POST /api/jobs — Company: create (status=pending_approval)
- [x] PUT /api/jobs/:id — Company: edit (draft/rejected only)
- [x] PATCH /api/jobs/:id/close
- [x] GET /api/jobs/company/list — Company's own jobs
- [x] POST /api/jobs/upload/poster — Job poster image upload
- [x] GET /api/jobs/admin/pending — Jobs awaiting approval
- [x] GET /api/jobs/admin/all — All jobs with filters
- [x] PATCH /api/jobs/admin/:id/approve|reject

### 3.2 Frontend — Job Pages ✅

- [x] /jobs — Public job board: search, filters sidebar, cards, pagination
- [x] /jobs/[id] — Job detail: company info, requirements, Apply button
- [x] /company/jobs — Company job management table
- [x] /company/jobs/new — Multi-section job post form
- [ ] /company/jobs/[id]/edit — Edit job form _(pending)_
- [x] /admin/jobs/pending — Approval queue with approve/reject modal
- [x] Job card component with bookmark, advanced URL-based filters

---

## PHASE 4 — APPLICATIONS MODULE ✅ COMPLETE

### 4.1 Backend ✅

- [x] POST /api/jobs/:id/apply — CV attach, cover letter, deadline/duplicate check
- [x] GET /api/applications — Student: own applications + status timeline
- [x] GET /api/applications/:id — Application detail
- [x] GET /api/jobs/:id/applications — Company: all applicants for job
- [x] PATCH /api/applications/:id/status — Company: shortlist/interview/hire/reject
- [x] Status history auto-logged on every change

### 4.2 Frontend ✅

- [x] /student/applications — Application list with status timeline
- [x] Apply modal on job detail (CV select + cover letter)
- [x] /company/jobs/[id]/applicants — Applicant table, CV preview drawer, bulk actions
- [x] CV Preview Drawer (PDF embed), status badge component

---

## PHASE 5 — QUIZ SYSTEM ✅ COMPLETE

### 5.1 Backend ✅

- [x] GET /api/jobs/:id/quiz, POST /api/jobs/:id/quiz
- [x] POST /api/quiz/:id/questions, PUT/DELETE /api/quiz/:id/questions/:qid
- [x] GET /api/quiz/:id — Student: get quiz to attempt
- [x] POST /api/quiz/:id/attempt — Start attempt
- [x] POST /api/quiz/attempt/:id/submit — Auto-grade MCQ/TF/Short Answer
- [x] GET /api/quiz/:id/attempts — View attempt history + scores

### 5.2 Frontend ✅

- [x] /company/jobs/[id]/quiz — Question builder (MCQ/TF/Short Answer)
- [x] /student/quiz/[id] — Countdown timer, question nav, auto-submit
- [x] Quiz result screen with score + pass/fail indicator

---

## PHASE 6 — MOCK EXAMINATION SYSTEM ✅ COMPLETE

### 6.1 Backend ✅

- [x] POST /api/jobs/:id/exam, POST /api/exam/:id/questions
- [x] POST /api/exam/:id/schedule — Schedule exam window
- [x] POST /api/exam/:id/attempt — Single active attempt enforcement
- [x] POST /api/exam/attempt/:id/submit — Auto-calculate score
- [x] POST /api/exam/attempt/:id/violations — Log tab switch / focus loss
- [x] GET /api/exam/:id/results — Ranked leaderboard
- [x] POST /api/exam/:id/shortlist — Auto-shortlist top N candidates

### 6.2 Frontend ✅

- [x] /company/jobs/[id]/exam/builder — Exam setup form
- [x] /student/exam/[id] — Full-screen interface: Fullscreen API, tab-switch logging, copy/paste block, auto-submit on timeout
- [x] /company/jobs/[id]/exam/results — Ranked results + shortlist action

---

## PHASE 7 — FREELANCE HIRING & PAYMENTS ✅ COMPLETE

### 7.1 Backend ✅

- [x] GET/POST /api/freelance — List open projects / post new
- [x] PUT /api/freelance/:id — Edit project
- [x] POST /api/freelance/:id/bid — Student bid
- [x] GET /api/freelance/:id/bids — View bids
- [x] PATCH /api/freelance/:id/bids/:bidId/accept|reject
- [x] POST/GET /api/freelance/:id/agreement — Work agreement
- [x] PATCH /api/freelance/:id/agreement/sign
- [x] GET/POST /api/freelance/:id/milestones
- [x] PATCH /api/milestones/:id/submit — Student submission
- [x] PATCH /api/milestones/:id/approve — Company approval + payment trigger
- [x] POST /api/payments/create-intent — Stripe payment intent
- [x] POST /api/payments/webhook — Stripe webhook handler

### 7.2 Frontend ✅

- [x] /freelance — Browse projects with filters
- [x] /freelance/[id] — Project detail + bid drawer
- [x] /company/freelance/new — Post project + milestone builder
- [x] /company/freelance/[id]/bids — Bid review table
- [x] /company/freelance/[id]/agreement — Digital agreement + signature
- [x] /freelance/[id]/milestones — Milestone timeline
- [x] Payment modal, payment history table

---

## PHASE 8 — CAREER GUIDANCE & APPOINTMENTS ✅ COMPLETE

### 8.1 Backend ✅

- [x] GET /api/consultants — List consultants
- [x] GET /api/consultants/:id + /api/consultants/:id/availability
- [x] POST /api/appointments — Student: book
- [x] GET /api/appointments — Student/Consultant: own list
- [x] PATCH /api/appointments/:id/confirm|cancel
- [x] POST /api/appointments/:id/feedback — Rating + review
- [x] PUT /api/consultant/availability — Weekly slots
- [x] POST /api/consultant/blocked-dates

### 8.2 Frontend ✅

- [x] /consultants — Directory with specializations, rating, price
- [x] /consultants/[id] — Profile + booking calendar
- [x] /student/appointments — Upcoming + past
- [x] /consultant/appointments — Schedule view
- [x] /consultant/availability — Weekly grid management
- [x] Post-session feedback modal with star rating

---

## PHASE 9 — CV / RESUME BUILDER ✅ COMPLETE

### 9.1 Backend ✅

- [x] GET/POST /api/cv, GET/PUT/DELETE /api/cv/:id
- [x] PATCH /api/cv/:id/primary, POST /api/cv/:id/export (PDF via pdf-lib)
- [x] CV sections CRUD: education, experience, skills, projects, certifications

### 9.2 Frontend ✅

- [x] /student/cv — CV list with template preview
- [x] /student/cv/[id]/edit — Multi-section editor with live preview
- [x] 5 template switcher, PDF export button
- [x] "Attach to Application" integration

---

## PHASE 10 — EVENT FUND COLLECTION ✅ COMPLETE

### 10.1 Backend ✅

- [x] GET/POST/PUT /api/campaigns, PATCH /api/campaigns/:id/publish
- [x] POST /api/campaigns/:id/items, POST /api/campaigns/:id/contribute
- [x] PATCH /api/contributions/:id/verify, GET /api/campaigns/:id/report
- [x] GET /api/admin/campaigns + detail + contributions

### 10.2 Frontend ✅

- [x] /events — Campaign listing with progress bars
- [x] /events/[id] — Item catalog, contribution form, real-time progress
- [x] /admin/campaigns — Management dashboard
- [x] /admin/campaigns/[id]/contributions — Verify actions, CSV/PDF export
- [x] /student/campaign-orders — Student contribution history

---

## PHASE 11 — NOTICE MANAGEMENT ✅ COMPLETE

### 11.1 Backend ✅

- [x] GET /api/notices — Role-targeted feed
- [x] POST/PUT/DELETE/PATCH /api/notices — Admin CRUD + publish/schedule
- [x] POST /api/notices/:id/read — Mark read (upsert notice_reads)
- [x] GET /api/admin/notices/analytics — Read rates per notice
- [x] Background cron job for scheduled notice publishing

### 11.2 Frontend ✅

- [x] Notice bell icon in Navbar with unread badge
- [x] /notices — Full notices page with priority badges
- [x] /admin/notices — Management table
- [x] /admin/notices/new — Rich text editor, role targeting, scheduling

---

## PHASE 12 — COMPLAINT TRACKING ✅ COMPLETE

### 12.1 Backend ✅

- [x] POST /api/complaints — Submit, auto-generate tracking_id (CMP-YYYY-NNNNN)
- [x] GET /api/complaints — Role-filtered list
- [x] GET /api/complaints/:trackingId — Detail + timeline
- [x] POST /api/complaints/:id/messages — Message thread
- [x] PATCH /api/complaints/:id/status|assign|resolve — Admin actions

### 12.2 Frontend ✅

- [x] /complaints/new — Submission form (category, subject, description)
- [x] /complaints — Student: own list with status badges
- [x] /complaints/[trackingId] — Detail + message thread
- [x] /admin/complaints — Queue with priority/status filters
- [x] /admin/complaints/[trackingId] — Resolution form

---

## PHASE 13 — NOTIFICATIONS, DASHBOARD & REPORTING ✅ COMPLETE

### 13.1 Notification System ✅

- [x] Notification service with SSE client registry (Map<userId, Set<Response>>)
- [x] Hooks into: job approve/reject, application status, payment, appointment confirm, complaint update
- [x] GET /api/notifications — Paginated + unread_count in meta
- [x] PATCH /api/notifications/:id/read + /read-all
- [x] GET /api/notifications/stream — SSE with JWT fallback, 25s heartbeat

### 13.2 Analytics APIs ✅

- [x] GET /api/admin/analytics — Platform KPIs, users_by_role, revenue, recent_activity
- [x] GET /api/company/analytics — jobs, views, applications, hires, hire_rate, funnel
- [x] GET /api/student/analytics — applications, quiz score, appointments, recommended jobs
- [x] GET /api/consultant/analytics — rating, sessions, earnings, upcoming appointments

### 13.3 Dashboard Frontend ✅

- [x] /admin — 5 KPI cards, role pie chart, pipeline bar chart, activity feed
- [x] /company — 5 KPI cards, application funnel chart, top jobs, recent applications
- [x] /student — 4 KPI cards, status bar chart, recent applications, recommended jobs
- [x] /consultant — 5 KPI cards, upcoming appointments list

### 13.4 Notification Integration ✅

- [x] Header.tsx: real-time bell with unread badge (99+ cap), mark read, link to /notifications
- [x] Sidebar.tsx: /notifications route for all 4 role menus
- [x] /notifications — Paginated full page with "Mark all as read"
- [x] useNotifications + useNotificationStream hooks, useAnalytics hooks

---

## PHASE 14 — TESTING, SECURITY & OPTIMIZATION 🔄 IN PROGRESS

### 14.1 Backend Testing

- [ ] Unit tests for all service functions (Jest)
- [ ] Integration tests for all API routes (Supertest)
- [ ] Test auth: JWT expiry, refresh flow, role enforcement
- [ ] Test edge cases: duplicate applications, exam violations, payment webhook retries

### 14.2 Security Hardening

- [ ] Rate limiting on all public endpoints (express-rate-limit): 100/min general
- [ ] Input sanitization for HTML content
- [ ] HTTPS enforcement in production (Railway handles via proxy)
- [ ] Secure JWT: verify RS256 option, short expiry confirmed ✅
- [ ] CORS restricted to Railway frontend domain — **update FRONTEND_URL in Railway env**

### 14.3 Performance

- [ ] Cursor-based pagination for notification streams
- [ ] Verify Neon connection pool max:10 in production ✅ (configured)
- [ ] Image optimization: compress uploaded avatars/logos (sharp)
- [ ] Next.js: enable ISR for job listings page
- [ ] EXPLAIN ANALYZE on slow queries

### 14.4 Minor Frontend Gaps

- [ ] /company/jobs/[id]/edit — Edit job form _(only remaining frontend page)_
- [ ] CV builder: drag-to-reorder sections
- [ ] Toast notifications for all form submissions (audit completeness)

---

## PHASE 15 — RAILWAY PRODUCTION DEPLOYMENT ✅ COMPLETE

> Project successfully deployed to Railway platform.
> Live URL: **https://the-nextstep-platform-production.up.railway.app/**

### 15.1 Frontend Deployment (Railway — Next.js) ✅

- [x] Next.js app deployed to Railway service
- [x] `NEXT_PUBLIC_API_URL` set to production API URL in Railway environment
- [x] `NEXT_PUBLIC_APP_NAME=NextStep` configured
- [x] Production build: `next build` + `next start`

### 15.2 Backend Deployment (Railway — Node.js) ✅

- [x] Express API deployed to Railway service
- [x] Production build: `tsup` compiles to `dist/index.js`
- [x] Start command: `node dist/index.js`
- [x] `DATABASE_URL` (pooled Neon) set in Railway environment
- [x] `JWT_SECRET`, `JWT_REFRESH_SECRET` set in Railway environment
- [x] `NODE_ENV=production` set
- [x] `FRONTEND_URL` set to Railway frontend domain
- [x] SMTP credentials configured for email service
- [x] Port assigned dynamically via Railway `$PORT` variable

### 15.3 Remaining Deployment Tasks

- [ ] Set `STRIPE_SECRET_KEY` + `STRIPE_WEBHOOK_SECRET` in Railway env (payment module)
- [ ] Configure Stripe webhook URL to point to Railway API endpoint
- [ ] Setup custom domain (if required)
- [ ] Enable Railway health check pointing to `/api/health`
- [ ] Configure Railway restart policy (on failure)
- [ ] Database backup strategy (daily pg_dump from Neon console)
- [ ] Setup Winston logging with log rotation for production API
- [ ] Monitor error rates via Railway logs dashboard

---

## DELIVERABLES CHECKLIST

| #   | Deliverable                                           | Status      |
| --- | ----------------------------------------------------- | ----------- |
| 1   | Database schema (44 tables, seed data)                | ✅ Done     |
| 2   | Monorepo scaffold (api + web + shared)                | ✅ Done     |
| 3   | Express API foundation (ESM, middlewares, health)     | ✅ Done     |
| 4   | Next.js 16 frontend (App Router, Tailwind v4, stores) | ✅ Done     |
| 5   | Express API (15 modules, ~110 endpoints)              | ✅ Done     |
| 6   | Next.js frontend (4 role dashboards, all pages)       | ✅ 95% Done |
| 7   | JWT Auth with RBAC                                    | ✅ Done     |
| 8   | Email service (Nodemailer + Gmail SMTP)               | ✅ Done     |
| 9   | File upload service (Multer)                          | ✅ Done     |
| 10  | PDF export (CV Builder via pdf-lib)                   | ✅ Done     |
| 11  | Payment gateway (Stripe)                              | ✅ Done     |
| 12  | Real-time notifications (SSE)                         | ✅ Done     |
| 13  | Anti-cheat exam system                                | ✅ Done     |
| 14  | Swagger / OpenAPI docs                                | ✅ Done     |
| 15  | Railway Production Deployment                         | ✅ Done     |
| 16  | Backend unit + integration tests                      | ⬜ Pending  |
| 17  | Stripe webhooks configured in production              | ⬜ Pending  |
| 18  | Custom domain + SSL                                   | ⬜ Optional |
