-- Support Monaya (supabase/migrations/20261224300000_support.sql): only the billing function records a purchase,
-- the supporter mark shows on the public face, a refund takes it away, and a purchase never moves to another account.
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select plan(9);

insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-0000000000a1', 'amal@example.com'),
  ('bbbbbbbb-0000-0000-0000-0000000000b2', 'bilal@example.com');
insert into public.rank_players (user_id, name) values
  ('aaaaaaaa-0000-0000-0000-0000000000a1', 'Amal'), ('bbbbbbbb-0000-0000-0000-0000000000b2', 'Bilal');

create function pg_temp.act_as(uid text) returns void language sql as $$
  reset role;
  select set_config('request.jwt.claims',
    json_build_object('sub', uid, 'role', 'authenticated', 'is_anonymous', false)::text, true);
  set local role authenticated;
$$;

select pg_temp.act_as('aaaaaaaa-0000-0000-0000-0000000000a1');
select throws_ok($$ select support_keep('aaaaaaaa-0000-0000-0000-0000000000a1', 'play', 'support_1', 'x') $$, '42501', null, 'the app cannot record a purchase');
select throws_ok($$ select * from support_purchases $$, '42501', null, 'no table access');
select is((my_support()->>'on')::boolean, false, 'nothing bought yet');

reset role; set local role service_role;
select is((support_keep('aaaaaaaa-0000-0000-0000-0000000000a1', 'play', 'support_1', 'r1')->>'on')::boolean, true, 'the billing function records it');
select is((support_keep('aaaaaaaa-0000-0000-0000-0000000000a1', 'play', 'support_1', 'r1')->>'times')::int, 1, 'the same purchase counts once');
select throws_ok($$ select support_keep('bbbbbbbb-0000-0000-0000-0000000000b2', 'play', 'support_1', 'r1') $$, '42501', null, 'a purchase never moves to another account');

reset role;  -- rank_players has no app access: read the faces as the database, seen by Bilal
select is((select (rank_face(p, 'bbbbbbbb-0000-0000-0000-0000000000b2')->>'sp')::boolean from rank_players p where p.name = 'Amal'), true, 'others see the supporter mark');
select is((select (rank_face(p, 'bbbbbbbb-0000-0000-0000-0000000000b2')->>'sp')::boolean from rank_players p where p.name = 'Bilal'), false, 'no mark without a purchase');

reset role; set local role service_role;
select support_refund('r1');
select pg_temp.act_as('aaaaaaaa-0000-0000-0000-0000000000a1');
select is((my_support()->>'on')::boolean, false, 'a refund takes the mark away');

select * from finish();
rollback;
