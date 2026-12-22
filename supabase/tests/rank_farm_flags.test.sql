-- XP farming signs (supabase/migrations/20261222110000_rank_farm_flags.sql): flagged only, never punished.
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;
create or replace function public.rank_xp_mult(d date) returns numeric language sql stable as 'select 1::numeric';

select plan(12);

insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-000000000081', 'amina@example.com'),
  ('aaaaaaaa-0000-0000-0000-000000000082', 'bilal@example.com');

create function pg_temp.act_as(uid text) returns void language sql as $$
  reset role;
  select set_config('request.jwt.claims',
    json_build_object('sub', uid, 'role', 'authenticated', 'is_anonymous', false)::text, true);
  set local role authenticated;
$$;

select pg_temp.act_as('aaaaaaaa-0000-0000-0000-000000000081');
select is(rank_report(current_date, 3, 0, 0, 0, 'Amina'), 3 * 10 + 20, 'Amina reads');
select lives_ok($$ select rank_farm_flag(current_date, 'fast', 640, 'arbain/u3/2') $$, 'a fast lesson is noted');
select lives_ok($$ select rank_farm_flag(current_date, 'repeat', 6, 'arbain/u1/0') $$, 'a replayed lesson is noted');
select throws_ok($$ select rank_farm_flag(current_date, 'cheat', 1, null) $$, '22023', null, 'only the two kinds');
select throws_ok($$ select rank_farm_flag(current_date, 'fast', -1, null) $$, '22023', null, 'no negative numbers');
select throws_ok($$ select rank_farm_flag(current_date + 9, 'fast', 500, null) $$, '22023', null, 'not for a day far ahead');
select lives_ok($$ select rank_farm_flag(current_date, 'fast', 700, 'bad ref; drop table') $$, 'an odd ref is dropped, not refused');
select throws_ok($$ select * from rank_farm_flags $$, '42501', null, 'players never read the flags');
select throws_ok($$ select * from rank_farm_v $$, '42501', null, 'nor the owner''s view');
reset role;

select is((select count(*)::int from rank_farm_flags where user_id = 'aaaaaaaa-0000-0000-0000-000000000081'), 3, 'three signs kept');
select is((select score from rank_days where user_id = 'aaaaaaaa-0000-0000-0000-000000000081' and day = current_date), 50, 'the score is untouched');
select is((select fast_7d::int from rank_farm_v where name = 'Amina'), 2, 'the owner sees two fast lessons');

select * from finish();
rollback;
