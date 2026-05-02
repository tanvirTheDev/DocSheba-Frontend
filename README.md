# DocSheba — Frontend

Doctor Prescription SaaS Platform UI. Built against the Express/Prisma backend at
`../DocSheba-backend` and the design HTML mocks at
`../DocSheba - Doctor Prescription SaaS Platform UI (2)`.

> Phase 1 of [claude.md](./claude.md) is shipped — foundation, theme, auth shell.
> See `claude.md` for the full 10-phase plan.

## Stack

- **React 18** + **TypeScript** (strict)
- **Vite 6** (dev/build), **Vitest? no — Jest** (per spec)
- **MUI v6** + Emotion (theme mirrors design tokens)
- **TanStack Query v5** (server state) · **Zustand v5** (auth/UI) · **React Hook Form + Zod** (forms)
- **Axios** API layer with refresh-then-retry interceptor
- **Notistack** snackbars · **Sentry** error reporting
- ESLint + Prettier + Husky + lint-staged · GitHub Actions CI

## Getting started

```bash
cd DocSheba-frontend
cp .env.example .env.local        # edit VITE_API_URL etc.
npm install
npm run dev                       # http://localhost:5173

# In another terminal:
cd ../DocSheba-backend && npm run dev
```

If `VITE_USE_PROXY=true`, the dev server proxies `/api/*` to `VITE_API_URL`, so
the frontend calls `/api/v1/...` and Vite forwards them — no CORS friction.

## Scripts

| Script              | What it does                                     |
|---------------------|--------------------------------------------------|
| `npm run dev`       | Vite dev server                                  |
| `npm run build`     | Type-check + production build to `dist/`         |
| `npm run preview`   | Serve the production build locally               |
| `npm run lint`      | ESLint (zero warnings allowed)                   |
| `npm run lint:fix`  | ESLint with `--fix`                              |
| `npm run format`    | Prettier write                                   |
| `npm run typecheck` | `tsc --noEmit`                                   |
| `npm test`          | Jest (RTL)                                       |

## Project layout

```
src/
  api/             # axios client + per-feature endpoint modules
  app/             # Providers, Sentry, ErrorBoundary, SessionBootstrap
  auth/            # Zustand store, RequireAuth, role helpers
  components/      # Shared presentational pieces
  features/<x>/    # Feature folders (pages, hooks, schemas)
  layouts/         # Public + App shells
  lib/             # env, formatters, helpers
  pages/           # Route-level shells
  routes/          # Route table
  theme/           # Tokens + MUI theme
  test/            # Jest setup
  types/           # Shared TS types (Role, ApiError)
```

## Auth flow (Phase 1 wiring)

1. App boot → `<SessionBootstrap>` checks for a persisted refresh token. If
   present, hits `/auth/me`; on success rehydrates the user, on failure clears.
2. `<RequireAuth>` blocks protected routes; sends unauthed traffic to `/login?next=…`.
3. `<RedirectIfAuthed>` flips authed users away from auth pages straight to their
   role-home (`PATIENT → /portal`, `DOCTOR → /dashboard`, etc.).
4. The axios response interceptor catches 401, runs a single coalesced refresh
   call, retries the original request once, or clears the session on failure.

## Backend assumptions

- Base URL: `${VITE_API_URL}/api/v1`
- Auth: Bearer access token; refresh via `POST /auth/refresh` with
  `{ refreshToken }` returning `{ accessToken, refreshToken? }`.
- Login response shape: `{ user, accessToken, refreshToken }` inside the
  `{ success, data }` envelope.
- `/auth/me` returns the authed `User`.

If the backend evolves (new fields on `User`, different envelope, etc.) update
[`src/api/auth.ts`](src/api/auth.ts) + [`src/types/role.ts`](src/types/role.ts)
and the rest of the app follows.

## Setting up Husky (one time, after `git init`)

```bash
git init                    # if not already a repo
npm install                 # runs `husky` via the prepare script
chmod +x .husky/*           # mark hooks executable on Unix
```

## Conventions

- No raw `axios` in components — always go through `src/api/<feature>.ts`.
- All forms use RHF + Zod; share schemas with payload types.
- All visual values come from `src/theme/tokens.ts`. Don't hard-code hex codes.
- Tests live next to the file they cover (`Foo.tsx` ↔ `Foo.test.tsx`).
- Never commit `.env.local` — it's gitignored.

## CI

`.github/workflows/ci.yml` runs lint, format check, typecheck, tests, and a
production build on every PR.
