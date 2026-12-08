begin;
select plan(11);

insert into auth.users (id, instance_id, aud, role, email)
values
  ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'a@example.com'),
  ('00000000-0000-0000-0000-0000000000b2', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'b@example.com');

-- Impersonates a signed-in user for the rest of the transaction.
create function pg_temp.act_as(uid text) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
  set local role authenticated;
end $$;

select pg_temp.act_as('00000000-0000-0000-0000-0000000000a1');

select lives_ok(
  $$ insert into public.budgets (name, input, snapshot) values ('A trip', '{}', '{}') $$,
  'a signed-in user can create a budget (user_id defaults to their id)'
);
select is((select count(*)::int from public.budgets), 1, 'the owner sees their budget');
select is(
  (select user_id::text from public.budgets),
  '00000000-0000-0000-0000-0000000000a1',
  'user_id is set from the signed-in user'
);

select throws_ok(
  $$ insert into public.budgets (user_id, name, input, snapshot)
     values ('00000000-0000-0000-0000-0000000000b2', 'Spoof', '{}', '{}') $$,
  '42501', null, 'a user cannot create a budget for someone else'
);
select throws_ok(
  $$ insert into public.budgets (name, input, snapshot) values ('', '{}', '{}') $$,
  '23514', null, 'an empty name violates the check constraint'
);

reset role;
select pg_temp.act_as('00000000-0000-0000-0000-0000000000b2');

select is((select count(*)::int from public.budgets), 0, 'another user sees none of A''s budgets');
select is_empty(
  $$ update public.budgets set name = 'hacked' returning id $$,
  'another user cannot update A''s budget'
);
select is_empty(
  $$ delete from public.budgets returning id $$,
  'another user cannot delete A''s budget'
);

reset role;
set local role anon;

select throws_ok(
  $$ select count(*) from public.budgets $$,
  '42501', null, 'anonymous users cannot read budgets'
);
select throws_ok(
  $$ insert into public.budgets (name, input, snapshot) values ('x', '{}', '{}') $$,
  '42501', null, 'anonymous users cannot create budgets'
);

reset role;
select is(
  (select count(*)::int from public.budgets where name = 'A trip'),
  1,
  'the owner''s budget is untouched after the other attempts'
);

select * from finish();
rollback;
