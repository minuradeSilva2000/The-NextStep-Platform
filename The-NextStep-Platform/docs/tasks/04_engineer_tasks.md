# NextStep — Engineer Task Assignments

> 4 Engineers | 12 Weeks | ~480 Total Hours

---

## Team Overview

| Engineer       | Role Focus    | Modules Owned                                       | Est. Hours |
| -------------- | ------------- | --------------------------------------------------- | ---------- |
| **Engineer 1** | Backend Lead  | Auth, Users, Jobs, Applications, Notifications      | 120h       |
| **Engineer 2** | Backend Dev   | Quiz, Exams, Freelance, Payments                    | 120h       |
| **Engineer 3** | Frontend Lead | Auth UI, Job Board, Dashboards, CV Builder          | 120h       |
| **Engineer 4** | Frontend Dev  | Appointments, Campaigns, Notices, Complaints, Admin | 120h       |

> **Note:** Each engineer works across both backend and frontend for their owned modules. Engineer 1 & 2 own backend-heavy modules; Engineer 3 & 4 own frontend-heavy modules. All engineers collaborate on shared infrastructure during Week 1.

---

---

# 👨‍💻 ENGINEER 1 — Backend Lead

**Focus:** Core infrastructure, authentication, job management, applications, notifications

---

## Week 1 — Project Setup & Infrastructure (Shared)

- [ ] Initialize monorepo structure (both `/apps/api` and `/apps/web` scaffolding)
- [ ] Setup `docker-compose.yml` with PostgreSQL + Redis services
- [ ] Configure TypeScript, ESLint, Prettier for API app
- [ ] Run database schema script, verify all tables and indexes
- [ ] Create DB config (`src/config/db.ts`) — `pg.Pool` with env vars
- [ ] Create global error handler middleware (`src/middlewares/errorHandler.ts`)
- [ ] Create `successResponse` / `errorResponse` utility functions
- [ ] Write `GET /api/health` endpoint
- [ ] Setup Morgan request logger
- [ ] Helmet security headers configuration
- [ ] Write pagination utility (`src/utils/pagination.ts`)
- [ ] Setup Nodemailer transport + HTML email templates (verify, OTP, welcome)
- [ ] Create GitHub Actions CI workflow (lint + typecheck)
- [ ] Write environment variable validation on startup

## Week 2 — Authentication Module

- [ ] Create `src/modules/auth/` — routes, controller, service, schema
- [ ] **POST /api/auth/register**
  - [ ] Zod schema: email, password (min 8, uppercase, special char), role, name
  - [ ] Check email uniqueness
  - [ ] Hash password with bcryptjs (rounds=12)
  - [ ] Create user record in `users` table
  - [ ] Create role-specific profile (student_profiles / company_profiles / etc.)
  - [ ] Generate 6-digit OTP, store hashed + expires_at
  - [ ] Send verification email
  - [ ] Return user object (no password)
- [ ] **POST /api/auth/login**
  - [ ] Validate email + password
  - [ ] Check account status (locked, archived)
  - [ ] Increment login_attempts on failure, lock after 5 failed
  - [ ] Issue JWT access token (15min, RS256 or HS256)
  - [ ] Issue refresh token (UUID, store in refresh_tokens, 7d expiry)
  - [ ] Return both tokens + user profile
- [ ] **POST /api/auth/logout** — revoke refresh token
- [ ] **POST /api/auth/refresh** — validate refresh token, issue new access token
- [ ] **POST /api/auth/verify-email** — verify OTP, set email_verified=true
- [ ] **POST /api/auth/forgot-password** — generate OTP, send email
- [ ] **POST /api/auth/reset-password** — verify OTP, update password hash
- [ ] **POST /api/auth/change-password** — verify old password, update
- [ ] **GET /api/auth/me** — return current user with profile
- [ ] Write `authenticate` middleware — parse Bearer JWT, attach `req.user`
- [ ] Write `rbac(roles[])` middleware
- [ ] Write `validate(schema)` middleware (Zod)
- [ ] Write Multer upload middleware (`src/middlewares/upload.ts`)
- [ ] Write `POST /api/upload/avatar` — file upload handler

## Week 3 — User Profiles & Admin User Management

- [ ] Create `src/modules/users/` module
- [ ] **GET /api/student/profile** + **PUT /api/student/profile**
- [ ] **GET /api/company/profile** + **PUT /api/company/profile**
- [ ] **GET /api/consultant/profile** + **PUT /api/consultant/profile**
- [ ] **GET /api/admin/profile** + **PUT /api/admin/profile**
- [ ] Admin APIs:
  - [ ] **GET /api/admin/users** — with role/status/search filters + pagination
  - [ ] **GET /api/admin/users/:id** — with audit_logs timeline
  - [ ] **PATCH /api/admin/users/:id/activate|lock|archive**
  - [ ] **GET /api/admin/users/export** — stream CSV response
  - [ ] **GET /api/admin/companies/pending** — list unverified companies
  - [ ] **PATCH /api/admin/companies/:id/verify|reject**
- [ ] Write `createAuditLog()` utility and call it on all admin actions

## Week 4 — Job Vacancy Module

- [ ] Create `src/modules/jobs/` module
- [ ] **GET /api/jobs** — search, filter (category, type, salary, skills, location), paginate
- [ ] **GET /api/jobs/:id** — increment views_count
- [ ] **POST /api/jobs** — company creates job (status=pending_approval)
- [ ] **PUT /api/jobs/:id** — company edits job (guard: must own job)
- [ ] **PATCH /api/jobs/:id/close** — company closes job
- [ ] **GET /api/company/jobs** — company's own jobs with status filter
- [ ] **GET /api/admin/jobs/pending** — admin approval queue
- [ ] **PATCH /api/admin/jobs/:id/approve** — approve → active, send notification to company
- [ ] **PATCH /api/admin/jobs/:id/reject** — reject with reason
- [ ] **GET /api/admin/jobs** — full admin job list
- [ ] Trigger notification to company on approve/reject

## Week 5 — Applications Module

- [ ] Create `src/modules/applications/` module
- [ ] **POST /api/jobs/:id/apply** — guard: active job, deadline not passed, no duplicate
- [ ] **GET /api/applications** — student's own applications with status timeline
- [ ] **GET /api/jobs/:id/applications** — company view: applicant list for a job
- [ ] **PATCH /api/applications/:id/status** — company: update status, log to history
- [ ] **GET /api/applications/:id/cv** — return CV data / presigned URL for PDF
- [ ] Auto-log to `application_status_history` on every status change
- [ ] Send notification to student on status update

## Week 9-10 — Notifications & Analytics

- [ ] Create `src/modules/notifications/` module
- [ ] `createNotification(userId, title, message, type, entityId)` utility
- [ ] **GET /api/notifications** — paginated, unread first
- [ ] **PATCH /api/notifications/read-all**
- [ ] **PATCH /api/notifications/:id/read**
- [ ] Setup Server-Sent Events (SSE) endpoint for real-time: `GET /api/notifications/stream`
- [ ] **GET /api/admin/analytics** — platform KPIs
- [ ] **GET /api/company/analytics** — company-specific stats
- [ ] **GET /api/student/analytics** — student activity stats

## Week 11 — Testing & Security (Backend)

- [ ] Write Jest unit tests for auth service (login, register, OTP)
- [ ] Write Supertest integration tests for jobs and applications routes
- [ ] Setup express-rate-limit (auth: 5/15min, api: 100/min)
- [ ] Verify all SQL uses parameterized queries (no injection risk)
- [ ] Security audit: review CORS, Helmet, sensitive data in responses

---

---

# 👨‍💻 ENGINEER 2 — Backend Developer

**Focus:** Quiz, Mock Exams, Freelance/Payments, Career Guidance, CV Builder backend

---

## Week 1 — Setup Participation (Shared)

- [ ] Setup `/apps/api` dependencies alongside Engineer 1
- [ ] Review and understand DB schema for assigned modules
- [ ] Configure local development environment

## Week 5 — Quiz System

- [ ] Create `src/modules/quiz/` module
- [ ] **POST /api/jobs/:id/quiz** — company creates quiz with settings
- [ ] **GET /api/quiz/:id** — student fetches quiz (without answers)
- [ ] **POST /api/quiz/:id/questions** — add question (MCQ/TF/short_answer + options)
- [ ] **PUT /api/quiz/:id/questions/:qid** — edit question
- [ ] **DELETE /api/quiz/:id/questions/:qid** — remove question
- [ ] **POST /api/quiz/:id/attempt** — start attempt (check max_attempts, record started_at)
- [ ] **POST /api/quiz/:id/submit** — submit answers, auto-grade MCQ/TF, calculate score, is_passed
- [ ] **GET /api/quiz/:id/attempts** — student attempt history

## Week 6 — Mock Examination System

- [ ] Create `src/modules/exams/` module
- [ ] **POST /api/jobs/:id/exam** — create exam with anti-cheat settings
- [ ] **POST /api/exam/:id/questions** — bulk insert exam questions
- [ ] **PATCH /api/exam/:id/schedule** — set starts_at / ends_at
- [ ] **POST /api/exam/:id/attempt** — start attempt (enforce: not already active, within time window)
- [ ] **POST /api/exam/:id/submit** — grade all questions, save rank
- [ ] **POST /api/exam/:id/violations** — log anti-cheat event (tab_switch, focus_loss, paste)
- [ ] **GET /api/exam/:id/results** — ranked leaderboard (company view)
- [ ] **POST /api/exam/:id/shortlist** — update top N applications to shortlisted status
- [ ] Score calculation + ranking algorithm (handle ties with timestamp tiebreak)
- [ ] Trigger disqualification after tab_switch_limit violations

## Week 7 — Freelance Hiring

- [ ] Create `src/modules/freelance/` module
- [ ] **GET /api/freelance** — list open projects with skills/budget filter
- [ ] **GET /api/freelance/:id** — project detail with milestones
- [ ] **POST /api/freelance** — company posts project
- [ ] **PUT /api/freelance/:id** — company edits (if status=open)
- [ ] **POST /api/freelance/:id/bid** — student bids (guard: one bid per project)
- [ ] **GET /api/freelance/:id/bids** — company views all bids for project
- [ ] **PATCH /api/freelance/:id/bids/:bid_id/accept** — accept bid, assign student, update project status
- [ ] **POST /api/freelance/:id/agreement** — generate work_agreement from bid accepted data
- [ ] **PATCH /api/freelance/:id/agreement/sign** — student/company sign (set signed_at fields)
- [ ] **GET /api/freelance/:id/milestones** — list all milestones
- [ ] **POST /api/freelance/:id/milestones** — add milestone
- [ ] **PATCH /api/milestones/:id/submit** — student marks as submitted
- [ ] **PATCH /api/milestones/:id/approve** — company approves, trigger payment

## Week 8 — Payments

- [ ] Create `src/modules/payments/` module
- [ ] **POST /api/payments/initiate** — create payment record, initiate Stripe/PayHere session
- [ ] **POST /api/payments/webhook** — gateway callback, verify signature, update payment status
- [ ] **GET /api/payments** — paginated payment history for current user
- [ ] Integrate Stripe (or PayHere for LK): SDK setup, session creation, webhook handler
- [ ] Auto-release payment to student on milestone approval
- [ ] Write payment receipt email template

## Week 8 — Career Guidance Appointments

- [ ] Create `src/modules/appointments/` module
- [ ] **GET /api/consultants** — list available consultants with avg_rating
- [ ] **GET /api/consultants/:id** — detail + reviews
- [ ] **GET /api/consultants/:id/availability** — compute available slots from weekly schedule + blocked dates
- [ ] **POST /api/appointments** — student books slot (check availability, no double-booking)
- [ ] **GET /api/appointments** — student/consultant own appointments
- [ ] **PATCH /api/appointments/:id/confirm** — consultant confirms
- [ ] **PATCH /api/appointments/:id/cancel** — cancel with reason
- [ ] **POST /api/appointments/:id/feedback** — submit rating + comment, update consultant avg_rating
- [ ] **PUT /api/consultant/availability** — save weekly schedule
- [ ] **POST /api/consultant/blocked-dates** — block specific dates

## Week 9 — CV Builder Backend

- [x] Create `src/modules/cv/` module
- [x] **GET /api/cv** — student's CV list
- [x] **POST /api/cv** — create CV (save `data` as JSONB)
- [x] **GET /api/cv/:id** — full CV data
- [x] **PUT /api/cv/:id** — full update of CV data
- [x] **DELETE /api/cv/:id**
- [x] **PATCH /api/cv/:id/primary** — unset all others, set this as primary
- [x] **POST /api/cv/:id/export** — generate PDF using Puppeteer (render template HTML → PDF), upload to storage, return URL
- [x] CV section sub-routes (education, experience, skills, projects, certifications CRUD)

## Week 11 — Testing (Backend)

- [ ] Write unit tests for quiz grading algorithm
- [ ] Write unit tests for exam ranking + shortlist logic
- [ ] Write unit tests for availability slot computation
- [ ] Integration tests for freelance bid + agreement + milestone flow
- [ ] Integration test for payment webhook handler (mock gateway)

---

---

# 👩‍💻 ENGINEER 3 — Frontend Lead

**Focus:** Auth UI, Job Board, Student & Company Dashboards, CV Builder frontend

---

## Week 1 — Frontend Setup (Shared with Engineer 4)

- [ ] Initialize Next.js 14 with App Router + TypeScript + Tailwind
- [ ] Install all frontend dependencies
- [ ] Create global Axios instance with JWT interceptors (`src/lib/axios.ts`)
- [ ] Setup React Query client with error/loading defaults
- [ ] Create Zustand `authStore` (user, token, setUser, logout)
- [ ] Create `DashboardLayout` component with Sidebar + Navbar
- [ ] Build Sidebar component (collapsible, role-specific nav items)
- [ ] Build Navbar component (user avatar, notifications bell placeholder, logout)
- [ ] Setup Next.js route protection middleware (`src/middleware.ts`)
- [ ] Create shared UI components: `Button`, `Input`, `Modal`, `Badge`, `Spinner`, `Card`, `DataTable`
- [ ] Setup `react-hot-toast` provider in root layout

## Week 2 — Auth Pages

- [ ] `/register` — Multi-step form:
  - [ ] Step 1: Role selection (Student/Company/Consultant) with visual cards
  - [ ] Step 2: Email + Password with strength indicator
  - [ ] Step 3: Profile basics (name, phone) — fields differ by role
  - [ ] Progress indicator between steps
  - [ ] Submit → call register API → redirect to verify-email
- [ ] `/login` — Email + password form, "Remember me", forgot password link
  - [ ] On success: store access token, redirect to role-specific dashboard
- [ ] `/forgot-password` — Email → OTP input → new password flow (3 steps)
- [ ] `/verify-email` — 6-digit OTP input with resend timer
- [ ] Auth loading skeleton (prevent flash before redirect)
- [ ] `useAuth` custom hook

## Week 3 — User Profile Pages

- [ ] `/student/profile` — Edit form: avatar uploader, skills multi-select, social links, GPA, graduation year
- [ ] `/company/profile` — Company info form, logo uploader, verification badge display
- [ ] Avatar upload component (crop + preview before upload)
- [ ] Skills multi-select component (tag input with suggestions)
- [ ] Profile completion progress indicator

## Week 3-4 — Public Job Board

- [ ] `/jobs` — Full job listing page:
  - [ ] Search bar (debounced, updates URL query params)
  - [ ] Filters sidebar: job type checkboxes, salary range slider, skills select, location
  - [ ] Job card grid with company logo, title, type badge, salary, deadline
  - [ ] Grid/list view toggle
  - [ ] Pagination component
  - [ ] URL-based filter state (shareable links)
- [ ] `/jobs/[id]` — Job detail page:
  - [ ] Company header with logo + verification badge
  - [ ] Full description with formatted sections
  - [ ] Requirements and skills tags
  - [ ] Apply button (opens modal for authenticated students)
  - [ ] Apply modal: CV select dropdown + cover letter textarea
  - [ ] Related jobs sidebar
- [ ] Job card component (reusable across all pages)
- [ ] Save/bookmark job button (local state)

## Week 4-5 — Company Dashboard & Job Management

- [ ] `/company/dashboard` — KPI cards (total jobs, active, total applicants, hired), recent activity
- [ ] `/company/jobs` — Company's jobs table with status filters, edit/close actions
- [ ] `/company/jobs/new` — Multi-section job creation form:
  - [ ] Basic info (title, type, location, description)
  - [ ] Requirements & responsibilities (rich text)
  - [ ] Salary range + skills
  - [ ] Options: enable quiz, enable mock exam
  - [ ] Preview before publish
- [ ] `/company/jobs/[id]/edit` — Same form with prefilled data
- [ ] `/company/jobs/[id]/applicants` — Applicants DataTable:
  - [ ] Status filter tabs (Submitted, Quiz, Shortlisted, Interview, Hired, Rejected)
  - [ ] CV Preview Drawer (PDF embed)
  - [ ] Status update dropdown per applicant
  - [ ] Export applicants CSV button
- [ ] `/student/dashboard` — Applications count by status, recommended jobs, upcoming appointments
- [ ] `/student/applications` — Application list with status timeline steps
- [ ] Application status timeline component (step indicator)

## Week 8 — CV Builder Frontend

- [x] `/student/cv` — CV dashboard: list cards with template thumbnail, primary badge, create new button
- [x] `/student/cv/[id]/edit` — Full CV editor (split-pane: edit left, preview right):
  - [x] Personal info section
  - [x] Education section: add/remove/reorder entries
  - [x] Work experience section
  - [x] Skills section: tag input with proficiency level selector
  - [x] Projects section
  - [x] Certifications section
  - [ ] Drag-and-drop reordering for sections
- [x] 5 CV template preview cards (Classic, Modern, Minimal, Executive, Creative)
- [x] Real-time preview rendering
- [x] PDF Export button with loading state
- [x] "Set as Primary" action
- [x] Integration: CV select in job application modal

## Week 10 — Quiz Take Interface (Frontend)

- [ ] `/student/quiz/[id]` — Quiz UI:
  - [ ] Question navigation sidebar (numbered, answered/unanswered state)
  - [ ] Countdown timer with warning at 5 minutes
  - [ ] MCQ, True/False, Short Answer renderers
  - [ ] Auto-save answers to local state
  - [ ] Submit confirmation modal
  - [ ] Auto-submit on timer expiry
- [ ] Quiz result screen (score, pass/fail, question breakdown)
- [ ] `/company/jobs/[id]/quiz/builder` — Quiz builder:
  - [ ] Question list with drag-to-reorder
  - [ ] Question type selector (MCQ/TF/Short Answer)
  - [ ] MCQ: options builder with "mark correct" toggle
  - [ ] Edit/delete question actions
  - [ ] Quiz settings form (time limit, passing score, attempts)

## Week 11 — Polish & Testing (Frontend)

- [ ] Loading skeletons for all data-fetching pages
- [ ] Empty states for all list pages
- [ ] Error boundary components
- [ ] Mobile responsiveness audit (all pages)
- [ ] Keyboard accessibility audit (forms, modals)
- [ ] React Query cache optimization
- [ ] Final cross-browser testing

---

---

# 👩‍💻 ENGINEER 4 — Frontend Developer

**Focus:** Appointments, Campaigns, Notices, Complaints, Admin Dashboard, Exam UI

---

## Week 1 — Setup Participation (Shared with Engineer 3)

- [ ] Install dependencies alongside Engineer 3
- [ ] Build `Badge`, `Select`, `DatePicker`, `Textarea` UI components
- [ ] Build `Table` / `DataTable` component with sort/filter support
- [ ] Build `Drawer` / side panel component
- [ ] Build `ConfirmModal` component
- [ ] Build `FileUpload` component (drag-drop area, preview)
- [ ] Build `RichTextEditor` wrapper (simple textarea or Quill-lite)
- [ ] Build `Toast` notification integration (react-hot-toast)

## Week 3 — Admin Dashboard & User Management

- [ ] `/admin/dashboard` — KPI cards + recharts charts:
  - [ ] Users by role (pie chart)
  - [ ] Jobs posted over time (line chart)
  - [ ] Applications by status (bar chart)
  - [ ] Recent activity feed
- [ ] `/admin/users` — Admin user management page:
  - [ ] DataTable with role filter, status filter, search
  - [ ] Status badge per user
  - [ ] Action buttons: Activate / Lock / Archive (each with ConfirmModal)
  - [ ] Export CSV button
- [ ] `/admin/users/[id]` — User detail page:
  - [ ] User profile card
  - [ ] Audit log timeline (date, action, actor)
- [ ] `/admin/companies/pending` — Company verification queue:
  - [ ] Company info card + registration document viewer
  - [ ] Approve / Reject with rejection reason input
- [ ] `/admin/jobs/pending` — Job approval queue:
  - [ ] Job preview card
  - [ ] Approve / Reject with reason

## Week 5-6 — Mock Exam Frontend

- [ ] `/company/jobs/[id]/exam/builder` — Exam setup form:
  - [ ] Duration, total marks, passing marks inputs
  - [ ] Anti-cheat toggles (fullscreen, tab limit)
  - [ ] Schedule date/time picker
  - [ ] Question management (bulk add, edit, reorder)
- [ ] `/student/exam/[id]` — Full-screen exam interface:
  - [ ] Fullscreen API enforcement (request fullscreen on mount, warn on exit)
  - [ ] `visibilitychange` event → log violation → warning modal
  - [ ] Disable right-click + copy-paste on exam area
  - [ ] Countdown timer (hours:minutes:seconds)
  - [ ] Question navigator grid
  - [ ] Auto-submit on time expiry
  - [ ] Disqualification warning modal (after N violations)
  - [ ] Confirmation screen after submit
- [ ] `/company/jobs/[id]/exam/results` — Ranked results table:
  - [ ] Score, rank, shortlisted badge per student
  - [ ] "Shortlist Top N" form + action button
  - [ ] Export results CSV

## Week 7 — Freelance Pages

- [ ] `/freelance` — Browse open projects page (card grid + filters)
- [ ] `/freelance/[id]` — Project detail + Bid form drawer:
  - [ ] Project details, skills, budget, deadline
  - [ ] Current bids count
  - [ ] Submit bid: amount + proposal + timeline
- [ ] `/company/freelance/new` — Post project form + milestone builder:
  - [ ] Project info (title, description, skills, budget, deadline)
  - [ ] Milestone section: add/remove/reorder milestones with amount + due date
- [ ] `/company/freelance/[id]/bids` — Bid review table with accept/reject actions
- [ ] `/company/freelance/[id]/agreement` — Digital agreement view:
  - [ ] Agreement terms display
  - [ ] "Sign Agreement" button for each party
  - [ ] Signed status indicators (company signed ✓, student signed ✓)
- [ ] `/freelance/[id]/milestones` — Milestone timeline:
  - [ ] Progress indicators per milestone
  - [ ] Student: "Submit Work" button + notes input
  - [ ] Company: "Approve" / "Request Revision" actions
- [ ] Payment modal (Stripe Checkout redirect or embedded)
- [ ] `/student/payments` + `/company/payments` — Payment history tables

## Week 8 — Appointments Pages

- [ ] `/consultants` — Consultant directory:
  - [ ] Search by name / specialization
  - [ ] Consultant cards: avatar, name, specializations, stars, hourly rate
  - [ ] Availability indicator (available / unavailable)
- [ ] `/consultants/[id]` — Consultant profile + booking:
  - [ ] Bio, specializations, qualifications
  - [ ] Past reviews with star ratings
  - [ ] Booking calendar: week view with available/unavailable slots
  - [ ] Time slot picker for selected day
  - [ ] Booking confirmation modal (session type, notes, confirm button)
- [ ] `/student/appointments` — Student's appointments list:
  - [ ] Upcoming tab (with Join Meeting link)
  - [ ] Past tab (with feedback prompt)
  - [ ] Post-session feedback modal (5-star rating + comment)
- [ ] `/consultant/appointments` — Consultant's schedule:
  - [ ] Calendar view (week/month toggle)
  - [ ] Appointment cards with student name, type, time
  - [ ] Confirm / Cancel actions
- [ ] `/consultant/availability` — Availability management grid:
  - [ ] Weekly grid: days × time blocks
  - [ ] Toggle available/unavailable per slot
  - [ ] Block specific dates calendar
  - [ ] Save availability button

## Week 9 — Event Fund Campaigns

- [ ] `/events` — Campaign listing:
  - [ ] Campaign cards with cover image, title, progress bar, deadline
  - [ ] Filter by status (active, completed)
- [ ] `/events/[id]` — Campaign detail:
  - [ ] Goal progress bar with collected/target amounts
  - [ ] Item catalog: card per item (image, name, price, quantity selector)
  - [ ] Running total calculation
  - [ ] Contribute form (selected items + payment method)
  - [ ] Contributor list (recent contributors)
- [ ] `/admin/campaigns` — Admin campaign management:
  - [ ] Campaign table with status badges, edit/publish actions
  - [ ] Create/Edit campaign form (title, description, goal, deadline, cover image, bank details, items)
- [ ] `/admin/campaigns/[id]/contributions` — Contributions management:
  - [ ] Contributions table (contributor, amount, items, status)
  - [ ] Verify contribution action
  - [ ] Export report button (CSV/PDF)
- [ ] Real-time progress bar (polling every 30s)

## Week 10 — Notices & Complaints

- [ ] Notification bell in Navbar:
  - [ ] Unread count badge
  - [ ] Dropdown panel: last 10 notifications, mark all read
- [ ] `/notices` — Notices page:
  - [ ] Notice list with priority color badges (Normal, Important, Urgent)
  - [ ] Read/Unread filter
  - [ ] Click to expand full content
  - [ ] Auto-mark as read on view
- [ ] `/admin/notices` — Notice management table
- [ ] `/admin/notices/new` + `/admin/notices/[id]/edit` — Notice creation form:
  - [ ] Title, rich content editor
  - [ ] Priority selector
  - [ ] Target roles multi-select
  - [ ] Schedule picker (immediate vs future date/time)
  - [ ] Publish / Save Draft buttons
- [ ] Notice analytics modal: read count, read rate percentage per notice
- [ ] `/complaints/new` — Complaint submission form:
  - [ ] Category dropdown
  - [ ] Subject, description fields
  - [ ] File attachments (up to 3 files)
  - [ ] Submit → show tracking ID confirmation screen
- [ ] `/complaints` — Student's complaints list:
  - [ ] Tracking ID, category, status badge, date
  - [ ] Click → go to complaint detail
- [ ] `/complaints/[tracking_id]` — Complaint detail:
  - [ ] Status progress indicator
  - [ ] Timeline (submitted, assigned, in_progress, resolved)
  - [ ] Message thread (conversation between student and admin)
  - [ ] Message input with file attachment
- [ ] `/admin/complaints` — Admin complaint queue:
  - [ ] Filters: status, priority, assigned to, date range
  - [ ] Priority badges (Critical, High, Medium, Low)
  - [ ] Assign to admin dropdown
  - [ ] Quick status update
- [ ] `/admin/complaints/[id]` — Admin complaint detail:
  - [ ] Full complaint info
  - [ ] Audit trail / timeline
  - [ ] Message thread with internal notes toggle
  - [ ] Resolve button with resolution notes input

## Week 11 — Final Integration & Polish

- [ ] `/consultant/profile` — Consultant profile edit form (bio, specializations, rate, qualifications)
- [ ] Connect all notification triggers to UI (real-time or polling)
- [ ] Final mobile responsiveness pass on all assigned pages
- [ ] Error states + empty states for all pages
- [ ] Confirm all form validations match backend Zod schemas
- [ ] Accessibility audit (ARIA labels, keyboard nav)

---

## Collaboration Touchpoints (All Engineers)

| Week | Sync Topic                                                             |
| ---- | ---------------------------------------------------------------------- |
| 1    | Architecture review, DB schema walkthrough, API standards alignment    |
| 2    | Auth integration test (FE1+BE1): verify login/register/token flow      |
| 4    | Job Board integration test (FE3+BE1): end-to-end job post → apply flow |
| 6    | Exam system test (FE4+BE2): full exam take → grade → shortlist flow    |
| 8    | Payments integration (FE4+BE2): Stripe sandbox end-to-end              |
| 10   | Full regression test across all modules                                |
| 12   | Deployment, smoke testing, handoff                                     |

---

## Estimated Hours Breakdown

| Engineer   | Week 1  | Weeks 2-4 | Weeks 5-8 | Weeks 9-10 | Weeks 11-12 | Total    |
| ---------- | ------- | --------- | --------- | ---------- | ----------- | -------- |
| Engineer 1 | 12h     | 40h       | 30h       | 20h        | 18h         | **120h** |
| Engineer 2 | 8h      | 10h       | 60h       | 25h        | 17h         | **120h** |
| Engineer 3 | 12h     | 50h       | 35h       | 10h        | 13h         | **120h** |
| Engineer 4 | 12h     | 25h       | 40h       | 30h        | 13h         | **120h** |
| **Total**  | **44h** | **125h**  | **165h**  | **85h**    | **61h**     | **480h** |
