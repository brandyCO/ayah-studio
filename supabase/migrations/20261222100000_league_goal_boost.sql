-- Three things from "Lessons: why they repeat, and the fix plan" (owner approved every item, 2026-12-22):
--
-- 1. Boost hours (item 31): XP counts double for the 60 minutes after Fajr and the 60 minutes after Maghrib, by each
--    player's own prayer times. The server does not know those times, so the app keeps the base XP of what was done
--    inside a boost (src/data/prayerClock.ts, journey `bo` / `bl`) and reports it after rank_report with rank_boost().
--    The boosted part can never be more than the day's own base XP, never goes down, and does not stack with a day
--    that already counts double (Friday, the odd nights of the last ten): the extra makes it 2x, never more.
--    The extra is kept in rank_days.score (so a league joined later starts from it), and rank_report keeps it.
-- 2. League group goal (item 25): the whole league works toward one XP total for the week; once it is reached, every
--    member who earned XP that week opens 50 Light once (rank_league_goal()).
-- 3. Friends' wins (item 29): two more milestones in News, a course unit finished and a Hijri month badge won.

-- —— 1. Boost hours ——
alter table public.rank_days add column if not exists boost int not null default 0;     -- base XP done in a boost
alter table public.rank_days add column if not exists boost_xp int not null default 0;  -- the extra it gave

create or replace function public.rank_boost(d date, n int) returns int
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := public.rank_me();
  r public.rank_days;
  nb int;
  nx int;
begin
  perform public.rank_check_day(d);
  select * into r from public.rank_days where user_id = me and day = d for update;
  if not found then return 0; end if;
  nb := greatest(r.boost, least(greatest(coalesce(n, 0), 0),
    r.pages * 10 + (r.listen / 60) * 2 + r.surahs * 30 + r.reels * 15 + r.lessons * 15));
  nx := round(nb * greatest(0, 2 - public.rank_xp_mult(d)))::int;
  if nb = r.boost and nx = r.boost_xp then return r.boost_xp; end if;
  update public.rank_days set boost = nb, boost_xp = nx, score = score + (nx - r.boost_xp) where user_id = me and day = d;
  update public.rank_weeks set score = score + (nx - r.boost_xp) where user_id = me and week = public.rank_week(d);
  update public.rank_players set total = total + (nx - r.boost_xp) where user_id = me;
  return nx;
end $$;
revoke all on function public.rank_boost(date, int) from public, anon;
grant execute on function public.rank_boost(date, int) to authenticated;

-- rank_report as in 20261112300000_maghrib_week.sql, keeping the day's boost in its score.
create or replace function public.rank_report(d date, pages int, listen int, surahs int, reels int, my_name text,
  lessons int default 0, adhkar int default 0, dhikr int default 0, week_end timestamptz default null, utc_off int default null)
returns int language plpgsql security definer set search_path = '' as $$
declare
  me uuid := public.rank_me();
  p public.rank_players;
  old public.rank_days;
  secs int;
  np int; nl int; ns int; nr int; nx int; na int; nd int; sc int;
  wk date := public.rank_week(d);
  lg uuid;
  q jsonb;
begin
  perform public.rank_check_day(d);
  insert into public.rank_players (user_id, name) values (me, coalesce(public.clean_name(my_name, 24), 'Reader'))
    on conflict (user_id) do nothing;
  select * into p from public.rank_players where user_id = me for update;
  if utc_off between -720 and 840 then update public.rank_players set utc_off = rank_report.utc_off where user_id = me; end if;
  select * into old from public.rank_days where user_id = me and day = d for update;
  if not found then
    old.pages := 0; old.listen := 0; old.surahs := 0; old.reels := 0; old.lessons := 0; old.adhkar := 0; old.dhikr := 0; old.score := 0;
    old.boost_xp := 0;
  end if;
  if old.updated_at > now() - interval '5 seconds' then return old.score; end if;
  lg := public.rank_join_league(me, wk);
  if week_end is not null and lg is not null then
    update public.rank_weeks set ends_at = greatest(least(week_end,
        ((public.rank_week_last(wk) + 1)::timestamp + interval '8 hours') at time zone 'UTC'),
        (public.rank_week_last(wk)::timestamp - interval '14 hours') at time zone 'UTC')
      where user_id = me and week = wk;
  end if;
  secs := coalesce(extract(epoch from now() - coalesce(old.updated_at, p.last_report))::int, 3600);
  np := greatest(old.pages, least(greatest(coalesce(pages, 0), 0), 60, old.pages + secs / 60 + 3));
  nl := greatest(old.listen, least(greatest(coalesce(listen, 0), 0), 10800, old.listen + secs + 300));
  ns := greatest(old.surahs, least(greatest(coalesce(surahs, 0), 0), 10, old.surahs + secs / 60 + 1));
  nr := greatest(old.reels, least(greatest(coalesce(reels, 0), 0), 3, old.reels + secs / 60 + 1));
  nx := greatest(old.lessons, least(greatest(coalesce(lessons, 0), 0), 20, old.lessons + secs / 60 + 2));
  na := greatest(old.adhkar, least(greatest(coalesce(adhkar, 0), 0), 12, old.adhkar + secs / 60 + 1));
  nd := greatest(old.dhikr, least(greatest(coalesce(dhikr, 0), 0), 3000, old.dhikr + secs * 2 + 40));
  sc := round(public.rank_score(np, nl, ns, nr, nx) * public.rank_xp_mult(d))::int + coalesce(old.boost_xp, 0);
  insert into public.rank_days (user_id, day, pages, listen, surahs, reels, lessons, adhkar, dhikr, score, updated_at)
    values (me, d, np, nl, ns, nr, nx, na, nd, sc, now())
    on conflict (user_id, day) do update set pages = np, listen = nl, surahs = ns, reels = nr, lessons = nx,
      adhkar = na, dhikr = nd, score = sc, updated_at = now();
  update public.rank_weeks set score = score + (sc - old.score) where user_id = me and week = wk;
  update public.rank_players set total = total + (sc - old.score), last_report = now() where user_id = me;
  q := public.rank_quest(me, wk);
  if (q ->> 'done')::int >= (q ->> 'target')::int then
    update public.rank_weeks set quest_done = true, score = score + 50 where user_id = me and week = wk and not quest_done;
    if found then update public.rank_players set total = total + 50 where user_id = me; end if;
  end if;
  return sc;
end $$;
revoke all on function public.rank_report(date, int, int, int, int, text, int, int, int, timestamptz, int) from public, anon;
grant execute on function public.rank_report(date, int, int, int, int, text, int, int, int, timestamptz, int) to authenticated;

-- —— 2. League group goal ——
-- The week's target for a league: 200 XP a member, counted as at least 5 members (the app shows the same number).
create or replace function public.rank_league_target(lg uuid) returns int
language sql stable security definer set search_path = '' as $$
  select 200 * greatest(5, (select count(*) from public.rank_weeks w where w.league = lg))::int;
$$;
revoke all on function public.rank_league_target(uuid) from public, anon, authenticated;

create table if not exists public.rank_league_goals (
  user_id uuid not null references auth.users (id) on delete cascade,
  week date not null,
  at timestamptz not null default now(),
  primary key (user_id, week)
);
alter table public.rank_league_goals enable row level security;
revoke all on table public.rank_league_goals from anon, authenticated;

-- Opens the league goal's reward for week `wk` (this week or last, from the player's Islamic day `d`): 50 Light when
-- the league reached its target and the player earned XP that week, once; 0 when already opened; -1 not reached.
create or replace function public.rank_league_goal(d date, wk date) returns int
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := public.rank_me();
  w public.rank_weeks;
  total int;
  kept int;
begin
  perform public.rank_check_day(d);
  if wk is null or wk not in (public.rank_week(d), public.rank_prev_week(public.rank_week(d))) then
    raise exception 'Not a week that can be opened' using errcode = '22023';
  end if;
  select * into w from public.rank_weeks where user_id = me and week = wk;
  if not found or w.league is null or w.score <= 0 then return -1; end if;
  select coalesce(sum(o.score), 0) into total from public.rank_weeks o where o.league = w.league;
  if total < public.rank_league_target(w.league) then return -1; end if;
  insert into public.rank_league_goals (user_id, week) values (me, wk) on conflict do nothing;
  get diagnostics kept = row_count;
  return case when kept > 0 then 50 else 0 end;
end $$;
revoke all on function public.rank_league_goal(date, date) from public, anon;
grant execute on function public.rank_league_goal(date, date) to authenticated;

-- Whether I opened the league goal of these weeks (the app shows "Opened" on another phone too).
create or replace function public.rank_league_goals_mine() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(g.week order by g.week desc), '[]'::jsonb)
  from (select week from public.rank_league_goals where user_id = public.rank_me() order by week desc limit 4) g;
$$;
revoke all on function public.rank_league_goals_mine() from public, anon;
grant execute on function public.rank_league_goals_mine() to authenticated;

-- —— 3. Friends' wins: a course unit finished (n = course × 1000 + unit) and a Hijri month badge (n = year × 100 + month) ——
alter table public.rank_feats drop constraint if exists rank_feats_kind_check;
alter table public.rank_feats add constraint rank_feats_kind_check
  check (kind in ('streak', 'level', 'surah', 'juz', 'khatm', 'unit', 'month'));

create or replace function public.rank_feat(kind text, n int) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := public.rank_me();
  p public.rank_players;
  c int;
  kept int;
begin
  if kind is null or n is null or not (
       (kind = 'streak' and n between 3 and 20000) or (kind = 'level' and n between 2 and 50)
    or (kind = 'surah' and n between 1 and 114) or (kind = 'juz' and n between 1 and 30) or (kind = 'khatm' and n between 1 and 1000)
    or (kind = 'unit' and n between 1001 and 99999 and n % 1000 between 1 and 999)
    or (kind = 'month' and n between 144001 and 150012 and n % 100 between 1 and 12)) then
    raise exception 'Unknown milestone' using errcode = '22023';
  end if;
  select * into p from public.rank_players where user_id = me;
  if not found or p.private then return false; end if;
  select count(*) into c from public.rank_feats f where f.user_id = me and f.day = current_date;
  if c >= 12 then return false; end if;
  insert into public.rank_feats (user_id, kind, n) values (me, rank_feat.kind, rank_feat.n) on conflict do nothing;
  get diagnostics kept = row_count;
  delete from public.rank_feats f where f.user_id = me and f.at < now() - interval '30 days';
  return kept > 0;
end $$;
revoke all on function public.rank_feat(text, int) from public, anon;
grant execute on function public.rank_feat(text, int) to authenticated;
