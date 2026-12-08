# Database standards

Tables: `budgets` (private, owner only), `destinations` (public to read) and `destination_requests` (no client access; used only through two functions).

## Local workflow

- `pnpm db:start` / `pnpm db:stop`: local Supabase stack (needs Docker). Config is `supabase/config.jsonc`.
- `pnpm db:test`: runs the pgTAP tests in `supabase/tests/database/`.
- `pnpm db:types`: regenerates `lib/supabase/database.types.ts` from the local database. Re-run it after every migration and commit the result.
- New migration: `npx supabase migration new <name>`, then edit the file in `supabase/migrations/`.

## Mandatory

- Every schema change is a version-controlled migration in `supabase/migrations/`. No changes made only in the dashboard.
- Row Level Security is on for every table in an exposed schema. Policies grant the minimum: separate select, insert, update and delete policies scoped by `user_id = auth.uid()`.
- Anonymous access goes through a narrow function, never a table-wide `select` policy (for example `get_shared_budget(token)` for share links). The one exception is `destinations`, shared reference data; its `requested_by` column is not granted to clients.
- `security definer` functions set `search_path` explicitly and grant execute only to the roles that need it.
- Invariants live in the database: `not null`, foreign keys with a defined `on delete`, `unique`, `check`.
- Related writes that must succeed together use a single transaction or database function.
- Use generated types (`supabase gen types`), not hand-written schema types.
- The service-role (secret) key is server-only and never prefixed `NEXT_PUBLIC_`. Its one approved use is inserting a validated row into `destinations` (`lib/supabase/admin.ts`, approved 2026-12-08). The local seed test also uses it for that table. Anything else needs new approval.
- Tables and columns use `snake_case`; tables are plural.

## Testing

`supabase/tests/database/rls-enabled.test.sql` already fails if any `public` table lacks RLS. Each feature adds pgTAP tests covering: anonymous access, owner access, another user's access (denied), insert/update/delete permissions, constraints, and share-token behavior.
