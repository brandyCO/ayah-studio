-- Recitation tagging (supabase/migrations/20261216100000_tagging.sql).
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;
select plan(14);

set local role anon;
select is(tag_claim_admin('OWNER-CODE-1234567890', 'Owner'), true, 'the first long code becomes the owner');
select is(tag_claim_admin('OTHER-CODE-1234567890', 'X'), false, 'only once');
select throws_ok($$ select tag_hello('nope') $$, '28000', 'Unknown invite code', 'unknown codes are refused');
select lives_ok($$ select tag_save('OWNER-CODE-1234567890', c, jsonb_build_object('v', case when c % 2 = 0 then 'bad' else 'ok' end, 'words', '[1]'::jsonb)) from generate_series(1, 40) c $$, 'the owner tags');
select throws_ok($$ select tag_invite('nope', 'Amina') $$, '42501', 'Not allowed', 'only the owner invites');
select set_config('t.inv', tag_invite('OWNER-CODE-1234567890', 'Amina'), true);
select is(tag_hello(current_setting('t.inv'))->>'name', 'Amina', 'an invite works');
select is(array_length(tag_trial(current_setting('t.inv')), 1), 30, 'thirty check clips');
select is(tag_check(current_setting('t.inv'))->>'left', '30', 'none tagged yet');
select lives_ok($$ select tag_save(current_setting('t.inv'), c, jsonb_build_object('v', case when c % 2 = 0 then 'bad' else 'ok' end, 'words', '[1]'::jsonb)) from unnest(tag_trial(current_setting('t.inv'))) c $$, 'the tagger tags the check clips');
select is(tag_check(current_setting('t.inv'))->>'pass', 'true', 'all agree: passed');
select is((select count(*)::int from tag_mine(current_setting('t.inv'))), 30, 'their own tags come back');
select throws_ok($$ select * from tag_all(current_setting('t.inv')) $$, '42501', 'Not allowed', 'a tagger cannot read every tag');
select is((select count(*)::int from tag_all('OWNER-CODE-1234567890')), 70, 'the owner reads every tag');
select throws_ok($$ select * from tag_labels $$, '42501', null, 'no direct reads');
reset role;
select * from finish();
rollback;
