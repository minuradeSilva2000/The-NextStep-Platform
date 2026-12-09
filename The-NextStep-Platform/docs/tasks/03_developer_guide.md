# NextStep Developer Guide

> How to Build, Structure, and Extend Modules — Backend & Frontend

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [Dev Setup & Commands](#2-dev-setup--commands)
3. [Creating a Backend Module](#3-creating-a-backend-module)
4. [Creating a Frontend Module](#4-creating-a-frontend-module)
5. [Module Reference](#5-module-reference)
6. [Database Patterns](#6-database-patterns)
7. [API Response Standards](#7-api-response-standards)
8. [Authentication & Authorization](#8-authentication--authorization)
9. [File Uploads](#9-file-uploads)
10. [Email Notifications](#10-email-notifications)
11. [Frontend State Management](#11-frontend-state-management)

---

## 1. Architecture Overview

```text
nextstep/                          ← monorepo root (npm workspaces)
├── apps/
│   ├── api/                       ← Express + TypeScript (ESM, port 5000)
│   │   ├── src/
│   │   │   ├── config/            ← db.ts, env.ts, jwt.ts, mailer.ts
│   │   │   ├── middlewares/       ← auth.ts, rbac.ts, errorHandler.ts,
│   │   │   │                         validate.ts, upload.ts
│   │   │   ├── modules/           ← one folder per feature module
│   │   │   │   └── [module]/
│   │   │   │       ├── [module].routes.ts
│   │   │   │       ├── [module].controller.ts
│   │   │   │       ├── [module].service.ts
│   │   │   │       └── [module].schema.ts    ← Zod schemas
│   │   │   ├── utils/             ← response.ts, pagination.ts
│   │   │   └── index.ts           ← app entry, registers all routes
│   │   ├── .env                   ← real secrets (gitignored)
│   │   ├── .env.example           ← template for new devs
│   │   ├── package.json           ← "type": "module"
│   │   └── tsconfig.json          ← module: ESNext, moduleResolution: Bundler
│   │
│   └── web/                       ← Next.js 16 (App Router, TypeScript, port 3000)
│       ├── src/
│       │   ├── app/
│       │   │   ├── (auth)/        ← login/, register/, forgot-password/
│       │   │   └── (dashboard)/
│       │   │       ├── student/
│       │   │       ├── company/
│       │   │       ├── consultant/
│       │   │       └── admin/
│       │   ├── components/
│       │   │   ├── ui/            ← Button, Input, Modal, Badge...
│       │   │   ├── forms/         ← form components per module
│       │   │   └── layouts/       ← DashboardLayout, Sidebar, Navbar
│       │   ├── hooks/             ← useJobs, useApplications...
│       │   ├── lib/               ← axios.ts, queryClient.ts
│       │   ├── stores/            ← authStore.ts (Zustand)
│       │   ├── services/          ← API call functions per module
│       │   ├── types/             ← TypeScript interfaces
│       │   └── middleware.ts      ← Next.js route protection
│       └── .env.local             ← NEXT_PUBLIC_API_URL
│
└── packages/
    └── shared/                    ← shared types (ESM, "type": "module")
        └── src/index.ts
```

### Tech Stack

| Layer          | Tool                         | Notes                     |
| -------------- | ---------------------------- | ------------------------- |
| API runtime    | Node.js 22 + Express 4       | ESM (`"type": "module"`)  |
| API dev server | `tsx watch`                  | replaces ts-node-dev      |
| API build      | `tsup` (ESM output)          | replaces `tsc` for builds |
| API type-check | `tsc --noEmit`               | via `npm run typecheck`   |
| Database       | Neon PostgreSQL (serverless) | `pg` pool + SSL           |
| Frontend       | Next.js 16 + React 19        | App Router, Tailwind v4   |
| State          | Zustand + React Query        | auth store + server state |
| Validation     | Zod                          | both API and frontend     |

---

## 2. Dev Setup & Commands

### First-time setup

```bash
# 1. Install all workspace dependencies from repo root
npm install

# 2. Copy env template (API only — web uses .env.local already created)
cp apps/api/.env.example apps/api/.env
# Fill in JWT_SECRET, JWT_REFRESH_SECRET, SMTP_USER, SMTP_PASS
```

### Daily development

```bash
# Run API (hot-reload via tsx)
cd apps/api && npm run dev

# Run frontend
cd apps/web && npm run dev

# Type-check API (no emit)
cd apps/api && npm run typecheck

# Build API for production
cd apps/api && npm run build   # outputs ESM to dist/

# Run database migration (requires psql in PATH)
cd apps/api && npm run db:migrate
```

### Environment variables — `apps/api/.env`

```env
DATABASE_URL=postgresql://...@...-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require
DATABASE_URL_UNPOOLED=postgresql://...@....ap-southeast-1.aws.neon.tech/neondb?sslmode=require
PORT=5000
NODE_ENV=development
JWT_SECRET=<strong-random-secret>
JWT_REFRESH_SECRET=<different-strong-secret>
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your@gmail.com
SMTP_PASS=your-app-password
FRONTEND_URL=http://localhost:3000
```

### Environment variables — `apps/web/.env.local`

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

---

## 3. Creating a Backend Module

Follow these steps **every time** you create a new module.

### Step 1: Create the module folder

```bash
# from apps/api/
mkdir src/modules/[module-name]
# create the 4 standard files:
# [module].schema.ts  [module].service.ts  [module].controller.ts  [module].routes.ts
```

### Step 2: Define Zod Validation Schemas (`[module].schema.ts`)

```typescript
// src/modules/jobs/jobs.schema.ts
import { z } from 'zod';

export const createJobSchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().min(10),
  job_type: z.enum(['full_time', 'part_time', 'internship', 'contract', 'remote']),
  location: z.string().optional(),
  salary_min: z.number().positive().optional(),
  salary_max: z.number().positive().optional(),
  skills_required: z.array(z.string()).optional(),
  application_deadline: z.string().datetime().optional(),
});

export type CreateJobInput = z.infer<typeof createJobSchema>;
```

### Step 3: Write the Service Layer (`[module].service.ts`)

All business logic and SQL lives here. **Never put SQL in a controller.**

```typescript
// src/modules/jobs/jobs.service.ts
import { pool } from '../../config/db.js';
import { getPagination, getPaginationMeta } from '../../utils/pagination.js';
import type { CreateJobInput } from './jobs.schema.js';

export const createJob = async (companyId: string, input: CreateJobInput) => {
  const { rows } = await pool.query(
    `INSERT INTO jobs (company_id, title, description, job_type, location,
       salary_min, salary_max, skills_required, application_deadline, status)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'pending_approval')
     RETURNING *`,
    [
      companyId,
      input.title,
      input.description,
      input.job_type,
      input.location,
      input.salary_min,
      input.salary_max,
      input.skills_required,
      input.application_deadline,
    ]
  );
  return rows[0];
};

export const getJobById = async (id: string) => {
  const { rows } = await pool.query(
    `SELECT j.*, cp.company_name, cp.logo_url
     FROM jobs j
     JOIN company_profiles cp ON j.company_id = cp.user_id
     WHERE j.id = $1`,
    [id]
  );
  return rows[0] ?? null;
};

export const listActiveJobs = async (filters: {
  search?: string;
  job_type?: string;
  page?: number;
  limit?: number;
}) => {
  const { page, limit, offset } = getPagination(filters.page, filters.limit);
  const conditions: string[] = ["j.status = 'active'"];
  const params: unknown[] = [];
  let idx = 1;

  if (filters.search) {
    conditions.push(`(j.title ILIKE $${idx} OR j.description ILIKE $${idx})`);
    params.push(`%${filters.search}%`);
    idx++;
  }
  if (filters.job_type) {
    conditions.push(`j.job_type = $${idx}`);
    params.push(filters.job_type);
    idx++;
  }

  const whereClause = conditions.join(' AND ');
  params.push(limit, offset);

  const { rows } = await pool.query(
    `SELECT j.*, cp.company_name, cp.logo_url
     FROM jobs j JOIN company_profiles cp ON j.company_id = cp.user_id
     WHERE ${whereClause}
     ORDER BY j.created_at DESC
     LIMIT $${idx} OFFSET $${idx + 1}`,
    params
  );

  const { rows: countRows } = await pool.query(
    `SELECT COUNT(*) FROM jobs j WHERE ${whereClause}`,
    params.slice(0, -2)
  );

  return {
    data: rows,
    meta: getPaginationMeta(parseInt(countRows[0].count), page, limit),
  };
};
```

> **Note on ESM imports:** When importing relative paths in `.ts` source files, bare paths (`'../../config/db'`) work with `tsx` in dev. `tsup` resolves extensions automatically for production builds.

### Step 4: Write the Controller (`[module].controller.ts`)

Controllers are thin: parse input → call service → send response.

```typescript
// src/modules/jobs/jobs.controller.ts
import { NextFunction, Response } from 'express';
import * as jobsService from './jobs.service.js';
import { createJobSchema } from './jobs.schema.js';
import { sendSuccess, sendCreated } from '../../utils/response.js';
import { AppError } from '../../middlewares/errorHandler.js';
import type { AuthRequest } from '../../middlewares/auth.js';

export const createJob = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const input = createJobSchema.parse(req.body);
    const job = await jobsService.createJob(req.user!.userId, input);
    return sendCreated(res, job, 'Job created');
  } catch (err) {
    next(err);
  }
};

export const getJob = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const job = await jobsService.getJobById(req.params.id);
    if (!job) return next(new AppError(404, 'Job not found'));
    return sendSuccess(res, job, 'Job retrieved');
  } catch (err) {
    next(err);
  }
};

export const listJobs = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { search, job_type, page = '1', limit = '20' } = req.query;
    const result = await jobsService.listActiveJobs({
      search: search as string,
      job_type: job_type as string,
      page: parseInt(page as string),
      limit: parseInt(limit as string),
    });
    return sendSuccess(res, result.data, 'Jobs retrieved');
  } catch (err) {
    next(err);
  }
};
```

### Step 5: Define Routes (`[module].routes.ts`)

```typescript
// src/modules/jobs/jobs.routes.ts
import { Router } from 'express';
import { authMiddleware } from '../../middlewares/auth.js';
import { rbacMiddleware } from '../../middlewares/rbac.js';
import { validateMiddleware } from '../../middlewares/validate.js';
import { createJobSchema } from './jobs.schema.js';
import * as jobsController from './jobs.controller.js';

const router = Router();

// Public routes
router.get('/', jobsController.listJobs);
router.get('/:id', jobsController.getJob);

// Company-only
router.post(
  '/',
  authMiddleware,
  rbacMiddleware('company'),
  validateMiddleware(createJobSchema),
  jobsController.createJob
);

// Admin-only
router.patch('/:id/approve', authMiddleware, rbacMiddleware('admin'), jobsController.approveJob);

export default router;
```

### Step 6: Register the router in `src/index.ts`

```typescript
// src/index.ts
import jobsRouter from './modules/jobs/jobs.routes.js';
// ...
app.use('/api/jobs', jobsRouter);
```

---

## 4. Creating a Frontend Module

### Step 1: Define TypeScript types (`src/types/[module].ts`)

```typescript
// src/types/job.ts
export interface Job {
  id: string;
  title: string;
  description: string;
  job_type: 'full_time' | 'part_time' | 'internship' | 'contract' | 'remote';
  location: string;
  salary_min?: number;
  salary_max?: number;
  skills_required: string[];
  status: 'active' | 'closed' | 'pending_approval' | 'draft' | 'rejected';
  company_name: string;
  logo_url?: string;
  created_at: string;
  application_deadline?: string;
}
```

### Step 2: Create API service functions (`src/services/[module].service.ts`)

```typescript
// src/services/jobs.service.ts
import api from '@/lib/axios';
import type { Job } from '@/types/job';

export const getJobs = async (params: { search?: string; job_type?: string; page?: number }) => {
  const { data } = await api.get<{ data: Job[]; meta: unknown }>('/jobs', { params });
  return data;
};

export const getJobById = async (id: string) => {
  const { data } = await api.get<{ data: Job }>(`/jobs/${id}`);
  return data.data;
};

export const createJob = async (input: Partial<Job>) => {
  const { data } = await api.post<{ data: Job }>('/jobs', input);
  return data.data;
};
```

### Step 3: Create a custom hook (`src/hooks/use[Module].ts`)

```typescript
// src/hooks/useJobs.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as jobsService from '@/services/jobs.service';

export const useJobs = (params: { search?: string; page?: number }) =>
  useQuery({
    queryKey: ['jobs', params],
    queryFn: () => jobsService.getJobs(params),
  });

export const useJob = (id: string) =>
  useQuery({
    queryKey: ['job', id],
    queryFn: () => jobsService.getJobById(id),
    enabled: !!id,
  });

export const useCreateJob = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: jobsService.createJob,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['jobs'] }),
  });
};
```

### Step 4: Create the page (`src/app/(dashboard)/company/jobs/page.tsx`)

```tsx
'use client';
import { useJobs } from '@/hooks/useJobs';
import { JobCard } from '@/components/forms/JobCard';

export default function CompanyJobsPage() {
  const { data, isLoading } = useJobs({ page: 1 });

  if (isLoading) return <div>Loading...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">My Job Posts</h1>
      <div className="grid grid-cols-1 gap-4">
        {data?.data.map((job) => (
          <JobCard key={job.id} job={job} />
        ))}
      </div>
    </div>
  );
}
```

### Step 5: Add a dashboard layout (`src/app/(dashboard)/company/layout.tsx`)

```tsx
// src/app/(dashboard)/company/layout.tsx
import { DashboardLayout } from '@/components/layouts/DashboardLayout';

export default function CompanyLayout({ children }: { children: React.ReactNode }) {
  return <DashboardLayout role="company">{children}</DashboardLayout>;
}
```

---

## 5. Module Reference

| Module        | Backend (`apps/api/src/modules/`) | Frontend (`apps/web/src/app/`)                     | Roles                   |
| ------------- | --------------------------------- | -------------------------------------------------- | ----------------------- |
| Auth          | `auth/`                           | `(auth)/`                                          | All                     |
| User Profiles | `users/`                          | `(dashboard)/*/profile`                            | All                     |
| Jobs          | `jobs/`                           | `jobs/`, `(dashboard)/company/jobs`                | Public, Company, Admin  |
| Applications  | `applications/`                   | `(dashboard)/student/applications`                 | Student, Company        |
| Quiz          | `quiz/`                           | `company/jobs/[id]/quiz`, `student/quiz/[id]`      | Company, Student        |
| Exams         | `exams/`                          | `company/jobs/[id]/exam`, `student/exam/[id]`      | Company, Student, Admin |
| Freelance     | `freelance/`                      | `freelance/`, `(dashboard)/company/freelance`      | Student, Company        |
| Appointments  | `appointments/`                   | `consultants/`, `(dashboard)/student/appointments` | Student, Consultant     |
| CV Builder    | `cv/`                             | `(dashboard)/student/cv`                           | Student                 |
| Campaigns     | `campaigns/`                      | `events/`, `(dashboard)/admin/campaigns`           | All, Admin              |
| Notices       | `notices/`                        | `notices/`, `(dashboard)/admin/notices`            | All, Admin              |
| Complaints    | `complaints/`                     | `complaints/`, `(dashboard)/admin/complaints`      | All, Admin              |

---

## 6. Database Patterns

### Always use parameterized queries

```typescript
// ✅ Correct — safe from SQL injection
const { rows } = await pool.query('SELECT * FROM jobs WHERE id = $1', [id]);

// ❌ Never — SQL injection risk
const { rows } = await pool.query(`SELECT * FROM jobs WHERE id = '${id}'`);
```

### Transactions for multi-table operations

```typescript
import { pool } from '../../config/db.js';

const client = await pool.connect();
try {
  await client.query('BEGIN');
  const { rows } = await client.query('INSERT INTO jobs (...) VALUES (...) RETURNING *', [...]);
  await client.query('INSERT INTO audit_logs (...) VALUES (...)', [...]);
  await client.query('COMMIT');
  return rows[0];
} catch (err) {
  await client.query('ROLLBACK');
  throw err;
} finally {
  client.release();
}
```

### Pagination helpers (use the existing utils)

```typescript
import { getPagination, getPaginationMeta } from '../../utils/pagination.js';

const { page, limit, offset } = getPagination(
  parseInt(req.query.page as string),
  parseInt(req.query.limit as string)
);
// ... run query with LIMIT $x OFFSET $y ...
const meta = getPaginationMeta(totalCount, page, limit);
// meta = { total, page, limit, totalPages, hasNext, hasPrev }
```

---

## 7. API Response Standards

Use the helpers in `src/utils/response.ts` — **do not call `res.json()` directly in controllers**.

```typescript
import { sendSuccess, sendCreated, sendError } from '../../utils/response.js';
import { AppError } from '../../middlewares/errorHandler.js';

// 200 success
sendSuccess(res, data, 'Jobs retrieved');

// 201 created
sendCreated(res, newRecord, 'Job created');

// 400 bad request (direct)
sendError(res, 'Invalid input', 400);

// Pass errors to global handler (preferred for 4xx/5xx)
return next(new AppError(404, 'Job not found'));
return next(new AppError(403, 'Access denied'));
```

**Response shape:**

```json
{ "success": true,  "message": "Job created",  "data": { "id": "...", "title": "..." } }
{ "success": false, "message": "Validation error", "errors": [{ "field": "title", "message": "Required" }] }
```

---

## 8. Authentication & Authorization

### Middleware names (import exactly as shown)

```typescript
import { authMiddleware } from '../../middlewares/auth.js';
// Attaches req.user = { userId, role, email } — throws 401 if missing/invalid

import { rbacMiddleware } from '../../middlewares/rbac.js';
// rbacMiddleware('admin') or rbacMiddleware('company', 'admin') — throws 403

import { validateMiddleware } from '../../middlewares/validate.js';
// validateMiddleware(zodSchema) — throws 400 with field errors
```

### Route pattern

```typescript
router.post(
  '/',
  authMiddleware, // 1. verify JWT
  rbacMiddleware('company'), // 2. check role
  validateMiddleware(createJobSchema), // 3. validate body
  controller.createJob // 4. handle request
);
```

### Reading the authenticated user in a controller

```typescript
import type { AuthRequest } from '../../middlewares/auth.js';

export const myController = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const { userId, role, email } = req.user!;
  // ...
};
```

### Frontend route protection (`src/middleware.ts`)

The Next.js middleware checks for a `refresh_token` httpOnly cookie and a `user_role` cookie set at login. Public routes (defined in `PUBLIC_ROUTES`) bypass the check.

```typescript
// Public routes that skip auth check:
const PUBLIC_ROUTES = [
  '/',
  '/login',
  '/register',
  '/forgot-password',
  '/jobs',
  '/consultants',
  '/freelance',
  '/events',
];
```

---

## 9. File Uploads

```typescript
import { upload } from '../../middlewares/upload.js';

// Single file on field "avatar"
router.post('/upload/avatar', authMiddleware, upload.single('avatar'), controller.uploadAvatar);

// Multiple files
router.post('/upload/documents', authMiddleware, upload.array('files', 5), controller.uploadDocs);
```

Allowed types: `jpeg`, `jpg`, `png`, `gif`, `pdf`, `doc`, `docx` — max **10 MB**.

Files are saved to `apps/api/uploads/` and served at `http://localhost:5000/uploads/<filename>`.

---

## 10. Email Notifications

Use the `sendMail` helper from `src/config/mailer.ts`:

```typescript
import { sendMail } from '../../config/mailer.js';

await sendMail(
  'user@example.com',
  'Verify your email',
  `<h1>Your OTP is <b>123456</b></h1><p>Expires in 15 minutes.</p>`
);
```

The `From` header is always `"NextStep Platform" <SMTP_USER>` — set `SMTP_USER` and `SMTP_PASS` in `.env`.

---

## 11. Frontend State Management

### Auth store — `src/stores/authStore.ts`

```typescript
import { useAuthStore } from '@/stores/authStore';

const { setAuth, clearAuth, updateUser, user, isAuthenticated } = useAuthStore();

// After login
setAuth(
  { id, email, name, role, isEmailVerified },
  accessToken // stored in sessionStorage automatically
);

// On logout
clearAuth();

// Update a field (e.g. after avatar upload)
updateUser({ avatarUrl: '/uploads/new-avatar.jpg' });
```

### Axios instance — `src/lib/axios.ts`

The axios instance (`@/lib/axios`) automatically:

- Reads the access token from `sessionStorage` and attaches it as `Authorization: Bearer <token>`
- On `401` response, calls `POST /auth/refresh` (uses the httpOnly `refresh_token` cookie)
- Retries the original request with the new token
- Redirects to `/login` if refresh fails

**Always import the shared instance — never call `axios.create()` in components:**

```typescript
import api from '@/lib/axios';

const { data } = await api.get('/jobs');
const { data } = await api.post('/auth/login', { email, password });
```

### React Query — `src/lib/queryClient.ts`

Default config: `staleTime: 5 min`, `retry: 1`, `refetchOnWindowFocus: false`.

Wrap the app root with providers:

```tsx
// src/app/layout.tsx
'use client';
import { QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { queryClient } from '@/lib/queryClient';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <QueryClientProvider client={queryClient}>
          {children}
          <Toaster position="top-right" />
        </QueryClientProvider>
      </body>
    </html>
  );
}
```
