# NextStep — Job Portal Management System

> Connecting students, companies, career consultants, and campus administrators on a unified digital platform.

[![Node.js](https://img.shields.io/badge/Node.js-22.x-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=next.js&logoColor=white)](https://nextjs.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-00E599?logo=postgresql&logoColor=white)](https://neon.tech)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)](https://typescriptlang.org)
[![Express](https://img.shields.io/badge/Express-4.x-000000?logo=express&logoColor=white)](https://expressjs.com)
[![Railway](https://img.shields.io/badge/Deployed-Railway-0B0D0E?logo=railway&logoColor=white)](https://the-nextstep-platform-production.up.railway.app/)
[![Swagger](https://img.shields.io/badge/Swagger-OpenAPI-85EA2D?logo=swagger&logoColor=black)](https://the-nextstep-platform-production.up.railway.app/api/docs)

---

## 🌐 Live Deployment

| Service          | URL                                                                |
| ---------------- | ------------------------------------------------------------------ |
| **Frontend**     | https://the-nextstep-platform-production.up.railway.app/           |
| **API Health**   | https://the-nextstep-platform-production.up.railway.app/api/health |
| **Swagger Docs** | https://the-nextstep-platform-production.up.railway.app/api/docs   |

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Database Setup](#database-setup)
- [Running the Project](#running-the-project)
- [API Documentation](#api-documentation)
- [User Roles](#user-roles)
- [Seeded Test Accounts](#seeded-test-accounts)
- [Scripts Reference](#scripts-reference)
- [Deployment](#deployment)
- [Team](#team)

---

## Overview

NextStep is a full-featured job portal management system built for campus environments. It supports four user roles — **Students**, **Companies**, **Career Consultants**, and **Campus Admins** — across 15 functional modules including job postings, mock examinations, freelance hiring, career appointments, CV building, analytics, and more.

The backend is a Node.js/Express REST API with **Neon PostgreSQL** (serverless), backed by full **Swagger/OpenAPI documentation**. The frontend is a **Next.js 16** App Router application with Tailwind CSS v4 and Zustand state management. The entire platform is deployed on **Railway**.

---

## Features

| Module                           | Description                                                                               |
| -------------------------------- | ----------------------------------------------------------------------------------------- |
| 🔐 **Authentication & RBAC**     | JWT-based auth, role-based access control, email OTP verification, refresh token rotation |
| 👤 **User & Profile Management** | Role-specific profiles (student, company, consultant, admin), avatar upload               |
| 💼 **Job Vacancy Management**    | Companies post jobs → admin approves → students browse & apply                            |
| 🧪 **Quiz System**               | Company-created quizzes (MCQ, TF, Short Answer) for applicant screening                   |
| 📝 **Mock Examinations**         | Competitive exams with anti-cheat violation logging, auto-grading, rankings               |
| 🛠️ **Freelance Hiring**          | Project posts, student bids, digital work agreements, milestone-based payments            |
| 📅 **Career Appointments**       | Book sessions with consultants, availability management, feedback & ratings               |
| 📄 **CV / Resume Builder**       | Create, manage & export CVs (education, experience, skills, projects, certs)              |
| 🎉 **Event Fund Campaigns**      | Campaigns, item selection, contribution tracking, admin verification                      |
| 📢 **Notice Management**         | Scheduled announcements with role targeting, read receipts, analytics                     |
| 🚨 **Complaint Tracking**        | Submit complaints, message threads, admin assignment & resolution                         |
| 💳 **Payments**                  | Stripe-integrated payment processing for freelance milestones                             |
| 📊 **Analytics Dashboard**       | Platform-wide statistics, role-specific KPIs with Recharts visualizations                 |
| 🔔 **Notifications**             | Real-time in-app notifications (SSE) for all key platform events                          |
| ⚕️ **Health Check**              | API health endpoint with DB connectivity and environment status                           |

---

## Tech Stack

### Backend (`apps/api`)

| Category       | Technology                                                    |
| -------------- | ------------------------------------------------------------- |
| Runtime        | Node.js 22 LTS                                                |
| Framework      | Express.js 4 + TypeScript (ESM)                               |
| Database       | Neon PostgreSQL (serverless + pooled)                         |
| ORM / Queries  | `@neondatabase/serverless` + `pg` (raw parameterized queries) |
| Auth           | JWT (access 15min, refresh 7d) + bcryptjs                     |
| Validation     | Zod                                                           |
| Email          | Nodemailer + Gmail SMTP                                       |
| File Upload    | Multer (disk storage, 10MB limit)                             |
| PDF Generation | pdf-lib                                                       |
| Payments       | Stripe                                                        |
| API Docs       | Swagger UI Express + OpenAPI 3.0                              |
| Dev Server     | tsx watch                                                     |
| Build Tool     | tsup (ESM output)                                             |

### Frontend (`apps/web`)

| Category      | Technology                      |
| ------------- | ------------------------------- |
| Framework     | Next.js 16 (App Router)         |
| Language      | TypeScript                      |
| Styling       | Tailwind CSS v4                 |
| State         | Zustand (auth) + React Query v5 |
| Forms         | React Hook Form + Zod           |
| HTTP Client   | Axios with JWT interceptors     |
| Charts        | Recharts                        |
| Notifications | React Hot Toast                 |

### Infrastructure

| Service      | Provider                          |
| ------------ | --------------------------------- |
| Deployment   | Railway (frontend + backend)      |
| Database     | Neon (serverless PostgreSQL)      |
| File Storage | Local (`/uploads`) via Multer     |
| Email        | Gmail SMTP via Nodemailer         |
| Payments     | Stripe                            |
| CI/CD        | GitHub Actions + Husky pre-commit |

---

## Project Structure

```
nextstep-platform/
├── apps/
│   ├── api/                          # Express.js backend (ESM + TypeScript)
│   │   ├── scripts/
│   │   │   ├── seed-db.ts            # Seeds test users, profiles, jobs
│   │   │   └── clean-db.ts           # Truncates all tables safely
│   │   ├── src/
│   │   │   ├── config/               # env.ts, db.ts, mailer.ts, swagger.ts, jwt.ts
│   │   │   ├── docs/                 # openapi.ts (OpenAPI spec)
│   │   │   ├── middlewares/          # auth, rbac, validate, upload, errorHandler
│   │   │   ├── modules/
│   │   │   │   ├── analytics/        # Admin + role-specific analytics
│   │   │   │   ├── applications/     # Job applications & status tracking
│   │   │   │   ├── appointments/     # Consultant booking & availability
│   │   │   │   ├── auth/             # Register, login, OTP, JWT
│   │   │   │   ├── campaigns/        # Event fund collection
│   │   │   │   ├── complaints/       # Issue tracking with threads
│   │   │   │   ├── cv/               # Resume builder & PDF export
│   │   │   │   ├── exams/            # Mock exams with anti-cheat
│   │   │   │   ├── freelance/        # Project posts, bids, milestones
│   │   │   │   ├── jobs/             # Job CRUD + approval workflow
│   │   │   │   ├── notices/          # Scheduled announcements
│   │   │   │   ├── notifications/    # SSE real-time notifications
│   │   │   │   ├── payments/         # Stripe payment processing
│   │   │   │   ├── quiz/             # Job screening quizzes
│   │   │   │   └── users/            # Profile management, admin tools
│   │   │   └── index.ts              # App entry point & route registration
│   │   ├── uploads/                  # Multer file storage
│   │   ├── .env.example
│   │   ├── package.json
│   │   └── tsconfig.json
│   └── web/                          # Next.js 16 frontend
│       ├── src/
│       │   ├── app/
│       │   │   ├── (auth)/           # login, register, forgot-password, verify-email
│       │   │   ├── (dashboard)/
│       │   │   │   ├── student/      # dashboard, profile, applications, cv, quiz, exam, appointments
│       │   │   │   ├── company/      # dashboard, profile, jobs, freelance
│       │   │   │   ├── consultant/   # dashboard, profile, appointments, availability
│       │   │   │   └── admin/        # dashboard, users, jobs, campaigns, complaints, notices
│       │   │   ├── consultants/      # Public consultant directory
│       │   │   ├── events/           # Public campaign listing
│       │   │   ├── freelance/        # Public freelance projects
│       │   │   ├── jobs/             # Public job board
│       │   │   ├── complaints/       # Complaint submission & tracking
│       │   │   ├── notices/          # Notice feed
│       │   │   └── notifications/    # Notification center
│       │   ├── components/           # Shared UI components (layouts, ui, forms)
│       │   ├── hooks/                # Custom React hooks
│       │   ├── lib/                  # axios.ts, queryClient.ts
│       │   ├── services/             # Axios API service layer
│       │   ├── stores/               # Zustand stores (authStore)
│       │   └── types/                # TypeScript type definitions
│       ├── next.config.ts
│       └── package.json
├── docs/
│   ├── db/                           # Database assets
│   ├── api/                          # API documentation
│   └── tasks/
│       ├── 02_full_task_list.md      # Development task checklist ← this file
│       ├── 03_developer_guide.md     # Code patterns & module guide
│       └── 04_engineer_tasks.md      # Per-engineer task breakdown
├── packages/
│   └── shared/                       # Shared TypeScript utilities
├── memory/
│   ├── MEMORY.md                     # Session memory & key config
│   └── phase0.md                     # Phase 0 completion notes
└── package.json                      # npm workspaces root
```

---

## Getting Started

### Prerequisites

- **Node.js** v22+
- **npm** v10+
- **PostgreSQL** — [Neon](https://neon.tech) (recommended) or local PostgreSQL v16+
- **Git**

### Clone the Repository

```bash
git clone https://github.com/Imesh-Bandar/The-NextStep-Platform.git
cd The-NextStep-Platform
```

---

## Environment Variables

### Backend (`apps/api/.env`)

```bash
cp apps/api/.env.example apps/api/.env
```

```env
# ─── Neon PostgreSQL ─────────────────────────────────────────
DATABASE_URL=postgresql://neondb_owner:<password>@<host>-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require
DATABASE_URL_UNPOOLED=postgresql://neondb_owner:<password>@<host>.ap-southeast-1.aws.neon.tech/neondb?sslmode=require
NEON_BRANCH=main

# ─── Server ──────────────────────────────────────────────────
PORT=5000
NODE_ENV=development

# ─── JWT ─────────────────────────────────────────────────────
JWT_SECRET=your_super_secret_jwt_key_min_32_chars
JWT_REFRESH_SECRET=your_refresh_secret_key
JWT_REFRESH_EXPIRES_IN=7d

# ─── Email (Gmail SMTP) ───────────────────────────────────────
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your@gmail.com
SMTP_PASS=your_16_char_app_password
EMAIL_FROM=noreply@nextstep.com

# ─── Frontend ─────────────────────────────────────────────────
FRONTEND_URL=http://localhost:3000

# ─── Stripe ───────────────────────────────────────────────────
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

### Frontend (`apps/web/.env.local`)

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_APP_NAME=NextStep
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

---

## Database Setup

### Option A: Neon PostgreSQL (Recommended)

1. Create a project at [console.neon.tech](https://console.neon.tech)
2. Copy the pooled and direct connection strings into `.env`
3. Run the schema migration:

```bash
cd apps/api
npm run db:migrate
```

### Option B: Local PostgreSQL

```bash
psql -U postgres -c "CREATE DATABASE nextstep_db;"
psql -U postgres -d nextstep_db -f docs/01_database_schema.sql
```

### Seed Test Data

```bash
cd apps/api
npm run db:seed
```

| Email                     | Role       | Password      |
| ------------------------- | ---------- | ------------- |
| `admin@nextstep.com`      | Admin      | `password123` |
| `student@nextstep.com`    | Student    | `password123` |
| `company@nextstep.com`    | Company    | `password123` |
| `consultant@nextstep.com` | Consultant | `password123` |

> Default schema admin: `admin@nextstep.lk` / `Admin@123!`

### Clean Database

```bash
cd apps/api
npm run db:clean    # Truncates all tables (preserves schema)
```

---

## Running the Project

### Install Dependencies

```bash
npm install   # Installs all workspaces from root
```

### Start Development Servers

```bash
# Run in separate terminals:
npm run dev:api    # → API at http://localhost:5000
npm run dev:web    # → Web at http://localhost:3000
```

### Build for Production

```bash
npm run build:api
npm run build:web
```

---

## API Documentation

| Environment | Base URL                                                      |
| ----------- | ------------------------------------------------------------- |
| Local       | `http://localhost:5000/api`                                   |
| Production  | `https://the-nextstep-platform-production.up.railway.app/api` |

**Interactive Swagger UI:**

- Local: `http://localhost:5000/api/docs`
- Production: `https://the-nextstep-platform-production.up.railway.app/api/docs`

**Authentication — all protected endpoints require:**

```http
Authorization: Bearer <access_token>
```

Obtain via `POST /api/auth/login`.

### Endpoint Summary

| Module           | Endpoints | Auth Levels                            |
| ---------------- | --------- | -------------------------------------- |
| Auth             | 9         | Public / Bearer                        |
| Users & Profiles | 18        | Student / Company / Consultant / Admin |
| Jobs             | 11        | Public / Company / Admin               |
| Applications     | 5         | Student / Company                      |
| Quiz             | 8         | Company / Student                      |
| Exams            | 8         | Company / Student                      |
| Freelance        | 13        | Public / Company / Student             |
| Appointments     | 10        | Public / Student / Consultant          |
| CV Builder       | 11        | Student                                |
| Campaigns        | 12        | Public / Admin / Bearer                |
| Notices          | 9         | Bearer / Admin                         |
| Complaints       | 8         | Bearer / Admin                         |
| Analytics        | 4         | Admin / Role-specific                  |
| Notifications    | 4         | Bearer                                 |
| Payments         | 2         | Bearer / Public (webhook)              |

> **Total: ~130+ endpoints**. See full reference at `/api/docs`.

---

## User Roles

| Role           | Description     | Key Capabilities                                                                          |
| -------------- | --------------- | ----------------------------------------------------------------------------------------- |
| **Student**    | Job seekers     | Browse jobs, apply, take quizzes/exams, bid on freelance, book appointments, build CV     |
| **Company**    | Employers       | Post jobs, manage applications, create quizzes/exams, post freelance projects             |
| **Consultant** | Career advisors | Manage availability, conduct sessions, receive ratings                                    |
| **Admin**      | Platform admins | Approve jobs/companies, manage users, publish notices, resolve complaints, view analytics |

---

## Seeded Test Accounts

| Role       | Email                     | Password      |
| ---------- | ------------------------- | ------------- |
| Admin      | `admin@nextstep.com`      | `password123` |
| Student    | `student@nextstep.com`    | `password123` |
| Company    | `company@nextstep.com`    | `password123` |
| Consultant | `consultant@nextstep.com` | `password123` |

> Schema default admin: `admin@nextstep.lk` / `Admin@123!` — change in production.

---

## Scripts Reference

| Command              | Location   | Description                      |
| -------------------- | ---------- | -------------------------------- |
| `npm run dev:api`    | Root       | Start API with hot reload        |
| `npm run dev:web`    | Root       | Start Next.js dev server         |
| `npm run build:api`  | Root       | Compile API TypeScript (tsup)    |
| `npm run build:web`  | Root       | Production Next.js build         |
| `npm run lint`       | Root       | Lint all workspaces              |
| `npm run dev`        | `apps/api` | Start backend with `tsx watch`   |
| `npm run build`      | `apps/api` | Compile with tsup                |
| `npm run typecheck`  | `apps/api` | TypeScript type check            |
| `npm run db:migrate` | `apps/api` | Apply schema SQL to Neon         |
| `npm run db:seed`    | `apps/api` | Seed test users, profiles & jobs |
| `npm run db:clean`   | `apps/api` | Truncate all tables (reset data) |
| `npm run dev`        | `apps/web` | Start Next.js dev server         |
| `npm run build`      | `apps/web` | Production build                 |

---

## Deployment

This project is deployed on **Railway** with two services:

### Railway Environment Variables (API Service)

| Variable                | Value                               |
| ----------------------- | ----------------------------------- |
| `DATABASE_URL`          | Neon pooled connection string       |
| `DATABASE_URL_UNPOOLED` | Neon direct connection string       |
| `NODE_ENV`              | `production`                        |
| `PORT`                  | Set by Railway automatically        |
| `JWT_SECRET`            | Strong random secret (min 32 chars) |
| `JWT_REFRESH_SECRET`    | Strong random secret                |
| `FRONTEND_URL`          | Railway frontend service URL        |
| `SMTP_HOST`             | `smtp.gmail.com`                    |
| `SMTP_PORT`             | `587`                               |
| `SMTP_USER`             | Gmail address                       |
| `SMTP_PASS`             | Gmail App Password                  |
| `STRIPE_SECRET_KEY`     | Stripe secret key                   |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret       |

### Railway Environment Variables (Web Service)

| Variable                             | Value                            |
| ------------------------------------ | -------------------------------- |
| `NEXT_PUBLIC_API_URL`                | Railway API service URL + `/api` |
| `NEXT_PUBLIC_APP_NAME`               | `NextStep`                       |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key           |

### Build & Start Commands

**API:**

```bash
# Build: npm run build  →  tsup → dist/index.js
# Start: node dist/index.js
```

**Web:**

```bash
# Build: next build
# Start: next start
```

---

## Documentation Index

| File                               | Description                              |
| ---------------------------------- | ---------------------------------------- |
| `docs/tasks/02_full_task_list.md`  | Full development task checklist by phase |
| `docs/tasks/03_developer_guide.md` | Code patterns & module guide             |
| `docs/tasks/04_engineer_tasks.md`  | Per-engineer task assignments            |
| `https://.../api/docs`             | Interactive Swagger UI (live)            |

---

## Team

| Engineer       | Role          | Modules                                                         |
| -------------- | ------------- | --------------------------------------------------------------- |
| **Engineer 1** | Backend Lead  | Auth, Users, Jobs, Applications, Notifications                  |
| **Engineer 2** | Backend Dev   | Quiz, Exams, Freelance, Payments, Appointments, CV              |
| **Engineer 3** | Frontend Lead | Auth UI, Job Board, Student/Company Dashboards, CV Builder      |
| **Engineer 4** | Frontend Dev  | Appointments UI, Campaigns, Notices, Complaints, Admin, Exam UI |

---

## Security Notes

- Passwords hashed with bcryptjs (rounds = 12)
- JWT access tokens expire in **15 minutes**; refresh tokens in **7 days**
- Refresh token rotation on every use
- Rate limiting on auth endpoints (5 requests / 15 min)
- All SQL uses parameterized queries — no injection risk
- Helmet.js security headers on all responses
- Zod input validation on all endpoints
- CORS restricted to `FRONTEND_URL` only
- File uploads validated by MIME type and size (10MB limit)

---

## License

Internal — NextStep Platform © 2026. All rights reserved.
