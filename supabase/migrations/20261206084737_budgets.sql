create table public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 100),
  -- Trip inputs as entered, so the budget can be reopened and edited.
  input jsonb not null,
  -- The computed estimate at save time. Shared links show this frozen copy.
  snapshot jsonb not null,
  -- Set while the budget is shared by link; null means not shared.
  share_token text unique,
  created_at timestamptz not null default now()
);

create index budgets_user_id_created_at_idx on public.budgets (user_id, created_at desc);

alter table public.budgets enable row level security;

-- Owners only. Anonymous users get no access to this table.
revoke all on public.budgets from anon;
grant select, insert, update, delete on public.budgets to authenticated;

create policy "owners can read their budgets"
  on public.budgets for select to authenticated
  using (user_id = (select auth.uid()));

create policy "owners can create their budgets"
  on public.budgets for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "owners can update their budgets"
  on public.budgets for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "owners can delete their budgets"
  on public.budgets for delete to authenticated
  using (user_id = (select auth.uid()));
