-- XP farming signs (2026-12-22, hadith method doc "What Duolingo's language test adds"; Liao et al. 2021, unusual answer
-- patterns), so leagues stay fair. The app notes a course lesson answered impossibly fast (under 1.2 s an answer over 8 or
-- more answers) and the same finished lesson replayed 5 or more times in a day; the owner's view adds days at the
-- lesson cap. Flag only (owner rule): nothing is ever taken away, lowered or hidden automatically. The owner reads
-- rank_farm_v in the Supabase SQL editor.

create table if not exists public.rank_farm_flags (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  kind text not null check (kind in ('fast', 'repeat')),
  -- fast: milliseconds an answer; repeat: times the lesson was played that day
  n int not null,
  -- which lesson ("course/unit/round"), letters, digits and / _ : . - only
  ref text,
  at timestamptz not null default now()
);
create index if not exists rank_farm_flags_user on public.rank_farm_flags (user_id, at desc);
alter table public.rank_farm_flags enable row level security;
revoke all on table public.rank_farm_flags from anon, authenticated;

-- A sign noted by the app. 30 a day each at most; flags older than 90 days are dropped as new ones come.
create or replace function public.rank_farm_flag(d date, k text, n int, ref text) returns void
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_variable
declare me uuid := public.rank_me();
begin
  perform public.rank_check_day(d);
  if k is null or k not in ('fast', 'repeat') then raise exception 'Bad kind' using errcode = '22023'; end if;
  if n is null or n < 0 or n > 1000000 then raise exception 'Bad number' using errcode = '22023'; end if;
  ref := nullif(btrim(coalesce(ref, '')), '');
  if ref is not null and (length(ref) > 60 or ref !~ '^[A-Za-z0-9/_:.-]+$') then ref := null; end if;
  if (select count(*) from public.rank_farm_flags where user_id = me and day = d) >= 30 then return; end if;
  delete from public.rank_farm_flags where user_id = me and at < now() - interval '90 days';
  insert into public.rank_farm_flags (user_id, day, kind, n, ref) values (me, d, k, n, ref);
end $$;
revoke all on function public.rank_farm_flag(date, text, int, text) from public, anon;
grant execute on function public.rank_farm_flag(date, text, int, text) to authenticated;

-- For the owner: players with signs in the last 7 days (fast lessons, replays, days at the 20-lesson cap), with this
-- week's XP, most signs first. A sign is a reason to look, not proof.
create or replace view public.rank_farm_v with (security_invoker = true) as
  select * from (
    select p.pid, p.name,
      (select w.score from public.rank_weeks w where w.user_id = p.user_id order by w.week desc limit 1) as week_xp,
      (select count(*) from public.rank_farm_flags f where f.user_id = p.user_id and f.kind = 'fast' and f.at > now() - interval '7 days') as fast_7d,
      (select min(f.n) from public.rank_farm_flags f where f.user_id = p.user_id and f.kind = 'fast' and f.at > now() - interval '7 days') as fastest_ms,
      (select count(*) from public.rank_farm_flags f where f.user_id = p.user_id and f.kind = 'repeat' and f.at > now() - interval '7 days') as repeat_7d,
      (select max(f.n) from public.rank_farm_flags f where f.user_id = p.user_id and f.kind = 'repeat' and f.at > now() - interval '7 days') as most_replays,
      (select count(*) from public.rank_days r where r.user_id = p.user_id and r.day > current_date - 7 and r.lessons >= 20) as cap_days_7d,
      (select max(f.at) from public.rank_farm_flags f where f.user_id = p.user_id) as last_flag
    from public.rank_players p
  ) x
  where fast_7d + repeat_7d + cap_days_7d > 0
  order by fast_7d + repeat_7d + cap_days_7d desc, last_flag desc nulls last;
revoke all on public.rank_farm_v from anon, authenticated;
