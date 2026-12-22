-- Boost hours, the league group goal and the two new friends' wins (supabase/migrations/20261222100000_league_goal_boost.sql).
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;
create or replace function public.rank_xp_mult(d date) returns numeric language sql stable as 'select 1::numeric';

select plan(17);

insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-000000000071', 'amina@example.com'),
  ('aaaaaaaa-0000-0000-0000-000000000072', 'bilal@example.com'),
  ('aaaaaaaa-0000-0000-0000-000000000073', 'yusuf@example.com');

create function pg_temp.act_as(uid text) returns void language sql as $$
  reset role;
  select set_config('request.jwt.claims',
    json_build_object('sub', uid, 'role', 'authenticated', 'is_anonymous', false)::text, true);
  set local role authenticated;
$$;

-- —— boost hours ——
select pg_temp.act_as('aaaaaaaa-0000-0000-0000-000000000071');
select is(rank_boost(current_date, 30), 0, 'nothing before the day is reported');
select is(rank_report(current_date, 3, 0, 0, 0, 'Amina'), 3 * 10 + 20, 'three pages');
select is(rank_boost(current_date, 500), 30, 'the boosted part is never more than the day''s own XP');
select is(rank_boost(current_date, 10), 30, 'never goes down');
reset role;
select is((select score from rank_days where user_id = 'aaaaaaaa-0000-0000-0000-000000000071' and day = current_date), 80, 'the day has the extra');
select is((select total from rank_players where user_id = 'aaaaaaaa-0000-0000-0000-000000000071'), 80, 'so has the total');
select is((select score from rank_weeks where user_id = 'aaaaaaaa-0000-0000-0000-000000000071' and week = rank_week(current_date)), 80, 'and the week');
update rank_days set updated_at = now() - interval '1 minute' where user_id = 'aaaaaaaa-0000-0000-0000-000000000071';
select pg_temp.act_as('aaaaaaaa-0000-0000-0000-000000000071');
select is(rank_report(current_date, 4, 0, 0, 0, 'Amina'), 4 * 10 + 20 + 30, 'a later report keeps the boost');

-- —— league group goal ——
select pg_temp.act_as('aaaaaaaa-0000-0000-0000-000000000072');
select is(rank_report(current_date, 2, 0, 0, 0, 'Bilal'), 2 * 10 + 20, 'Bilal reads');
select pg_temp.act_as('aaaaaaaa-0000-0000-0000-000000000073');
select is(rank_report(current_date, 0, 0, 0, 0, 'Yusuf'), 0, 'Yusuf joins without XP');
select pg_temp.act_as('aaaaaaaa-0000-0000-0000-000000000071');
select is(rank_league_goal(current_date, rank_week(current_date)), -1, 'not reached yet');
reset role;
update rank_weeks set score = 1000 where user_id = 'aaaaaaaa-0000-0000-0000-000000000072';
select pg_temp.act_as('aaaaaaaa-0000-0000-0000-000000000071');
select is(rank_league_goal(current_date, rank_week(current_date)), 50, 'reached: 50 Light');
select is(rank_league_goal(current_date, rank_week(current_date)), 0, 'once');
select pg_temp.act_as('aaaaaaaa-0000-0000-0000-000000000073');
select is(rank_league_goal(current_date, rank_week(current_date)), -1, 'only for members who earned XP');
select throws_ok($$ select rank_league_goal(current_date, rank_week(current_date) - 14) $$, '22023', null, 'only this week or last');

-- —— friends' wins ——
select pg_temp.act_as('aaaaaaaa-0000-0000-0000-000000000071');
select ok(rank_feat('unit', 3005) and rank_feat('month', 144807), 'a unit finished and a month badge are shared');
select throws_ok($$ select rank_feat('month', 144813) $$, '22023', null, 'never a 13th month');
select * from finish();
rollback;
