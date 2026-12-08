# Architecture

Status key: **current** is true today, **planned** is agreed but not built yet.

## Layers (current)

- `app/`: Next.js routes, layouts, route handlers. Composition only.
- `components/ui/`: shadcn primitives. `components/`: shared UI.
- `lib/supabase/`: Supabase clients (`client.ts` browser, `server.ts` server, `proxy.ts` session refresh used by root `proxy.ts`).
- `lib/utils.ts`: small shared helpers.

## Auth (current)

The root `proxy.ts` calls `updateSession`, which redirects any logged-out request outside `/`, `/login`, `/plan`, `/s/`, `/new` and `/auth` to `/auth/login` (`/new` redirects itself, so it can send the visitor back). Public routes must be added there deliberately. Server code reads the user with `supabase.auth.getClaims()`.

## Next.js config (current)

`cacheComponents: true` is on. Any component that reads request data (`searchParams`, `cookies()`) must render under a `<Suspense>` boundary or the build fails.

## Feature layout (current)

`features/estimator/` holds `engine/` (pure functions, no React or Next imports), `generation/` (researches a destination with the OpenAI Responses API and validates the answer), `components/`, and server actions. Routes in `app/` import from the feature; the feature never imports from `app/`.

## Destination data (current)

Prices live in the `destinations` table, one row per city or island, read through `features/estimator/destinations-repo.ts` (cached, tag `destinations`). A signed-in user adds a missing place at `/new`; the model's answer is validated before it is stored, and every generated price stays unverified with its source links. Entry fees and fixed allowances come from `features/estimator/entry-fees.ts`, never from the model. Exchange rates come from open.er-api.com and must be credited on pages that show them.

Server-only env vars: `OPEN_API_KEY` and `SUPABASE_SECRET_KEY`.

## Dependency direction

`app` may import `features`, `components`, `lib`. `features` may import `components`, `lib`. `components` and `lib` import neither `features` nor `app`. Cross-feature imports must be deliberate and reviewed. Enforced by `pnpm deps` (dependency-cruiser, config in `.dependency-cruiser.cjs`), which also forbids circular imports and forbids React, Next.js and Supabase imports inside `features/*/engine` and `features/*/data`. `lib/supabase/server.ts` imports `server-only` so it cannot enter a client bundle.

## Rules requiring human judgment

ESLint warns (does not fail) at complexity 10, nesting depth 3, 4 parameters, 50 lines per function and 300 lines per file. These are review signals, not hard limits. Do not split cohesive code to satisfy a number. Duplication is acceptable when abstracting would couple unrelated code.
