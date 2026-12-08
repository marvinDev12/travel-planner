# Database standards

Status: **no database objects exist yet.** These rules apply from the first migration (milestone M6) and are not yet backed by tooling, which arrives in S6.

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

## Testing (planned, S6)

pgTAP tests cover: anonymous access, owner access, another user's access (denied), insert/update/delete permissions, constraints, and share-token behavior.
