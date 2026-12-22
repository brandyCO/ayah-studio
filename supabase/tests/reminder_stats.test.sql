-- Reminder banks: shown / tapped words are counted like any usage word, and reminder_stats() returns only totals
-- per message for the last 30 days (supabase/migrations/20261222100000_reminder_stats.sql).
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;
select plan(5);

set local role anon;
select is(usage_add(current_date, array['ev:rb-s1-s', 'ev:rb-s1-o', 'ev:rb-n2-s']), 3, 'reminder words are counted');
select is(usage_add(current_date, array['ev:rb-s1-s']), 1, 'a second phone');
reset role;
insert into usage_daily (day, key, shard, n) values (current_date - 40, 'ev:rb-s1-s', 0, 50), (current_date, 'ev:other', 0, 7);

set local role anon;
select results_eq($$ select id, sent, opened from reminder_stats() $$,
  $$ values ('n2'::text, 1, 0), ('s1'::text, 2, 1) $$, 'totals per message, last 30 days only, other words left out');
select throws_ok($$ select * from usage_daily $$, '42501', null, 'the counts themselves stay unreadable');
reset role;
select ok(not exists (select 1 from information_schema.routine_privileges where routine_name = 'reminder_stats' and grantee = 'PUBLIC'), 'not granted to public');

select * from finish();
rollback;
