# DocSheba Frontend — Build Plan (10 Phases)

> A multi-tenant Healthcare SaaS frontend for **DocSheba** (Doctor Prescription Platform).
> Backend: Express + Prisma + PostgreSQL at `/api/v1` (see `../DocSheba-backend`).
> Design: HTML mocks in `../DocSheba - Doctor Prescription SaaS Platform UI (2)`.
>
> Built with **Vite + React + TypeScript + MUI + TanStack Query + Zustand + React Router + RHF/Zod + Axios**.
> Methodology: Agile. Each phase = one shippable increment. Backend is read-only from this side.

---

## 0. Source-of-Truth Map

| Area                                 | Backend module                   | Design file                                              |
| ------------------------------------ | -------------------------------- | -------------------------------------------------------- |
| Auth + roles                         | `modules/auth`                   | —                                                        |
| Users (admin)                        | `modules/users`                  | `Super Admin Dashboard.html`                             |
| Patient profile                      | `modules/patients`               | —                                                        |
| Doctor profile + services            | `modules/doctors`                | `Doctor Profile.html`, `Fees Configuration.html`         |
| Doctor schedule (planned)            | _(future)_                       | `Schedule Management.html`                               |
| Appointments + calls                 | `modules/appointments`           | `Appointment Booking Form.html`, `Doctor Dashboard.html` |
| Prescriptions (15 sub-sections)      | `modules/presctiptions`          | `Prescription Builder.html`                              |
| Drug catalogue + drug templates      | `modules/drug`                   | —                                                        |
| Templates (advice/drug/treatment/Rx) | `modules/templates`              | `Template Management.html`                               |
| Assistants (User self-relation)      | `modules/users` + `modules/auth` | `Assistant Management.html`                              |
| SaaS Plans                           | `modules/saas-plan`              | `Super Admin Dashboard.html`                             |
| Subscriptions                        | `modules/subscription`           | `Super Admin Dashboard.html`                             |
| Invoices                             | `modules/invoice`                | `Super Admin Dashboard.html`                             |
| Referrals + agents                   | `modules/referrals`              | —                                                        |
| Audit logs                           | `modules/audit-logs`             | `Super Admin Dashboard.html`                             |

**API base:** `VITE_API_URL` → `${API}/api/v1`. **Auth:** Bearer JWT on `/auth/login`, refresh on `/auth/refresh`.
**Roles:** `PATIENT | DOCTOR | DOCTOR_ASSISTANT | ADMIN | SUPER_ADMIN`.

---

## Cross-Cutting Standards (apply every phase)

- **TypeScript strict.** No `any`. Share request/response types via `src/types/api.ts` derived from Zod schemas.
- **Layered structure** — feature-first folders:
    ```
    src/
      app/             # Router, providers, theme, error boundary
      api/             # axios instance, interceptors, endpoint clients
      auth/            # Zustand auth store, route guards, role helpers
      components/      # shared presentational components (Button, DataTable, FormField, EmptyState)
      features/<name>/ # hooks, components, pages, schemas per feature
      hooks/           # generic hooks
      lib/             # date, currency, formatters, role helpers
      pages/           # route-level shells that compose features
      routes/          # route table + lazy boundaries
      theme/           # MUI theme from design tokens
      types/           # shared TS types (Role, enums mirroring Prisma)
    ```
- **State boundaries:** server state → TanStack Query, UI/auth/global → Zustand, form state → RHF.
- **Validation:** every form + every server payload validated with Zod. Reuse schemas across client + payload typing.
- **Error UX:** Notistack snackbar via a single `useApiError()` hook. 401 → refresh-then-retry → logout.
- **Accessibility:** WCAG 2.1 AA (focus rings, labels, contrast from tokens, keyboard reachability).
- **Testing:** RTL + Jest. Each feature ships with at least: 1 happy-path render test + 1 schema test + 1 critical hook test.
- **Quality gates:** ESLint + Prettier + Husky `pre-commit` (lint + typecheck) and `pre-push` (tests). GitHub Actions mirrors local gates + builds preview.
- **Sentry:** wrap `<RouterProvider>` in error boundary, send release + user id (no PII fields).

---

## Phase 1 — Foundation, Theme & API Plumbing

**Goal:** A blank, themed, deployable shell with login routing — no business screens yet.

**Scope**

- Vite + React + TS scaffold; absolute imports (`@/`).
- Install core + add-ons: `@mui/material @emotion/react @emotion/styled @mui/icons-material @tanstack/react-query zustand react-router-dom react-hook-form @hookform/resolvers zod axios notistack @sentry/react`.
- Devtools: ESLint, Prettier, Husky, `lint-staged`, RTL/Jest, `@types/*`, `vitest`-or-Jest decision (default Jest per stack).
- **Design tokens → MUI theme** at `src/theme/index.ts` mirroring `DocSheba Design Foundation.html` (teal palette, Plus Jakarta Sans + DM Serif Display, spacing, radius, shadows). Light theme first.
- **Axios instance** (`src/api/client.ts`) with `baseURL`, `withCredentials`, request interceptor (attach access token), response interceptor (handle 401 → refresh → retry → on fail logout), uniform error mapper.
- **TanStack Query** provider with sensible defaults (`staleTime: 60s`, `retry: 1`, `refetchOnWindowFocus: false`).
- **Zustand auth store**: `accessToken`, `user`, `setSession`, `clear`. Persist non-sensitive bits to `localStorage`; access token in memory only (refresh token cookie or storage TBD with backend).
- **Router shell**: `/` redirects by role, `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`, `404`.
- **Layouts**: `<PublicLayout>`, `<AppLayout>` (sidebar + topbar placeholders).
- **Sentry** init (env-gated), global `<ErrorBoundary>`, Notistack `<SnackbarProvider>`.
- **Health check** ping to `/api/v1/health` on app boot (dev banner if down).
- **CI**: GitHub Actions — install, typecheck, lint, test, build.

**Deliverables**: app runs at `vite dev`, themed, login form posts to `/auth/login`, `/me` populates store, role-aware redirect to a placeholder dashboard.

**Definition of Done**: token persists across refresh via refresh flow; CI green; Lighthouse a11y > 90 on login.

---

## Phase 2 — Auth & Account Lifecycle

**Goal:** Complete the auth surface so every other phase can rely on a real user/session.

**Backend used** (`/api/v1/auth/*`)

- `POST /register`, `POST /verify-email`, `POST /login`, `POST /refresh`, `POST /forgot-password`, `POST /reset-password`, `POST /logout`, `POST /change-password`, `GET /me`.

**Scope**

- `features/auth/` with RHF + Zod for: Register, Verify Email (code input), Login, Forgot Password, Reset Password, Change Password.
- **Role-aware post-login redirect**:
    - `PATIENT` → `/portal` (Phase 4)
    - `DOCTOR` / `DOCTOR_ASSISTANT` → `/dashboard` (Phase 5)
    - `ADMIN` → `/clinic` (Phase 8)
    - `SUPER_ADMIN` → `/admin` (Phase 9)
- **Route guards**: `<RequireAuth roles={[…]}>` reading from auth store. Redirect to `/login?next=…` on miss.
- **Session bootstrap**: on app load, if refresh token present → silent refresh + fetch `/me` before rendering protected routes (suspense).
- **Notistack** standardized variants for success/error.
- **Sentry**: tag user id + role on session change.

**Tests**: login happy path, expired token triggers refresh, role guard denies wrong role.

---

## Phase 3 — Shell, Navigation & Design System Primitives

**Goal:** A shared, reusable UI vocabulary so every later phase ships fast.

**Scope**

- `<AppLayout>`: sidebar (role-filtered nav), topbar (search, notifications, user menu, role badge), responsive drawer for mobile.
- **Component library** (`src/components/`):
    - `DataTable` (server-paginated, sortable, RTL-friendly), `FilterBar`, `EmptyState`, `PageHeader`, `StatCard`, `SectionCard`, `ConfirmDialog`, `RoleBadge`, `StatusChip` (maps every Prisma enum: `AppointmentStatus`, `PaymentStatus`, `SubscriptionStatus`, `PrescriptionStatus`, `AccountStatus`).
    - **Form primitives** wired to RHF: `TextField`, `SelectField`, `DateField`, `TimeField`, `NumberField`, `SwitchField`, `AsyncAutocomplete`, `FileUpload`.
- **Storybook-lite docs page** (a single `/internal/components` dev-only route) for visual regression.
- **Theming**: dark-mode toggle scaffold (off-by-default, ship later).
- **i18n stub** (English now; Bangla planned — keep all strings in `src/lib/i18n/` even if static).
- **Print stylesheet base** (used heavily by prescription printing in Phase 6).

**Tests**: `DataTable` interaction, `StatusChip` snapshots per enum.

---

## Phase 4 — Patient Portal: Booking + My Care

**Goal:** Patient role end-to-end so we exercise appointments, services, and payments early.

**Backend used**

- `GET /doctors/:userId/profile`, `GET /doctors/:doctorId/services`
- `GET /appointments` (scoped to PATIENT), `POST /appointments`, `GET /appointments/:id`, `DELETE /appointments/:id` (cancel)
- `PUT /patients/:userId/profile`, `GET /patients/:userId/profile`
- `GET /prescriptions/:id` (read-only — patient view)

**Screens** (use `Appointment Booking Form.html` as the reference)

- **Doctor directory** + **Doctor profile page** (specialty, qualifications, clinic, services list).
- **Booking flow**: choose service (`ServiceType` + fee + duration) → date/time → chief complaint → payment method → confirm → success with serial no.
- **My appointments** list with status filter; cancel action with confirm dialog (blocks for `COMPLETED`/`CANCELLED`).
- **My profile** (PatientProfile fields: regNo, DOB, sex, blood group, address, weight, height).
- **My prescriptions** read-only viewer (lists `Prescription` summaries; click → full clinical view).

**Notes**

- Respect `appointmentRateLimit` from backend — debounce double-submits and surface 429.
- Show service-type icon + label (`IN_PERSON | VIDEO_CALL | AUDIO_CALL | CHAT | HOME_VISIT | REPORT_REVIEW`).

**Tests**: booking schema rejects past dates, cancel disabled when status terminal.

---

## Phase 5 — Doctor Dashboard, Profile & Services

**Goal:** Doctors can fully configure their professional presence and see today's queue.

**Backend used**

- `GET/PATCH /doctors/:userId/profile`
- `GET/POST/PATCH/DELETE /doctors/:doctorId/services`
- `GET /appointments` (scoped to DOCTOR), `PATCH /appointments/:id`, call endpoints (`/call/start`, `/call/end`)

**Screens** (refs: `Doctor Dashboard.html`, `Doctor Profile.html`, `Fees Configuration.html`)

- **Today's dashboard**: KPIs (appointments today, in-progress, completed, revenue), next-up queue, recent activity.
- **Doctor profile editor**: specialty, qualifications, license #, signature image upload (Cloudinary URL flow), clinic name/address, availability toggle.
- **Services manager** (Fees Configuration): table per `ServiceType` with fee, duration, isActive, description; add/edit dialog enforcing the `(doctorId, serviceType)` unique constraint client-side before submit.
- **Appointment workspace**: row → detail drawer → can mark CONFIRMED / IN_PROGRESS / COMPLETED, start/end call (only for VIDEO/AUDIO and CONFIRMED), capture chief complaint and notes.

**Tests**: services duplicate guard, call start blocked when status not CONFIRMED.

---

## Phase 6 — Prescription Builder (Heaviest Phase)

**Goal:** The clinical core — fully editable Rx with all 15 sub-sections.

**Backend used** — `GET/PATCH/POST/DELETE /prescriptions/...` covering:

- Root: `POST /prescriptions`, `GET /:id`, `PATCH /:id`, `POST /:id/print`
- Sub-sections (each is its own list/upsert API):
  `chief-complaints`, `history` (PUT upsert), `examinations`, `diagnoses`, `investigations`, `rx` (drug items), `advice`, `reports`, `bmi` (PUT upsert), `drug-history`, `plans`, `notes`
- Drugs autocomplete: `GET /drugs?search=…`

**UX** (ref: `Prescription Builder.html`)

- **Two-pane layout**: left = clinical sections (collapsible), right = live A4 preview that mirrors final print.
- **Section components** — one per Prisma model, each handling its CRUD + drag-to-reorder via `sortOrder`.
- **Smart drug picker**: `AsyncAutocomplete` against `/drugs` with brand/generic display; `customBrand` fallback when off-catalog.
- **BMI auto-calc**: weight + height inputs compute `bmiValue`, `bmiClass`, `idealWeightKg` client-side; persisted via PUT.
- **History flags**: a single chip-grid for all 15 boolean flags + free-text `otherNotes`.
- **Status machine**: DRAFT → FINALIZED → PRINTED. Disable edits once `FINALIZED`/`PRINTED`. "Finalize" gate confirms no missing required sections.
- **Print**: dedicated print route `/prescriptions/:id/print` using print stylesheet; calls `POST /:id/print` to flip status.
- **Optimistic updates** per sub-section list with TanStack Query.
- **Auto-save** debounced PATCH on metadata changes.

**Tests**: state machine transitions, sortOrder reordering, BMI calculator, drug autocomplete picks `drugId` not `customBrand` when matched.

---

## Phase 7 — Templates & Drug Catalogue

**Goal:** Reduce repetitive typing for doctors; let admins maintain the drug master.

**Backend used**

- `GET/POST/PATCH/DELETE /templates/{advice|drugs|treatments|prescriptions}`
- `GET/POST/PATCH/DELETE /drugs` and `GET/POST/PATCH/DELETE /drugs/templates`

**Screens** (refs: `Template Management.html`)

- **Template hub** with 4 tabs: Advice, Drug, Treatment, Prescription.
- Each tab: list (own + shared), create/edit modal, `isShared` toggle (visible to other doctors when on).
- **Drug template editor**: line-item builder identical to Rx Items (drug + dose + instruction + duration).
- **"Insert template"** action inside Phase-6 Prescription Builder (advice → append; drug → bulk create RxItems; prescription template → seed multiple sections).
- **Drug catalogue admin (ADMIN/SUPER_ADMIN only)**: searchable table, add/edit (`brandName`, `genericName`, `drugClass`, `strength`, `form`), soft-delete via `isActive`.

**Tests**: template insert preserves order, soft-deleted drug still resolves on existing RxItems.

---

## Phase 8 — Clinic Admin: Assistants, Patients, Reports

**Goal:** ADMIN / clinic-owner workflows.

**Backend used**

- `GET /users` (admin list), `PATCH /users/:id`, `PATCH /users/:id/status`, `DELETE /users/:id`
- Doctor↔Assistant link via `User.assistantId` (assistants are `DOCTOR_ASSISTANT` users with `assistantId` pointing at a doctor)
- `GET /patients/:userId/profile`, all appointments scoped admin-side
- `GET /referral-agents`, `POST /referral-agents`, `PATCH /referral-agents/:id`, `DELETE /referral-agents/:id`
- `GET /referrals`, `POST /referrals`, `PATCH /referrals/:id/pay`

**Screens** (refs: `Assistant Management.html`)

- **Staff page**: list of staff (DOCTOR + DOCTOR_ASSISTANT), invite/register, link assistant → doctor, status changes (PENDING/ACTIVE/INACTIVE/SUSPENDED).
- **Patients directory**: search, view profile, see appointment + prescription history.
- **Appointments overview** (clinic-wide): same DataTable as Doctor view but unscoped + extra columns (doctor, paymentStatus).
- **Referral agents**: CRUD with `commissionType` + `commissionValue` rules; deactivate (soft).
- **Referrals ledger**: filter by agent / paid / unpaid, mark-paid action, totals header (uses meta from API).
- **Reports** (basic): revenue by doctor, by service type, by date range — built from existing list endpoints (no new backend).

**Tests**: assistant link enforces doctor role, mark-paid flips `isPaid` + `paidAt` optimistically.

---

## Phase 9 — Super Admin: SaaS Control Plane

**Goal:** Platform-owner tooling — plans, tenant subscriptions, billing.

**Backend used**

- `GET/POST/PATCH /saas/plans`, `GET /saas/plans/:id`
- `GET /subscriptions/me`, `POST /subscriptions`, `GET /subscriptions/:id`, `PATCH /subscriptions/:id`, `POST /subscriptions/:id/cancel`
- `GET /invoices`, `GET /invoices/:id`, `PATCH /invoices/:id`
- `GET /audit-logs`, `GET /audit-logs/:id`
- `GET /users` for tenant lookups

**Screens** (ref: `Super Admin Dashboard.html`)

- **Platform KPIs**: tenants, MRR, ARR, churn, trials, past-due — computed from `Subscription` + `Invoice` lists.
- **Plan manager**: CRUD `SaasPlan` (tier, monthly/yearly price, limits, features JSON editor with key/value table fallback to JSON view).
- **Tenants & subscriptions**: list of subscribers, plan + status (`TRIAL/ACTIVE/EXPIRED/CANCELLED/PAST_DUE`), upgrade/downgrade, cancel with note.
- **Invoices**: list with filters (status, cycle, period), detail view, mark-paid (`PATCH /invoices/:id`), receipt printout.
- **Audit log viewer**: paginated, filter by `action`, `tableName`, `userId`; JSON diff viewer for `changes`.
- **Subscription billing widget** for ADMIN: their own `/subscriptions/me`, next billing, recent invoices, upgrade CTA.

**Tests**: features JSON editor round-trips, cancel flow records `cancellationNote`.

---

## Phase 10 — Polish, Hardening & Launch

**Goal:** Make it ship-ready for production.

**Scope**

- **Performance**: route-level code splitting, prefetch on hover, image lazy-loading, MUI tree-shaking audit, bundle analyzer in CI.
- **Accessibility audit**: keyboard tour every page, axe-core in tests, color-contrast pass, focus management on dialogs/drawers.
- **Internationalization**: switch from string-literal map to `react-i18next`; Bangla pack stubbed (clinical terms kept in English).
- **Resilience**: offline detection banner, retry logic on intermittent failures, global error boundary screens with Sentry feedback widget.
- **Print fidelity** (final): A4 + thermal-friendly Rx layouts, watermark when status not `FINALIZED`.
- **E2E** (Playwright) for top 5 flows: login, book, finalize Rx, print, upgrade plan.
- **Security pass**: CSP headers via host config, no tokens in URLs, sanitize all rich-text rendered server fields, verify CORS expectations match backend `CLIENT_URL`.
- **Observability**: Sentry release tagging, basic web-vitals beacon.
- **Docs**: update `README.md` + `CONTRIBUTING.md`, env-var reference, role/permission matrix.
- **Release**: tag `v1.0.0`, GitHub Actions deploy pipeline (preview on PR, prod on tag).

**Definition of Done**: green CI, Lighthouse Performance > 85 / A11y > 95 on top 10 routes, Sentry receives a forced test event, runbook reviewed.

---

## Backend Sync Protocol (Agile)

Backend evolves day-by-day. Rules to stay in sync without breaking:

1. **Single source of truth** — re-import from `swagger.yml` whenever a phase starts; regenerate `src/types/api.ts` if we adopt `openapi-typescript` (recommended in Phase 3).
2. **Adapter layer** — every endpoint goes through `src/api/<feature>.ts`. No raw axios in components. Lets us absorb backend renames in one place.
3. **Feature flags** — gate new endpoints with `import.meta.env.VITE_FEATURE_*` until they land in main backend.
4. **Contract tests** — snapshot known response shapes per endpoint; fail loud when backend drifts.
5. **PR checklist** — every frontend PR lists the backend commit hash it was built against.

---

## File-Path Cheat Sheet

- Theme tokens → match `../DocSheba - Doctor Prescription SaaS Platform UI (2)/DocSheba Design Foundation.html`
- API routes → `../DocSheba-backend/src/routes/index.ts` and `modules/*/routes.ts`
- Schema → `../DocSheba-backend/prisma/schema.prisma`
- Swagger → `../DocSheba-backend/swagger.yml`

---

_Last reviewed: 2026-04-30. Update this doc at the start of every phase and on every backend-breaking change._
