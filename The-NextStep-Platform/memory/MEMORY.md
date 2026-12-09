# NextStep Platform — Session Memory

## Project Overview

Full-stack job/career platform monorepo. Stack: Next.js 14 App Router + Express + PostgreSQL (Neon) + TypeScript.

## Monorepo Structure

```
apps/api        → Express + TypeScript backend (port 5000)
apps/web        → Next.js 16 frontend (port 3000)
packages/shared → Shared types/utils
```

## Phase 0 — COMPLETED (2026-03-04)

All Phase 0 tasks done. See details in `memory/phase0.md`.

## Key Config

- Neon DB: 44 tables confirmed, seed data present (admin@nextstep.lk, job categories)
- Git safe.directory fix applied: `git config --global --add safe.directory "E:/3rd Year/The-NextStep-Platform"`
- API env: `apps/api/.env` has real Neon connection strings
- Web env: `apps/web/.env.local` has `NEXT_PUBLIC_API_URL=http://localhost:5000/api`

## Dev Commands

- API: `cd apps/api && npm run dev`
- Web: `cd apps/web && npm run dev`
- DB migrate: `cd apps/api && npm run db:migrate`
