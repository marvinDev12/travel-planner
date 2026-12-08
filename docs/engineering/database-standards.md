# Database standards

Status: **no application tables exist yet.** These rules apply from the first migration (milestone M6). The local Supabase stack and pgTAP are set up (S6).

## Local workflow

- `pnpm db:start` / `pnpm db:stop`: local Supabase stack (needs Docker). Config is `supabase/config.jsonc`.
- `pnpm db:test`: runs the pgTAP tests in `supabase/tests/database/`.
- `pnpm db:types`: regenerates `lib/supabase/database.types.ts` from the local database. Re-run it after every migration and commit the result.
- New migration: `npx supabase migration new <name>`, then edit the file in `supabase/migrations/`.

## Mandatory

- Every schema change is a version-controlled migration in `supabase/migrations/`. No changes made only in the dashboard.
- Row Level Security is on for every table in an exposed schema. Policies grant the minimum: separate select, insert, update and delete policies scoped by `user_id = auth.uid()`.
- Anonymous access goes through a narrow function, never a table-wide `select` policy (for example `get_shared_budget(token)` for share links).
- `security definer` functions set `search_path` explicitly and grant execute only to the roles that need it.
- Invariants live in the database: `not null`, foreign keys with a defined `on delete`, `unique`, `check`.
- Related writes that must succeed together use a single transaction or database function.
- Use generated types (`supabase gen types`), not hand-written schema types.
- The service-role key is server-only and never prefixed `NEXT_PUBLIC_`.
- Tables and columns use `snake_case`; tables are plural.

## Testing

`supabase/tests/database/rls-enabled.test.sql` already fails if any `public` table lacks RLS. Each feature adds pgTAP tests covering: anonymous access, owner access, another user's access (denied), insert/update/delete permissions, constraints, and share-token behavior.
