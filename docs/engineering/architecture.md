# Architecture

Status key: **current** is true today, **planned** is agreed but not built yet.

## Layers (current)

- `app/`: Next.js routes, layouts, route handlers. Composition only.
- `components/ui/`: shadcn primitives. `components/`: shared UI.
- `lib/supabase/`: Supabase clients (`client.ts` browser, `server.ts` server, `proxy.ts` session refresh used by root `proxy.ts`).
- `lib/utils.ts`: small shared helpers.

## Auth (current)

The root `proxy.ts` calls `updateSession`, which redirects any logged-out request outside `/`, `/login` and `/auth` to `/auth/login`. Public routes must be added there deliberately. Server code reads the user with `supabase.auth.getClaims()`.

## Next.js config (current)

`cacheComponents: true` is on. Any component that reads request data (`searchParams`, `cookies()`) must render under a `<Suspense>` boundary or the build fails.

## Feature layout (planned, from the first feature)

`features/estimator/` holds `engine/` (pure functions, no React or Next imports), `data/` (typed price files), `components/`, and server actions. Routes in `app/` import from the feature; the feature never imports from `app/`.

## Dependency direction

`app` may import `features`, `components`, `lib`. `features` may import `components`, `lib`. `components` and `lib` import neither `features` nor `app`. Cross-feature imports must be deliberate and reviewed. Enforcement: not automated yet (planned in S5); reviewers check it.

## Rules requiring human judgment

Function size, nesting, and complexity are review signals, not hard limits. Do not split cohesive code to satisfy a number. Duplication is acceptable when abstracting would couple unrelated code.
