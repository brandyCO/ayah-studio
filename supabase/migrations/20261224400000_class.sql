-- Monaya Class: one teacher, one class (owner 2026-12-24: 10 teachers asked, 5 would pay $5 a month; spec: the Claude Doc
-- "Monaya Class: build spec for the smallest paid version"). Built beside Family (20261224100000_family.sql) and reusing
-- its helpers; nothing in fam_* changes.
--
--   classes          one class: a teacher (18+), a 6-digit code (48 h) and a link token (14 days), seats and paid_until
--   class_students   students aged 13+ who joined from their own phone; each chose at joining whether the teacher sees
--                    their week (on by default, with the line saying so), and can turn it off any time
--   class_kept       students under 13 kept by the teacher: a nickname only, never an account, never a recording
--   class_marks      what the teacher marked: a kept student's portion / memorised / reviewed, a line for anyone
--   class_goals      one class goal a week, for everyone
--   class_recordings recitations a sharing student sent to the teacher (bucket `class-recordings`, 14 days)
--   class_codes      unlock codes Marwan makes for teachers who paid him directly (Whish, OMT, cash): months + seats
--
-- Free: one class of 5 students (joined + kept) for 30 days from creation; after that and after a code's end the class keeps
-- working for its first 5, the others see "paused". The app never shows a price or a way to pay (store rules): a code is
-- bought outside the app. Every call is a function; no table access.

create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 40),
  teacher uuid references auth.users (id) on delete cascade,
  code text not null check (code ~ '^[0-9]{6}$'),
  code_until timestamptz not null,
  token text not null unique check (token ~ '^[A-Za-z0-9]{16}$'),
  token_until timestamptz not null,
  seats smallint not null default 5 check (seats between 1 and 200),
  paid_until timestamptz,
  created_at timestamptz not null default now()
);
create unique index if not exists classes_one_teacher on public.classes (teacher);
create unique index if not exists classes_code on public.classes (code);

create table if not exists public.class_students (
  class uuid not null references public.classes (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  mid text not null check (mid ~ '^[a-z0-9]{8}$'),
  age_band text not null check (age_band in ('13-15', '16-17', '18+')),
  share boolean not null default true,
  joined_at timestamptz not null default now(),
  primary key (class, user_id),
  unique (class, mid)
);
create unique index if not exists class_students_one on public.class_students (user_id);

create table if not exists public.class_kept (
  id bigint generated always as identity primary key,
  class uuid not null references public.classes (id) on delete cascade,
  nick text not null check (char_length(nick) between 1 and 20),
  linked uuid references auth.users (id) on delete set null,   -- turned 13 and joined: the teacher linked them
  created_at timestamptz not null default now()
);
create index if not exists class_kept_class on public.class_kept (class);

create table if not exists public.class_marks (
  id bigint generated always as identity primary key,
  class uuid not null references public.classes (id) on delete cascade,
  kept bigint references public.class_kept (id) on delete cascade,
  student uuid references auth.users (id) on delete cascade,
  kind text not null check (kind in ('portion', 'memorised', 'reviewed', 'line')),
  surah smallint check (surah between 1 and 114),
  ayah_from smallint check (ayah_from >= 1),
  ayah_to smallint check (ayah_to >= ayah_from and ayah_to <= 286),
  line smallint check (line between 0 and 99),                  -- index in the app's fixed list (no free text)
  recording bigint,                                             -- the recording a line answers
  at timestamptz not null default now(),
  seen_at timestamptz,
  check ((kept is null) <> (student is null)),
  check (kind <> 'line' or line is not null),
  check (kind = 'line' or surah is not null)
);
create index if not exists class_marks_kept on public.class_marks (kept, at desc);
create index if not exists class_marks_student on public.class_marks (student, at desc);

create table if not exists public.class_goals (
  id bigint generated always as identity primary key,
  class uuid not null references public.classes (id) on delete cascade,
  kind text not null check (kind in ('memorise', 'review', 'days')),
  surah smallint check (surah between 1 and 114),
  ayah_from smallint check (ayah_from >= 1),
  ayah_to smallint check (ayah_to >= ayah_from and ayah_to <= 286),
  days smallint check (days between 1 and 7),
  week date not null,
  created_at timestamptz not null default now(),
  check (kind = 'days' and days is not null or kind <> 'days' and surah is not null)
);
create unique index if not exists class_goals_week on public.class_goals (class, week);

create table if not exists public.class_goal_done (
  goal bigint not null references public.class_goals (id) on delete cascade,
  user_id uuid references auth.users (id) on delete cascade,
  kept bigint references public.class_kept (id) on delete cascade,
  at timestamptz not null default now(),
  check ((kept is null) <> (user_id is null))
);
create unique index if not exists class_goal_done_one on public.class_goal_done (goal, coalesce(user_id::text, ''), coalesce(kept, 0));

create table if not exists public.class_recordings (
  id bigint generated always as identity primary key,
  class uuid not null references public.classes (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  surah smallint not null check (surah between 1 and 114),
  ayah_from smallint not null check (ayah_from >= 1),
  ayah_to smallint not null check (ayah_to >= ayah_from and ayah_to <= 286),
  path text not null unique,
  bytes int not null check (bytes between 1 and 4000000),
  secs smallint not null check (secs between 1 and 1800),
  heart boolean not null default false,
  expires_at timestamptz not null default now() + interval '14 days',
  gone boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists class_recordings_class on public.class_recordings (class, created_at desc) where not gone;

create table if not exists public.class_codes (
  hash text primary key,                                        -- sha-256 of the code; the code itself is never stored
  months smallint not null check (months between 1 and 24),
  seats smallint not null check (seats between 1 and 200),
  note text not null default '' check (char_length(note) <= 120),
  made_at timestamptz not null default now(),
  redeemed_by uuid references auth.users (id) on delete set null,
  redeemed_at timestamptz,
  class uuid references public.classes (id) on delete set null
);

alter table public.classes enable row level security;
alter table public.class_students enable row level security;
alter table public.class_kept enable row level security;
alter table public.class_marks enable row level security;
alter table public.class_goals enable row level security;
alter table public.class_goal_done enable row level security;
alter table public.class_recordings enable row level security;
alter table public.class_codes enable row level security;
revoke all on public.classes, public.class_students, public.class_kept, public.class_marks, public.class_goals,
  public.class_goal_done, public.class_recordings, public.class_codes from public, anon, authenticated;

-- ---------------------------------------------------------------- helpers

create or replace function public.class_mine() returns public.classes
language plpgsql stable security definer set search_path = '' as $$
declare c public.classes;
begin
  select * into c from public.classes where teacher = public.fam_me();
  if not found then raise exception 'You have no class' using errcode = 'P0002'; end if;
  return c;
end $$;

create or replace function public.class_seat_count(cid uuid) returns int
language sql stable security definer set search_path = '' as $$
  select (select count(*) from public.class_students where class = cid)::int
       + (select count(*) from public.class_kept where class = cid and linked is null)::int;
$$;

-- Seats open now: the paid seats while paid, else 5 (the free size), also after the free month.
create or replace function public.class_seats(c public.classes) returns int
language sql stable security definer set search_path = '' as $$
  select case when c.paid_until > now() then greatest(c.seats, 5) else 5 end;
$$;

-- Paused: past the open seats, by order of arrival (joined + kept). The first 5 never pause.
create or replace function public.class_paused(cid uuid, u uuid, k bigint) returns boolean
language sql stable security definer set search_path = '' as $$
  with everyone as (
    select user_id as u, null::bigint as k, joined_at as at from public.class_students where class = cid
    union all select null, id, created_at from public.class_kept where class = cid and linked is null),
  ranked as (select u, k, row_number() over (order by at, k nulls first) as n from everyone)
  select coalesce((select n > public.class_seats(c) from ranked, public.classes c
                   where c.id = cid and (ranked.u = u or ranked.k = k) limit 1), false);
$$;

create or replace function public.class_hash(p text) returns text
language sql immutable set search_path = '' as $$
  select encode(extensions.digest(upper(regexp_replace(p, '[^A-Za-z0-9]', '', 'g')), 'sha256'), 'hex');
$$;

revoke all on function public.class_mine(), public.class_seat_count(uuid), public.class_seats(public.classes),
  public.class_paused(uuid, uuid, bigint), public.class_hash(text) from public, anon, authenticated;

-- ---------------------------------------------------------------- the teacher

create or replace function public.class_create(p_name text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := public.fam_me();
begin
  if exists (select 1 from public.classes where teacher = me) then
    raise exception 'You already have a class' using errcode = '23505';
  end if;
  p_name := btrim(coalesce(p_name, ''));
  if char_length(p_name) not between 1 and 40 then raise exception 'bad name' using errcode = '22023'; end if;
  insert into public.classes (name, teacher, code, code_until, token, token_until)
    values (p_name, me, public.class_new_code(), now() + interval '48 hours',
            public.fam_rand(16, 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'), now() + interval '14 days');
  return public.class_state();
end $$;

-- A join code unused by any open family or class.
create or replace function public.class_new_code() returns text
language plpgsql volatile security definer set search_path = '' as $$
declare c text;
begin
  loop
    c := lpad(floor(random() * 1000000)::int::text, 6, '0');
    exit when not exists (select 1 from public.classes where code = c)
          and not exists (select 1 from public.families where code = c and closed_at is null);
  end loop;
  return c;
end $$;
revoke all on function public.class_new_code() from public, anon, authenticated;

create or replace function public.class_renew_invite() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c public.classes := public.class_mine();
begin
  update public.classes set code = public.class_new_code(), code_until = now() + interval '48 hours',
    token = public.fam_rand(16, 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'), token_until = now() + interval '14 days'
    where id = c.id;
  return public.class_state();
end $$;

create or replace function public.class_rename(p_name text) returns void
language plpgsql security definer set search_path = '' as $$
declare c public.classes := public.class_mine();
begin
  p_name := btrim(coalesce(p_name, ''));
  if char_length(p_name) not between 1 and 40 then raise exception 'bad name' using errcode = '22023'; end if;
  update public.classes set name = p_name where id = c.id;
end $$;

-- Closing a class removes it with everything in it (the teacher's app deletes recording files first).
create or replace function public.class_close() returns void
language plpgsql security definer set search_path = '' as $$
declare c public.classes := public.class_mine();
begin
  delete from public.classes where id = c.id;
end $$;

-- A code bought outside the app: more seats and months on this class. 10 wrong tries a day (shared with Family).
create or replace function public.class_redeem(p_code text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  c public.classes := public.class_mine();
  k public.class_codes;
begin
  if (select count(*) from public.fam_join_tries where user_id = c.teacher and at > now() - interval '1 day') >= 10 then
    raise exception 'Too many tries today' using errcode = '22023';
  end if;
  select * into k from public.class_codes where hash = public.class_hash(coalesce(p_code, '')) for update;
  if not found or k.redeemed_at is not null then
    insert into public.fam_join_tries (user_id) values (c.teacher);
    raise exception 'That code is not valid' using errcode = 'P0002';
  end if;
  update public.class_codes set redeemed_by = c.teacher, redeemed_at = now(), class = c.id where hash = k.hash;
  update public.classes set seats = greatest(k.seats, case when paid_until > now() then seats else 0 end),
    paid_until = greatest(coalesce(paid_until, now()), now()) + make_interval(months => k.months)
    where id = c.id;
  return public.class_state();
end $$;

-- Students under 13, kept by the teacher: a nickname only.
create or replace function public.class_kept_add(p_nick text) returns bigint
language plpgsql security definer set search_path = '' as $$
declare c public.classes := public.class_mine(); i bigint;
begin
  p_nick := btrim(coalesce(p_nick, ''));
  if char_length(p_nick) not between 1 and 20 or p_nick ~ '[0-9@/:]' then raise exception 'bad name' using errcode = '22023'; end if;
  if (select count(*) from public.class_kept where class = c.id) >= 200 then raise exception 'This class is full' using errcode = '22023'; end if;
  insert into public.class_kept (class, nick) values (c.id, p_nick) returning id into i;
  return i;
end $$;

create or replace function public.class_kept_rename(p_id bigint, p_nick text) returns void
language plpgsql security definer set search_path = '' as $$
declare c public.classes := public.class_mine();
begin
  p_nick := btrim(coalesce(p_nick, ''));
  if char_length(p_nick) not between 1 and 20 or p_nick ~ '[0-9@/:]' then raise exception 'bad name' using errcode = '22023'; end if;
  update public.class_kept set nick = p_nick where id = p_id and class = c.id;
end $$;

create or replace function public.class_kept_remove(p_id bigint) returns void
language plpgsql security definer set search_path = '' as $$
declare c public.classes := public.class_mine();
begin
  delete from public.class_kept where id = p_id and class = c.id;
end $$;

-- A kept student turned 13 and joined: their marks follow them (the kept row stays, linked, out of the seat count).
create or replace function public.class_kept_link(p_id bigint, p_mid text) returns void
language plpgsql security definer set search_path = '' as $$
declare c public.classes := public.class_mine(); u uuid;
begin
  select user_id into u from public.class_students where class = c.id and mid = p_mid;
  if u is null then raise exception 'No such student' using errcode = 'P0002'; end if;
  update public.class_kept set linked = u where id = p_id and class = c.id;
  update public.class_marks set student = u, kept = null where kept = p_id and class = c.id;
  update public.class_goal_done set user_id = u, kept = null where kept = p_id
    and goal in (select id from public.class_goals where class = c.id);
end $$;

-- A mark by the teacher. Kept students: portion / memorised / reviewed / line. Joined students: a line (optionally on a
-- recording) or memorised / reviewed when heard in class.
create or replace function public.class_mark(p_who text, p_kind text, p_surah int default null, p_from int default null,
  p_to int default null, p_line int default null, p_recording bigint default null) returns bigint
language plpgsql security definer set search_path = '' as $$
declare
  c public.classes := public.class_mine();
  kid bigint; u uuid; i bigint;
begin
  if p_who ~ '^k[0-9]+$' then
    select id into kid from public.class_kept where class = c.id and id = substr(p_who, 2)::bigint and linked is null;
  else
    select user_id into u from public.class_students where class = c.id and mid = p_who;
    if p_kind = 'portion' then raise exception 'bad mark' using errcode = '22023'; end if;
  end if;
  if kid is null and u is null then raise exception 'No such student' using errcode = 'P0002'; end if;
  if p_kind not in ('portion', 'memorised', 'reviewed', 'line') then raise exception 'bad mark' using errcode = '22023'; end if;
  if p_kind <> 'line' and (p_surah not between 1 and 114 or p_from is null or p_to is null or p_from < 1 or p_to < p_from
      or p_to > (select public.ayah_count(p_surah))) then
    raise exception 'bad ayat' using errcode = '22023';
  end if;
  if p_kind = 'line' and (p_line not between 0 and 99) then raise exception 'bad line' using errcode = '22023'; end if;
  if p_recording is not null and not exists (select 1 from public.class_recordings where id = p_recording and class = c.id and user_id = u) then
    raise exception 'No such recording' using errcode = 'P0002';
  end if;
  if (select count(*) from public.class_marks where class = c.id and at > now() - interval '1 day') >= 2000 then
    raise exception 'Try again tomorrow' using errcode = '22023';
  end if;
  insert into public.class_marks (class, kept, student, kind, surah, ayah_from, ayah_to, line, recording)
    values (c.id, kid, u, p_kind, case when p_kind <> 'line' then p_surah end, case when p_kind <> 'line' then p_from end,
            case when p_kind <> 'line' then p_to end, case when p_kind = 'line' then p_line end, p_recording)
    returning id into i;
  return i;
end $$;

create or replace function public.class_mark_undo(p_id bigint) returns void
language plpgsql security definer set search_path = '' as $$
declare c public.classes := public.class_mine();
begin
  delete from public.class_marks where id = p_id and class = c.id and at > now() - interval '1 day';
end $$;

create or replace function public.class_heart(p_recording bigint, p_on boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare c public.classes := public.class_mine();
begin
  update public.class_recordings set heart = coalesce(p_on, true) where id = p_recording and class = c.id;
end $$;

-- This week's class goal (one; setting it again replaces it while nobody has done it).
create or replace function public.class_goal_set(p_kind text, p_surah int default null, p_from int default null,
  p_to int default null, p_days int default null) returns bigint
language plpgsql security definer set search_path = '' as $$
declare c public.classes := public.class_mine(); wk date := public.rank_week(current_date); i bigint;
begin
  if p_kind = 'days' then
    if p_days not between 1 and 7 then raise exception 'bad goal' using errcode = '22023'; end if;
  elsif p_kind in ('memorise', 'review') then
    if p_surah not between 1 and 114 or p_from < 1 or p_to < p_from or p_to > public.ayah_count(p_surah) then
      raise exception 'bad ayat' using errcode = '22023';
    end if;
  else raise exception 'bad goal' using errcode = '22023'; end if;
  select id into i from public.class_goals where class = c.id and week = wk;
  if i is not null and exists (select 1 from public.class_goal_done where goal = i) then
    raise exception 'Someone already met this week''s goal' using errcode = '22023';
  end if;
  delete from public.class_goals where id = i;
  insert into public.class_goals (class, kind, surah, ayah_from, ayah_to, days, week)
    values (c.id, p_kind, case when p_kind <> 'days' then p_surah end, case when p_kind <> 'days' then p_from end,
            case when p_kind <> 'days' then p_to end, case when p_kind = 'days' then p_days end, wk)
    returning id into i;
  return i;
end $$;

-- The teacher marks the goal met for someone (a kept student, or a joined one heard in class).
create or replace function public.class_goal_met(p_who text, p_on boolean default true) returns void
language plpgsql security definer set search_path = '' as $$
declare c public.classes := public.class_mine(); g bigint; kid bigint; u uuid;
begin
  select id into g from public.class_goals where class = c.id and week = public.rank_week(current_date);
  if g is null then raise exception 'No goal this week' using errcode = 'P0002'; end if;
  if p_who ~ '^k[0-9]+$' then select id into kid from public.class_kept where class = c.id and id = substr(p_who, 2)::bigint and linked is null;
  else select user_id into u from public.class_students where class = c.id and mid = p_who; end if;
  if kid is null and u is null then raise exception 'No such student' using errcode = 'P0002'; end if;
  if p_on then insert into public.class_goal_done (goal, user_id, kept) values (g, u, kid) on conflict do nothing;
  else delete from public.class_goal_done where goal = g and (user_id = u or kept = kid); end if;
end $$;

create or replace function public.class_remove(p_mid text) returns void
language plpgsql security definer set search_path = '' as $$
declare c public.classes := public.class_mine();
begin
  update public.class_recordings set gone = true where class = c.id and user_id = (select user_id from public.class_students where class = c.id and mid = p_mid);
  delete from public.class_students where class = c.id and mid = p_mid;
end $$;

-- A joined student's week for the teacher (only while they share): days Saturday…Friday as bits, lessons, pages, minutes,
-- the app's own note (memorised surahs, reviews due: fam_week_notes), goal met, newest recording.
create or replace function public.class_student_week(cid uuid, u uuid, wk date) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'days', (select coalesce(sum(1 << (d.day - wk)), 0) from public.rank_days d
             where d.user_id = u and d.day between wk and public.rank_week_last(wk) and d.score > 0),
    'streak', coalesce((select streak from public.rank_players where user_id = u), 0),
    'lessons', (select coalesce(sum(lessons), 0) from public.rank_days where user_id = u and day between wk and public.rank_week_last(wk)),
    'pages', (select coalesce(sum(pages), 0) from public.rank_days where user_id = u and day between wk and public.rank_week_last(wk)),
    'minutes', (select coalesce(sum(listen), 0) / 60 from public.rank_days where user_id = u and day between wk and public.rank_week_last(wk)),
    'last', (select max(day) from public.rank_days where user_id = u and score > 0),
    'note', (select body from public.fam_week_notes where user_id = u and week = wk));
$$;
revoke all on function public.class_student_week(uuid, uuid, date) from public, anon, authenticated;

-- Everything the teacher's screens need, in one answer. Under-13 students show their nickname and marks; joined
-- students their character and week while they share, "not sharing" otherwise.
create or replace function public.class_roster() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare c public.classes := public.class_mine(); wk date := public.rank_week(current_date); g bigint;
begin
  select id into g from public.class_goals where class = c.id and week = wk;
  return jsonb_build_object(
    'class', public.class_info(c, true),
    'goal', (select jsonb_build_object('id', x.id, 'kind', x.kind, 'surah', x.surah, 'from', x.ayah_from, 'to', x.ayah_to, 'days', x.days, 'week', x.week)
             from public.class_goals x where x.id = g),
    'students', (select coalesce(jsonb_agg(s.j order by s.at), '[]'::jsonb) from (
      select m.joined_at as at, jsonb_build_object('who', m.mid, 'kind', 'joined', 'name', public.fam_name(m.user_id),
        'age_band', m.age_band, 'share', m.share, 'paused', public.class_paused(c.id, m.user_id, null),
        'figure', case when m.share then (select figure from public.rank_players where user_id = m.user_id) end,
        'week', case when m.share then public.class_student_week(c.id, m.user_id, wk) end,
        'goal_met', g is not null and exists (select 1 from public.class_goal_done where goal = g and user_id = m.user_id),
        'marks', (select coalesce(jsonb_agg(jsonb_build_object('id', k.id, 'kind', k.kind, 'surah', k.surah, 'from', k.ayah_from,
            'to', k.ayah_to, 'line', k.line, 'at', k.at) order by k.at desc), '[]'::jsonb)
          from (select * from public.class_marks where class = c.id and student = m.user_id order by at desc limit 20) k),
        'recordings', (select count(*) from public.class_recordings where class = c.id and user_id = m.user_id and not gone
                       and created_at > now() - interval '7 days')) as j
      from public.class_students m where m.class = c.id
      union all
      select k.created_at, jsonb_build_object('who', 'k' || k.id, 'kind', 'kept', 'name', k.nick,
        'paused', public.class_paused(c.id, null, k.id),
        'goal_met', g is not null and exists (select 1 from public.class_goal_done where goal = g and kept = k.id),
        'marks', (select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'kind', x.kind, 'surah', x.surah, 'from', x.ayah_from,
            'to', x.ayah_to, 'line', x.line, 'at', x.at) order by x.at desc), '[]'::jsonb)
          from (select * from public.class_marks where class = c.id and kept = k.id order by at desc limit 20) x))
      from public.class_kept k where k.class = c.id and k.linked is null) s));
end $$;

create or replace function public.class_info(c public.classes, teacher boolean) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', c.id, 'name', c.name, 'teacher', public.fam_name(c.teacher),
    'seats', public.class_seats(c), 'used', public.class_seat_count(c.id), 'paid_until', c.paid_until,
    'trial_until', c.created_at + interval '30 days',
    'code', case when teacher then c.code end, 'code_until', case when teacher then c.code_until end,
    'token', case when teacher then c.token end, 'token_until', case when teacher then c.token_until end);
$$;
revoke all on function public.class_info(public.classes, boolean) from public, anon, authenticated;

-- The teacher's recordings inbox (≤ 200, newest first): sharing students only.
create or replace function public.class_inbox() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare c public.classes := public.class_mine();
begin
  return (select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'who', m.mid, 'surah', x.surah, 'from', x.ayah_from,
      'to', x.ayah_to, 'path', x.path, 'secs', x.secs, 'heart', x.heart, 'at', x.created_at,
      'line', (select line from public.class_marks where recording = x.id order by at desc limit 1)) order by x.created_at desc), '[]'::jsonb)
    from (select * from public.class_recordings where class = c.id and not gone order by created_at desc limit 200) x
    join public.class_students m on m.class = x.class and m.user_id = x.user_id where m.share);
end $$;

-- ---------------------------------------------------------------- the student (13+)

create or replace function public.class_preview(p text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := public.fam_me(); c public.classes;
begin
  if (select count(*) from public.fam_join_tries where user_id = me and at > now() - interval '1 day') >= 10 then
    raise exception 'Too many tries today' using errcode = '22023';
  end if;
  select * into c from public.classes where (p ~ '^[0-9]{6}$' and code = p and code_until > now())
                                         or (p ~ '^[A-Za-z0-9]{16}$' and token = p and token_until > now());
  if not found then insert into public.fam_join_tries (user_id) values (me); return null; end if;
  return jsonb_build_object('name', c.name, 'teacher', public.fam_name(c.teacher),
    'students', public.class_seat_count(c.id), 'full', public.class_seat_count(c.id) >= 200);
end $$;

create or replace function public.class_join(p text, p_age text, p_share boolean default true) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := public.fam_me(); c public.classes;
begin
  if exists (select 1 from public.class_students where user_id = me) then
    raise exception 'You are already in a class' using errcode = '23505';
  end if;
  if exists (select 1 from public.classes where teacher = me) then
    raise exception 'You teach a class' using errcode = '23505';
  end if;
  if (select count(*) from public.fam_join_tries where user_id = me and at > now() - interval '1 day') >= 10 then
    raise exception 'Too many tries today' using errcode = '22023';
  end if;
  if p_age not in ('13-15', '16-17', '18+') then raise exception 'bad age' using errcode = '22023'; end if;
  select * into c from public.classes where (p ~ '^[0-9]{6}$' and code = p and code_until > now())
                                         or (p ~ '^[A-Za-z0-9]{16}$' and token = p and token_until > now())
    for update;
  if not found then
    insert into public.fam_join_tries (user_id) values (me);
    raise exception 'That code is not valid any more' using errcode = 'P0002';
  end if;
  if public.class_seat_count(c.id) >= 200 then raise exception 'This class is full' using errcode = '22023'; end if;
  if exists (select 1 from public.rank_blocks k where (k.blocker = me and k.blocked = c.teacher) or (k.blocker = c.teacher and k.blocked = me)) then
    raise exception 'That code is not valid any more' using errcode = 'P0002';
  end if;
  insert into public.class_students (class, user_id, mid, age_band, share)
    values (c.id, me, public.fam_rand(8, 'abcdefghijkmnpqrstuvwxyz23456789'), p_age, coalesce(p_share, true));
  return public.class_state();
end $$;

-- What a student's (or the teacher's) class card needs.
create or replace function public.class_state() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare me uuid := public.fam_me(); c public.classes; m public.class_students; g public.class_goals;
begin
  select * into c from public.classes where teacher = me;
  if found then return jsonb_build_object('role', 'teacher', 'class', public.class_info(c, true)); end if;
  select * into m from public.class_students where user_id = me;
  if not found then return null; end if;
  select * into c from public.classes where id = m.class;
  select * into g from public.class_goals where class = c.id and week = public.rank_week(current_date);
  return jsonb_build_object('role', 'student', 'class', public.class_info(c, false),
    'me', jsonb_build_object('mid', m.mid, 'share', m.share, 'age_band', m.age_band, 'paused', public.class_paused(c.id, me, null)),
    'goal', case when g.id is not null then jsonb_build_object('id', g.id, 'kind', g.kind, 'surah', g.surah, 'from', g.ayah_from,
      'to', g.ayah_to, 'days', g.days, 'week', g.week,
      'met', exists (select 1 from public.class_goal_done where goal = g.id and user_id = me)) end,
    'marks', (select coalesce(jsonb_agg(jsonb_build_object('id', k.id, 'kind', k.kind, 'surah', k.surah, 'from', k.ayah_from,
        'to', k.ayah_to, 'line', k.line, 'recording', k.recording, 'at', k.at, 'seen', k.seen_at is not null) order by k.at desc), '[]'::jsonb)
      from (select * from public.class_marks where class = c.id and student = me order by at desc limit 20) k));
end $$;

create or replace function public.class_set_share(p_on boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := public.fam_me();
begin
  update public.class_students set share = coalesce(p_on, false) where user_id = me;
  if not found then raise exception 'You are not in a class' using errcode = 'P0002'; end if;
  return public.class_state();
end $$;

create or replace function public.class_marks_seen(p_ids bigint[]) returns void
language sql security definer set search_path = '' as $$
  update public.class_marks set seen_at = now() where student = public.fam_me() and id = any(p_ids) and seen_at is null;
$$;

-- The student says they met the goal (memorise / review); a 'days' goal is met by itself once the days are there.
create or replace function public.class_goal_done(p_on boolean default true) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := public.fam_me(); m public.class_students; g public.class_goals;
begin
  select * into m from public.class_students where user_id = me;
  if not found then raise exception 'You are not in a class' using errcode = 'P0002'; end if;
  select * into g from public.class_goals where class = m.class and week = public.rank_week(current_date);
  if g.id is null then raise exception 'No goal this week' using errcode = 'P0002'; end if;
  if g.kind = 'days' and (select count(*) from public.rank_days where user_id = me and score > 0
                          and day between g.week and public.rank_week_last(g.week)) < g.days then
    raise exception 'Not yet' using errcode = '22023';
  end if;
  if p_on then insert into public.class_goal_done (goal, user_id) values (g.id, me) on conflict do nothing;
  else delete from public.class_goal_done where goal = g.id and user_id = me; end if;
  return public.class_state();
end $$;

-- What the student's app knows and the server doesn't (surahs held, reviews due), for the teacher; only while sharing.
create or replace function public.class_week_note(p_week date, p_body jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare me uuid := public.fam_me();
begin
  if not exists (select 1 from public.class_students where user_id = me and share) then return; end if;
  if p_week not in (public.rank_week(current_date), public.rank_week(current_date - 7),
                    public.rank_week(current_date + 1), public.rank_week(current_date - 1)) then
    raise exception 'bad week' using errcode = '22023';
  end if;
  if jsonb_typeof(p_body) <> 'object' or pg_column_size(p_body) > 4096 then raise exception 'bad note' using errcode = '22023'; end if;
  insert into public.fam_week_notes (user_id, week, body) values (me, p_week, p_body)
    on conflict (user_id, week) do update set body = excluded.body, at = now();
end $$;

create or replace function public.class_leave() returns void
language plpgsql security definer set search_path = '' as $$
declare me uuid := public.fam_me();
begin
  update public.class_recordings set gone = true where user_id = me;
  delete from public.class_students where user_id = me;
end $$;

-- ---------------------------------------------------------------- recordings (student → teacher, 14 days)

insert into storage.buckets (id, name, public) values ('class-recordings', 'class-recordings', false)
  on conflict (id) do update set public = false;
do $$ begin
  if exists (select 1 from information_schema.columns where table_schema = 'storage' and table_name = 'buckets' and column_name = 'file_size_limit') then
    update storage.buckets set file_size_limit = 4000000 where id = 'class-recordings';
  end if;
  if exists (select 1 from information_schema.columns where table_schema = 'storage' and table_name = 'buckets' and column_name = 'allowed_mime_types') then
    update storage.buckets set allowed_mime_types = array['audio/ogg', 'audio/webm', 'audio/mp4', 'application/octet-stream']
      where id = 'class-recordings';
  end if;
end $$;

-- Upload: own folder `{user id}/{class id}/…`, sharing, not paused, ≤ 10 today, the bucket under 300 MB.
create or replace function public.class_can_upload(p_name text) returns boolean
language plpgsql stable security definer set search_path = '' as $$
declare me uuid := auth.uid(); m public.class_students;
begin
  if me is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then return false; end if;
  select * into m from public.class_students where user_id = me;
  if not found or not m.share or public.class_paused(m.class, me, null) then return false; end if;
  if p_name !~ ('^' || me::text || '/' || m.class::text || '/[A-Za-z0-9_-]{8,64}\.(ogg|opus|webm|m4a)$') then return false; end if;
  if (select count(*) from public.class_recordings where user_id = me and created_at > now() - interval '1 day') >= 10 then return false; end if;
  return (select coalesce(sum((metadata ->> 'size')::bigint), 0) from storage.objects where bucket_id = 'class-recordings') < 300000000;
end $$;

-- Play: the owner's own file, or the teacher of the class the recording was sent to (not gone).
create or replace function public.class_can_read(p_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select split_part(p_name, '/', 1) = auth.uid()::text or exists (
    select 1 from public.class_recordings x join public.classes c on c.id = x.class
    where x.path = p_name and not x.gone and c.teacher = auth.uid());
$$;
revoke all on function public.class_can_upload(text), public.class_can_read(text) from public, anon;
grant execute on function public.class_can_upload(text), public.class_can_read(text) to authenticated;

drop policy if exists "class recordings: upload own" on storage.objects;
drop policy if exists "class recordings: read" on storage.objects;
drop policy if exists "class recordings: delete own" on storage.objects;
create policy "class recordings: upload own" on storage.objects for insert to authenticated
  with check (bucket_id = 'class-recordings' and public.class_can_upload(name));
create policy "class recordings: read" on storage.objects for select to authenticated
  using (bucket_id = 'class-recordings' and public.class_can_read(name));
create policy "class recordings: delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'class-recordings' and split_part(name, '/', 1) = auth.uid()::text);

create or replace function public.class_recording_add(p_path text, p_surah int, p_from int, p_to int, p_secs int) returns bigint
language plpgsql security definer set search_path = '' as $$
declare me uuid := public.fam_me(); m public.class_students; sz bigint; i bigint;
begin
  select * into m from public.class_students where user_id = me;
  if not found or not m.share then raise exception 'Recordings are off' using errcode = '42501'; end if;
  if p_path !~ ('^' || me::text || '/' || m.class::text || '/[A-Za-z0-9_-]{8,64}\.(ogg|opus|webm|m4a)$') then
    raise exception 'bad path' using errcode = '22023';
  end if;
  select coalesce((o.metadata ->> 'size')::bigint, 0) into sz from storage.objects o where o.bucket_id = 'class-recordings' and o.name = p_path;
  if not found then raise exception 'no such file' using errcode = '22023'; end if;
  if sz not between 1 and 4000000 then raise exception 'bad file' using errcode = '23514'; end if;
  if p_surah not between 1 and 114 or p_from < 1 or p_to < p_from or p_secs not between 1 and 1800 then
    raise exception 'bad recording' using errcode = '22023';
  end if;
  insert into public.class_recordings (class, user_id, surah, ayah_from, ayah_to, path, bytes, secs)
    values (m.class, me, p_surah, p_from, p_to, p_path, sz, p_secs) returning id into i;
  return i;
end $$;

-- Files to delete (gone or past 14 days), then confirmed: the owner's app does it, as in Family.
create or replace function public.class_recordings_gone() returns text[]
language sql stable security definer set search_path = '' as $$
  select coalesce(array_agg(path), '{}') from public.class_recordings where user_id = public.fam_me() and (gone or expires_at < now());
$$;
create or replace function public.class_recordings_purged(p_paths text[]) returns int
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  delete from public.class_recordings x where x.user_id = public.fam_me() and (x.gone or x.expires_at < now()) and x.path = any(p_paths)
    and not exists (select 1 from storage.objects o where o.bucket_id = 'class-recordings' and o.name = x.path);
  get diagnostics n = row_count;
  return n;
end $$;

-- ---------------------------------------------------------------- codes (Marwan, in the SQL editor)

-- class_code_mint(12, 30, 'Sheikh Ahmad, Whish 24 Dec') → 'MON-7K4P-2QXD'. Only the hash is kept, so write the code down.
create or replace function public.class_code_mint(p_months int, p_seats int, p_note text default '') returns text
language plpgsql volatile security definer set search_path = '' as $$
declare a text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; c text;
begin
  if p_months not between 1 and 24 or p_seats not between 1 and 200 then raise exception 'bad code' using errcode = '22023'; end if;
  loop
    c := 'MON-' || public.fam_rand(4, a) || '-' || public.fam_rand(4, a);
    exit when not exists (select 1 from public.class_codes where hash = public.class_hash(c));
  end loop;
  insert into public.class_codes (hash, months, seats, note) values (public.class_hash(c), p_months, p_seats, coalesce(p_note, ''));
  return c;
end $$;
revoke all on function public.class_code_mint(int, int, text) from public, anon, authenticated;
grant execute on function public.class_code_mint(int, int, text) to service_role;

create or replace view public.class_codes_v with (security_invoker = true) as
  select k.made_at, k.months, k.seats, k.note, k.redeemed_at, public.fam_name(k.redeemed_by) as teacher, c.name as class,
    c.paid_until
  from public.class_codes k left join public.classes c on c.id = k.class order by k.made_at desc;
revoke all on public.class_codes_v from public, anon, authenticated;

-- ---------------------------------------------------------------- grants

revoke all on function public.class_create(text), public.class_renew_invite(), public.class_rename(text), public.class_close(),
  public.class_redeem(text), public.class_kept_add(text), public.class_kept_rename(bigint, text), public.class_kept_remove(bigint),
  public.class_kept_link(bigint, text), public.class_mark(text, text, int, int, int, int, bigint), public.class_mark_undo(bigint),
  public.class_heart(bigint, boolean), public.class_goal_set(text, int, int, int, int), public.class_goal_met(text, boolean),
  public.class_remove(text), public.class_roster(), public.class_inbox(), public.class_preview(text),
  public.class_join(text, text, boolean), public.class_state(), public.class_set_share(boolean), public.class_marks_seen(bigint[]),
  public.class_goal_done(boolean), public.class_week_note(date, jsonb), public.class_leave(),
  public.class_recording_add(text, int, int, int, int), public.class_recordings_gone(), public.class_recordings_purged(text[])
  from public, anon;
grant execute on function public.class_create(text), public.class_renew_invite(), public.class_rename(text), public.class_close(),
  public.class_redeem(text), public.class_kept_add(text), public.class_kept_rename(bigint, text), public.class_kept_remove(bigint),
  public.class_kept_link(bigint, text), public.class_mark(text, text, int, int, int, int, bigint), public.class_mark_undo(bigint),
  public.class_heart(bigint, boolean), public.class_goal_set(text, int, int, int, int), public.class_goal_met(text, boolean),
  public.class_remove(text), public.class_roster(), public.class_inbox(), public.class_preview(text),
  public.class_join(text, text, boolean), public.class_state(), public.class_set_share(boolean), public.class_marks_seen(bigint[]),
  public.class_goal_done(boolean), public.class_week_note(date, jsonb), public.class_leave(),
  public.class_recording_add(text, int, int, int, int), public.class_recordings_gone(), public.class_recordings_purged(text[])
  to authenticated;
