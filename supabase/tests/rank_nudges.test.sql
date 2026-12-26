-- Nudge a friend (supabase/migrations/20261226100000_rank_nudges.sql): friends only, once a day, never across a
-- block; the receiver sees who, the sender sees whom they nudged; the table cannot be read.
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;
create or replace function public.rank_xp_mult(d date) returns numeric language sql stable as 'select 1::numeric';

select plan(9);

insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-000000000061', 'nura@example.com'),
  ('bbbbbbbb-0000-0000-0000-000000000062', 'omar@example.com'),
  ('cccccccc-0000-0000-0000-000000000063', 'qasim@example.com');

create function pg_temp.act_as(uid text) returns void language sql as $$
  reset role;
  select set_config('request.jwt.claims',
    json_build_object('sub', uid, 'role', 'authenticated', 'is_anonymous', false)::text, true);
  set local role authenticated;
$$;
create temp table ids (k text primary key, v text);
grant all on ids to authenticated;

select pg_temp.act_as('cccccccc-0000-0000-0000-000000000063');
select rank_report(current_date, 1, 0, 0, 0, 'Qasim');
select pg_temp.act_as('bbbbbbbb-0000-0000-0000-000000000062');
select rank_report(current_date, 1, 0, 0, 0, 'Omar');
insert into ids select 'inv', rank_friend_invite();
select pg_temp.act_as('aaaaaaaa-0000-0000-0000-000000000061');
select rank_report(current_date, 1, 0, 0, 0, 'Nura');
select rank_friend_join((select v from ids where k = 'inv'));
reset role;
insert into ids select 'omar', pid from rank_players where user_id = 'bbbbbbbb-0000-0000-0000-000000000062';
insert into ids select 'qasim', pid from rank_players where user_id = 'cccccccc-0000-0000-0000-000000000063';
insert into ids select 'nura', pid from rank_players where user_id = 'aaaaaaaa-0000-0000-0000-000000000061';

select pg_temp.act_as('aaaaaaaa-0000-0000-0000-000000000061');
select is(rank_friend_nudge((select v from ids where k = 'omar'), current_date), true, 'a friend can be nudged');
select is(rank_friend_nudge((select v from ids where k = 'omar'), current_date), false, 'only once a day');
select throws_ok($$ select rank_friend_nudge((select v from ids where k = 'qasim'), current_date) $$, '42501', null, 'not a friend: refused');
select throws_ok($$ select rank_friend_nudge((select v from ids where k = 'omar'), current_date - 5) $$, '22023', null, 'an old day is refused');
select is(jsonb_array_length(rank_my_nudges() -> 'sent'), 1, 'the sender sees whom they nudged');
select throws_ok($$ select * from rank_nudges $$, '42501', null, 'the table cannot be read');

select pg_temp.act_as('bbbbbbbb-0000-0000-0000-000000000062');
select is(rank_my_nudges() -> 'got' -> 0 ->> 'name', 'Nura', 'the friend sees who nudged them');

reset role;
insert into rank_blocks (blocker, blocked) values ('bbbbbbbb-0000-0000-0000-000000000062', 'aaaaaaaa-0000-0000-0000-000000000061');
select pg_temp.act_as('bbbbbbbb-0000-0000-0000-000000000062');
select is(jsonb_array_length(rank_my_nudges() -> 'got'), 0, 'a blocked player''s nudge is hidden');
select pg_temp.act_as('aaaaaaaa-0000-0000-0000-000000000061');
select throws_ok($$ select rank_friend_nudge((select v from ids where k = 'omar'), current_date + 1) $$, '42501', null, 'across a block: refused');

select * from finish();
rollback;
