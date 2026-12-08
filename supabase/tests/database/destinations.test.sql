begin;
select plan(22);

insert into auth.users (id, instance_id, aud, role, email)
select ('00000000-0000-0000-0000-0000000000b' || n)::uuid, '00000000-0000-0000-0000-000000000000',
  'authenticated', 'authenticated', 'u' || n || '@example.com'
from generate_series(1, 2) n;

delete from public.destination_requests;
insert into public.destinations (id, name, country_code, data) values ('test-city', 'Test City', 'TH', '{}');

set local role anon;
select is((select name from public.destinations where id = 'test-city'), 'Test City', 'anon can read destinations');
select throws_ok($$ insert into public.destinations (id, name, country_code, data) values ('x-city', 'X', 'TH', '{}') $$, '42501', null, 'anon cannot insert');
select throws_ok($$ update public.destinations set name = 'Y' $$, '42501', null, 'anon cannot update');
select throws_ok($$ delete from public.destinations $$, '42501', null, 'anon cannot delete');
select throws_ok($$ select * from public.destination_requests $$, '42501', null, 'anon cannot read requests');
select throws_ok($$ select requested_by from public.destinations $$, '42501', null, 'anon cannot see who asked for a place');
select throws_ok($$ select public.claim_destination_request('hue') $$, '42501', null, 'anon cannot claim');
select throws_ok($$ select public.finish_destination_request('hue') $$, '42501', null, 'anon cannot finish');
reset role;

select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000b1","role":"authenticated"}', true);
set local role authenticated;
select throws_ok($$ insert into public.destinations (id, name, country_code, data) values ('x-city', 'X', 'TH', '{}') $$, '42501', null, 'users cannot insert');
select throws_ok($$ update public.destinations set name = 'Y' $$, '42501', null, 'users cannot update');
select throws_ok($$ delete from public.destinations $$, '42501', null, 'users cannot delete');
select throws_ok($$ select * from public.destination_requests $$, '42501', null, 'users cannot read requests');
select throws_ok($$ select requested_by from public.destinations $$, '42501', null, 'users cannot see who asked for a place');
select throws_ok($$ select public.claim_destination_request('Not A Slug') $$, '23514', null, 'a bad slug is rejected');
select is(public.claim_destination_request('hue'), 'ok', 'first claim is allowed');
select is(public.claim_destination_request('hue'), 'in_progress', 'a slug being generated is not claimed twice');

select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000b2","role":"authenticated"}', true);
select public.finish_destination_request('hue');
select is(public.claim_destination_request('hue'), 'in_progress', 'one user cannot finish the request of another');

select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000b1","role":"authenticated"}', true);
select public.finish_destination_request('hue');
select is(public.claim_destination_request('hue'), 'ok', 'a finished slug can be claimed again');

reset role;
update public.destination_requests set created_at = now() - interval '11 minutes';
set local role authenticated;
select is(public.claim_destination_request('hue'), 'ok', 'a stale unfinished claim expires after 10 minutes');
select is(public.claim_destination_request('pai'), 'user_limit', 'the 4th claim of a user in 24 hours is refused');

reset role;
insert into public.destination_requests (slug, user_id, finished_at)
select 'other-' || n, '00000000-0000-0000-0000-0000000000b1', now() from generate_series(1, 17) n;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000b2","role":"authenticated"}', true);
set local role authenticated;
select is(public.claim_destination_request('pai'), 'global_limit', 'the 21st claim overall in 24 hours is refused');
reset role;
select is(
  (select count(*)::int from pg_proc where proname in ('claim_destination_request', 'finish_destination_request') and 'search_path=""' = any (proconfig)),
  2, 'both security definer functions pin an empty search_path'
);

select * from finish();
rollback;
