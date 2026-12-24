-- Monaya Family for 13 and up (supabase/migrations/20261224100000_family.sql).
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select plan(60);

insert into auth.users (id, email) values
  ('a1a1a1a1-0000-0000-0000-000000000001', 'amina@example.com'),
  ('b2b2b2b2-0000-0000-0000-000000000002', 'bilal@example.com'),
  ('c3c3c3c3-0000-0000-0000-000000000003', 'sara@example.com'),
  ('d4d4d4d4-0000-0000-0000-000000000004', 'outsider@example.com');
insert into public.rank_players (user_id, name, figure, streak) values
  ('a1a1a1a1-0000-0000-0000-000000000001', 'Amina', 'abcdefghij0123', 12),
  ('b2b2b2b2-0000-0000-0000-000000000002', 'Bilal', null, 3),
  ('c3c3c3c3-0000-0000-0000-000000000003', 'Sara', null, 0);

create function pg_temp.act_as(uid text, anon boolean default false) returns void language sql as $$
  reset role;
  select set_config('request.jwt.claims',
    json_build_object('sub', uid, 'role', 'authenticated', 'is_anonymous', anon)::text, true);
  set local role authenticated;
$$;
create temp table t (k text primary key, v text);
grant all on t to authenticated;

-- 1. Create, look up, join.
select pg_temp.act_as('a1a1a1a1-0000-0000-0000-000000000001');
select ok((fam_create('Our family', '18+') -> 'family' ->> 'code') ~ '^[0-9]{6}$', 'the organiser makes a family and gets a 6-digit code');
insert into t select 'code', fam_state() -> 'family' ->> 'code';
insert into t select 'token', fam_state() -> 'family' ->> 'token';
insert into t select 'amid', fam_state() -> 'me' ->> 'mid';
select throws_ok($$ select fam_create('Second', '18+') $$, '23505', null, 'one family per person');

select pg_temp.act_as('d4d4d4d4-0000-0000-0000-000000000004');
select is(fam_preview('000000' || ''), null, 'a wrong code shows nothing');
select is(fam_preview((select v from t where k = 'code')) ->> 'organiser', 'Amina', 'the right code shows the family');

select pg_temp.act_as('b2b2b2b2-0000-0000-0000-000000000002');
select is(jsonb_array_length(fam_join((select v from t where k = 'code'), '16-17') -> 'members'), 2, 'a teen joins by code');
insert into t select 'bmid', fam_state() -> 'me' ->> 'mid';
select pg_temp.act_as('c3c3c3c3-0000-0000-0000-000000000003');
select is(jsonb_array_length(fam_join((select v from t where k = 'token'), '13-15', true) -> 'members'), 3, 'a younger teen joins by link');
insert into t select 'cmid', fam_state() -> 'me' ->> 'mid';
select is((fam_state() -> 'family' ->> 'code'), null, 'only the organiser sees the code');

select pg_temp.act_as('d4d4d4d4-0000-0000-0000-000000000004', true);
select throws_ok($$ select fam_create('Guest', '18+') $$, '42501', null, 'no family for anonymous sessions');

-- 2. Nobody reads the tables directly; sharing is each person's own choice.
select pg_temp.act_as('b2b2b2b2-0000-0000-0000-000000000002');
select throws_ok($$ select * from public.fam_members $$, '42501', null, 'no direct table access');
select isnt((select m ->> 'figure' from jsonb_array_elements(fam_state() -> 'members') m where m ->> 'name' = 'Amina'), null,
  'a member who does not share is still there as themselves: name and character');
select is((select (m -> 'streak') || (m -> 'days') || (m -> 'today') from jsonb_array_elements(fam_state() -> 'members') m where m ->> 'name' = 'Amina'),
  '[null, null, null]'::jsonb, 'but no streak and nothing of their week');
select pg_temp.act_as('a1a1a1a1-0000-0000-0000-000000000001');
select is((fam_set_share(true) -> 'me' ->> 'share')::boolean, true, 'the organiser turns on sharing');
select pg_temp.act_as('b2b2b2b2-0000-0000-0000-000000000002');
select is((select (m ->> 'streak')::int from jsonb_array_elements(fam_state() -> 'members') m where m ->> 'name' = 'Amina'), 12,
  'once shared, the family sees it');

-- 3. Cheers and the heart back.
select pg_temp.act_as('a1a1a1a1-0000-0000-0000-000000000001');
insert into t select 'cheer', fam_cheer((select v from t where k = 'bmid'), 'cheer', 3)::text;
select throws_ok($$ select fam_cheer('zzzzzzzz', 'cheer', 1) $$, 'P0002', null, 'no cheer outside the family');
select pg_temp.act_as('b2b2b2b2-0000-0000-0000-000000000002');
select is((fam_state() -> 'cheers' -> 0 ->> 'line')::int, 3, 'the cheer arrives');
select is(fam_back((select v from t where k = 'cheer')::bigint), true, 'a heart back');
select is(fam_back((select v from t where k = 'cheer')::bigint), false, 'only once per cheer');

-- 4. Goals: offered, accepted by the member, one at a time.
select pg_temp.act_as('a1a1a1a1-0000-0000-0000-000000000001');
insert into t select 'goal', fam_goal_offer((select v from t where k = 'bmid'), 'surah', 113, current_date + 3, null, 'Park on Saturday')::text;
select throws_ok(format($$ select fam_goal_offer(%L, 'days', 3, current_date + 3) $$, (select v from t where k = 'bmid')),
  '23505', null, 'one open goal per member');
select is(fam_goal_set((select v from t where k = 'goal')::bigint, 'accepted'), false, 'only the member accepts');
select pg_temp.act_as('b2b2b2b2-0000-0000-0000-000000000002');
select is(fam_goal_set((select v from t where k = 'goal')::bigint, 'accepted'), true, 'the member accepts');
select is(fam_goal_set((select v from t where k = 'goal')::bigint, 'done'), true, 'and finishes it');

-- 5. Recordings: own folder, only while sharing; an EU teen under 16 only with an adult in the family.
select pg_temp.act_as('c3c3c3c3-0000-0000-0000-000000000003');
select is(fam_can_upload('c3c3c3c3-0000-0000-0000-000000000003/x/rec00000000.ogg'), false, 'no upload before sharing');
select is((fam_set_share(true) -> 'me' ->> 'may_record')::boolean, true, 'sharing on, an adult in the family: may record');
reset role;
insert into t select 'fid', family::text from public.fam_members where user_id = 'c3c3c3c3-0000-0000-0000-000000000003';
select pg_temp.act_as('c3c3c3c3-0000-0000-0000-000000000003');
select lives_ok(format($$ insert into storage.objects (bucket_id, name, metadata) values ('family-recordings', %L, '{"size": 360000}') $$,
  'c3c3c3c3-0000-0000-0000-000000000003/' || (select v from t where k = 'fid') || '/rec00000001.ogg'), 'upload into own folder');
select throws_ok(format($$ insert into storage.objects (bucket_id, name, metadata) values ('family-recordings', %L, '{"size": 1}') $$,
  'a1a1a1a1-0000-0000-0000-000000000001/' || (select v from t where k = 'fid') || '/rec00000002.ogg'), '42501', null, 'never into someone else''s');
select is((fam_recording_add('c3c3c3c3-0000-0000-0000-000000000003/' || (select v from t where k = 'fid') || '/rec00000001.ogg', 112, 1, 4, 40) ->> 'first')::boolean,
  true, 'the first recording of a surah is kept');
reset role;
insert into storage.objects (bucket_id, name, metadata) values ('family-recordings',
  'c3c3c3c3-0000-0000-0000-000000000003/' || (select v from t where k = 'fid') || '/rec00000003.ogg', '{"size": 300000}');
select pg_temp.act_as('c3c3c3c3-0000-0000-0000-000000000003');
select is((fam_recording_add('c3c3c3c3-0000-0000-0000-000000000003/' || (select v from t where k = 'fid') || '/rec00000003.ogg', 112, 1, 4, 38) ->> 'first')::boolean,
  false, 'a second one of the same surah is kept 14 days');

select pg_temp.act_as('a1a1a1a1-0000-0000-0000-000000000001');
select is((select count(*)::int from storage.objects where bucket_id = 'family-recordings'), 2, 'the family plays them');
select is(jsonb_array_length(fam_recordings()), 2, 'the album lists them');
select pg_temp.act_as('d4d4d4d4-0000-0000-0000-000000000004');
select is((select count(*)::int from storage.objects where bucket_id = 'family-recordings'), 0, 'nobody outside the family can');

-- 6. Retention: past 14 days the extra one goes; its owner's app is told to delete the file.
reset role;
update public.fam_recordings set expires_at = now() - interval '1 minute' where not first;
select is((fam_tidy() ->> 'gone_recordings')::int, 1, 'the nightly tidy expires it');
select pg_temp.act_as('a1a1a1a1-0000-0000-0000-000000000001');
select is((select count(*)::int from storage.objects where bucket_id = 'family-recordings'), 1, 'the family can no longer play it');
select pg_temp.act_as('c3c3c3c3-0000-0000-0000-000000000003');
select is(cardinality(fam_recordings_gone()), 1, 'the owner''s app gets the file to delete');

-- 7. The Friday report, after the viewer's own Maghrib.
reset role;
update public.fam_members set joined_at = now() - interval '30 days';
insert into public.rank_days (user_id, day, pages, score)
  select 'a1a1a1a1-0000-0000-0000-000000000001', rank_week(current_date - 7) + i, 2, 20 from generate_series(0, 3) i;
insert into public.rank_weeks (user_id, week, ends_at) values
  ('b2b2b2b2-0000-0000-0000-000000000002', rank_week(current_date - 7), now() - interval '1 day');
select ok(fam_build_reports() >= 1, 'the job builds reports that are due');
select pg_temp.act_as('b2b2b2b2-0000-0000-0000-000000000002');
select is((select (m ->> 'days')::int from jsonb_array_elements(fam_reports() -> 0 -> 'body' -> 'members') m where m ->> 'name' = 'Amina'), 15,
  'the report shows the days (Saturday to Tuesday)');
select is((select count(*)::int from jsonb_array_elements(fam_reports() -> 0 -> 'body' -> 'members') m where m ->> 'name' = 'Bilal'), 0,
  'and never the viewer, or anyone not sharing');
select pg_temp.act_as('a1a1a1a1-0000-0000-0000-000000000001');
select is(fam_state() -> 'family' ->> 'id', (select v from t where k = 'fid'), 'the state carries the family id (for the upload path)');
select ok(jsonb_typeof((select x -> 'days' from jsonb_array_elements(fam_state() -> 'members') x where x ->> 'share' = 'true' limit 1)) = 'number',
  'a sharing member shows this week''s days');
select is((select count(*)::int from jsonb_array_elements(fam_state() -> 'members') x
           where x ->> 'share' = 'false' and (x -> 'today' <> 'null'::jsonb or x -> 'days' <> 'null'::jsonb)), 0,
  'and nothing for someone who does not share');
select pg_temp.act_as('a1a1a1a1-0000-0000-0000-000000000001');
select is((fam_reports() -> 0 -> 'body' ->> 'hidden')::int, 1, 'a report counts the members who share nothing');

-- 7b. Time zones: the phone's clock, and the Saturday-morning choice.
select pg_temp.act_as('b2b2b2b2-0000-0000-0000-000000000002');
select lives_ok($$ select fam_set_clock(180, null) $$, 'the phone gives its clock (no location)');
select lives_ok($$ select fam_set_push(2) $$, 'report on Saturday morning');
reset role;
update public.rank_players set utc_off = null where user_id = 'b2b2b2b2-0000-0000-0000-000000000002';
select is(fam_report_due('b2b2b2b2-0000-0000-0000-000000000002', date '2027-01-02'),
  timestamptz '2027-01-09 05:00:00+00', 'Saturday 08:00 on a UTC+3 clock');
update public.fam_members set report_push = 1, week_end = timestamptz '2027-01-08 15:10:00+00'
  where user_id = 'b2b2b2b2-0000-0000-0000-000000000002';
select is(fam_report_due('b2b2b2b2-0000-0000-0000-000000000002', date '2027-01-02'),
  timestamptz '2027-01-08 15:25:00+00', 'else 15 minutes after the Maghrib the phone sent');

-- 7c. A seventh person, and blocked people.
reset role;
insert into auth.users (id) select ('e0000000-0000-0000-0000-00000000000' || i)::uuid from generate_series(1, 3) i;
insert into public.fam_members (family, user_id, mid, age_band)
  select (select v from t where k = 'fid')::uuid, ('e0000000-0000-0000-0000-00000000000' || i)::uuid, 'extra00' || i, '18+'
  from generate_series(1, 3) i;
select pg_temp.act_as('d4d4d4d4-0000-0000-0000-000000000004');
select throws_ok(format($$ select fam_join(%L, '18+') $$, (select v from t where k = 'token')), '22023', null, 'a seventh person is refused');
reset role;
delete from public.fam_members where mid like 'extra%';
insert into public.rank_blocks values ('b2b2b2b2-0000-0000-0000-000000000002', 'a1a1a1a1-0000-0000-0000-000000000001');
select pg_temp.act_as('a1a1a1a1-0000-0000-0000-000000000001');
select throws_ok(format($$ select fam_cheer(%L, 'cheer', 1) $$, (select v from t where k = 'bmid')), 'P0002', null, 'no cheers to someone who blocked you');
reset role;
insert into public.rank_blocks values ('d4d4d4d4-0000-0000-0000-000000000004', 'c3c3c3c3-0000-0000-0000-000000000003');
select pg_temp.act_as('d4d4d4d4-0000-0000-0000-000000000004');
select is(fam_join((select v from t where k = 'token'), '18+') ->> 'error', 'code', 'no joining a family with someone you blocked');
select is(fam_join('000000', '18+') ->> 'error', 'code', 'a wrong code is answered, not raised');
reset role;
select is((select count(*)::int from public.fam_join_tries where user_id = 'd4d4d4d4-0000-0000-0000-000000000004'), 2,
  'and both wrong tries are counted');
insert into public.fam_join_tries (user_id) select 'd4d4d4d4-0000-0000-0000-000000000004' from generate_series(1, 8);
select pg_temp.act_as('d4d4d4d4-0000-0000-0000-000000000004');
select throws_ok($$ select fam_join('000001', '18+') $$, '22023', null, 'the eleventh try today is refused');
reset role;
delete from public.fam_join_tries;
reset role;
delete from public.rank_blocks;

-- 7d. Leaving and coming back: recordings leave the album, the owner keeps them 30 days, back as they were.
select pg_temp.act_as('c3c3c3c3-0000-0000-0000-000000000003');
select is(fam_leave(), null, 'a member leaves');
select pg_temp.act_as('a1a1a1a1-0000-0000-0000-000000000001');
select is(jsonb_array_length(fam_recordings()), 0, 'their recordings leave the album');
select pg_temp.act_as('c3c3c3c3-0000-0000-0000-000000000003');
select is((select count(*)::int from storage.objects where bucket_id = 'family-recordings'), 2, 'the owner can still download their own');
select is(jsonb_array_length(fam_join((select v from t where k = 'token'), '13-15', true) -> 'members'), 3, 'and can come back');
reset role;
select is((select expires_at from public.fam_recordings where first and user_id = 'c3c3c3c3-0000-0000-0000-000000000003'), null,
  'the first recording is kept again');
reset role;
update public.fam_members set share = true where user_id = 'c3c3c3c3-0000-0000-0000-000000000003';
update t set v = (select mid from public.fam_members where user_id = 'c3c3c3c3-0000-0000-0000-000000000003') where k = 'cmid';

-- 8. Leaving and handing over.
select pg_temp.act_as('a1a1a1a1-0000-0000-0000-000000000001');
select is(fam_leave((select v from t where k = 'cmid')), null, 'the organiser leaves, naming who takes over');
select pg_temp.act_as('c3c3c3c3-0000-0000-0000-000000000003');
select is(fam_state() -> 'me' ->> 'role', 'organiser', 'the new organiser');

-- 9. The organiser's account is deleted: the family carries on with the next member; the last one out closes it.
reset role;
delete from auth.users where id = 'c3c3c3c3-0000-0000-0000-000000000003';
select pg_temp.act_as('b2b2b2b2-0000-0000-0000-000000000002');
select is(fam_state() -> 'me' ->> 'role', 'organiser', 'the next member takes over');
select is(fam_leave(), null, 'the last member leaves');
reset role;
select isnt((select closed_at from public.families where id = (select v from t where k = 'fid')::uuid), null, 'and the family is closed');

select * from finish();
rollback;
