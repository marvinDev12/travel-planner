-- Researched destinations, shared by everyone. Only the server writes them, with the secret key.
create table public.destinations (
  id text primary key check (id ~ '^[a-z0-9-]{2,60}$'),
  name text not null,
  country_code text not null check (char_length(country_code) = 2),
  data jsonb not null,
  requested_by uuid references auth.users (id) on delete set null,
  generated_at timestamptz not null default now()
);

alter table public.destinations enable row level security;
revoke all on public.destinations from anon, authenticated;
grant select on public.destinations to anon, authenticated;

create policy "anyone can read destinations"
  on public.destinations for select to anon, authenticated
  using (true);

-- Generation attempts, for the daily limits. Only the two functions below touch it.
create table public.destination_requests (
  id uuid primary key default gen_random_uuid(),
  slug text not null check (slug ~ '^[a-z0-9-]{2,60}$'),
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  finished_at timestamptz
);

create index destination_requests_created_at_idx on public.destination_requests (created_at);

alter table public.destination_requests enable row level security;
revoke all on public.destination_requests from anon, authenticated;

-- Returns 'ok', 'in_progress', 'user_limit' or 'global_limit'.
create function public.claim_destination_request(p_slug text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise insufficient_privilege;
  end if;

  -- One claim at a time, so concurrent calls cannot pass the same count.
  perform pg_advisory_xact_lock(hashtext('claim_destination_request'));

  if exists (
    select 1 from public.destination_requests r
    where r.slug = p_slug and r.finished_at is null and r.created_at > now() - interval '10 minutes'
  ) then
    return 'in_progress';
  end if;

  if (
    select count(*) from public.destination_requests r
    where r.user_id = auth.uid() and r.created_at > now() - interval '24 hours'
  ) >= 3 then
    return 'user_limit';
  end if;

  if (
    select count(*) from public.destination_requests r
    where r.created_at > now() - interval '24 hours'
  ) >= 20 then
    return 'global_limit';
  end if;

  insert into public.destination_requests (slug, user_id) values (p_slug, auth.uid());
  return 'ok';
end;
$$;

create function public.finish_destination_request(p_slug text)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.destination_requests r
  set finished_at = now()
  where r.slug = p_slug and r.user_id = auth.uid() and r.finished_at is null;
$$;

revoke all on function public.claim_destination_request(text) from public, anon;
revoke all on function public.finish_destination_request(text) from public, anon;
grant execute on function public.claim_destination_request(text) to authenticated;
grant execute on function public.finish_destination_request(text) to authenticated;
