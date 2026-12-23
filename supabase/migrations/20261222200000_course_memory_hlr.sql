-- The hadith method's memory model (Marwan 2026-12-22, doc "How Monaya teaches a hadith", "How it goes into Monaya's code"):
-- 1. Memory rows: every answer on a hadith line also sends one anonymous row for half-life regression (Settles & Meeder
--    2016): course, format, line, right or wrong, days since the line was last seen, times seen and right before, and
--    the interface language. No account, no install id, no age. Kept 120 days.
-- 2. HLR weights: a weekly GitHub Action (.github/workflows/hlr.yml, a port of duolingo/halflife-regression) trains on
--    those rows and writes one row here; phones read the newest once a day. `beats` says whether it beat the doubling
--    rule on held-out answers; only then (and only in the A/B arm) does a phone use it.
-- 3. Card quality: course_answer_add also takes the learner's skill third (b: 0 weak, 1 middle, 2 strong) and, on a
--    wrong answer, the option picked (w); a weekly job flags cards right > 97 % or < 30 % of the time, cards strong and
--    weak learners get right equally often, and wrong options picked by > 25 % of the strongest third.

create table if not exists public.course_memory_rows (
  id bigint generated always as identity primary key,
  day date not null default current_date,
  course text not null check (course ~ '^[a-z0-9-]{1,24}$'),
  -- the unit (hadith), for the learning dashboard's recall per hadith
  u text not null default '' check (u ~ '^[a-z0-9-]{0,24}$'),
  fmt text not null check (fmt ~ '^[a-z]{1,12}$'),
  ln smallint not null check (ln between 0 and 99),
  r smallint not null check (r in (0, 1)),
  dt real not null check (dt >= 0 and dt <= 3650),
  n smallint not null check (n between 0 and 999),
  nr smallint not null check (nr between 0 and 999),
  lg text not null check (lg ~ '^[a-z]{2,3}$')
);
create index if not exists course_memory_rows_day on public.course_memory_rows (day);
alter table public.course_memory_rows enable row level security;
revoke all on public.course_memory_rows from anon, authenticated;

-- rows: [{"c": "arbain", "u": "h1", "f": "fade", "ln": 2, "r": 1, "dt": 3.2, "n": 4, "nr": 3, "lg": "en"}, …] (≤ 40 a call)
create or replace function public.course_memory_add(rows jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare
  x jsonb;
  total bigint;
begin
  if rows is null or jsonb_typeof(rows) <> 'array' or jsonb_array_length(rows) > 40 then
    raise exception 'Bad rows' using errcode = '22023';
  end if;
  select count(*) into total from public.course_memory_rows where day = current_date;
  if total >= 500000 then raise exception 'Too many today' using errcode = '54000'; end if;
  for x in select * from jsonb_array_elements(rows) loop
    if jsonb_typeof(x) <> 'object' or coalesce(x->>'c', '') !~ '^[a-z0-9-]{1,24}$' or coalesce(x->>'f', '') !~ '^[a-z]{1,12}$'
       or coalesce(x->>'lg', '') !~ '^[a-z]{2,3}$' or coalesce(x->>'ln', '') !~ '^[0-9]{1,2}$'
       or coalesce(x->>'n', '') !~ '^[0-9]{1,3}$' or coalesce(x->>'nr', '') !~ '^[0-9]{1,3}$'
       or coalesce(x->>'dt', '') !~ '^[0-9]{1,4}(\.[0-9]{1,3})?$' then continue; end if;
    insert into public.course_memory_rows (course, u, fmt, ln, r, dt, n, nr, lg)
      values (x->>'c', case when coalesce(x->>'u', '') ~ '^[a-z0-9-]{1,24}$' then x->>'u' else '' end, x->>'f', (x->>'ln')::smallint, case when (x->>'r') = '1' then 1 else 0 end,
              least((x->>'dt')::real, 3650), (x->>'n')::smallint, least((x->>'nr')::smallint, (x->>'n')::smallint), x->>'lg');
  end loop;
end $$;
revoke all on function public.course_memory_add(jsonb) from public;
grant execute on function public.course_memory_add(jsonb) to anon, authenticated;

create table if not exists public.course_hlr_weights (
  v int generated always as identity primary key,
  created_at timestamptz not null default now(),
  w jsonb not null,
  -- held-out check: {"n": rows, "hlr_mae": …, "rule_mae": …}
  holdout jsonb not null,
  beats boolean not null
);
alter table public.course_hlr_weights enable row level security;
revoke all on public.course_hlr_weights from anon, authenticated;

-- What a phone reads once a day: {"v": 3, "w": {"bias": …, "right": …, "wrong": …, "f:fade": …, "lg:ar": …}, "beats": true}
create or replace function public.course_hlr_current() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce((select jsonb_build_object('v', h.v, 'w', h.w, 'beats', h.beats)
                     from public.course_hlr_weights h order by h.v desc limit 1), '{}'::jsonb);
$$;
revoke all on function public.course_hlr_current() from public;
grant execute on function public.course_hlr_current() to anon, authenticated;

-- ---------- card quality ----------
create table if not exists public.course_card_bands (
  day date not null default current_date,
  k text not null check (k ~ '^[a-z0-9-]{1,24}/[a-z0-9-]{1,24}/[0-9]{1,4}/[a-z]{1,12}/[0-9]$'),
  b smallint not null check (b between 0 and 2),
  n int not null default 0,
  r int not null default 0,
  primary key (day, k, b)
);
alter table public.course_card_bands enable row level security;
revoke all on public.course_card_bands from anon, authenticated;

create table if not exists public.course_card_options (
  day date not null default current_date,
  k text not null check (k ~ '^[a-z0-9-]{1,24}/[a-z0-9-]{1,24}/[0-9]{1,4}/[a-z]{1,12}/[0-9]$'),
  o smallint not null check (o between 0 and 11),
  n int not null default 0,
  primary key (day, k, o)
);
alter table public.course_card_options enable row level security;
revoke all on public.course_card_options from anon, authenticated;

create or replace function public.course_answer_add(rows jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare
  x jsonb;
  total bigint;
  ok int;
begin
  if rows is null or jsonb_typeof(rows) <> 'array' or jsonb_array_length(rows) > 40 then
    raise exception 'Bad rows' using errcode = '22023';
  end if;
  select coalesce(sum(n), 0) into total from public.course_answer_stats where day = current_date;
  if total >= 2000000 then raise exception 'Too many today' using errcode = '54000'; end if;
  for x in select * from jsonb_array_elements(rows) loop
    if jsonb_typeof(x) <> 'object' or jsonb_typeof(x->'k') <> 'string'
       or (x->>'k') !~ '^[a-z0-9-]{1,24}/[a-z0-9-]{1,24}/[0-9]{1,4}/[a-z]{1,12}/[0-9]$' then continue; end if;
    ok := case when (x->>'r') = '1' then 1 else 0 end;
    insert into public.course_answer_stats as s (day, k, n, r, ms, sp)
      values (current_date, x->>'k', 1, ok,
              least(greatest(coalesce((x->>'ms')::bigint, 0), 0), 120000),
              least(greatest(coalesce((x->>'p')::real, 0), 0), 1))
      on conflict (day, k) do update set n = s.n + 1, r = s.r + excluded.r, ms = s.ms + excluded.ms, sp = s.sp + excluded.sp;
    if jsonb_typeof(x->'pf') = 'string' and (x->>'pf') ~ '^[a-z]{1,12}$' then
      insert into public.course_format_effect as e (day, course, fmt, n, r)
        values (current_date, split_part(x->>'k', '/', 1), x->>'pf', 1, ok)
        on conflict (day, course, fmt) do update set n = e.n + 1, r = e.r + excluded.r;
    end if;
    if coalesce(x->>'b', '') ~ '^[0-2]$' then
      insert into public.course_card_bands as c (day, k, b, n, r) values (current_date, x->>'k', (x->>'b')::smallint, 1, ok)
        on conflict (day, k, b) do update set n = c.n + 1, r = c.r + excluded.r;
      if ok = 0 and (x->>'b') = '2' and coalesce(x->>'w', '') ~ '^([0-9]|1[01])$' then
        insert into public.course_card_options as o (day, k, o, n) values (current_date, x->>'k', (x->>'w')::smallint, 1)
          on conflict (day, k, o) do update set n = o.n + 1;
      end if;
    end if;
  end loop;
end $$;
revoke all on function public.course_answer_add(jsonb) from public;
grant execute on function public.course_answer_add(jsonb) to anon, authenticated;

create table if not exists public.course_card_flags (
  week date not null,
  k text not null,
  why text not null check (why in ('too_easy', 'too_hard', 'no_spread', 'trap_option')),
  detail jsonb not null default '{}'::jsonb,
  primary key (week, k, why)
);
alter table public.course_card_flags enable row level security;
revoke all on public.course_card_flags from anon, authenticated;

-- Weekly (Saturday night): the last 7 days' cards that need a look. Cards with fewer than 30 answers are left out.
create or replace function public.course_card_quality() returns int
language plpgsql security definer set search_path = '' as $$
declare
  wk date := current_date;
  done int := 0;
  m int;
begin
  insert into public.course_card_flags (week, k, why, detail)
    select wk, k, case when sum(r)::real / sum(n) > 0.97 then 'too_easy' else 'too_hard' end,
           jsonb_build_object('n', sum(n), 'right', round((sum(r)::numeric / sum(n)), 3))
      from public.course_answer_stats where day > current_date - 7
      group by k having sum(n) >= 30 and (sum(r)::real / sum(n) > 0.97 or sum(r)::real / sum(n) < 0.30)
    on conflict do nothing;
  get diagnostics m = row_count; done := done + m;
  -- strong and weak learners equally right: the card does not tell who knows it (each third 15+ answers)
  insert into public.course_card_flags (week, k, why, detail)
    select wk, k, 'no_spread', jsonb_build_object('weak', round(wr, 3), 'strong', round(sr, 3))
      from (select k,
                   sum(r) filter (where b = 0)::numeric / nullif(sum(n) filter (where b = 0), 0) wr,
                   sum(r) filter (where b = 2)::numeric / nullif(sum(n) filter (where b = 2), 0) sr,
                   coalesce(sum(n) filter (where b = 0), 0) wn, coalesce(sum(n) filter (where b = 2), 0) sn
              from public.course_card_bands where day > current_date - 7 group by k) t
     where wn >= 15 and sn >= 15 and abs(sr - wr) < 0.05
    on conflict do nothing;
  get diagnostics m = row_count; done := done + m;
  -- one wrong option picked by > 25 % of the strongest third's answers
  insert into public.course_card_flags (week, k, why, detail)
    select wk, o.k, 'trap_option', jsonb_build_object('option', o.o, 'share', round(o.n::numeric / s.n, 3))
      from (select k, o, sum(n) n from public.course_card_options where day > current_date - 7 group by 1, 2) o
      join (select k, sum(n) n from public.course_card_bands where day > current_date - 7 and b = 2 group by 1) s using (k)
     where s.n >= 15 and o.n::real / s.n > 0.25
    on conflict do nothing;
  get diagnostics m = row_count; done := done + m;
  delete from public.course_card_bands where day < current_date - 60;
  delete from public.course_card_options where day < current_date - 60;
  delete from public.course_memory_rows where day < current_date - 120;
  delete from public.course_card_flags where week < current_date - 180;
  return done;
end $$;
revoke all on function public.course_card_quality() from public, anon, authenticated;

-- For the owner (SQL editor): this week's flagged cards.
create or replace view public.course_card_report with (security_invoker = true) as
  select week, split_part(k, '/', 1) as course, split_part(k, '/', 2) as unit, split_part(k, '/', 3) as item,
         split_part(k, '/', 4) as format, why, detail
    from public.course_card_flags where week = (select max(week) from public.course_card_flags)
    order by course, unit, item;
revoke all on public.course_card_report from anon, authenticated;

-- The weekly learning dashboard (owner, SQL editor; every model change is judged on these through abOn A/B tests):
-- recall per hadith at ~7 and ~30 days (memory rows answered 5–10 and 25–40 days after the line was last seen), and from
-- the anonymous usage counts (phones a day): lesson 1 started / finished, back the next day, "Did you do it?" answers.
create or replace view public.course_learning_dashboard with (security_invoker = true) as
  with mem as (
    select date_trunc('week', day)::date as week, course, u,
           round(100.0 * avg(r) filter (where dt between 5 and 10), 1) as recall_7d_pct,
           count(*) filter (where dt between 5 and 10) as n_7d,
           round(100.0 * avg(r) filter (where dt between 25 and 40), 1) as recall_30d_pct,
           count(*) filter (where dt between 25 and 40) as n_30d
      from public.course_memory_rows group by 1, 2, 3),
  use as (
    select date_trunc('week', day)::date as week,
           sum(n) filter (where key = 'ev:hm-l1-s') as l1_started, sum(n) filter (where key = 'ev:hm-l1-d') as l1_done,
           sum(n) filter (where key = 'ev:hm-back') as back_next_day,
           sum(n) filter (where key = 'ev:hm-did-y') as did_yes, sum(n) filter (where key in ('ev:hm-did-y', 'ev:hm-did-s', 'ev:hm-did-n')) as did_asked
      from public.usage_daily where key like 'ev:hm-%' group by 1)
  select m.week, m.course, m.u as hadith, m.recall_7d_pct, m.n_7d, m.recall_30d_pct, m.n_30d,
         round(100.0 * s.l1_done / nullif(s.l1_started, 0), 1) as lesson1_done_pct,
         round(100.0 * s.back_next_day / nullif(s.l1_done, 0), 1) as next_day_return_pct,
         round(100.0 * s.did_yes / nullif(s.did_asked, 0), 1) as did_it_yes_pct
    from mem m left join use s using (week)
   order by m.week desc, m.course, m.u;
revoke all on public.course_learning_dashboard from anon, authenticated;

do $$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('course-card-quality', '40 22 * * 5', 'select public.course_card_quality()');
  end if;
exception when others then raise notice 'course-card-quality not scheduled: %', sqlerrm;
end $$;
