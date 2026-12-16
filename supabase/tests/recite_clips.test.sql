-- Recite mode clips (supabase/migrations/20261216200000_recite_clips.sql).
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;
select plan(10);

set local role anon;
select is(tag_claim_admin('OWNER-CODE-1234567890', 'Owner'), true, 'an owner');
-- "OggS" + a few bytes, base64
select isnt(recite_clip_add('install-test-1', 1, 2, array['الحمد','لله'], '{"w":1,"type":"wrong","conf":0.8,"src":"phone"}', 'not', 'right', 'standard', 4000, encode('\x4f67675300010203'::bytea, 'base64')), null, 'a clip is saved');
select throws_ok($$ select recite_clip_add('install-test-1', 1, 2, array['x'], '{}', 'not', 'right', null, 4000, encode('\x00010203'::bytea, 'base64')) $$, '22023', 'Bad clip', 'only Ogg audio');
select throws_ok($$ select recite_clip_add('install-test-1', 1, 2, array['x'], '{}', 'maybe', null, null, 4000, encode('\x4f676753'::bytea, 'base64')) $$, '22023', 'Bad clip', 'verdicts are checked');
select lives_ok($$ select recite_clip_add('install-test-1', 1, 2, array['x'], '{}', null, null, null, 4000, encode('\x4f676753'::bytea, 'base64')) from generate_series(1, 39) $$, 'forty a day');
select throws_ok($$ select recite_clip_add('install-test-1', 1, 2, array['x'], '{}', null, null, null, 4000, encode('\x4f676753'::bytea, 'base64')) $$, '54000', 'Too many today', 'then no more from that phone');
select is((select count(*)::int from tag_app_clips('OWNER-CODE-1234567890')), 40, 'the tagging page lists them');
select throws_ok($$ select * from recite_clips $$, '42501', null, 'no direct reads');
select is(recite_clips_forget('install-test-1'), 40, 'forget my clips');
select is((select state from tag_board('OWNER-CODE-1234567890') where me), 'owner', 'the leaderboard knows the owner');
reset role;
select * from finish();
rollback;
