-- Reminder banks: shown / tapped / worked words are counted like any usage word; reminder_tune() scores last week's
-- messages and reminder_stats() returns only the scores (supabase/migrations/20261222100000_reminder_stats.sql).
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;
select plan(7);

set local role anon;
select is(usage_add(current_date, array['ev:rb-s1-s', 'ev:rb-s1-w', 'ev:rb-n2-s']), 3, 'reminder words are counted');
reset role;

-- Last full week: s1 shown 100, worked 30; s2 shown 100, worked 10 (bank average 0.2). Outside the week: ignored.
create temp table wk as select current_date - ((extract(dow from current_date)::int + 1) % 7) - 3 as d;
insert into usage_daily (day, key, shard, n) select d, k, 0, c from wk, (values
  ('ev:rb-s1-s', 100), ('ev:rb-s1-w', 30), ('ev:rb-s2-s', 100), ('ev:rb-s2-w', 10), ('ev:other', 9)) v(k, c);
insert into usage_daily (day, key, shard, n) select d - 30, 'ev:rb-s2-w', 0, 500 from wk;

select is(reminder_tune(), 2, 'two messages scored');
select is((select round(score::numeric, 3) from reminder_scores where id = 's1'), round(((30 + 20 * 0.2) / 120)::numeric, 3), 'smoothed towards the bank average');
select ok((select score from reminder_scores where id = 's1') > (select score from reminder_scores where id = 's2'), 'the line followed by more lessons scores higher');

set local role anon;
select results_eq($$ select id from reminder_stats() $$, $$ values ('s1'::text), ('s2'::text) $$, 'phones read the scores');
select throws_ok($$ select * from reminder_scores $$, '42501', null, 'the table itself stays unreadable');
reset role;
select ok(not exists (select 1 from information_schema.routine_privileges where routine_name = 'reminder_tune' and grantee in ('PUBLIC', 'anon', 'authenticated')), 'only the weekly job can score');

select * from finish();
rollback;
