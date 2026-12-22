-- The 100-day streak gift (supabase/migrations/20261222100000_devoted_streak_gift.sql): three days of Devoted, once per
-- account, only for an account old enough with progress on most of the last 100 days.
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select plan(9);

insert into auth.users (id, email, created_at) values
  ('aaaaaaaa-0000-0000-0000-0000000000a1', 'amal@example.com', now() - interval '120 days'),
  ('bbbbbbbb-0000-0000-0000-0000000000b2', 'bilal@example.com', now() - interval '20 days');
insert into public.rank_days (user_id, day, score)
  select 'aaaaaaaa-0000-0000-0000-0000000000a1', current_date - g, 20 from generate_series(0, 89) g;
insert into public.rank_days (user_id, day, score)
  select 'bbbbbbbb-0000-0000-0000-0000000000b2', current_date - g, 20 from generate_series(0, 19) g;

create function pg_temp.act_as(uid text) returns void language sql as $$
  reset role;
  select set_config('request.jwt.claims',
    json_build_object('sub', uid, 'role', 'authenticated', 'is_anonymous', false)::text, true);
  set local role authenticated;
$$;

select pg_temp.act_as('aaaaaaaa-0000-0000-0000-0000000000a1');
select throws_ok($$ select devoted_streak_gift(99) $$, 'P0001', 'The gift comes at a 100-day streak', 'not before 100 days');
select is((devoted_streak_gift(100)->>'gift')::boolean, true, 'the gift is given at 100 days');
select is((my_devoted()->>'on')::boolean, true, 'Devoted is on');
select is((my_devoted()->>'via'), 'gift', 'as a gift');
select is((devoted_streak_gift(140)->>'gift')::boolean, false, 'only once');
select is((devoted_streak_gift(140)->>'given')::boolean, true, 'and the phone is told it was given');
reset role;
select ok((select expires_at between now() + interval '71 hours' and now() + interval '73 hours' and not renews
  from devoted_subs where user_id = 'aaaaaaaa-0000-0000-0000-0000000000a1'), 'three days, never renewing');

select pg_temp.act_as('bbbbbbbb-0000-0000-0000-0000000000b2');
select throws_ok($$ select devoted_streak_gift(100) $$, 'P0001', 'The gift comes at a 100-day streak', 'a new account cannot claim it');
reset role;

update devoted_subs set started_at = now() - interval '200 days', expires_at = now() - interval '1 day'
  where user_id = 'aaaaaaaa-0000-0000-0000-0000000000a1';
select devoted_keep('aaaaaaaa-0000-0000-0000-0000000000a1', 'play', 'devoted', 'year', 'sg1', now() + interval '1 year', false, true, 'active');
select is(devoted_months('aaaaaaaa-0000-0000-0000-0000000000a1'), 0, 'an ended gift does not count towards the months');

select * from finish();
rollback;
