-- Devoted, the paid plan (supabase/migrations/20261213200000_devoted.sql): only the billing function writes, a purchase
-- belongs to one account, the family plan holds 6 and ends with the owner's subscription.
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select plan(14);

insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-0000000000d1', 'amal@example.com'),
  ('bbbbbbbb-0000-0000-0000-0000000000d2', 'bilal@example.com'),
  ('cccccccc-0000-0000-0000-0000000000d3', 'carim@example.com');

create function pg_temp.act_as(uid text) returns void language sql as $$
  reset role;
  select set_config('request.jwt.claims',
    json_build_object('sub', uid, 'role', 'authenticated', 'is_anonymous', false)::text, true);
  set local role authenticated;
$$;
create function pg_temp.as_service() returns void language sql as $$ reset role; set local role service_role; $$;

select pg_temp.act_as('bbbbbbbb-0000-0000-0000-0000000000d2');
select is(my_devoted()->>'on', 'false', 'nothing bought: off');
select throws_ok($$ select * from devoted_subs $$, '42501', null, 'the app cannot read the purchases table');
select throws_ok($$ select devoted_keep('bbbbbbbb-0000-0000-0000-0000000000d2', 'play', 'devoted', 'year', 'x1', now() + interval '1 year', false, true, 'active') $$,
  '42501', null, 'the app cannot grant itself Devoted');

select pg_temp.as_service();
select is(devoted_keep('aaaaaaaa-0000-0000-0000-0000000000d1', 'play', 'devoted_family', 'family', 'f1', now() + interval '7 days', true, true, 'active')->>'plan',
  'family', 'the billing function keeps a checked family purchase');
select throws_ok($$ select devoted_keep('bbbbbbbb-0000-0000-0000-0000000000d2', 'play', 'devoted_family', 'family', 'f1', now() + interval '7 days', true, true, 'active') $$,
  'P0001', 'This purchase belongs to another account', 'a purchase token cannot unlock a second account');
create temp table fam as select code from devoted_families where owner = 'aaaaaaaa-0000-0000-0000-0000000000d1';
grant select on fam to authenticated;

select pg_temp.act_as('aaaaaaaa-0000-0000-0000-0000000000d1');
select is((my_devoted()->>'trial')::boolean, true, 'the owner is in the trial');
select is(length(devoted_family()->>'code'), 8, 'the owner sees the family code');

select pg_temp.act_as('bbbbbbbb-0000-0000-0000-0000000000d2');
select lives_ok(format('select devoted_family_join(%L)', (select code from fam)), 'a member joins with the code');
select is(my_devoted()->>'member', 'true', 'the member has Devoted through the family');
select is(devoted_family()->>'code', '', 'a member does not see the code');
select lives_ok($$ select devoted_family_report(40, 9) $$, 'a member shares pages and streak');
select throws_ok($$ select devoted_family_join('ZZZZZZZZ') $$, 'P0001', 'No family has this code', 'a wrong code is refused');

select pg_temp.as_service();
select is(devoted_update('f1', now() - interval '1 minute', false, 'expired'), 'aaaaaaaa-0000-0000-0000-0000000000d1'::uuid, 'the store says it ended');
select pg_temp.act_as('bbbbbbbb-0000-0000-0000-0000000000d2');
select is(my_devoted()->>'on', 'false', 'the family ends with the owner''s subscription');

select * from finish();
rollback;
