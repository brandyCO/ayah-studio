-- The way back for Monaya Class (migration 20261224400000_class.sql). Not a migration: nothing runs it by itself.
--
-- It switches the server side of the class off and keeps everything people made: classes, students, portions, what was
-- heard, recordings and reports stay as they are. Nothing outside the class is touched. The app then finds no answer:
-- a teacher's phone goes on from its own copy and keeps what was done there until the class is back.
--
-- To use it: copy it into supabase/migrations with a new version number, merge, run "Database rules" on main
-- (or paste it into the Supabase SQL editor). It can be run twice.
-- To bring the class back: run 20261224400000_class.sql again the same way. It can be run twice too, and loses nothing.

-- 1. No app call reaches the class any more, nor the notices asked for with the app closed.
do $$
declare f regprocedure;
begin
  for f in
    select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname like 'class\_%'
      and (has_function_privilege('authenticated', p.oid, 'execute') or has_function_privilege('anon', p.oid, 'execute'))
  loop
    execute format('revoke execute on function %s from public, anon, authenticated', f);
  end loop;
end $$;

-- 2. Recordings: none can be sent, played or cleared. Their files stay.
drop policy if exists "class recordings: upload own" on storage.objects;
drop policy if exists "class recordings: read" on storage.objects;
drop policy if exists "class recordings: delete own" on storage.objects;

-- 3. Nothing is tidied away while it is off.
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.unschedule(jobid) from cron.job where jobname = 'class-tidy';
  end if;
end $$;
