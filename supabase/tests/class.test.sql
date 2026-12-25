-- Monaya Class (supabase/migrations/20261224400000_class.sql).
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select plan(135);

insert into auth.users (id, email) values
  ('a1a1a1a1-0000-0000-0000-000000000001', 'teacher@example.com'),
  ('b2b2b2b2-0000-0000-0000-000000000002', 'bilal@example.com'),
  ('c3c3c3c3-0000-0000-0000-000000000003', 'sara@example.com'),
  ('d4d4d4d4-0000-0000-0000-000000000004', 'other@example.com'),
  ('e5e5e5e5-0000-0000-0000-000000000005', 'guesser@example.com');
insert into public.rank_players (user_id, name, figure, streak) values
  ('a1a1a1a1-0000-0000-0000-000000000001', 'Maryam', null, 12),
  ('b2b2b2b2-0000-0000-0000-000000000002', 'Bilal', 'abcdefghij0123', 9),
  ('d4d4d4d4-0000-0000-0000-000000000004', 'Other', null, 0);

create function pg_temp.act_as(uid text, anon boolean default false) returns void language sql as $$
  reset role;
  select set_config('request.jwt.claims',
    json_build_object('sub', uid, 'role', 'authenticated', 'is_anonymous', anon)::text, true);
  set local role authenticated;
$$;
create temp table t (k text primary key, v text);
grant all on t to authenticated, anon;
create function pg_temp.v(x text) returns text language sql stable as $$ select v from t where k = x $$;
create function pg_temp.cid() returns uuid language sql stable as $$ select v::uuid from t where k = 'class' $$;
-- one person of the roster / one op sent
create function pg_temp.who(w text) returns jsonb language sql volatile as $$
  select p from jsonb_array_elements(public.class_roster((select v::uuid from t where k = 'class')) -> 'people') p where p ->> 'who' = w $$;
create function pg_temp.send(o text) returns jsonb language sql volatile as $$
  select public.class_apply((select v::uuid from t where k = 'class'), o::jsonb) -> 'refused' $$;

-- what a phone with the app closed hears, asked with its key alone (signed out)
create function pg_temp.news(who text, since interval default interval '1 hour') returns jsonb language plpgsql volatile as $$
declare k text := (select v from t where t.k = who); r jsonb;
begin
  reset role; perform set_config('request.jwt.claims', '{"role":"anon"}', true); set local role anon;
  r := public.class_notice(k, ceil(extract(epoch from now() - since) * 1000)::bigint);
  reset role; return r -> 'new';
end $$;

-- 1. A class.
select pg_temp.act_as('a1a1a1a1-0000-0000-0000-000000000001');
select throws_ok($$ select class_create('Al-Noor', 'Ustadha Maryam', false) $$, '22023', null, 'a teacher says they are 18 or older');
select throws_ok($$ select class_create('Call 0700123456', 'Ustadha Maryam', true) $$, '22023', null, 'no phone numbers in a class name');
select is(jsonb_array_length(class_create('  Al-Noor  2 ', 'Ustadha Maryam', true) -> 'teach'), 1, 'a class is made');
insert into t select 'class', class_state() -> 'teach' -> 0 ->> 'id';
insert into t select 'code', class_state() -> 'teach' -> 0 ->> 'code';
insert into t select 'token', class_state() -> 'teach' -> 0 ->> 'token';
select is(class_state() -> 'teach' -> 0 ->> 'name', 'Al-Noor 2', 'its name is tidied');
select matches(pg_temp.v('code'), '^[0-9]{6}$', 'a six-digit code');
select is((class_state() -> 'plan' ->> 'selling')::boolean, false, 'nothing is sold until the owner turns it on');
select is((class_state() -> 'plan' ->> 'seats')::int, 60, 'and every class is open');

-- 2. Children the teacher keeps, sent from the phone in one batch.
select is(pg_temp.send('[{"t":"kept","who":"kaaaaaaaaa1","name":"Ahmad 2"},{"t":"kept","who":"kaaaaaaaaa2","name":"Hana"},{"t":"kept","who":"kaaaaaaaaa3","name":"يوسف"}]'),
  '[]'::jsonb, 'three children are added at once');
select is(jsonb_array_length(class_roster(pg_temp.cid()) -> 'people'), 3, 'and are in the class');
select is(pg_temp.send('[{"t":"kept","who":"kaaaaaaaaa1","name":"Ahmad 2"}]'), '[]'::jsonb, 'the same batch again is fine');
-- the character the teacher picks for a kept student
select is(pg_temp.who('kaaaaaaaaa1') ->> 'look', null, 'no character until one is picked');
select is(pg_temp.send('[{"t":"look","who":"kaaaaaaaaa1","look":"2010101001000a"}]'), '[]'::jsonb, 'the teacher picks a character for a kept student');
select is(pg_temp.who('kaaaaaaaaa1') ->> 'look', '2010101001000a', 'and it is shown');
select is(pg_temp.send('[{"t":"look","who":"kaaaaaaaaa1","look":"<svg>"}]') -> 0 ->> 'why', 'bad', 'only a character code');
select is(pg_temp.send('[{"t":"look","who":"kaaaaaaaaa1"}]') -> 0 ->> 'why', 'bad', 'never none at all');
select is(jsonb_array_length(class_roster(pg_temp.cid()) -> 'people'), 3, 'and adds nobody');
select is(pg_temp.send('[{"t":"kept","who":"kaaaaaaaaa4","name":"0700 123 456"},{"t":"kept","who":"kaaaaaaaaa5","name":"Omar"}]'),
  '[{"i":0,"why":"name"}]'::jsonb, 'a phone number is refused, the next one still goes in');
select is(pg_temp.send('[{"t":"name","who":"kaaaaaaaaa5","name":"Omar B"}]'), '[]'::jsonb, 'a nickname can be changed');
select is(pg_temp.who('kaaaaaaaaa5') ->> 'name', 'Omar B', 'and is');
select is(pg_temp.who('kaaaaaaaaa5') ->> 'figure', null, 'a kept child has no account''s character');

-- 3. A portion, heard, finished, undone.
select is(pg_temp.send('[{"t":"portion","id":"p000000001","who":"kaaaaaaaaa1","kind":"new","s":67,"a":1,"b":10,"due":"2026-12-31"}]'), '[]'::jsonb, 'a portion for a kept child');
select is(pg_temp.who('kaaaaaaaaa1') -> 'portions' -> 0 ->> 'due', '2026-12-31', 'with the day it is due');
select is(pg_temp.send('[{"t":"portion","id":"p000000002","who":"kaaaaaaaaa1","kind":"new","s":67,"a":1,"b":40}]') -> 0 ->> 'why', 'bad', 'Al-Mulk has 30 ayat');
select is(pg_temp.send('[{"t":"heard","id":"h000000001","who":"kaaaaaaaaa1","kind":"new","s":67,"a":1,"b":6,"good":true,"por":"p000000001"}]'), '[]'::jsonb, 'the first part is heard');
select is(jsonb_array_length(pg_temp.who('kaaaaaaaaa1') -> 'portions'), 1, 'the portion stays open until its last ayah');
select is(pg_temp.send('[{"t":"heard","id":"h000000002","who":"kaaaaaaaaa1","kind":"new","s":67,"a":1,"b":10,"good":false,"por":"p000000001"}]'), '[]'::jsonb, 'Again');
select is(jsonb_array_length(pg_temp.who('kaaaaaaaaa1') -> 'portions'), 1, 'keeps it open');
select is(pg_temp.send('[{"t":"heard","id":"h000000003","who":"kaaaaaaaaa1","kind":"new","s":67,"a":1,"b":10,"good":true,"line":2,"por":"p000000001"}]'), '[]'::jsonb, 'Good to the last ayah');
select is(jsonb_array_length(pg_temp.who('kaaaaaaaaa1') -> 'portions'), 0, 'finishes it');
select is(pg_temp.who('kaaaaaaaaa1') -> 'last' -> 0, '{"s":67,"a":1,"b":10,"kind":"new"}'::jsonb, 'and it is where the next one starts');
select is(pg_temp.send('[{"t":"heard","id":"h000000003","who":"kaaaaaaaaa1","kind":"new","s":67,"a":1,"b":10,"good":true,"por":"p000000001"}]'), '[]'::jsonb, 'sent again');
select is(jsonb_array_length(pg_temp.who('kaaaaaaaaa1') -> 'heard'), 3, 'counts once');
select is((pg_temp.who('kaaaaaaaaa1') ->> 'hdays')::int, 1 << (current_date - rank_week(current_date)), 'and today is marked in the week, once');
select is(pg_temp.send('[{"t":"line","id":"h000000003","line":4}]'), '[]'::jsonb, 'a line picked after the tap');
select is(jsonb_path_query_first(pg_temp.who('kaaaaaaaaa1'), '$.heard[*] ? (@.id == "h000000003").line'), '4'::jsonb, 'is kept with the hearing');
select is(pg_temp.send('[{"t":"unheard","id":"h000000003"}]'), '[]'::jsonb, 'undo');
select is(jsonb_array_length(pg_temp.who('kaaaaaaaaa1') -> 'portions'), 1, 'opens the portion again');
select is(pg_temp.send('[{"t":"portion","id":"p000000003","who":"kaaaaaaaaa1","kind":"new","s":67,"a":11,"b":15},{"t":"portion","id":"p000000004","who":"kaaaaaaaaa1","kind":"review","s":78,"a":1,"b":40}]'),
  '[]'::jsonb, 'a new portion takes the place of the open one, a review stands beside it');
select is((select string_agg(p ->> 'id', ',' order by p ->> 'id') from jsonb_array_elements(pg_temp.who('kaaaaaaaaa1') -> 'portions') p), 'p000000003,p000000004', 'one open of each kind');
select is(pg_temp.send('[{"t":"portion","id":"p000000003","who":"kaaaaaaaaa1","kind":"new","s":67,"a":11,"b":20}]'), '[]'::jsonb, 'an open portion can be changed');
select is(pg_temp.who('kaaaaaaaaa1') -> 'portions' -> 0 ->> 'b', '20', 'and is');
select is(pg_temp.send('[{"t":"unportion","id":"p000000004"}]'), '[]'::jsonb, 'or taken back');

-- 4. What is held by heart, in blocks of 20 ayat.
select is(pg_temp.send(format('[{"t":"heard","id":"h000000011","who":"kaaaaaaaaa2","kind":"review","s":2,"a":1,"b":25,"good":true,"at":%s},{"t":"heard","id":"h000000012","who":"kaaaaaaaaa2","kind":"review","s":2,"a":21,"b":30,"good":false,"at":%s}]',
  (extract(epoch from now() - interval '9 days') * 1000)::bigint, (extract(epoch from now() - interval '1 day') * 1000)::bigint)), '[]'::jsonb, 'two hearings of Al-Baqarah');
select is((select jsonb_agg(jsonb_build_array(h -> 0, h -> 1, h -> 2, h -> 4, h -> 5)) from jsonb_array_elements(pg_temp.who('kaaaaaaaaa2') -> 'held') h),
  '[[2,1,20,1,0],[2,21,25,0,1]]'::jsonb, 'the first 20 are held, 21 to 25 were weak the last time');
select is(pg_temp.send(format('[{"t":"heard","id":"h000000013","who":"kaaaaaaaaa2","kind":"new","s":36,"a":1,"b":5,"good":true,"at":%s},{"t":"heard","id":"h000000014","who":"kaaaaaaaaa2","kind":"new","s":36,"a":6,"b":10,"good":false,"at":%s}]',
  (extract(epoch from now() - interval '2 days') * 1000)::bigint, (extract(epoch from now() - interval '1 day') * 1000)::bigint)), '[]'::jsonb, 'five ayat Good, the next five Again');
select is((select jsonb_agg(h -> 5) from jsonb_array_elements(pg_temp.who('kaaaaaaaaa2') -> 'held') h where h ->> 0 = '36'), '[0]'::jsonb, 'does not count against the five held');
select is((select (pg_temp.who('kaaaaaaaaa2') -> 'held' -> 0 ->> 3)::int), floor(extract(epoch from now() - interval '9 days') / 86400)::int, 'with the day of the last Good');
select is(jsonb_array_length(class_history(pg_temp.cid(), 'kaaaaaaaaa2')), 4, 'the whole history can be read');

-- 5. Off the class and back.
select is(pg_temp.send('[{"t":"drop","who":"kaaaaaaaaa1"}]'), '[]'::jsonb, 'a child is taken off');
select is(jsonb_array_length(class_roster(pg_temp.cid()) -> 'gone'), 1, 'and waits 30 days');
select is(pg_temp.send('[{"t":"heard","id":"h000000021","who":"kaaaaaaaaa1","kind":"new","s":67,"a":1,"b":2,"good":true}]') -> 0 ->> 'why', 'gone', 'nothing is heard from someone off the class');
select is(pg_temp.send('[{"t":"back","who":"kaaaaaaaaa1"}]'), '[]'::jsonb, 'back');
select is(jsonb_array_length(pg_temp.who('kaaaaaaaaa1') -> 'heard'), 2, 'with everything heard before');

-- 6. Joining with the code: 13 and up.
select pg_temp.act_as('b2b2b2b2-0000-0000-0000-000000000002');
select is(class_preview('000000') ->> 'error', 'code', 'a wrong code');
select is(class_preview(pg_temp.v('code')) ->> 'teacher', 'Ustadha Maryam', 'the right one shows the teacher and the class');
select is(class_join(pg_temp.v('code'), 'www.x', '16-17') ->> 'error', 'name', 'a name, not a link');
select throws_ok($$ select class_join((select v from t where k = 'code'), 'Bilal', '10-12') $$, '22023', null, 'nobody under 13 joins');
select is(class_join(pg_temp.v('code'), 'Bilal', '16-17', false, true) -> 'state' -> 'study' ->> 'teacher', 'Ustadha Maryam', 'Bilal joins');
insert into t select 'bilal', class_state() -> 'study' ->> 'who';
select is(class_join(pg_temp.v('code'), 'Bilal', '16-17', false, true) -> 'state' -> 'study' ->> 'who', pg_temp.v('bilal'), 'joining twice is one join');
select is(class_state() -> 'teach', '[]'::jsonb, 'a student sees no code and no class list');
select throws_ok($$ select class_roster((select v::uuid from t where k = 'class')) $$, 'P0002', null, 'nor the roster');
select throws_ok($$ select class_apply((select v::uuid from t where k = 'class'), '[]') $$, 'P0002', null, 'nor marks anything');
select throws_ok($$ select * from public.class_people $$, '42501', null, 'no direct table access');
select throws_ok($$ select class_state_of('a1a1a1a1-0000-0000-0000-000000000001') $$, '42501', null, 'nobody asks for someone else''s state');
select pg_temp.act_as('c3c3c3c3-0000-0000-0000-000000000003');
select is(class_join(pg_temp.v('token'), 'Sara', '13-15', true) -> 'state' -> 'study' ->> 'share', 'false', 'Sara joins by link; nothing is shared until she says so');
insert into t select 'sara', class_state() -> 'study' ->> 'who';
select pg_temp.act_as('a1a1a1a1-0000-0000-0000-000000000001');
select is(class_join(pg_temp.v('code'), 'Me', '18+') ->> 'error', 'own', 'a teacher does not join their own class');
select is((pg_temp.who(pg_temp.v('bilal')) ->> 'streak')::int, 9, 'the teacher sees a sharing student''s streak');
select is(pg_temp.who(pg_temp.v('sara')) ->> 'streak', null, 'and not that of one who does not share');

-- 7. A joined student's portion, progress, answer.
select is(pg_temp.send(format('[{"t":"portion","id":"p000000101","who":"%1$s","kind":"new","s":67,"a":1,"b":10},{"t":"cheer","id":"c000000001","who":"%1$s","line":3},{"t":"heard","id":"h000000101","who":"%1$s","kind":"review","s":78,"a":1,"b":40,"good":true,"line":1}]', pg_temp.v('bilal'))),
  '[]'::jsonb, 'a portion, a line and a review for Bilal');
select is(pg_temp.send('[{"t":"cheer","id":"c000000002","who":"kaaaaaaaaa1","line":3}]') -> 0 ->> 'why', 'bad', 'a kept child has no phone to cheer');
-- notices with the app closed
insert into t select 'tkey', class_notice_key();
select pg_temp.act_as('d4d4d4d4-0000-0000-0000-000000000004');
select is(class_notice_key(), null, 'no notices key without a class');
select pg_temp.act_as('b2b2b2b2-0000-0000-0000-000000000002');
insert into t select 'old', class_notice_key();
insert into t select 'bkey', class_notice_key(pg_temp.v('old'));
select matches(pg_temp.v('bkey'), '^[0-9a-f]{64}$', 'a student''s phone gets a key');
select throws_ok($$ select * from public.class_notice_keys $$, '42501', null, 'nobody reads the keys');
select throws_ok($$ select class_news('a1a1a1a1-0000-0000-0000-000000000001', now()) $$, '42501', null, 'nor asks for someone else''s news');
select is((select jsonb_agg(k order by k) from jsonb_object_keys(class_notice(pg_temp.v('bkey'), 0)) k), '["new", "now"]'::jsonb, 'it answers with a time and kinds, nothing else');
select is(class_notice(pg_temp.v('bkey')) -> 'new', '[]'::jsonb, 'the first look is only where to count from');
select is(class_notice(pg_temp.v('old'), 0), null, 'the key it had before is dead');
select is(pg_temp.news('bkey'), '["portion"]'::jsonb, 'a portion is new, asked with the app closed and nobody signed in');
select is(pg_temp.news('bkey', interval '0'), '[]'::jsonb, 'and not twice');
select is(pg_temp.news('tkey'), '[]'::jsonb, 'the teacher has nothing waiting');
select pg_temp.act_as('b2b2b2b2-0000-0000-0000-000000000002');
select is(class_state() -> 'study' -> 'portions' -> 0 ->> 's', '67', 'Bilal sees it');
select is(class_study('{"prog":[{"id":"p000000101","n":6}],"note":{"held":[[78,1,40]],"due":2},"seen":["c000000001"]}') -> 'study' -> 'portions' -> 0 ->> 'prog', '6', 'six ayat learned in the app');
select is((class_state() -> 'study' -> 'cheers' -> 0 ->> 'seen')::boolean, true, 'the line was seen');
select is((class_study('{"prog":[{"id":"p000000101","n":4,"ready":true}]}') -> 'study' -> 'portions' -> 0 ->> 'prog')::int, 6, 'progress never goes back');
select pg_temp.act_as('a1a1a1a1-0000-0000-0000-000000000001');
select is(pg_temp.who(pg_temp.v('bilal')) -> 'portions' -> 0 -> 'ready', 'true'::jsonb, 'the teacher sees he is ready');
select is(pg_temp.who(pg_temp.v('bilal')) -> 'note' ->> 'due', '2', 'and what his app knows');
select pg_temp.act_as('b2b2b2b2-0000-0000-0000-000000000002');
select is((class_study('{"share":false}') -> 'study' ->> 'share')::boolean, false, 'he stops sharing');
select pg_temp.act_as('a1a1a1a1-0000-0000-0000-000000000001');
select is(pg_temp.who(pg_temp.v('bilal')) -> 'note', 'null'::jsonb, 'and the teacher sees nothing of his week');
select pg_temp.act_as('b2b2b2b2-0000-0000-0000-000000000002');
select is((class_study('{"share":true}') -> 'study' ->> 'record')::boolean, true, 'sharing again, he may record');

-- 8. Recordings: the student's file, played by the teacher only.
insert into t select 'path', 'b2b2b2b2-0000-0000-0000-000000000002/' || pg_temp.v('class') || '/abcdefgh1234.ogg';
select is(class_can_upload(pg_temp.v('path')), true, 'his own folder');
select is(class_can_upload('b2b2b2b2-0000-0000-0000-000000000002/' || gen_random_uuid() || '/abcdefgh1234.ogg'), false, 'and only this class');
reset role;
insert into storage.objects (bucket_id, name, metadata) values ('class-recordings', (select v from t where k = 'path'), '{"size":120000}');
select pg_temp.act_as('b2b2b2b2-0000-0000-0000-000000000002');
select is(jsonb_array_length(class_recording_add(pg_temp.v('path'), 67, 1, 10, 40, 'p000000101') -> 'study' -> 'recordings'), 1, 'sent');
select pg_temp.act_as('c3c3c3c3-0000-0000-0000-000000000003');
select is(class_can_read(pg_temp.v('path')), false, 'another student cannot play it');
select is(class_can_upload('c3c3c3c3-0000-0000-0000-000000000003/' || pg_temp.v('class') || '/abcdefgh1234.ogg'), false, 'someone who does not share does not record');
select pg_temp.act_as('a1a1a1a1-0000-0000-0000-000000000001');
select is(class_can_read(pg_temp.v('path')), true, 'the teacher can');
insert into t select 'rec', pg_temp.who(pg_temp.v('bilal')) -> 'recs' -> 0 ->> 'id';
select is(pg_temp.news('tkey'), '["rec"]'::jsonb, 'the teacher''s phone hears that a recording waits');
select pg_temp.act_as('a1a1a1a1-0000-0000-0000-000000000001');
select is(pg_temp.send(format('[{"t":"heard","id":"h000000102","who":"%s","kind":"new","s":67,"a":1,"b":10,"good":true,"line":0,"rec":%s,"por":"p000000101"}]', pg_temp.v('bilal'), pg_temp.v('rec'))), '[]'::jsonb, 'and answers it');
select is(pg_temp.who(pg_temp.v('bilal')) -> 'recs' -> 0 -> 'new', 'false'::jsonb, 'then it is no longer new');
select is(pg_temp.news('tkey'), '[]'::jsonb, 'nor on the teacher''s phone');
select is(pg_temp.news('bkey'), '["answer"]'::jsonb, 'and the student''s phone hears there is an answer, not which');
select pg_temp.act_as('b2b2b2b2-0000-0000-0000-000000000002');
select is(jsonb_array_length(class_study('{"seen":["h000000102"]}') -> 'study' -> 'heard') > 0, true, 'he reads it');
select is(pg_temp.news('bkey'), '[]'::jsonb, 'then it is not said again');
reset role;
insert into class_recordings (class, who, user_id, surah, ayah_from, ayah_to, path, bytes, secs, created_at)
  select class, who, user_id, 67, 11, 15, path || n, 1000, 30, now() - n * interval '1 hour' from class_recordings, generate_series(1, 2) n where path = (select v from t where k = 'path');
select pg_temp.act_as('a1a1a1a1-0000-0000-0000-000000000001');
create function pg_temp.fresh() returns bigint language sql as $$ select count(*) from jsonb_array_elements(pg_temp.who(pg_temp.v('bilal')) -> 'recs') x where (x ->> 'new')::boolean $$;
select is(pg_temp.fresh(), 1::bigint, 'the same ayat sent twice: only the last one waits');
select is(pg_temp.send(format('[{"t":"heard","id":"h000000103","who":"%s","kind":"review","s":67,"a":11,"b":20,"good":true}]', pg_temp.v('bilal'))), '[]'::jsonb, 'heard sitting together since');
select is(pg_temp.fresh(), 0::bigint, 'so nothing waits');
reset role;
delete from class_recordings where path ~ '[12]$';
insert into class_portions (class, id, who, kind, surah, ayah_from, ayah_to, ready) values (pg_temp.cid(), 'preadyready1', pg_temp.v('bilal'), 'review', 100, 1, 11, true);
insert into class_recordings (class, who, user_id, portion, surah, ayah_from, ayah_to, path, bytes, secs)
  select pg_temp.cid(), pg_temp.v('bilal'), 'b2b2b2b2-0000-0000-0000-000000000002', 'preadyready1', 100, 1, 11, 'x/y/drop' || n, 1000, 30 from generate_series(1, 2) n;
select pg_temp.act_as('b2b2b2b2-0000-0000-0000-000000000002');
create function pg_temp.drop_rec(n int) returns text language sql as $$ select p ->> 'ready' from jsonb_array_elements(class_recording_drop((select (r ->> 'id')::bigint from jsonb_array_elements(class_state() -> 'study' -> 'recordings') r where r ->> 'path' = 'x/y/drop' || n)) -> 'study' -> 'portions') p where p ->> 'id' = 'preadyready1' $$;
select is(pg_temp.drop_rec(1), 'true', 'one of two deleted: still ready to be heard');
select is(pg_temp.drop_rec(2), 'false', 'both deleted: not ready any more');
reset role;
delete from class_recordings where path like 'x/y/%'; delete from class_portions where id = 'preadyready1';
select pg_temp.act_as('a1a1a1a1-0000-0000-0000-000000000001');

-- 9. A kept child who turned 13 and joined.
select is((select jsonb_array_length(p -> 'heard') from jsonb_array_elements(class_link(pg_temp.cid(), 'kaaaaaaaaa1', pg_temp.v('sara')) -> 'people') p where p ->> 'who' = pg_temp.v('sara')), 2,
  'what the teacher heard moves with them');
select is(pg_temp.who(pg_temp.v('sara')) ->> 'name', 'Ahmad 2', 'under the name the teacher knows');
select is(pg_temp.who(pg_temp.v('sara')) ->> 'look', null, 'with their own character from then on, not the picked one');

-- 10. Taken off, leaving, closing.
select is(pg_temp.send(format('[{"t":"drop","who":"%s"}]', pg_temp.v('sara'))), '[]'::jsonb, 'the teacher takes a joined student off');
select pg_temp.act_as('c3c3c3c3-0000-0000-0000-000000000003');
select is(class_join(pg_temp.v('code'), 'Sara', '13-15') ->> 'error', 'code', 'who cannot walk back in with the same code');
select pg_temp.act_as('b2b2b2b2-0000-0000-0000-000000000002');
select is(class_leave() -> 'study', 'null'::jsonb, 'Bilal leaves');
select is(array_length(class_recordings_gone(), 1), 1, 'his recording is to be deleted');
select is(pg_temp.news('bkey'), null, 'and his key stops answering');
select pg_temp.act_as('a1a1a1a1-0000-0000-0000-000000000001');
select is(pg_temp.send(format('[{"t":"back","who":"%s"}]', pg_temp.v('bilal'))) -> 0 ->> 'why', 'left', 'a teacher cannot pull back someone who left');
select is(class_close(pg_temp.cid()) -> 'teach' -> 0 ->> 'closed_at' is not null, true, 'the class is closed');
select is(jsonb_array_length(class_reopen(pg_temp.cid()) -> 'teach'), 1, 'and opened again');
select is(jsonb_array_length(class_roster(pg_temp.cid()) -> 'people'), 3, 'with the children who were in it');

reset role; set local role anon;
select lives_ok($$ select class_notice_off((select v from t where k = 'tkey')) $$, 'notices switched off');
select is(pg_temp.news('tkey'), null, 'end the key');

-- 11. Guessing codes stops after ten.
select pg_temp.act_as('e5e5e5e5-0000-0000-0000-000000000005');
do $$ begin for i in 1..10 loop perform public.class_join('12345' || (i % 10), 'Eve', '18+'); end loop; end $$;
select is(class_join(pg_temp.v('code'), 'Eve', '18+') ->> 'error', 'tries', 'ten wrong codes a day, counted');
select is(class_preview(pg_temp.v('token')) ->> 'teacher', 'Ustadha Maryam', 'the link from the teacher still opens');

-- 12. The stores, when selling is on.
reset role;
select is(class_selling(true), true, 'the owner turns selling on');
select is(class_seats('a1a1a1a1-0000-0000-0000-000000000001'), 30, 'a free month of 30 students starts then');
update public.class_config set selling_since = now() - interval '40 days';
update public.class_teachers set first_at = now() - interval '40 days';
insert into public.class_people (class, who, name) select (select v::uuid from t where k = 'class'), 'kbbbbbbbbb' || i, 'Child ' || chr(64 + i) from generate_series(1, 4) i;
select pg_temp.act_as('a1a1a1a1-0000-0000-0000-000000000001');
select is((select count(*)::int from jsonb_array_elements(class_roster(pg_temp.cid()) -> 'people') p where (p ->> 'paused')::boolean), 2, 'after it the first five stay open');
select is(pg_temp.send('[{"t":"heard","id":"h000000201","who":"kbbbbbbbbb4","kind":"new","s":114,"a":1,"b":6,"good":true}]') -> 0 ->> 'why', 'paused', 'the others wait');
select throws_ok($$ select class_store_keep('a1a1a1a1-0000-0000-0000-000000000001', 'play', 'class', 60, 'x', now() + interval '30 days', true, 'active') $$, '42501', null, 'only the store writes a purchase');
reset role;
select is((class_store_keep('a1a1a1a1-0000-0000-0000-000000000001', 'play', 'class', 30, 'ref1', now() + interval '30 days', true, 'active') -> 'plan' ->> 'seats')::int, 30, 'a purchase opens 30');
select throws_ok($$ select class_store_keep('d4d4d4d4-0000-0000-0000-000000000004', 'play', 'class', 30, 'ref1', now() + interval '30 days', true, 'active') $$, null, null, 'which belongs to one account');
select is(class_store_update('ref1', now() - interval '1 minute', false, 'expired'), 'a1a1a1a1-0000-0000-0000-000000000001'::uuid, 'it ends');
select is(class_seats('a1a1a1a1-0000-0000-0000-000000000001'), 5, 'and the class goes back to five, with nothing lost');

-- 13. My data, tidying.
select pg_temp.act_as('a1a1a1a1-0000-0000-0000-000000000001');
select is(class_my_data() -> 'teaching' -> 0 ->> 'as', 'Ustadha Maryam', 'a teacher can take their notes with them');
reset role;
update public.class_people set gone_at = now() - interval '32 days' where who = (select v from t where k = 'bilal');
select is((class_tidy() ->> 'people')::int, 1, 'people gone for a month are forgotten');
select is((select count(*)::int from public.class_heard where who = (select v from t where k = 'bilal')), 0, 'with what was heard');

select * from finish();
rollback;
