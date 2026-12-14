-- Devoted monthly looks and personalities (supabase/migrations/20261214110000_devoted_looks.sql): a set is claimed only
-- while Devoted is on and kept after it ends; the board refuses an unclaimed Devoted piece; a Devoted personality
-- needs Devoted to be set and shows as Calm once Devoted has ended.
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select plan(18);

insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-0000000000e1', 'amal@example.com'),
  ('bbbbbbbb-0000-0000-0000-0000000000e2', 'bilal@example.com');
insert into public.rank_players (user_id, name) values
  ('aaaaaaaa-0000-0000-0000-0000000000e1', 'Amal'), ('bbbbbbbb-0000-0000-0000-0000000000e2', 'Bilal');

create function pg_temp.act_as(uid text) returns void language sql as $$
  reset role;
  select set_config('request.jwt.claims',
    json_build_object('sub', uid, 'role', 'authenticated', 'is_anonymous', false)::text, true);
  set local role authenticated;
$$;
create function pg_temp.as_service() returns void language sql as $$ reset role; set local role service_role; $$;

-- Amal has Devoted, Bilal does not.
select pg_temp.as_service();
select devoted_keep('aaaaaaaa-0000-0000-0000-0000000000e1', 'play', 'devoted', 'year', 'lk1', now() + interval '1 year', false, true, 'active');

select pg_temp.act_as('bbbbbbbb-0000-0000-0000-0000000000e2');
select throws_ok($$ select devoted_claim_set(7) $$, '42501', null, 'without Devoted a set cannot be claimed');
select throws_ok($$ select * from devoted_pieces $$, '42501', null, 'the app cannot read the pieces table');
-- Code with outfit 28 (s) at position 9.
select throws_ok($$ select rank_set_figure('00000000s0000f') $$, '42501', null, 'an unclaimed Devoted outfit cannot be worn');
select throws_ok($$ select rank_set_persona('joyful') $$, '42501', null, 'a Devoted personality needs Devoted');
select lives_ok($$ select rank_set_persona('playful') $$, 'a free personality can be set');
select lives_ok($$ select rank_set_figure('00000000200000') $$, 'outfit 2 (face digit under 3) is a free outfit');
-- Outfit 38 = 36 + 2: face digit 3, outfit digit 2.
select throws_ok($$ select rank_set_figure('30000000200000') $$, '42501', null, 'an outfit past 35 is read with the face digit');

select pg_temp.act_as('aaaaaaaa-0000-0000-0000-0000000000e1');
select throws_ok($$ select devoted_claim_set(13) $$, '22023', null, 'a month with no look is refused');
select is(array_length(devoted_claim_set(7), 1), 3, 'with Devoted the month''s three pieces are claimed');
select lives_ok($$ select rank_set_figure('00000000s0000f') $$, 'a claimed Devoted outfit and background can be worn');
select lives_ok($$ select devoted_claim_set(5) $$, 'Jumada al-Ula''s set is claimed');
select lives_ok($$ select rank_set_figure('30000000200000') $$, 'a claimed outfit past 35 can be worn');
select throws_ok($$ select rank_set_figure('00000000t00000') $$, '42501', null, 'another month''s piece still needs claiming');
select lives_ok($$ select rank_set_persona('joyful') $$, 'with Devoted a Devoted personality can be set');
-- The app cannot read rank_players itself (rank_face is called by the board functions), so the faces are read as the owner.
reset role;
select is((select rank_face(p, 'bbbbbbbb-0000-0000-0000-0000000000e2')->>'dv' from rank_players p where name = 'Amal'), 'true',
  'friends see the Devoted member badge while Devoted is on');

-- Devoted ends: the pieces stay, the personality shows as Calm.
reset role;
update devoted_subs set expires_at = now() - interval '1 day' where user_id = 'aaaaaaaa-0000-0000-0000-0000000000e1';
select pg_temp.act_as('aaaaaaaa-0000-0000-0000-0000000000e1');
select is(array_length(devoted_my_pieces(), 1), 6, 'claimed pieces are kept after Devoted ends');
reset role;
select is((select rank_face(p, 'bbbbbbbb-0000-0000-0000-0000000000e2')->>'persona' from rank_players p where name = 'Amal'), 'calm',
  'a Devoted personality shows as Calm to friends once Devoted has ended');
select is((select rank_face(p, 'bbbbbbbb-0000-0000-0000-0000000000e2')->>'dv' from rank_players p where name = 'Amal'), 'false',
  'the member badge goes when Devoted ends');

select * from finish();
rollback;
