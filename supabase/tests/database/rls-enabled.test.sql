begin;
select plan(1);

select is_empty(
  $$ select tablename from pg_tables where schemaname = 'public' and not rowsecurity $$,
  'every table in the public schema has row level security enabled'
);

select * from finish();
rollback;
