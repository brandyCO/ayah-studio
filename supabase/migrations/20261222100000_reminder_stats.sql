-- Reminder banks (owner approval 2026-12-22; src/data/reminderBank.ts). Phones already send anonymous daily words
-- (usage_add, 20261113400000_usage_counts.sql); a reminder adds `ev:rb-{id}-s` when its time has passed,
-- `ev:rb-{id}-o` when it was tapped and `ev:rb-{id}-w` when a lesson was done within 2 hours of it. Once a week every
-- message is scored by the share of its reminders followed by a lesson, smoothed towards its bank's average (so a
-- message shown a few times is not judged on luck), and phones pick their lines by weighted random from these
-- scores. No id, no account, nothing about who.
create table if not exists public.reminder_scores (
  id text primary key check (id ~ '^[snd][0-9]{1,2}$'),
  week date not null,            -- the Saturday the scored week began
  shown int not null default 0,
  opened int not null default 0,
  worked int not null default 0,
  score real not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.reminder_scores enable row level security;
revoke all on public.reminder_scores from public, anon, authenticated;

-- The last full week (Saturday → Friday). PRIOR = how many reminders' worth the bank's average counts for.
create or replace function public.reminder_tune() returns int
language plpgsql security definer set search_path = '' as $$
declare
  prior constant real := 20;
  w_end date := current_date - ((extract(dow from current_date)::int + 1) % 7);  -- this week's Saturday
  w_start date := w_end - 7;
  cnt int;
begin
  with t as (
    select substring(key from '^ev:rb-([snd][0-9]{1,2})-[sow]$') as id, right(key, 1) as k, sum(n)::int as c
    from public.usage_daily
    where day >= w_start and day < w_end and key ~ '^ev:rb-[snd][0-9]{1,2}-[sow]$'
    group by 1, 2
  ), m as (
    select id, coalesce(sum(c) filter (where k = 's'), 0)::int as shown,
      coalesce(sum(c) filter (where k = 'o'), 0)::int as opened,
      coalesce(sum(c) filter (where k = 'w'), 0)::int as worked
    from t group by id
  ), b as (
    select left(id, 1) as bank, sum(least(worked, shown))::real / nullif(sum(shown), 0) as rate from m group by 1
  )
  insert into public.reminder_scores as r (id, week, shown, opened, worked, score, updated_at)
  select m.id, w_start, m.shown, m.opened, m.worked,
    ((least(m.worked, m.shown) + prior * coalesce(b.rate, 0)) / (m.shown + prior))::real, now()
  from m join b on b.bank = left(m.id, 1)
  where m.shown > 0
  on conflict (id) do update set week = excluded.week, shown = excluded.shown, opened = excluded.opened,
    worked = excluded.worked, score = excluded.score, updated_at = now();
  get diagnostics cnt = row_count;
  return cnt;
end $$;
revoke all on function public.reminder_tune() from public, anon, authenticated;

-- What phones read: each message's latest score (a message not shown for 5 weeks drops out and weighs its bank's
-- average again).
create or replace function public.reminder_stats() returns table (id text, score real, shown int, worked int)
language sql stable security definer set search_path = '' as $$
  select id, score, shown, worked from public.reminder_scores where week >= current_date - 42 order by id;
$$;
revoke all on function public.reminder_stats() from public;
grant execute on function public.reminder_stats() to anon, authenticated;

do $$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('reminder-tune', '10 3 * * 6', 'select public.reminder_tune()');  -- Saturdays
  end if;
exception when others then raise notice 'reminder-tune not scheduled: %', sqlerrm;
end $$;
