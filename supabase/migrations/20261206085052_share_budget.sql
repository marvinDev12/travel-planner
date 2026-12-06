-- Anonymous visitors never read public.budgets directly. They call this function, which
-- returns only the fields a shared page needs, and only for an exact, non-null token.
create function public.get_shared_budget(token text)
returns table (name text, snapshot jsonb, created_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select b.name, b.snapshot, b.created_at
  from public.budgets b
  where token is not null and b.share_token = token;
$$;

revoke all on function public.get_shared_budget(text) from public;
grant execute on function public.get_shared_budget(text) to anon, authenticated;
