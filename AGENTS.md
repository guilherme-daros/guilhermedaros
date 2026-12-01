# Developer Agent Guide (`AGENTS.md`)

This guide is designed for AI coding agents (such as Google Antigravity) and human developers working on the **Blog-JS** project. It outlines the project's technical architecture, developer workflows, testing strategies, coding constraints, and directory mapping.

---

## 🏗️ Project Architecture

**Blog-JS** is a modern full-stack product & software engineering blog platform built with Next.js 16, React 19, Prisma 7, and Tailwind CSS. It splits features into a public blog site and an admin dashboard.

```mermaid
graph TD
    UI[React Components / Pages] -->|Reads| Services[Service Layer]
    UI -->|Mutations| SA[Server Actions]
    SA -->|Validates Input| Zod[Zod Schemas]
    SA -->|Checks Auth / Role| Auth[NextAuth + actionHelpers]
    SA -->|Delegates Logic| Services
    Services -->|Queries / Transactions| Prisma[Prisma Client]
    Prisma -->|Interacts| DB[(PostgreSQL)]
```

### 🔑 Key Patterns & Architecture Guidelines

> [!IMPORTANT]
> **Rule 1: Service Layer Pattern**
> All core domain and business logic **MUST** reside inside the service layer (`./lib/services/`).
> - **Do NOT** perform direct database queries (using `prisma.*` or raw `pg.Pool`) or write complex business rules inside Server Actions, route handlers, or page components.
> - **Server Actions** (`./app/actions/`) are only responsible for rate limiting, authentication/role checks (`lib/actionHelpers.ts`), validation (via Zod), calling services, and executing route caching/redirection operations (`revalidatePath`, `redirect`).

> [!TIP]
> **Rule 2: Boundary Validations**
> Always define and validate payload types with **Zod** (`./lib/validations/`) at entry points (like Server Actions or API routes) before invoking domain services, and format errors with `formatActionError`.

> [!WARNING]
> **Rule 3: Authentication and Authorization**
> NextAuth handles authentication (`lib/auth.ts`) and `proxy.ts` guards `/admin/:path*`. Administrative mutations **MUST** verify the `"admin"` role (`withAdminAction` / `withAdminActionState`); the `"viewer"` role is strictly read-only across the entire admin dashboard.

> [!NOTE]
> **Rule 4: Styling Conventions**
> The project uses **Tailwind CSS** for layout, typography, and styling. Shared design system primitives reside under `./components/ui/` in strict `kebab-case` (e.g., `button`, `input`, `badge`, `label`, `textarea`, `select`, `alert`, `dialog`, `sheet`, `sidebar`, `theme-toggle`). Avoid creating legacy CSS Modules (`*.module.css`); compile all visual components using Tailwind's styling tokens and utility classes.

---

## 📁 Directory Structure & Key Files

For a quick reference of the codebase:

*   **Database Schema & Seed**:
    *   [`prisma/schema.prisma`](./prisma/schema.prisma) — Database models and indexes (Post, Subscriber, Message, SocialLink, User).
    *   [`scripts/seed.mjs`](./scripts/seed.mjs) — Populates local development database idempotently (or imports `prisma/db_export.json` and syncs sequences).
*   **Service Layer (Domain Logic)**:
    *   [`lib/services/postService.ts`](./lib/services/postService.ts) — Management of posts, HTML sanitization, safe PostgreSQL full-text search, pagination, blog metrics, view increments, and transactional feature toggles.
    *   [`lib/services/userService.ts`](./lib/services/userService.ts) — Safe user projections (omitting `password_hash`), credential verification, password hashing, and safe user deletion.
    *   [`lib/services/messageService.ts`](./lib/services/messageService.ts) — Contact message inbox queries and mutations.
    *   [`lib/services/subscriberService.ts`](./lib/services/subscriberService.ts) — Newsletter subscription operations.
    *   [`lib/services/socialService.ts`](./lib/services/socialService.ts) — Administration of social profile links.
*   **Entrypoints & Handlers**:
    *   [`app/actions/admin.ts`](./app/actions/admin.ts) — Admin-only server actions.
    *   [`app/actions/public.ts`](./app/actions/public.ts) — Rate-limited public form submissions and post view tracking.
    *   [`lib/validations/`](./lib/validations) — Shared Zod boundary schemas (`admin.ts`, `public.ts`).
    *   [`proxy.ts`](./proxy.ts) — Next.js 16 authentication & role-guard proxy for `/admin/:path*`.
*   **Configuration & Shared Helpers**:
    *   [`lib/config/site.ts`](./lib/config/site.ts) — Canonical site name, contact email, and `getSiteUrl()`.
    *   [`lib/og.ts`](./lib/og.ts) — Shared OpenGraph palette and cached `JetBrainsMono` font loader.
    *   [`lib/sanitize.ts`](./lib/sanitize.ts) — Serverless-safe HTML allowlist sanitizer and TOC heading extractor.
    *   [`lib/auth.ts`](./lib/auth.ts) — NextAuth.js handler setup.
    *   [`lib/prisma.ts`](./lib/prisma.ts) — Prisma Client initialization singleton.
    *   [`next.config.ts`](./next.config.ts) — Next.js settings, dev origins, and HTTP security headers.
*   **UI Components & Shared Primitives**:
    *   [`components/ui/`](./components/ui) — Shared `kebab-case` design system primitives built with Tailwind CSS.
    *   [`components/admin/`](./components/admin) — Admin layout, header context (`AdminHeaderContext.tsx`), tables (`AdminTable.tsx`), and forms.
    *   [`components/public/`](./components/public) — Public blog layout sections, post cards/rows, and article components.

---

## 💻 Essential Commands

Here is a list of commands you can use to develop, sync, and test:

| Command | Script / Target | Description |
| :--- | :--- | :--- |
| **`npm install`** | Dependency Setup | Installs Node modules and runs `prisma generate` post-install. |
| **`npm run dev:local`** | [`scripts/dev.sh`](./scripts/dev.sh) | Bootstraps `.env` if missing, starts Docker PostgreSQL, pushes schema, seeds sample data if empty, and starts Next.js dev server. |
| **`npm run db:push`** | Prisma CLI | Pushes `prisma/schema.prisma` to the configured PostgreSQL database. |
| **`npm run db:seed`** | [`scripts/seed.mjs`](./scripts/seed.mjs) | Runs the idempotent database seed script. |
| **`npm run db:sync`** | [`scripts/sync-db.sh`](./scripts/sync-db.sh) | Clones a remote PostgreSQL database into local Docker PostgreSQL. |
| **`npm run typecheck`** | TypeScript | Runs `tsc --noEmit`. |
| **`npm run lint`** | ESLint | Lints code syntax and styling patterns. |
| **`npm run test`** | Vitest Runner | Runs the unit and integration test suite. |
| **`npm run build`** | [`scripts/build.mjs`](./scripts/build.mjs) | Runs `prisma db push` when `VERCEL=1` and builds the Next.js production bundle. |

---

## 🧪 Testing Guidelines

This codebase uses **Vitest** and **React Testing Library** for testing.

*   Tests are located within `__tests__` directories relative to their files (e.g., `./lib/services/__tests__/`, `./app/actions/__tests__/`).
*   **Service Mocking in Page/Action Tests**: Page and Server Action tests mock `./lib/services/*` directly rather than `prisma`.
*   **Database Mocking in Service Tests**: Service unit tests do not hit a live database; database operations are mocked in [`vitest.setup.ts`](./vitest.setup.ts).
*   **Routing & Authentication Mocking**: `next/navigation` and `next-auth` are mocked in [`vitest.setup.ts`](./vitest.setup.ts).
*   **React 19 Hooks**: `useActionState` and `useTransition` are mocked in [`vitest.setup.ts`](./vitest.setup.ts) to enable offline testing without a full Next.js server environment.

Always run `npm run typecheck`, `npm run lint`, and `npm run test` to confirm updates do not break static checks or existing behavior.
