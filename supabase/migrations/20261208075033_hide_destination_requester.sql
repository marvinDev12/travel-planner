-- Everyone may read a destination, but not which user asked for it.
revoke select on public.destinations from anon, authenticated;
grant select (id, name, country_code, data, generated_at) on public.destinations to anon, authenticated;
