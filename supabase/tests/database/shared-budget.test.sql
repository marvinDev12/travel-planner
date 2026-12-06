begin;
select plan(6);

insert into auth.users (id, instance_id, aud, role, email)
values ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'a@example.com');

insert into public.budgets (user_id, name, input, snapshot, share_token)
values
  ('00000000-0000-0000-0000-0000000000a1', 'Shared trip', '{}', '{"total": 1}', 'tok-shared'),
  ('00000000-0000-0000-0000-0000000000a1', 'Private trip', '{}', '{"total": 2}', null);

set local role anon;

select is(
  (select name from public.get_shared_budget('tok-shared')),
  'Shared trip',
  'an anonymous visitor can read a budget by its share token'
);
select is_empty(
  $$ select * from public.get_shared_budget('wrong-token') $$,
  'an unknown token returns nothing'
);
select is_empty(
  $$ select * from public.get_shared_budget(null) $$,
  'a null token never matches budgets that are not shared'
);
select throws_ok(
  $$ select count(*) from public.budgets $$,
  '42501', null, 'anonymous users still cannot read the table directly'
);

reset role;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}', true);
set local role authenticated;

update public.budgets set share_token = null where name = 'Shared trip';

reset role;
set local role anon;

select is_empty(
  $$ select * from public.get_shared_budget('tok-shared') $$,
  'after sharing is stopped the old link returns nothing'
);

reset role;
select ok(
  (select 'search_path=""' = any (proconfig) from pg_proc where proname = 'get_shared_budget'),
  'the security definer function pins an empty search_path'
);

select * from finish();
rollback;
