-- The way back for Family (migration 20261224100000_family.sql). Not a migration: nothing runs it by itself.
--
-- It switches the server side of Family off and keeps everything people made: families, choices, goals, cheers,
-- recordings and reports stay as they are. Nothing outside Family is touched. The app then finds no answer and says
-- "try again"; what a person sent waits on their phone.
--
-- To use it: copy it into supabase/migrations with a new version number, merge, run "Database rules" on main
-- (or paste it into the Supabase SQL editor). It can be run twice.
-- To bring Family back: run 20261224100000_family.sql again the same way. It can be run twice too, and loses nothing.

-- 1. No app call reaches Family any more (the teacher's class has helpers of its own and keeps working).
do $$
declare f regprocedure;
begin
  for f in
    select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname like 'fam\_%' and has_function_privilege('authenticated', p.oid, 'execute')
  loop
    execute format('revoke execute on function %s from public, anon, authenticated', f);
  end loop;
end $$;

-- 2. Recordings: none can be sent or played. Their files stay.
drop policy if exists "family recordings: upload own" on storage.objects;
drop policy if exists "family recordings: read family" on storage.objects;
drop policy if exists "family recordings: delete own" on storage.objects;

-- 3. No reports are made and nothing is tidied away while it is off.
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.unschedule(jobid) from cron.job where jobname in ('fam-reports', 'fam-tidy');
  end if;
end $$;
