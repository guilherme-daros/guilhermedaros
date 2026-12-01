# Blog-JS

A full-stack product & software engineering blog platform built with **Next.js 16 (App Router)**, **React 19**, **Prisma 7**, and **Tailwind CSS + shadcn/ui**, featuring a terminal-inspired public blog and a role-guarded administrative dashboard.

## 🚀 Key Features

- **Public Blog**: Browse, filter by topic, full-text search, and read technical articles with a live reading progress bar, table of contents, dynamic Open Graph cards, and debounced view telemetry.
- **Admin Dashboard**: Manage posts, messages, newsletter subscribers, social links, and user accounts with strict `"admin"` vs read-only `"viewer"` role enforcement.
- **Service Layer Architecture**: All domain queries, transactions, sanitization, and invariants live inside `lib/services/`.
- **Security & Validation**: NextAuth JWT sessions, boundary Zod validation (`lib/validations/`), serverless-safe `xss` HTML allowlist sanitization, bounded per-entry IP rate limiting, and baseline security headers.
- **Automated Verification**: Vitest + React Testing Library unit/integration suite, ESLint, TypeScript (`tsc --noEmit`), and GitHub Actions CI.

---

## 🛠️ Technology Stack

- **Framework**: Next.js 16 (App Router, Server Actions, `proxy.ts`)
- **UI & Styling**: React 19, Tailwind CSS, Radix UI / shadcn primitives, Cursor Light & Midnight themes
- **Database & ORM**: PostgreSQL 17 (Docker Compose locally) + Prisma 7 (`@prisma/adapter-pg`)
- **Authentication**: NextAuth.js v4 (`CredentialsProvider`, JWT strategy)
- **Validation & Sanitization**: Zod v4 & `xss` HTML allowlist sanitizer
- **Testing**: Vitest 4 & React Testing Library

---

## 📁 Directory Structure

```text
├── app/
│   ├── (public)/         # Public pages, layout, and post/[slug] OG/Twitter images
│   ├── admin/            # Protected admin dashboard routes
│   ├── actions/          # Server Actions (admin.ts, public.ts)
│   ├── api/auth/         # NextAuth route handler
│   ├── login/            # Admin sign-in page
│   ├── opengraph-image.tsx
│   ├── robots.ts
│   └── sitemap.ts
├── components/
│   ├── admin/            # Admin dashboard forms, header context, tables, and modals
│   ├── public/           # Public blog sections, cards, and article components
│   └── ui/               # Shared kebab-case Tailwind / shadcn primitives
├── lib/
│   ├── config/           # Canonical site metadata and URL helpers (site.ts)
│   ├── services/         # Domain service layer (post, user, message, subscriber, social)
│   ├── validations/      # Zod boundary schemas (admin.ts, public.ts)
│   ├── actionHelpers.ts  # Auth wrappers and Zod error formatting
│   ├── auth.ts           # NextAuth configuration
│   ├── format.ts         # Deterministic UTC date & number formatters
│   ├── og.ts             # Shared OpenGraph palette & font loader
│   ├── prisma.ts         # Prisma singleton
│   ├── rateLimit.ts      # Bounded per-entry rate limiter
│   └── sanitize.ts       # HTML allowlist sanitizer & TOC parser
├── prisma/
│   └── schema.prisma     # PostgreSQL schema and indexes
├── scripts/
│   ├── build.mjs         # VERCEL-aware production build runner
│   ├── dev.sh            # Local Docker Postgres + schema push + seed + dev server
│   ├── seed.mjs          # Idempotent sample seed / JSON import + sequence sync
│   └── sync-db.sh        # Production-to-local database clone utility
├── proxy.ts              # Next.js 16 auth & admin-route proxy
└── vitest.config.mts     # Vitest test runner configuration
```

---

## 💻 Getting Started

### Prerequisites

- **Node.js** 20+ (22+ recommended)
- **Docker** & **Docker Compose**
- **npm**

### Local Development

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start the local environment**:
   ```bash
   npm run dev:local
   ```
   This automatically creates `.env` from `.env.example` (if missing), starts the Docker PostgreSQL container, pushes the Prisma schema, seeds sample posts and default users (`admin` / `admin1234`, `viewer` / `viewer1234`) when empty, and launches `next dev`.

### Useful Commands

| Command | Description |
| :--- | :--- |
| `npm run dev:local` | Starts Docker Postgres, syncs schema, seeds if empty, and runs `next dev`. |
| `npm run dev` | Starts only the Next.js development server. |
| `npm run db:push` | Pushes `prisma/schema.prisma` to `DATABASE_URL`. |
| `npm run db:seed` | Seeds default users/posts (or imports `prisma/db_export.json` if present). |
| `npm run db:sync -- <URL>` | Clones data from a remote PostgreSQL database into local Docker Postgres. |
| `npm run typecheck` | Runs `tsc --noEmit`. |
| `npm run lint` | Runs ESLint across the project. |
| `npm run test` | Runs the Vitest unit & integration test suite. |
| `npm run build` | Builds for production (automatically runs `prisma db push` first when `VERCEL=1`). |
