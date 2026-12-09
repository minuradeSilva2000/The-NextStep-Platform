# NextStep — Job Portal Management System

> Connecting students, companies, career consultants, and campus administrators on a unified digital platform.

[![Node.js](https://img.shields.io/badge/Node.js-20.x-green)](https://nodejs.org)
[![Next.js](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue)](https://postgresql.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)](https://typescriptlang.org)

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
- [Team](#team)
- [License](#license)

---

## Overview

NextStep is a full-featured job portal management system built for campus environments. It supports four user roles — **Students**, **Companies**, **Career Consultants**, and **Campus Admins** — across 12 functional modules including job postings, mock examinations, freelance hiring, career appointments, CV building, and more.

---

## Features

| Module                        | Description                                                                 |
| ----------------------------- | --------------------------------------------------------------------------- |
| 🔐 **Authentication & RBAC**  | JWT-based auth, role-based access control, email OTP verification           |
| 💼 **Job Vacancy Management** | Companies post jobs → admin approves → students browse & apply              |
| 🧪 **Quiz System**            | Company-created quizzes (MCQ, TF, Short Answer) for applicant screening     |
| 📝 **Mock Examinations**      | Competitive exams with anti-cheat, auto-grading, rankings, shortlisting     |
| 🛠️ **Freelance Hiring**       | Project posts, bids, digital work agreements, milestone-based payments      |
| 📅 **Career Appointments**    | Book sessions with consultants, availability management, feedback & ratings |
| 📄 **CV / Resume Builder**    | 5 templates, real-time preview, PDF export, attach to application           |
| 🎉 **Event Fund Collection**  | Campaigns, item selection, contribution tracking, real-time progress        |
| 📢 **Notice Management**      | Scheduled announcements with role targeting, read receipts, analytics       |
| 🚨 **Complaint Tracking**     | Unique tracking IDs, audit trail, message threads, admin resolution         |
| 👥 **Admin Dashboard**        | Platform analytics, user management, company verification                   |
| 🔔 **Notifications**          | Real-time in-app notifications (SSE) for all key events                     |

---

## Tech Stack

### Backend

- **Runtime:** Node.js 20 (LTS)
- **Framework:** Express.js 4 with TypeScript
- **Database:** PostgreSQL 16
- **ORM/Query:** node-postgres (`pg`) with raw parameterized queries
- **Auth:** JWT (access token 15min, refresh token 7d), bcryptjs
- **Validation:** Zod
- **Email:** Nodemailer + HTML templates
- **File Upload:** Multer
- **PDF Generation:** Puppeteer (CV export)
- **Payments:** Stripe / PayHere
- **Testing:** Jest + Supertest

### Frontend

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **State:** Zustand (auth), React Query (server state)
- **Forms:** React Hook Form + Zod
- **HTTP:** Axios with interceptors
- **Charts:** Recharts
- **Notifications:** React Hot Toast

### Infrastructure

- **Containerization:** Docker + Docker Compose
- **CI/CD:** GitHub Actions
- **Process Manager:** PM2

---

## Project Structure

```
nextstep/
├── apps/
│   ├── api/                    # Express backend
│   │   ├── src/
│   │   │   ├── config/         # db, env, jwt, mailer
│   │   │   ├── middlewares/    # auth, rbac, validate, upload, error
│   │   │   ├── modules/
│   │   │   │   ├── auth/
│   │   │   │   ├── users/
│   │   │   │   ├── jobs/
│   │   │   │   ├── applications/
│   │   │   │   ├── quiz/
│   │   │   │   ├── exams/
│   │   │   │   ├── freelance/
│   │   │   │   ├── appointments/
│   │   │   │   ├── cv/
│   │   │   │   ├── campaigns/
│   │   │   │   ├── notices/
│   │   │   │   ├── complaints/
│   │   │   │   └── notifications/
│   │   │   ├── utils/
│   │   │   └── index.ts
│   │   ├── .env.example
│   │   └── package.json
│   └── web/                    # Next.js frontend
│       ├── src/
│       │   ├── app/
│       │   │   ├── (auth)/     # login, register, forgot-password
│       │   │   └── (dashboard)/
│       │   │       ├── student/
│       │   │       ├── company/
│       │   │       ├── consultant/
│       │   │       └── admin/
│       │   ├── components/
│       │   ├── hooks/
│       │   ├── services/
│       │   ├── stores/
│       │   └── types/
│       ├── .env.example
│       └── package.json
├── docs/
│   ├── 01_database_schema.sql
│   ├── 02_full_task_list.md
│   ├── 03_developer_guide.md
│   ├── 04_engineer_tasks.md
│   └── 05_readme.md
└── docker-compose.yml
```

---

## Getting Started

### Prerequisites

- Node.js v20+
- PostgreSQL v16+
- npm v10+ or yarn
- Docker (optional, for local DB)

### Clone the Repository

```bash
git clone https://github.com/Imesh-Bandar/The-NextStep-Platform.git
cd nextstep
```

---

## Environment Variables

### Backend (`apps/api/.env`)

```env
# Server
PORT=5000
NODE_ENV=development

# Database
DATABASE_URL=postgresql://postgres:password@localhost:5432/nextstep_db
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=password
DB_NAME=nextstep_db

# JWT
JWT_SECRET=your_super_secret_jwt_key_min_32_chars
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=your_refresh_secret_key
JWT_REFRESH_EXPIRES_IN=7d

# Email (SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your@email.com
SMTP_PASS=your_app_password
MAIL_FROM=NextStep <no-reply@nextstep.lk>

# File Upload
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=5242880

# Stripe Payments
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Frontend URL (for CORS + email links)
FRONTEND_URL=http://localhost:3000

# Redis (for caching & rate limiting)
REDIS_URL=redis://localhost:6379
```

### Frontend (`apps/web/.env.local`)

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_APP_NAME=NextStep
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

---

## Database Setup

### Option A: Using Docker (Recommended for local dev)

```bash
# Start PostgreSQL + Redis
docker-compose up -d postgres redis

# Verify containers are running
docker ps
```

### Option B: Local PostgreSQL

```bash
# Create database
psql -U postgres -c "CREATE DATABASE nextstep_db;"
```

### Run Schema Migration

```bash
# Apply full schema
psql -U postgres -d nextstep_db -f docs/01_database_schema.sql

# Verify tables created
psql -U postgres -d nextstep_db -c "\dt"
```

The schema creates **35+ tables**, all indexes, triggers, functions, and seeds an initial admin user:

- **Email:** `admin@nextstep.lk`
- **Password:** `Admin@123!` _(change immediately in production)_

---

## Running the Project

### Install Dependencies

```bash
# Backend
cd apps/api
npm install

# Frontend
cd apps/web
npm install
```

### Start Development Servers

```bash
# Backend (from apps/api)
npm run dev
# → API running at http://localhost:5000

# Frontend (from apps/web)
npm run dev
# → App running at http://localhost:3000
```

### Build for Production

```bash
# Backend
npm run build
npm start

# Frontend
npm run build
npm start
```

### Run with Docker

```bash
# Start entire stack
docker-compose up --build

# Stop
docker-compose down
```

---

## API Documentation

### Base URL

```
Development:  http://localhost:5000/api
Production:   https://api.nextstep.lk/api
```

### Authentication

All protected endpoints require:

```http
Authorization: Bearer <access_token>
```

### Key Endpoints Summary

| Module       | Method | Endpoint                  | Auth    |
| ------------ | ------ | ------------------------- | ------- |
| Auth         | POST   | `/auth/register`          | Public  |
| Auth         | POST   | `/auth/login`             | Public  |
| Auth         | GET    | `/auth/me`                | Bearer  |
| Jobs         | GET    | `/jobs`                   | Public  |
| Jobs         | POST   | `/jobs`                   | Company |
| Jobs         | PATCH  | `/admin/jobs/:id/approve` | Admin   |
| Applications | POST   | `/jobs/:id/apply`         | Student |
| Quiz         | POST   | `/quiz/:id/submit`        | Student |
| Exams        | POST   | `/exam/:id/submit`        | Student |
| Freelance    | POST   | `/freelance`              | Company |
| Appointments | POST   | `/appointments`           | Student |
| CV           | POST   | `/cv/:id/export`          | Student |
| Campaigns    | GET    | `/campaigns`              | Auth    |
| Notices      | GET    | `/notices`                | Auth    |
| Complaints   | POST   | `/complaints`             | Auth    |

See `docs/NextStepAPIDocumentation.pdf` for the complete API reference with all endpoints, request/response schemas, and UI mapping.

---

## User Roles

| Role           | Description              | Key Capabilities                                                                      |
| -------------- | ------------------------ | ------------------------------------------------------------------------------------- |
| **Student**    | Job seekers / candidates | Browse jobs, apply, take quizzes/exams, bid on freelance, book appointments, build CV |
| **Company**    | Employers                | Post jobs, manage applications, create quizzes/exams, post freelance projects         |
| **Consultant** | Career advisors          | Manage availability, conduct career guidance sessions, receive ratings                |
| **Admin**      | Platform administrators  | Approve jobs/companies, manage users, publish notices, resolve complaints, analytics  |

---

## Testing

```bash
# Backend unit tests
cd apps/api
npm test

# Backend integration tests
npm run test:integration

# Frontend (type check)
cd apps/web
npm run type-check
```

---

## Scripts Reference

| Command              | Location   | Description                   |
| -------------------- | ---------- | ----------------------------- |
| `npm run dev`        | `apps/api` | Start backend with hot reload |
| `npm run build`      | `apps/api` | Compile TypeScript            |
| `npm run lint`       | `apps/api` | Run ESLint                    |
| `npm test`           | `apps/api` | Run Jest tests                |
| `npm run dev`        | `apps/web` | Start Next.js dev server      |
| `npm run build`      | `apps/web` | Production build              |
| `npm run type-check` | `apps/web` | TypeScript check              |

---

## Team

| Engineer       | Role          | Modules                                                         |
| -------------- | ------------- | --------------------------------------------------------------- |
| **Engineer 1** | Backend Lead  | Auth, Users, Jobs, Applications, Notifications                  |
| **Engineer 2** | Backend Dev   | Quiz, Exams, Freelance, Payments, Appointments, CV Backend      |
| **Engineer 3** | Frontend Lead | Auth UI, Job Board, Student/Company Dashboards, CV Builder      |
| **Engineer 4** | Frontend Dev  | Appointments UI, Campaigns, Notices, Complaints, Admin, Exam UI |

---

## Documentation Index

| File                          | Description                                                          |
| ----------------------------- | -------------------------------------------------------------------- |
| `docs/01_database_schema.sql` | Complete PostgreSQL schema with all tables, indexes, triggers, seeds |
| `docs/02_full_task_list.md`   | Full development task checklist organized by phase                   |
| `docs/03_developer_guide.md`  | How to create backend/frontend modules, code patterns, standards     |
| `docs/04_engineer_tasks.md`   | Per-engineer task assignments with weekly breakdown                  |
| `docs/05_readme.md`           | This file                                                            |

---

## Security Notes

- All passwords hashed with bcryptjs (rounds=12)
- JWT access tokens expire in 15 minutes
- Refresh token rotation on each use
- Rate limiting on all auth endpoints (5 requests/15min)
- All SQL uses parameterized queries (no injection risk)
- Helmet.js security headers on all responses
- Input validation with Zod on all endpoints
- CORS restricted to frontend domain

---

## License

Internal — NextStep Platform © 2026. All rights reserved.
