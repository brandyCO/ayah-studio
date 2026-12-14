-- Friends' faces on the Learn path (supabase/migrations/20261213200000_rank_course_places.sql).
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;
create or replace function public.rank_xp_mult(d date) returns numeric language sql stable as 'select 1::numeric';

select plan(9);

insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-000000000091', 'amal@example.com'),
  ('bbbbbbbb-0000-0000-0000-000000000092', 'bilal@example.com'),
  ('cccccccc-0000-0000-0000-000000000093', 'dina@example.com'),
  ('dddddddd-0000-0000-0000-000000000094', 'omar@example.com');

create function pg_temp.act_as(uid text) returns void language sql as $$
  reset role;
  select set_config('request.jwt.claims',
    json_build_object('sub', uid, 'role', 'authenticated', 'is_anonymous', false)::text, true);
  set local role authenticated;
$$;

select pg_temp.act_as('aaaaaaaa-0000-0000-0000-000000000091');
select rank_report(current_date, 1, 0, 0, 0, 'Amal');
select pg_temp.act_as('bbbbbbbb-0000-0000-0000-000000000092');
select rank_report(current_date, 1, 0, 0, 0, 'Bilal');
select lives_ok($$ select rank_set_courses('{"arbain": 5, "understand": 12}') $$, 'own places are kept');
select throws_ok($$ select rank_set_courses('{"arbain": 5.5}') $$, '22023', null, 'a place is a whole number');
select throws_ok($$ select rank_set_courses('{"Bad Key!": 1}') $$, '22023', null, 'course ids are checked');
select throws_ok($$ select rank_set_courses('[1, 2]') $$, '22023', null, 'only an object of courses');
select pg_temp.act_as('cccccccc-0000-0000-0000-000000000093');
select rank_report(current_date, 1, 0, 0, 0, 'Dina');
select rank_set_courses('{"arbain": 9}');
select pg_temp.act_as('dddddddd-0000-0000-0000-000000000094');
select rank_report(current_date, 1, 0, 0, 0, 'Omar');
select rank_set_courses('{"arbain": 2}');
reset role;
-- Amal is friends with Bilal and Dina (Dina private); Omar is no friend.
insert into rank_friends (a, b) values
  ('aaaaaaaa-0000-0000-0000-000000000091', 'bbbbbbbb-0000-0000-0000-000000000092'),
  ('aaaaaaaa-0000-0000-0000-000000000091', 'cccccccc-0000-0000-0000-000000000093');
update rank_players set private = true where user_id = 'cccccccc-0000-0000-0000-000000000093';

select pg_temp.act_as('aaaaaaaa-0000-0000-0000-000000000091');
create temp table f as select rank_friend_courses('arbain') as j;
select is((select jsonb_array_length(j) from f), 1, 'only friends who are not private');
select is((select j -> 0 ->> 'name' from f), 'Bilal', 'the friend''s face');
select is((select (j -> 0 ->> 'u')::int from f), 5, 'with the place they reached');
select is(jsonb_array_length(rank_friend_courses('kids')), 0, 'nobody in a course no friend started');
select pg_temp.act_as('bbbbbbbb-0000-0000-0000-000000000092');
reset role;
insert into rank_blocks (blocker, blocked) values ('aaaaaaaa-0000-0000-0000-000000000091', 'bbbbbbbb-0000-0000-0000-000000000092');
select pg_temp.act_as('aaaaaaaa-0000-0000-0000-000000000091');
select is(jsonb_array_length(rank_friend_courses('arbain')), 0, 'a blocked friend never shows');

select * from finish();
rollback;
