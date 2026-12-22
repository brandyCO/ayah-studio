-- Reminder banks (owner approval 2026-12-22; src/data/reminderBank.ts). Phones already send anonymous daily words
-- (usage_add, 20261113400000_usage_counts.sql); a reminder adds `ev:rb-{id}-s` when its time has passed and
-- `ev:rb-{id}-o` when it was tapped. This returns only the last 30 days' totals per message, so every phone can learn
-- which lines bring people back (a sleeping, recovering bandit). No id, no account, nothing about who.
create or replace function public.reminder_stats() returns table (id text, sent int, opened int)
language sql stable security definer set search_path = '' as $$
  with t as (
    select substring(key from '^ev:rb-([snd][0-9]{1,2})-[so]$') as id, right(key, 1) as k, sum(n)::int as c
    from public.usage_daily
    where day >= current_date - 30 and key ~ '^ev:rb-[snd][0-9]{1,2}-[so]$'
    group by 1, 2
  )
  select id, coalesce(sum(c) filter (where k = 's'), 0)::int, coalesce(sum(c) filter (where k = 'o'), 0)::int
  from t group by id order by id;
$$;
revoke all on function public.reminder_stats() from public;
grant execute on function public.reminder_stats() to anon, authenticated;
