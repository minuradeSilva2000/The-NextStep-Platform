# Phase 0 — Completed Tasks

## 0.1 Monorepo Root

- `package.json` (workspaces: apps/_, packages/_)
- `.gitignore`, `.editorconfig`, `.prettierrc`, `.eslintrc.json`, `.lintstagedrc.json`
- Husky v9 installed, `.husky/pre-commit` runs `npx lint-staged`

## 0.2 Backend — apps/api

- `package.json` (name: @nextstep/api), `tsconfig.json`
- `src/index.ts` — Express app with Helmet, CORS, Morgan, static /uploads, /api/health
- `src/config/db.ts` — pg Pool, ssl rejectUnauthorized:false, max:10
- `src/config/env.ts` — all env vars typed
- `src/config/jwt.ts` — sign/verify access + refresh tokens
- `src/config/mailer.ts` — nodemailer transporter
- `src/middlewares/auth.ts` — Bearer JWT extraction
- `src/middlewares/rbac.ts` — role-based access control
- `src/middlewares/errorHandler.ts` — AppError class + global handler
- `src/middlewares/validate.ts` — Zod schema validation
- `src/middlewares/upload.ts` — multer disk storage, 10MB limit
- `src/utils/response.ts` — sendSuccess, sendCreated, sendError
- `src/utils/pagination.ts` — getPagination, getPaginationMeta
- All 12 module dirs created (auth, users, jobs, applications, quiz, exams, freelance, appointments, cv, campaigns, notices, complaints)
- `.env` with real Neon connection strings, `.env.example` template

## 0.3 Frontend — apps/web

- Created via `create-next-app@16.1.6` (Next.js 16, React 19, TypeScript, Tailwind v4, App Router, src-dir)
- All dependencies installed: axios, @tanstack/react-query, zustand, react-hook-form, zod, @hookform/resolvers, react-hot-toast, lucide-react, date-fns, recharts
- `src/lib/axios.ts` — Axios instance, JWT interceptors, refresh on 401
- `src/lib/queryClient.ts` — React Query client, 5min staleTime
- `src/stores/authStore.ts` — Zustand auth store with persist middleware
- `src/middleware.ts` — Next.js route protection, role-based redirects
- Full directory structure: app/(auth), app/(dashboard)/{student,company,consultant,admin}, components/{ui,forms,layouts}, hooks, lib, stores, services, types

## 0.4 Database — Neon

- 44 tables confirmed in public schema
- Seed data: admin@nextstep.lk, job_categories populated
- Connection verified from API (node-postgres)
