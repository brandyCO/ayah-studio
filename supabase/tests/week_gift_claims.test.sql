-- Seven days of gifts recorded on the account (supabase/migrations/20261130200000_week_gift_claims.sql).
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select plan(16);

insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-000000000091', 'amal@example.com'),
  ('bbbbbbbb-0000-0000-0000-000000000092', 'bilal@example.com');

create function pg_temp.act_as(uid text) returns void language sql as $$
  reset role;
  select set_config('request.jwt.claims',
    json_build_object('sub', uid, 'role', 'authenticated', 'is_anonymous', false)::text, true);
  set local role authenticated;
$$;
-- This week's Saturday and today's weekday (Saturday 0 … Friday 6).
create temp table wk as select current_date - ((extract(dow from current_date)::int + 1) % 7) as sat,
  (extract(dow from current_date)::int + 1) % 7 as wd;
grant select on wk to authenticated;

select pg_temp.act_as('aaaaaaaa-0000-0000-0000-000000000091');
-- 1. The first week: in order, one a day.
select is(week_gift_claim('wg:0:1', current_date - 1), true, 'Day 1 is taken');
select is(week_gift_claim('wg:0:1', current_date), false, 'Day 1 again: refused (another phone, a reinstall)');
select is(week_gift_claim('wg:0:3', current_date), false, 'Day 3 before Day 2: refused');
select is(week_gift_claim('wg:0:2', current_date), true, 'Day 2 the next day');
select is(week_gift_claim('wg:0:3', current_date), false, 'two first-week days on one day: refused');
select is(week_gift_claim('wg:0:3', current_date - 5), false, 'a day far from the server''s: refused');
select is(week_gift_claim('wg:0:8', current_date), false, 'no Day 8');

-- 2. The weekly calendar: only today's tile of this Saturday's week.
select is(week_gift_claim('wg:' || (select sat from wk) || ':' || (select wd from wk), current_date), true, 'today''s weekly tile');
select is(week_gift_claim('wg:' || (select sat from wk) || ':' || (select wd from wk), current_date), false, 'today''s weekly tile again: refused');
select is(week_gift_claim('wg:' || ((select sat from wk) + 1) || ':' || (select wd from wk), current_date), false, 'a week not starting on a Saturday: refused');
select is(week_gift_claim('wg:' || (select sat from wk) || ':' || (((select wd from wk) + 1) % 7), current_date), false, 'another day''s tile: refused');
select is(week_gift_claim('wg:nonsense', current_date), false, 'an unknown id: refused');

select is((select count(*)::int from week_gift_claims_mine()), 3, 'the account reads its own claims');

-- 3. Another account has its own calendar and sees none of these.
select pg_temp.act_as('bbbbbbbb-0000-0000-0000-000000000092');
select is((select count(*)::int from week_gift_claims_mine()), 0, 'another account sees none');
select is(week_gift_claim('wg:0:1', current_date), true, 'and starts its own Day 1');
select throws_ok($$ select * from week_gift_claims $$, '42501', null, 'no direct table access');

select * from finish();
rollback;
