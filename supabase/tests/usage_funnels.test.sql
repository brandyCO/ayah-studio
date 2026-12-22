-- Launch funnels and return rates (supabase/migrations/20261222100000_usage_funnels.sql).
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;
select plan(6);

insert into usage_daily (day, key, shard, n) values
  ('2026-01-01', 'age:0', 0, 100), ('2026-01-02', 'age:1', 0, 40), ('2026-01-08', 'age:7', 0, 20),
  ('2026-01-01', 'd0:ev:ob-finish', 0, 70), ('2026-01-01', 'd0:ev:lesson', 3, 30);

select is((select day1_pct from usage_retention where install_day = '2026-01-01'), 40.0, 'day-1 return rate');
select is((select day7_pct from usage_retention where install_day = '2026-01-01'), 20.0, 'day-7 return rate');
select is((select day30 from usage_retention where install_day = '2026-01-01'), null::int, 'day 30 not reached yet');
select is((select pct_of_installs from usage_funnel where install_day = '2026-01-01' and step = 'onboarding finished'), 70.0, 'onboarding finished');
select is((select phones from usage_funnel where install_day = '2026-01-01' and step = 'first lesson'), 30, 'shards add up');

set local role anon;
select throws_ok('select * from usage_funnel', '42501', null, 'the app cannot read the funnel');

select * from finish();
rollback;
