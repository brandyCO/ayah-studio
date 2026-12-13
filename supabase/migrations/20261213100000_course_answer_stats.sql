-- Course answers pooled (Marwan 2026-12-13: "pooling the answers like Duolingo is needed"): each phone sends anonymous
-- counts of its course answers in small batches: which card (course/unit/item/format/round), right or wrong, how long.
-- No account, no install id: the server keeps only running totals per card per day. A nightly job turns 60 days of
-- totals into each card's difficulty (log odds of a wrong answer), which every phone reads once a day as the starting
-- point of its own on-device model (src/data/courseModel.ts).

create table if not exists public.course_answer_stats (
  day date not null default current_date,
  k text not null check (k ~ '^[a-z0-9-]{1,24}/[a-z0-9-]{1,24}/[0-9]{1,4}/[a-z]{1,12}/[0-9]$'),
  n int not null default 0,
  r int not null default 0,
  ms bigint not null default 0,
  -- the model's predicted chances added up (sp / n against r / n: is the model honest? Marwan 13 Dec)
  sp real not null default 0,
  primary key (day, k)
);
alter table public.course_answer_stats enable row level security;
revoke all on public.course_answer_stats from anon, authenticated;

create table if not exists public.course_card_difficulty (
  k text primary key,
  course text not null,
  diff real not null,
  n int not null,
  updated_at timestamptz not null default now()
);
create index if not exists course_card_difficulty_course on public.course_card_difficulty (course);
alter table public.course_card_difficulty enable row level security;
revoke all on public.course_card_difficulty from anon, authenticated;

-- Which format teaches best (Marwan 13 Dec): when a phone answers an item it last met at least 12 hours earlier, it
-- names that earlier format (pf); this counts how often items met in each format are answered right later.
create table if not exists public.course_format_effect (
  day date not null default current_date,
  course text not null check (course ~ '^[a-z0-9-]{1,24}$'),
  fmt text not null check (fmt ~ '^[a-z]{1,12}$'),
  n int not null default 0,
  r int not null default 0,
  primary key (day, course, fmt)
);
alter table public.course_format_effect enable row level security;
revoke all on public.course_format_effect from anon, authenticated;

-- rows: [{"k": "arbain/h1/0/fade/2", "r": 1, "ms": 5400}, …] (at most 40 a call)
create or replace function public.course_answer_add(rows jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare
  x jsonb;
  total bigint;
begin
  if rows is null or jsonb_typeof(rows) <> 'array' or jsonb_array_length(rows) > 40 then
    raise exception 'Bad rows' using errcode = '22023';
  end if;
  -- a ceiling on a day's answers in all (the free plan stays safe whatever a client sends)
  select coalesce(sum(n), 0) into total from public.course_answer_stats where day = current_date;
  if total >= 2000000 then raise exception 'Too many today' using errcode = '54000'; end if;
  for x in select * from jsonb_array_elements(rows) loop
    if jsonb_typeof(x) <> 'object' or jsonb_typeof(x->'k') <> 'string'
       or (x->>'k') !~ '^[a-z0-9-]{1,24}/[a-z0-9-]{1,24}/[0-9]{1,4}/[a-z]{1,12}/[0-9]$' then continue; end if;
    insert into public.course_answer_stats as s (day, k, n, r, ms, sp)
      values (current_date, x->>'k', 1, case when (x->>'r') = '1' then 1 else 0 end,
              least(greatest(coalesce((x->>'ms')::bigint, 0), 0), 120000),
              least(greatest(coalesce((x->>'p')::real, 0), 0), 1))
      on conflict (day, k) do update set n = s.n + 1, r = s.r + excluded.r, ms = s.ms + excluded.ms, sp = s.sp + excluded.sp;
    if jsonb_typeof(x->'pf') = 'string' and (x->>'pf') ~ '^[a-z]{1,12}$' then
      insert into public.course_format_effect as e (day, course, fmt, n, r)
        values (current_date, split_part(x->>'k', '/', 1), x->>'pf', 1, case when (x->>'r') = '1' then 1 else 0 end)
        on conflict (day, course, fmt) do update set n = e.n + 1, r = e.r + excluded.r;
    end if;
  end loop;
end $$;
revoke all on function public.course_answer_add(jsonb) from public;
grant execute on function public.course_answer_add(jsonb) to anon, authenticated;

-- Nightly: each card's difficulty from its last 60 days (smoothed log odds of a wrong answer; cards with 20+ answers),
-- and totals older than a year dropped.
create or replace function public.course_card_tune() returns int
language plpgsql security definer set search_path = '' as $$
declare
  done int;
begin
  insert into public.course_card_difficulty as d (k, course, diff, n, updated_at)
    select k, split_part(k, '/', 1), ln((sum(n - r) + 1)::real / (sum(r) + 1)::real), sum(n)::int, now()
      from public.course_answer_stats where day > current_date - 60
      group by k having sum(n) >= 20
    on conflict (k) do update set diff = excluded.diff, n = excluded.n, updated_at = now();
  get diagnostics done = row_count;
  -- each format's lift: how much more often items met in it are right later than the course's average (200+ answers);
  -- read by the phones as "~fx/course/format" beside the cards
  insert into public.course_card_difficulty as d (k, course, diff, n, updated_at)
    select '~fx/' || f.course || '/' || f.fmt, f.course, round((f.r::numeric / f.n) - (t.r::numeric / t.n), 3), f.n, now()
      from (select course, fmt, sum(n) n, sum(r) r from public.course_format_effect where day > current_date - 60 group by 1, 2) f
      join (select course, sum(n) n, sum(r) r from public.course_format_effect where day > current_date - 60 group by 1) t using (course)
     where f.n >= 200
    on conflict (k) do update set diff = excluded.diff, n = excluded.n, updated_at = now();
  delete from public.course_answer_stats where day < current_date - 365;
  delete from public.course_format_effect where day < current_date - 365;
  return done;
end $$;
revoke all on function public.course_card_tune() from public, anon, authenticated;

-- For the owner (SQL editor): how honest the model is per course and format, last 30 days: predicted vs real % right.
create or replace view public.course_model_check with (security_invoker = true) as
  select split_part(k, '/', 1) as course, split_part(k, '/', 4) as format, sum(n) as answers,
         round((100.0 * sum(sp) / nullif(sum(n), 0))::numeric, 1) as predicted_pct,
         round((100.0 * sum(r) / nullif(sum(n), 0))::numeric, 1) as real_pct
    from public.course_answer_stats where day > current_date - 30
    group by 1, 2 order by 1, 2;
revoke all on public.course_model_check from anon, authenticated;

-- What a phone reads, once a day per course: {"arbain/h1/0/fade/2": 0.4, …}
create or replace function public.course_card_difficulties(course text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_object_agg(d.k, round(d.diff::numeric, 2)), '{}'::jsonb)
    from public.course_card_difficulty d where d.course = course_card_difficulties.course;
$$;
revoke all on function public.course_card_difficulties(text) from public;
grant execute on function public.course_card_difficulties(text) to anon, authenticated;

do $$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('course-card-tune', '20 3 * * *', 'select public.course_card_tune()');
  end if;
exception when others then raise notice 'course-card-tune not scheduled: %', sqlerrm;
end $$;
