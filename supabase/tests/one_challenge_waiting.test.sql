-- One challenge waiting for an answer at a time, and 3 days to answer (20261207110000_one_challenge_waiting.sql).
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select plan(14);

insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-000000000081', 'amal81@example.com'),
  ('bbbbbbbb-0000-0000-0000-000000000082', 'bilal82@example.com'),
  ('cccccccc-0000-0000-0000-000000000083', 'dina83@example.com'),
  ('dddddddd-0000-0000-0000-000000000084', 'eman84@example.com');

create function pg_temp.act_as(uid text) returns void language sql as $$
  reset role;
  select set_config('request.jwt.claims',
    json_build_object('sub', uid, 'role', 'authenticated', 'is_anonymous', false)::text, true);
  set local role authenticated;
$$;
create temp table ids (k text primary key, v text);
grant all on ids to authenticated;

select pg_temp.act_as('aaaaaaaa-0000-0000-0000-000000000081');
select rank_report(current_date, 1, 0, 0, 0, 'Amal');
select pg_temp.act_as('bbbbbbbb-0000-0000-0000-000000000082');
select rank_report(current_date, 1, 0, 0, 0, 'Bilal');
select pg_temp.act_as('cccccccc-0000-0000-0000-000000000083');
select rank_report(current_date, 1, 0, 0, 0, 'Dina');
select pg_temp.act_as('dddddddd-0000-0000-0000-000000000084');
select rank_report(current_date, 1, 0, 0, 0, 'Eman');
reset role;
insert into ids select 'b', pid from rank_players where user_id = 'bbbbbbbb-0000-0000-0000-000000000082';
insert into ids select 'c', pid from rank_players where user_id = 'cccccccc-0000-0000-0000-000000000083';
insert into rank_friends (a, b) values
  ('aaaaaaaa-0000-0000-0000-000000000081', 'bbbbbbbb-0000-0000-0000-000000000082'),
  ('aaaaaaaa-0000-0000-0000-000000000081', 'cccccccc-0000-0000-0000-000000000083');

-- One waiting at a time.
select pg_temp.act_as('aaaaaaaa-0000-0000-0000-000000000081');
insert into ids select 'toB', rank_challenge_friend((select v from ids where k = 'b'), 'pages')::text;
select throws_ok($$ select rank_challenge_friend((select v from ids where k = 'c'), 'pages') $$, '22023',
  'You have a challenge waiting for an answer', 'a second request waits until the first is answered');
select throws_ok($$ select rank_challenge_team((select v from ids where k = 'c'), 'pages', 20) $$, '22023', null, 'a team quest too');
select throws_ok($$ select rank_challenge_create('pages') $$, '22023', null, 'and a link invite');

-- Unanswered for 3 days: over.
reset role;
update rank_challenges set created_at = now() - interval '3 days 1 minute' where id = (select v::uuid from ids where k = 'toB');
select pg_temp.act_as('bbbbbbbb-0000-0000-0000-000000000082');
select is(jsonb_array_length(rank_my_challenges(current_date)), 0, 'the friend no longer sees an unanswered request');
select throws_ok($$ select rank_challenge_answer((select v from ids where k = 'toB')::uuid, true, current_date) $$, '22023',
  'This challenge has ended', 'nor can say yes to it');
select pg_temp.act_as('aaaaaaaa-0000-0000-0000-000000000081');
select is(rank_my_challenges(current_date) -> 0 ->> 'expired', 'true', 'the sender sees it went unanswered');
select is(rank_my_challenges(current_date) -> 0 ->> 'asked', 'true', 'with the friend it was for');

-- Sending again (to anyone) clears it.
insert into ids select 'again', rank_challenge_friend((select v from ids where k = 'b'), 'pages')::text;
select is((select count(*)::int from jsonb_array_elements(rank_my_challenges(current_date)) x where x ->> 'id' = (select v from ids where k = 'toB')),
  0, 'sending again clears the unanswered one');
select is(rank_my_challenges(current_date) -> 0 ->> 'expired', 'false', 'and the new one waits');

-- An answer frees the slot.
select pg_temp.act_as('bbbbbbbb-0000-0000-0000-000000000082');
select lives_ok($$ select rank_challenge_answer((select v from ids where k = 'again')::uuid, false, current_date) $$, 'the friend says no');
select pg_temp.act_as('aaaaaaaa-0000-0000-0000-000000000081');
insert into ids select 'link', rank_challenge_create('pages') ->> 'code';
select is((select v from ids where k = 'link') is not null, true, 'after an answer a new challenge can go');

-- A link invite also lasts 3 days.
reset role;
update rank_challenges set created_at = now() - interval '3 days 1 minute' where code = (select v from ids where k = 'link');
select pg_temp.act_as('dddddddd-0000-0000-0000-000000000084');
select is((rank_challenge_preview((select v from ids where k = 'link')) ->> 'expired')::boolean, true, 'an old link shows as ended');
select throws_ok($$ select rank_challenge_accept((select v from ids where k = 'link'), current_date) $$, '22023',
  'This challenge has ended', 'and cannot be taken');
select pg_temp.act_as('aaaaaaaa-0000-0000-0000-000000000081');
select lives_ok($$ select rank_challenge_friend((select v from ids where k = 'c'), 'listen') $$, 'an old link does not block a new challenge');

select * from finish();
rollback;
