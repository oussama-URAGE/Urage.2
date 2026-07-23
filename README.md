# URAGE API (Phase 2)

NestJS + PostgreSQL + Prisma backend powering the URAGE marketing site's
dynamic content and forms, plus the foundation for the client/admin
dashboards (Phase 3).

## Stack
- NestJS + TypeScript
- PostgreSQL + Prisma ORM
- JWT auth (access + refresh tokens, bcrypt-hashed), role-based guards
- class-validator DTOs on every endpoint
- Swagger/OpenAPI docs
- Helmet, CORS, rate limiting (global + tighter limits on public forms)
- Resend for transactional email (booking confirmations, contact notifications)

## Getting started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env
   # then fill in DATABASE_URL, JWT secrets, and (optionally) RESEND_API_KEY
   ```

3. **Generate the Prisma client and run migrations**
   ```bash
   npx prisma generate
   npx prisma migrate dev --name init
   ```
   > This sandbox's build environment blocks `binaries.prisma.sh`, so
   > `prisma generate` could not be run here. On any machine with normal
   > internet access this is a standard, one-time step — no code changes
   > needed. All the `no-unsafe-*` lint findings you'd see if you lint this
   > project before running `prisma generate` are a direct result of that;
   > they resolve once the client is generated.

4. **Run the dev server**
   ```bash
   npm run start:dev
   ```
   API: `http://localhost:3001/api`
   Swagger docs: `http://localhost:3001/api/docs`

## Structure
- `prisma/schema.prisma` — full data model (users, roles, projects, services,
  portfolio, pricing, bookings, invoices, payments, blog, media, audit logs,
  etc.)
- `src/auth` — register/login/refresh/logout, JWT strategies, roles guard
- `src/users` — admin user management
- `src/services`, `src/portfolio`, `src/pricing`, `src/faq`,
  `src/testimonials`, `src/blog` — CMS-style content: public GET endpoints,
  admin-only writes
- `src/contact`, `src/bookings` — public submission endpoints matching the
  Phase 1 frontend forms, with email notifications via `src/mail`
- `src/common` — shared guards, decorators, pagination DTO, exception filter

## Roles
`VISITOR` (default, unauthenticated) → `CLIENT` (registered) → `ADMIN`
(full access). Enforced via `@Roles()` + `RolesGuard` on top of `JwtAuthGuard`.

## Connecting the Phase 1 frontend
The Next.js app's `/api/contact` and `/api/booking` routes currently
validate and log submissions locally. Point them at this API's
`POST /api/contact` and `POST /api/bookings` instead once both are deployed,
or call this API directly from the frontend and remove the local routes.

## Next (Phase 3)
Client dashboard (projects, files, invoices, messages) and admin dashboard
(analytics, full CMS UI, media library) build on top of this API's existing
`Project`, `Invoice`, `Payment`, `Message`, `Notification`, and `MediaAsset`
models — the schema is already in place for it.
