-- Launch funnels and return rates from the anonymous usage counts (no ids; usage_counts.sql). Read by the owner in the
-- Supabase SQL editor, and once a week by the watch worker (watch/watch.js), which posts them as a GitHub issue.
-- Day-n return rate = phones on their day n (age:1, age:7, age:30) / phones installed n days earlier (age:0).
create or replace view public.usage_retention with (security_invoker = true) as
  with t as (select day, key, sum(n)::int as phones from public.usage_daily
               where key in ('age:0', 'age:1', 'age:7', 'age:30') group by day, key)
  select i.day as install_day, i.phones as installs,
    d1.phones as day1, round(100.0 * d1.phones / nullif(i.phones, 0), 1) as day1_pct,
    d7.phones as day7, round(100.0 * d7.phones / nullif(i.phones, 0), 1) as day7_pct,
    d30.phones as day30, round(100.0 * d30.phones / nullif(i.phones, 0), 1) as day30_pct
  from t i
  left join t d1 on d1.key = 'age:1' and d1.day = i.day + 1
  left join t d7 on d7.key = 'age:7' and d7.day = i.day + 7
  left join t d30 on d30.key = 'age:30' and d30.day = i.day + 30
  where i.key = 'age:0';
revoke all on public.usage_retention from public, anon, authenticated;

-- The first day in order: first screen → onboarding finished → first page / lesson / listen → signed in.
create or replace view public.usage_funnel with (security_invoker = true) as
  with steps(ord, step, key) as (values
      (1, 'installed', 'age:0'), (2, 'get started', 'd0:ev:fs-start'), (3, 'have an account', 'd0:ev:fs-signin'),
      (4, 'onboarding: pages', 'd0:ev:ob-pages'), (5, 'onboarding finished', 'd0:ev:ob-finish'),
      (6, 'first page counted', 'd0:ev:page'), (7, 'first lesson', 'd0:ev:lesson'), (8, 'listened', 'd0:ev:listen'),
      (9, 'claimed a reward', 'd0:ev:claim'), (10, 'signed in', 'd0:ev:signed-in')),
    t as (select day, key, sum(n)::int as phones from public.usage_daily group by day, key)
  select t.day as install_day, s.ord, s.step, coalesce(t.phones, 0) as phones,
    round(100.0 * coalesce(t.phones, 0) / nullif(b.phones, 0), 1) as pct_of_installs
  from (select distinct day from t where key = 'age:0') d
  cross join steps s
  left join t on t.day = d.day and t.key = s.key
  left join t b on b.day = d.day and b.key = 'age:0';
revoke all on public.usage_funnel from public, anon, authenticated;
