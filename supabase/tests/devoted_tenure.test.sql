-- How long someone has been Devoted (supabase/migrations/20261214120000_devoted_tenure.sql): whole months from the first
-- kept purchase while Devoted is on, 0 when it is off; shown to others as rank_face.dvm and to the account by my_devoted().
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select plan(6);

insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-0000000000f1', 'amal@example.com'),
  ('bbbbbbbb-0000-0000-0000-0000000000f2', 'bilal@example.com');
insert into public.rank_players (user_id, name) values
  ('aaaaaaaa-0000-0000-0000-0000000000f1', 'Amal'), ('bbbbbbbb-0000-0000-0000-0000000000f2', 'Bilal');

create function pg_temp.act_as(uid text) returns void language sql as $$
  reset role;
  select set_config('request.jwt.claims',
    json_build_object('sub', uid, 'role', 'authenticated', 'is_anonymous', false)::text, true);
  set local role authenticated;
$$;

select devoted_keep('aaaaaaaa-0000-0000-0000-0000000000f1', 'play', 'devoted', 'year', 'tn1', now() + interval '1 year', false, true, 'active');
select is(devoted_months('aaaaaaaa-0000-0000-0000-0000000000f1'), 0, 'a new member has 0 months');

update devoted_subs set started_at = now() - interval '200 days' where ref = 'tn1';
select is(devoted_months('aaaaaaaa-0000-0000-0000-0000000000f1'), 6, 'about 200 days is 6 whole months');
select is((select rank_face(p, 'bbbbbbbb-0000-0000-0000-0000000000f2')->>'dvm' from rank_players p where name = 'Amal'), '6',
  'others see the months on the board');

select pg_temp.act_as('aaaaaaaa-0000-0000-0000-0000000000f1');
select is((my_devoted()->>'months')::int, 6, 'the account reads its own months');
reset role;

-- a renewal of the same purchase keeps its start
select devoted_keep('aaaaaaaa-0000-0000-0000-0000000000f1', 'play', 'devoted', 'year', 'tn1', now() + interval '2 years', false, true, 'active');
select is(devoted_months('aaaaaaaa-0000-0000-0000-0000000000f1'), 6, 'a renewal keeps the months');

update devoted_subs set expires_at = now() - interval '1 day' where ref = 'tn1';
select is((select rank_face(p, 'bbbbbbbb-0000-0000-0000-0000000000f2')->>'dvm' from rank_players p where name = 'Amal'), '0',
  'no months shown once Devoted has ended');

select * from finish();
rollback;
