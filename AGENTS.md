# AGENTS.md

Shared instructions for every AI coding agent working in this repo. Behavioral guidelines (think first, simplicity, surgical changes, verify) live in `CLAUDE.md` and are not repeated here.

## Project

Travel cost estimation and budget planning for Filipino DIY travelers going abroad. Destinations are researched on request and stored in Supabase. Design: `docs/superpowers/specs/2026-12-06-travel-cost-estimator-design.md` and `docs/superpowers/specs/2026-12-08-ai-generated-destinations-design.md`. Milestone plans are in `docs/superpowers/plans/`.

Stack: Next.js 16 (App Router, `cacheComponents: true`), React 19, TypeScript (strict plus extra flags), Tailwind 3, shadcn/ui, Supabase (`@supabase/ssr`), pnpm, Vitest.

## Commands (all must pass before work is done)

- `pnpm lint`
- `pnpm typecheck`
- `pnpm deps` (import boundaries and circular imports)
- `pnpm test`
- `pnpm build`

CI runs the same five on every pull request. Never claim a check passed unless you ran it.

## Mandatory rules

- Read the surrounding code and follow its patterns before adding anything new.
- Smallest correct change. No speculative features, abstractions, or dependencies. Ask before adding a dependency, a new architectural pattern, or a breaking change.
- No `any`, no unjustified `as` or `!`, no `@ts-ignore`, no `eslint-disable`. A suppression needs a narrow scope and a one-line reason.
- Server Components by default. Add `"use client"` only for state, effects, or browser APIs, and keep that boundary as small as possible.
- Validate untrusted input (query strings, form data, server action arguments) at the boundary. Never trust client-sent totals or ids.
- Business logic (estimate engine, price data) must not import React or Next.js.
- Never expose privileged Supabase keys to client code. Never bypass RLS without explicit approval.
- Do not weaken or delete tests to make a change pass. For a bug fix, add a test that reproduces it first.
- Do not introduce circular imports (enforced by `pnpm deps`). Shared code (`lib/`, `components/ui/`) must not import from `features/` or `app/`. `features/` must not import from `app/`.
- No unrelated refactors or formatting changes in a pull request.

## Where things go

- `app/`: routes and composition only. Keep pages thin.
- `features/<name>/`: feature code (engine, data, components, actions). Planned first feature: `features/estimator/`.
- `components/ui/`: shadcn primitives. `components/`: shared app components.
- `lib/`: shared infrastructure (`lib/supabase/`, utils).
- Files are kebab-case. Import with the `@/` alias.

## Read before editing

- Architecture or folder moves: `docs/engineering/architecture.md`
- Anything touching the database, auth, RLS, or migrations: `docs/engineering/database-standards.md`

## Workflow

- One milestone is one branch and one small pull request with a single objective, acceptance criteria, and test steps. Milestones may be stacked on the previous branch. Do not merge pull requests.
- Commit messages are imperative and describe the one change. Stop and ask when a requirement is unclear or a milestone needs access you do not have (for example the Supabase project).

## Definition of Done

- Acceptance criteria met; the four commands pass.
- Architecture and security rules above respected; new input validated; RLS and migrations tested where touched.
- No unrelated changes, no needless dependencies or abstractions.
- Docs updated when behavior or conventions changed.
- Remaining risks and assumptions stated in the pull request.
