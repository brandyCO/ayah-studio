-- Monaya Family for 13 and up (owner decision 2026-12-24, "Family for 13+ at launch"; spec: the section
-- "Launch version: Family for 13 and up" in the Claude Doc "Monaya Family: the parent and child plan, A to Z").
-- Free, no under-13 accounts, no teachers. Nothing here touches the old K6 family circles (circles.kind 'family').
--
--   families          one family, ≤ 6 people aged 13+, an organiser, a 6-digit code (48 h) and a link token (14 days)
--   fam_members       who is in it; each member's own choice to share their week (off until they turn it on)
--   fam_goals         one goal at a time per member, offered by another member, accepted by the member
--   fam_cheers        cheers and du'a from the app's fixed lists (an index, never free text) + a heart / Ameen back
--   fam_recordings    recitations a member chose to send (private bucket `family-recordings`, Opus)
--   fam_week_notes    what the member's own app knows and the server doesn't (memorised surahs, hadith, reminders)
--   fam_reports       the Friday report, built ~15 min after each viewer's own Friday Maghrib (job every 15 min)
--   family_effect     owner-only view: days a week and surahs kept, before and after joining, against non-members
--
-- Nobody reads or writes the tables directly: every call goes through the functions below (Google / Apple
-- accounts only, never anonymous). A member sees only their own family, and sees a person's week only while
-- that person shares it. Recordings: never sent anywhere else, never used for voice checking or training.

create table if not exists public.families (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 40),
  organiser uuid references auth.users (id) on delete set null,   -- moved on by fam_after_leave()
  code text not null check (code ~ '^[0-9]{6}$'),
  code_until timestamptz not null,
  token text not null unique check (token ~ '^[A-Za-z0-9]{16}$'),
  token_until timestamptz not null,
  closed_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index if not exists families_open_code on public.families (code) where closed_at is null;

create table if not exists public.fam_members (
  family uuid not null references public.families (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  mid text not null check (mid ~ '^[a-z0-9]{8}$'),          -- the id others use for this member
  role text not null default 'member' check (role in ('organiser', 'member')),
  age_band text not null check (age_band in ('13-15', '16-17', '18+')),
  eu boolean not null default false,                         -- in a country where consent age is 16
  share boolean not null default false,
  share_at timestamptz,
  report_push smallint not null default 1 check (report_push between 0 and 2),  -- 0 off, 1 Friday, 2 Saturday morning
  joined_at timestamptz not null default now(),
  base_days numeric,                                         -- active days a week, 4 weeks before joining
  base_kept smallint,                                        -- surahs memorised when joining (the app sends it)
  utc_off smallint check (utc_off between -720 and 840),     -- the phone's clock (fam_set_clock), for people not in Ranks
  week_end timestamptz,                                      -- the phone's next Friday Maghrib (fam_set_clock)
  primary key (family, user_id),
  unique (family, mid)
);
create unique index if not exists fam_members_one_family on public.fam_members (user_id);

-- Every family a person was ever in (kept after they leave, for the measure; deleted with the account).
create table if not exists public.fam_history (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  family uuid not null,
  joined_at timestamptz not null,
  left_at timestamptz,
  base_days numeric,
  base_kept smallint
);
create index if not exists fam_history_user on public.fam_history (user_id, joined_at);

create table if not exists public.fam_join_tries (
  user_id uuid not null references auth.users (id) on delete cascade,
  at timestamptz not null default now()
);
create index if not exists fam_join_tries_user on public.fam_join_tries (user_id, at);

create table if not exists public.fam_goals (
  id bigint generated always as identity primary key,
  family uuid not null references public.families (id) on delete cascade,
  member uuid not null references auth.users (id) on delete cascade,
  set_by uuid references auth.users (id) on delete set null,
  kind text not null check (kind in ('surah', 'days', 'unit', 'pages')),
  target smallint not null check (target between 1 and 999),  -- surah number, days, unit number, pages
  ref text check (ref is null or ref ~ '^[a-z0-9:_-]{1,40}$'),  -- e.g. the course id of a unit
  promise text check (promise is null or char_length(promise) between 1 and 80),
  due date not null,
  state text not null default 'offered' check (state in ('offered', 'accepted', 'declined', 'done', 'gone')),
  created_at timestamptz not null default now(),
  done_at timestamptz
);
create unique index if not exists fam_goals_one_open on public.fam_goals (family, member) where state in ('offered', 'accepted');

create table if not exists public.fam_cheers (
  id bigint generated always as identity primary key,
  family uuid not null references public.families (id) on delete cascade,
  from_user uuid references auth.users (id) on delete cascade,
  to_user uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('cheer', 'dua')),
  line smallint not null check (line between 0 and 99),        -- index in the app's fixed list
  at timestamptz not null default now(),
  seen_at timestamptz,
  back_at timestamptz                                           -- the heart (cheer) or Ameen (du'a) back
);
create index if not exists fam_cheers_to on public.fam_cheers (to_user, at desc);
create index if not exists fam_cheers_from on public.fam_cheers (from_user, at desc);

create table if not exists public.fam_recordings (
  id bigint generated always as identity primary key,
  family uuid not null references public.families (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  surah smallint not null check (surah between 1 and 114),
  ayah_from smallint not null check (ayah_from >= 1),
  ayah_to smallint not null check (ayah_to >= ayah_from and ayah_to <= 286),
  path text not null unique,
  bytes int not null check (bytes between 1 and 4000000),
  secs smallint not null check (secs between 1 and 1800),
  first boolean not null default false,       -- the member's first of this surah: kept forever (free rule)
  expires_at timestamptz,                     -- null = kept; else hidden then, and the file removed
  gone boolean not null default false,        -- past expiry: nobody can play it; the owner's app deletes the file
  created_at timestamptz not null default now()
);
create index if not exists fam_recordings_family on public.fam_recordings (family, created_at desc) where not gone;
create index if not exists fam_recordings_gone on public.fam_recordings (user_id) where gone;

create table if not exists public.fam_favs (
  recording bigint not null references public.fam_recordings (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  primary key (recording, user_id)
);

create table if not exists public.fam_week_notes (
  user_id uuid not null references auth.users (id) on delete cascade,
  week date not null,
  body jsonb not null check (pg_column_size(body) <= 4096),
  at timestamptz not null default now(),
  primary key (user_id, week)
);

create table if not exists public.fam_reports (
  family uuid not null references public.families (id) on delete cascade,
  viewer uuid not null references auth.users (id) on delete cascade,
  week date not null,
  body jsonb not null,
  made_at timestamptz not null default now(),
  read_at timestamptz,
  primary key (family, viewer, week)
);

alter table public.families enable row level security;
alter table public.fam_members enable row level security;
alter table public.fam_history enable row level security;
alter table public.fam_join_tries enable row level security;
alter table public.fam_goals enable row level security;
alter table public.fam_cheers enable row level security;
alter table public.fam_recordings enable row level security;
alter table public.fam_favs enable row level security;
alter table public.fam_week_notes enable row level security;
alter table public.fam_reports enable row level security;
revoke all on public.families, public.fam_members, public.fam_history, public.fam_join_tries, public.fam_goals,
  public.fam_cheers, public.fam_recordings, public.fam_favs, public.fam_week_notes, public.fam_reports
  from public, anon, authenticated;

-- ---------------------------------------------------------------- helpers

create or replace function public.fam_me() returns uuid
language plpgsql stable security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then
    raise exception 'Sign in first' using errcode = '42501';
  end if;
  return me;
end $$;

-- The caller's membership (or an error).
create or replace function public.fam_mine_row() returns public.fam_members
language plpgsql stable security definer set search_path = '' as $$
declare r public.fam_members;
begin
  select m.* into r from public.fam_members m join public.families f on f.id = m.family
    where m.user_id = public.fam_me() and f.closed_at is null;
  if not found then raise exception 'You are not in a family' using errcode = 'P0002'; end if;
  return r;
end $$;

create or replace function public.fam_rand(n int, chars text) returns text
language sql volatile set search_path = '' as $$
  select string_agg(substr(chars, 1 + floor(random() * length(chars))::int, 1), '') from generate_series(1, n);
$$;

create or replace function public.fam_name(u uuid) returns text
language sql stable security definer set search_path = '' as $$
  select coalesce((select name from public.rank_players where user_id = u), 'Member');
$$;

-- Active days a week over the 4 weeks before t (any day with points).
create or replace function public.fam_days_before(u uuid, t timestamptz) returns numeric
language sql stable security definer set search_path = '' as $$
  select round(count(*)::numeric / 4, 2) from public.rank_days
    where user_id = u and score > 0 and day >= (t::date - 28) and day < t::date;
$$;

create or replace function public.fam_new_code() returns text
language plpgsql volatile security definer set search_path = '' as $$
declare c text;
begin
  loop
    c := lpad(floor(random() * 1000000)::int::text, 6, '0');
    exit when not exists (select 1 from public.families where code = c and closed_at is null);
  end loop;
  return c;
end $$;

-- May this member send recordings? (sharing on; EU members under 16 only once an adult is in the family)
create or replace function public.fam_may_record(r public.fam_members) returns boolean
language sql stable security definer set search_path = '' as $$
  select r.share and (r.age_band <> '13-15' or not r.eu or exists (
    select 1 from public.fam_members o where o.family = r.family and o.user_id <> r.user_id and o.age_band = '18+'));
$$;

revoke all on function public.fam_me(), public.fam_mine_row(), public.fam_rand(int, text), public.fam_name(uuid),
  public.fam_days_before(uuid, timestamptz), public.fam_new_code(), public.fam_may_record(public.fam_members)
  from public, anon, authenticated;

-- ---------------------------------------------------------------- family

create or replace function public.fam_create(p_name text, p_age text, p_eu boolean default false, p_kept int default null)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := public.fam_me();
  fid uuid;
  m text := public.fam_rand(8, 'abcdefghijkmnpqrstuvwxyz23456789');
  b numeric := public.fam_days_before(me, now());
begin
  if exists (select 1 from public.fam_members where user_id = me) then
    raise exception 'You are already in a family' using errcode = '23505';
  end if;
  if (select count(*) from public.families where organiser = me and created_at > now() - interval '1 day') >= 3 then
    raise exception 'Try again tomorrow' using errcode = '22023';
  end if;
  p_name := btrim(coalesce(p_name, ''));
  if char_length(p_name) not between 1 and 40 then raise exception 'bad name' using errcode = '22023'; end if;
  insert into public.families (name, organiser, code, code_until, token, token_until)
    values (p_name, me, public.fam_new_code(), now() + interval '48 hours',
            public.fam_rand(16, 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'), now() + interval '14 days')
    returning id into fid;
  insert into public.fam_members (family, user_id, mid, role, age_band, eu, base_days, base_kept)
    values (fid, me, m, 'organiser', p_age, coalesce(p_eu, false), b, least(greatest(p_kept, 0), 114));
  insert into public.fam_history (user_id, family, joined_at, base_days, base_kept)
    values (me, fid, now(), b, least(greatest(p_kept, 0), 114));
  return public.fam_state();
end $$;

-- What a code or link opens, before joining (name, organiser, how many). Failed looks count as tries.
create or replace function public.fam_preview(p text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := public.fam_me();
  f public.families;
begin
  if (select count(*) from public.fam_join_tries where user_id = me and at > now() - interval '1 day') >= 10 then
    raise exception 'Too many tries today' using errcode = '22023';
  end if;
  select * into f from public.families
    where closed_at is null and ((p ~ '^[0-9]{6}$' and code = p and code_until > now())
                              or (p ~ '^[A-Za-z0-9]{16}$' and token = p and token_until > now()));
  if not found then
    insert into public.fam_join_tries (user_id) values (me);
    return null;
  end if;
  return jsonb_build_object('name', f.name, 'organiser', public.fam_name(f.organiser),
    'members', (select count(*) from public.fam_members where family = f.id),
    'full', (select count(*) from public.fam_members where family = f.id) >= 6);
end $$;

create or replace function public.fam_join(p text, p_age text, p_eu boolean default false, p_kept int default null)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := public.fam_me();
  f public.families;
  b numeric := public.fam_days_before(me, now());
begin
  if exists (select 1 from public.fam_members where user_id = me) then
    raise exception 'You are already in a family' using errcode = '23505';
  end if;
  if (select count(*) from public.fam_join_tries where user_id = me and at > now() - interval '1 day') >= 10 then
    raise exception 'Too many tries today' using errcode = '22023';
  end if;
  select * into f from public.families
    where closed_at is null and ((p ~ '^[0-9]{6}$' and code = p and code_until > now())
                              or (p ~ '^[A-Za-z0-9]{16}$' and token = p and token_until > now()))
    for update;
  if not found then
    -- Answered, not raised: a raise would roll the try back and leave codes open to guessing.
    insert into public.fam_join_tries (user_id) values (me);
    return jsonb_build_object('error', 'code');
  end if;
  if (select count(*) from public.fam_members where family = f.id) >= 6 then
    raise exception 'This family is full' using errcode = '22023';
  end if;
  if exists (select 1 from public.rank_blocks k join public.fam_members o on o.family = f.id
             where (k.blocker = me and k.blocked = o.user_id) or (k.blocker = o.user_id and k.blocked = me)) then
    return jsonb_build_object('error', 'code');   -- the same answer as a wrong code
  end if;
  insert into public.fam_members (family, user_id, mid, age_band, eu, base_days, base_kept)
    values (f.id, me, public.fam_rand(8, 'abcdefghijkmnpqrstuvwxyz23456789'), p_age, coalesce(p_eu, false), b,
            least(greatest(p_kept, 0), 114));
  insert into public.fam_history (user_id, family, joined_at, base_days, base_kept)
    values (me, f.id, now(), b, least(greatest(p_kept, 0), 114));
  -- Back in the same family within 30 days: their recordings come back as they were.
  update public.fam_recordings set expires_at = case when first then null else created_at + interval '14 days' end
    where family = f.id and user_id = me and not gone;
  return public.fam_state();
end $$;

-- Everything the Family screens need, in one answer (the app keeps it and paints from it first).
create or replace function public.fam_state() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  me uuid := public.fam_me();
  r public.fam_members;
  f public.families;
begin
  select m.* into r from public.fam_members m join public.families x on x.id = m.family
    where m.user_id = me and x.closed_at is null;
  if not found then return null; end if;
  select * into f from public.families where id = r.family;
  return jsonb_build_object(
    'family', jsonb_build_object('id', f.id, 'name', f.name, 'created_at', f.created_at,
      'code', case when r.role = 'organiser' then f.code end,
      'code_until', case when r.role = 'organiser' then f.code_until end,
      'token', case when r.role = 'organiser' then f.token end,
      'token_until', case when r.role = 'organiser' then f.token_until end),
    'me', jsonb_build_object('mid', r.mid, 'role', r.role, 'share', r.share, 'report_push', r.report_push,
      'may_record', public.fam_may_record(r), 'age_band', r.age_band),
    'members', (select coalesce(jsonb_agg(jsonb_build_object(
        'mid', m.mid, 'role', m.role, 'share', m.share, 'joined_at', m.joined_at,
        'name', public.fam_name(m.user_id),
        -- who is in the family is no secret inside it: the name and the character always, the week only when shared
        'figure', (select figure from public.rank_players where user_id = m.user_id),
        'streak', case when m.share then (select streak from public.rank_players where user_id = m.user_id) end,
        -- this week's days with points (Saturday bit 0 … Friday bit 6) and whether today counts yet, on their own
        -- clock (Ranks days are Islamic days: after Maghrib it is already tomorrow's)
        'days', case when m.share then (select coalesce(sum(1 << (d.day - public.rank_week(lt.d))), 0) from public.rank_days d
                 where d.user_id = m.user_id and d.score > 0
                   and d.day between public.rank_week(lt.d) and public.rank_week_last(public.rank_week(lt.d))) end,
        'today', case when m.share then exists (select 1 from public.rank_days d
                 where d.user_id = m.user_id and d.score > 0 and d.day between lt.d and lt.d + 1) end,
        'me', m.user_id = me) order by m.joined_at), '[]'::jsonb)
      from public.fam_members m
      cross join lateral (select (now() + make_interval(mins => public.fam_off(m.user_id)))::date as d) lt
      where m.family = r.family),
    'goals', (select coalesce(jsonb_agg(jsonb_build_object('id', g.id,
        'member', (select mid from public.fam_members where family = g.family and user_id = g.member),
        'set_by', (select mid from public.fam_members where family = g.family and user_id = g.set_by),
        'kind', g.kind, 'target', g.target, 'ref', g.ref, 'promise', g.promise, 'due', g.due, 'state', g.state,
        'done_at', g.done_at) order by g.id desc), '[]'::jsonb)
      from public.fam_goals g where g.family = r.family and (g.state in ('offered', 'accepted')
        or (g.state = 'done' and g.done_at > now() - interval '7 days'))
        and (g.member = me or g.set_by = me
             or exists (select 1 from public.fam_members s where s.family = g.family and s.user_id = g.member and s.share))),
    'cheers', (select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'kind', c.kind, 'line', c.line, 'at', c.at,
        'from', (select mid from public.fam_members where family = c.family and user_id = c.from_user),
        'seen', c.seen_at is not null, 'back', c.back_at is not null) order by c.at desc), '[]'::jsonb)
      from (select * from public.fam_cheers where to_user = me and family = r.family
            and at > now() - interval '30 days' order by at desc limit 50) c),
    'sent', (select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'kind', c.kind, 'line', c.line, 'at', c.at,
        'to', (select mid from public.fam_members where family = c.family and user_id = c.to_user),
        'back', c.back_at is not null) order by c.at desc), '[]'::jsonb)
      from (select * from public.fam_cheers where from_user = me and family = r.family
            and at > now() - interval '30 days' order by at desc limit 50) c)
  );
end $$;

create or replace function public.fam_set_share(p_on boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r public.fam_members := public.fam_mine_row();
begin
  update public.fam_members set share = coalesce(p_on, false), share_at = now()
    where family = r.family and user_id = r.user_id;
  return public.fam_state();
end $$;

create or replace function public.fam_set_push(p int) returns void
language plpgsql security definer set search_path = '' as $$
declare r public.fam_members := public.fam_mine_row();
begin
  if p not between 0 and 2 then raise exception 'bad value' using errcode = '22023'; end if;
  update public.fam_members set report_push = p where family = r.family and user_id = r.user_id;
end $$;

-- The organiser: a fresh code + link (the old ones stop working) or a new name.
create or replace function public.fam_renew_invite() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r public.fam_members := public.fam_mine_row();
begin
  if r.role <> 'organiser' then raise exception 'Only the organiser can do that' using errcode = '42501'; end if;
  update public.families set code = public.fam_new_code(), code_until = now() + interval '48 hours',
    token = public.fam_rand(16, 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'),
    token_until = now() + interval '14 days' where id = r.family;
  return public.fam_state();
end $$;

create or replace function public.fam_rename(p_name text) returns void
language plpgsql security definer set search_path = '' as $$
declare r public.fam_members := public.fam_mine_row();
begin
  if r.role <> 'organiser' then raise exception 'Only the organiser can do that' using errcode = '42501'; end if;
  p_name := btrim(coalesce(p_name, ''));
  if char_length(p_name) not between 1 and 40 then raise exception 'bad name' using errcode = '22023'; end if;
  update public.families set name = p_name where id = r.family;
end $$;

-- Someone leaves (themself, or removed by the organiser). Their open goals end; their recordings leave the
-- family album (expire now, files removed by their own app). Nothing of their own progress is touched.
create or replace function public.fam_drop(fid uuid, u uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.fam_members where family = fid and user_id = u;
  update public.fam_history set left_at = now() where family = fid and user_id = u and left_at is null;
  update public.fam_goals set state = 'gone' where family = fid and (member = u) and state in ('offered', 'accepted');
  -- out of the album at once (fam_recordings / fam_can_read need a current member); the owner keeps them 30 days
  update public.fam_recordings set expires_at = least(coalesce(expires_at, 'infinity'), now() + interval '30 days')
    where family = fid and user_id = u and not gone;
  delete from public.fam_reports where family = fid and viewer = u;
end $$;
revoke all on function public.fam_drop(uuid, uuid) from public, anon, authenticated;

-- Leave. The organiser names who takes over first (p_next = their mid); with nobody named, or alone,
-- the family closes.
create or replace function public.fam_leave(p_next text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  r public.fam_members := public.fam_mine_row();
  nxt uuid;
begin
  if r.role = 'organiser' then
    select user_id into nxt from public.fam_members where family = r.family and mid = p_next and user_id <> r.user_id;
    if nxt is null then return public.fam_close(); end if;
    update public.fam_members set role = 'organiser' where family = r.family and user_id = nxt;
    update public.families set organiser = nxt where id = r.family;
  end if;
  perform public.fam_drop(r.family, r.user_id);
  return null;
end $$;

create or replace function public.fam_remove(p_mid text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  r public.fam_members := public.fam_mine_row();
  u uuid;
begin
  if r.role <> 'organiser' then raise exception 'Only the organiser can do that' using errcode = '42501'; end if;
  select user_id into u from public.fam_members where family = r.family and mid = p_mid and user_id <> r.user_id;
  if u is null then raise exception 'No such member' using errcode = 'P0002'; end if;
  perform public.fam_drop(r.family, u);
  return public.fam_state();
end $$;

-- Close the family: everyone leaves at once; recordings stay playable to their owners' apps for 30 days
-- (download), then go. The family row is deleted by fam_tidy() after that.
create or replace function public.fam_close() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r public.fam_members := public.fam_mine_row();
begin
  if r.role <> 'organiser' then raise exception 'Only the organiser can do that' using errcode = '42501'; end if;
  update public.families set closed_at = now() where id = r.family;
  update public.fam_recordings set expires_at = least(coalesce(expires_at, 'infinity'), now() + interval '30 days')
    where family = r.family and not gone;
  update public.fam_goals set state = 'gone' where family = r.family and state in ('offered', 'accepted');
  update public.fam_history set left_at = now() where family = r.family and left_at is null;
  delete from public.fam_members where family = r.family;
  return null;
end $$;

-- Whenever someone leaves (themself, removed, or their account deleted): with no organiser left, the earliest
-- member takes over; with nobody left, the family closes (its recordings go after 30 days).
create or replace function public.fam_after_leave() returns trigger
language plpgsql security definer set search_path = '' as $$
declare nxt uuid;
begin
  if (select closed_at from public.families where id = old.family) is not null then return null; end if;
  if not exists (select 1 from public.fam_members where family = old.family and role = 'organiser') then
    select user_id into nxt from public.fam_members where family = old.family order by joined_at limit 1;
    if nxt is null then
      update public.families set closed_at = now(), organiser = null where id = old.family;
      update public.fam_recordings set expires_at = least(coalesce(expires_at, 'infinity'), now() + interval '30 days')
        where family = old.family and not gone;
    else
      update public.fam_members set role = 'organiser' where family = old.family and user_id = nxt;
      update public.families set organiser = nxt where id = old.family;
    end if;
  end if;
  update public.fam_history set left_at = now() where family = old.family and user_id = old.user_id and left_at is null;
  return null;
end $$;
revoke all on function public.fam_after_leave() from public, anon, authenticated;
drop trigger if exists fam_after_leave on public.fam_members;
create trigger fam_after_leave after delete on public.fam_members for each row execute function public.fam_after_leave();

-- Files whose row is gone (an account deleted before its app removed them): for a sweep with the service key.
create or replace function public.fam_orphan_files() returns table (name text, bytes bigint)
language sql stable security definer set search_path = '' as $$
  select o.name, (o.metadata ->> 'size')::bigint from storage.objects o
  where o.bucket_id = 'family-recordings' and not exists (select 1 from public.fam_recordings x where x.path = o.name);
$$;
revoke all on function public.fam_orphan_files() from public, anon, authenticated;

-- ---------------------------------------------------------------- cheers, du'a, hearts

-- Any member to another member who shares their week; ≤ 30 a day sent.
create or replace function public.fam_cheer(p_to text, p_kind text, p_line int) returns bigint
language plpgsql security definer set search_path = '' as $$
declare
  r public.fam_members := public.fam_mine_row();
  t public.fam_members;
  i bigint;
begin
  select * into t from public.fam_members where family = r.family and mid = p_to and user_id <> r.user_id;
  if not found then raise exception 'No such member' using errcode = 'P0002'; end if;
  if exists (select 1 from public.rank_blocks where (blocker = r.user_id and blocked = t.user_id)
             or (blocker = t.user_id and blocked = r.user_id)) then
    raise exception 'No such member' using errcode = 'P0002';
  end if;
  if (select count(*) from public.fam_cheers where from_user = r.user_id and at > now() - interval '1 day') >= 30 then
    raise exception 'That is enough for today' using errcode = '22023';
  end if;
  insert into public.fam_cheers (family, from_user, to_user, kind, line) values (r.family, r.user_id, t.user_id, p_kind, p_line)
    returning id into i;
  return i;
end $$;

create or replace function public.fam_cheers_seen(p_ids bigint[]) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.fam_cheers set seen_at = now() where to_user = public.fam_me() and id = any(p_ids) and seen_at is null;
end $$;

-- The heart back (a cheer) or Ameen (a du'a), once each.
create or replace function public.fam_back(p_id bigint) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  update public.fam_cheers set back_at = now(), seen_at = coalesce(seen_at, now())
    where id = p_id and to_user = public.fam_me() and back_at is null;
  return found;
end $$;

-- ---------------------------------------------------------------- goals

-- Offered by another member; the member accepts or declines. One open goal per member. ≤ 10 offers a day.
create or replace function public.fam_goal_offer(p_to text, p_kind text, p_target int, p_due date,
  p_ref text default null, p_promise text default null) returns bigint
language plpgsql security definer set search_path = '' as $$
declare
  r public.fam_members := public.fam_mine_row();
  t uuid;
  i bigint;
begin
  select user_id into t from public.fam_members where family = r.family and mid = p_to and user_id <> r.user_id;
  if t is null or exists (select 1 from public.rank_blocks where (blocker = r.user_id and blocked = t)
                         or (blocker = t and blocked = r.user_id)) then
    raise exception 'No such member' using errcode = 'P0002';
  end if;
  if p_due < current_date - 1 or p_due > current_date + 31 then raise exception 'bad day' using errcode = '22023'; end if;
  if p_kind = 'surah' and p_target not between 1 and 114 then raise exception 'bad surah' using errcode = '22023'; end if;
  if p_kind = 'days' and p_target not between 1 and 7 then raise exception 'bad days' using errcode = '22023'; end if;
  if (select count(*) from public.fam_goals where set_by = r.user_id and created_at > now() - interval '1 day') >= 10 then
    raise exception 'That is enough for today' using errcode = '22023';
  end if;
  if exists (select 1 from public.fam_goals where family = r.family and member = t and state in ('offered', 'accepted')) then
    raise exception 'They already have a goal' using errcode = '23505';
  end if;
  insert into public.fam_goals (family, member, set_by, kind, target, ref, promise, due)
    values (r.family, t, r.user_id, p_kind, p_target, nullif(p_ref, ''), nullif(btrim(coalesce(p_promise, '')), ''), p_due)
    returning id into i;
  return i;
end $$;

-- The member: accept (true) / decline (false); 'done' when the app sees it met; the sender may take it back.
create or replace function public.fam_goal_set(p_id bigint, p_state text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := public.fam_me();
begin
  if p_state in ('accepted', 'declined') then
    update public.fam_goals set state = p_state where id = p_id and member = me and state = 'offered';
  elsif p_state = 'done' then
    update public.fam_goals set state = 'done', done_at = now() where id = p_id and member = me and state = 'accepted';
  elsif p_state = 'gone' then
    update public.fam_goals set state = 'gone' where id = p_id and (set_by = me or member = me) and state in ('offered', 'accepted');
  else
    raise exception 'bad state' using errcode = '22023';
  end if;
  return found;
end $$;

-- ---------------------------------------------------------------- week notes

-- What the member's app knows about their own week (memorised surahs, new this week, hadith learned, days
-- after a reminder), kept only while they share. ≤ 4 KB, this week or last.
create or replace function public.fam_week_note(p_week date, p_body jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare r public.fam_members := public.fam_mine_row();
begin
  if not r.share then return; end if;
  if p_week not in (public.rank_week(current_date), public.rank_week(current_date - 7),
                    public.rank_week(current_date + 1), public.rank_week(current_date - 1)) then
    raise exception 'bad week' using errcode = '22023';
  end if;
  if jsonb_typeof(p_body) <> 'object' or pg_column_size(p_body) > 4096 then
    raise exception 'bad note' using errcode = '22023';
  end if;
  insert into public.fam_week_notes (user_id, week, body) values (r.user_id, p_week, p_body)
    on conflict (user_id, week) do update set body = excluded.body, at = now();
end $$;

-- ---------------------------------------------------------------- recordings

insert into storage.buckets (id, name, public) values ('family-recordings', 'family-recordings', false)
  on conflict (id) do update set public = false;
do $$ begin
  if exists (select 1 from information_schema.columns where table_schema = 'storage' and table_name = 'buckets' and column_name = 'file_size_limit') then
    update storage.buckets set file_size_limit = 4000000 where id = 'family-recordings';
  end if;
  if exists (select 1 from information_schema.columns where table_schema = 'storage' and table_name = 'buckets' and column_name = 'allowed_mime_types') then
    update storage.buckets set allowed_mime_types = array['audio/ogg', 'audio/webm', 'audio/mp4', 'application/octet-stream']
      where id = 'family-recordings';
  end if;
end $$;

-- The whole bucket stays under this (free plan: 1 GB of files shared with the voice clips).
create or replace function public.fam_bucket_cap() returns bigint
language sql immutable set search_path = '' as $$ select 600000000::bigint $$;

create or replace function public.fam_bucket_bytes() returns bigint
language sql stable security definer set search_path = '' as $$
  select coalesce(sum((metadata ->> 'size')::bigint), 0) from storage.objects where bucket_id = 'family-recordings';
$$;

-- Upload policy: own folder `{user id}/{family id}/…`, may record, ≤ 10 today, the bucket under its cap.
create or replace function public.fam_can_upload(p_name text) returns boolean
language plpgsql stable security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  r public.fam_members;
begin
  if me is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then return false; end if;
  select m.* into r from public.fam_members m join public.families f on f.id = m.family
    where m.user_id = me and f.closed_at is null;
  if not found or not public.fam_may_record(r) then return false; end if;
  if p_name !~ ('^' || me::text || '/' || r.family::text || '/[A-Za-z0-9_-]{8,64}\.(ogg|opus|webm|m4a)$') then return false; end if;
  if (select count(*) from public.fam_recordings where user_id = me and created_at > now() - interval '1 day') >= 10 then
    return false;
  end if;
  return public.fam_bucket_bytes() < public.fam_bucket_cap();
end $$;

-- Play policy: a recording row that is not gone, in a family the reader is in now; or the owner's own file
-- (to download in the 30 days after a family closes, and to delete).
create or replace function public.fam_can_read(p_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select split_part(p_name, '/', 1) = auth.uid()::text or exists (
    select 1 from public.fam_recordings x join public.fam_members m on m.family = x.family and m.user_id = auth.uid()
    where x.path = p_name and not x.gone);
$$;

revoke all on function public.fam_bucket_cap(), public.fam_bucket_bytes() from public, anon, authenticated;
revoke all on function public.fam_can_upload(text), public.fam_can_read(text) from public, anon;
grant execute on function public.fam_can_upload(text), public.fam_can_read(text) to authenticated;

drop policy if exists "family recordings: upload own" on storage.objects;
drop policy if exists "family recordings: read family" on storage.objects;
drop policy if exists "family recordings: delete own" on storage.objects;
create policy "family recordings: upload own" on storage.objects for insert to authenticated
  with check (bucket_id = 'family-recordings' and public.fam_can_upload(name));
create policy "family recordings: read family" on storage.objects for select to authenticated
  using (bucket_id = 'family-recordings' and public.fam_can_read(name));
create policy "family recordings: delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'family-recordings' and split_part(name, '/', 1) = auth.uid()::text);

-- After the upload: the row. The member's first recording of a surah is kept; any other goes after 14 days.
create or replace function public.fam_recording_add(p_path text, p_surah int, p_from int, p_to int, p_secs int)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  r public.fam_members := public.fam_mine_row();
  sz bigint;
  fst boolean;
  i bigint;
begin
  if not public.fam_may_record(r) then raise exception 'Recordings are off' using errcode = '42501'; end if;
  if p_path !~ ('^' || r.user_id::text || '/' || r.family::text || '/[A-Za-z0-9_-]{8,64}\.(ogg|opus|webm|m4a)$') then
    raise exception 'bad path' using errcode = '22023';
  end if;
  select coalesce((o.metadata ->> 'size')::bigint, 0) into sz from storage.objects o
    where o.bucket_id = 'family-recordings' and o.name = p_path;
  if not found then raise exception 'no such file' using errcode = '22023'; end if;
  if sz not between 1 and 4000000 then raise exception 'bad file' using errcode = '23514'; end if;
  if p_surah not between 1 and 114 or p_from < 1 or p_to < p_from or p_secs not between 1 and 1800 then
    raise exception 'bad recording' using errcode = '22023';
  end if;
  fst := not exists (select 1 from public.fam_recordings where user_id = r.user_id and surah = p_surah and first);
  insert into public.fam_recordings (family, user_id, surah, ayah_from, ayah_to, path, bytes, secs, first, expires_at)
    values (r.family, r.user_id, p_surah, p_from, p_to, p_path, sz, p_secs, fst,
            case when fst then null else now() + interval '14 days' end)
    returning id into i;
  return jsonb_build_object('id', i, 'first', fst);
end $$;

-- The family album: every recording a sharing member sent, newest first (≤ 200).
create or replace function public.fam_recordings() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare r public.fam_members := public.fam_mine_row();
begin
  return (select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'mid', m.mid, 'surah', x.surah,
      'from', x.ayah_from, 'to', x.ayah_to, 'path', x.path, 'secs', x.secs, 'first', x.first,
      'expires_at', x.expires_at, 'at', x.created_at,
      'fav', exists (select 1 from public.fam_favs v where v.recording = x.id and v.user_id = r.user_id),
      'favs', (select count(*) from public.fam_favs v where v.recording = x.id)) order by x.created_at desc), '[]'::jsonb)
    from (select * from public.fam_recordings where family = r.family and not gone order by created_at desc limit 200) x
    join public.fam_members m on m.family = x.family and m.user_id = x.user_id
    where m.share or m.user_id = r.user_id);
end $$;

create or replace function public.fam_fav(p_id bigint, p_on boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare r public.fam_members := public.fam_mine_row();
begin
  if not exists (select 1 from public.fam_recordings where id = p_id and family = r.family and not gone) then
    raise exception 'No such recording' using errcode = 'P0002';
  end if;
  if p_on then insert into public.fam_favs values (p_id, r.user_id) on conflict do nothing;
  else delete from public.fam_favs where recording = p_id and user_id = r.user_id; end if;
end $$;

-- The owner takes a recording back: hidden at once, the app deletes the file.
create or replace function public.fam_recording_delete(p_id bigint) returns text
language plpgsql security definer set search_path = '' as $$
declare p text;
begin
  update public.fam_recordings set gone = true, expires_at = now() where id = p_id and user_id = public.fam_me()
    returning path into p;
  return p;
end $$;

-- The owner's app: files to delete (gone), then it confirms with fam_recordings_purged.
create or replace function public.fam_recordings_gone() returns text[]
language sql stable security definer set search_path = '' as $$
  select coalesce(array_agg(path), '{}') from public.fam_recordings where user_id = public.fam_me() and gone;
$$;

create or replace function public.fam_recordings_purged(p_paths text[]) returns int
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  delete from public.fam_recordings x where x.user_id = public.fam_me() and x.gone and x.path = any(p_paths)
    and not exists (select 1 from storage.objects o where o.bucket_id = 'family-recordings' and o.name = x.path);
  get diagnostics n = row_count;
  return n;
end $$;

-- ---------------------------------------------------------------- the Friday report

-- One member's week for the report (null unless they share).
create or replace function public.fam_member_week(fid uuid, u uuid, wk date) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'mid', m.mid, 'name', public.fam_name(u),
    'figure', (select figure from public.rank_players where user_id = u),
    'streak', coalesce((select streak from public.rank_players where user_id = u), 0),
    -- days with points, Saturday (bit 0) … Friday (bit 6)
    'days', (select coalesce(sum(1 << (d.day - wk)), 0) from public.rank_days d
             where d.user_id = u and d.day between wk and public.rank_week_last(wk) and d.score > 0),
    'lessons', (select coalesce(sum(lessons), 0) from public.rank_days where user_id = u and day between wk and public.rank_week_last(wk)),
    'pages', (select coalesce(sum(pages), 0) from public.rank_days where user_id = u and day between wk and public.rank_week_last(wk)),
    'minutes', (select coalesce(sum(listen), 0) / 60 from public.rank_days where user_id = u and day between wk and public.rank_week_last(wk)),
    'surahs_read', (select coalesce(sum(surahs), 0) from public.rank_days where user_id = u and day between wk and public.rank_week_last(wk)),
    'note', (select body from public.fam_week_notes where user_id = u and week = wk),
    'recording', (select jsonb_build_object('id', x.id, 'surah', x.surah, 'from', x.ayah_from, 'to', x.ayah_to, 'at', x.created_at,
                   'new', x.created_at::date >= wk)
                  from public.fam_recordings x where x.family = fid and x.user_id = u and not x.gone
                  order by x.created_at desc limit 1),
    'goal', (select jsonb_build_object('kind', g.kind, 'target', g.target, 'ref', g.ref, 'state', g.state, 'due', g.due)
             from public.fam_goals g where g.family = fid and g.member = u and g.state in ('accepted', 'done')
               and g.due between wk and public.rank_week_last(wk) + 1 order by g.id desc limit 1),
    'state', case
      when m.joined_at > (public.rank_week_last(wk) + 1)::timestamp - interval '7 days' then 'first'
      when not exists (select 1 from public.rank_days where user_id = u and score > 0
                       and day > public.rank_week_last(wk) - 14 and day <= public.rank_week_last(wk)) then 'stopped'
      when (select count(*) from public.rank_days where user_id = u and score > 0
            and day between wk and public.rank_week_last(wk)) <= 2 then 'quiet'
      else 'good' end)
  from public.fam_members m where m.family = fid and m.user_id = u and m.share;
$$;

-- When a viewer's week ends: their own Friday Maghrib (kept by Ranks), else 18:00 on their clock, + 15 min.
-- Their clock: Ranks' (kept with each report), else the one the phone gave Family.
create or replace function public.fam_off(u uuid) returns int
language sql stable security definer set search_path = '' as $$
  select coalesce((select utc_off from public.rank_players where user_id = u),
                  (select utc_off from public.fam_members where user_id = u), 0)::int;
$$;
-- "Saturday morning" (report_push 2): 08:00 on their clock the day after.
create or replace function public.fam_report_due(u uuid, wk date) returns timestamptz
language sql stable security definer set search_path = '' as $$
  select case when (select report_push from public.fam_members where user_id = u) = 2
    then ((public.rank_week_last(wk) + 1)::timestamp + interval '8 hours' - make_interval(mins => public.fam_off(u))) at time zone 'UTC'
    else coalesce((select ends_at from public.rank_weeks where user_id = u and week = wk),
                  (select week_end from public.fam_members where user_id = u
                     and week_end::date between public.rank_week_last(wk) - 1 and public.rank_week_last(wk) + 1),
                  public.rank_end_guess(wk, public.fam_off(u))) + interval '15 minutes' end;
$$;

-- The phone's clock and its next Friday Maghrib (prayer times are worked out on the phone; no location is sent).
create or replace function public.fam_set_clock(p_off int, p_week_end timestamptz) returns void
language plpgsql security definer set search_path = '' as $$
declare r public.fam_members := public.fam_mine_row();
begin
  if p_off not between -720 and 840 then raise exception 'bad clock' using errcode = '22023'; end if;
  if p_week_end is not null and p_week_end not between now() - interval '1 day' and now() + interval '8 days' then
    raise exception 'bad time' using errcode = '22023';
  end if;
  update public.fam_members set utc_off = p_off, week_end = coalesce(p_week_end, week_end)
    where family = r.family and user_id = r.user_id;
end $$;

-- The report a viewer gets: every other member who shares, in the order they joined (never sorted by results).
create or replace function public.fam_build_report(fid uuid, viewer uuid, wk date) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('week', wk, 'last', public.rank_week_last(wk),
    'members', coalesce(jsonb_agg(public.fam_member_week(fid, m.user_id, wk) order by m.joined_at)
                        filter (where m.share), '[]'::jsonb),
    'hidden', count(*) filter (where not m.share))
  from public.fam_members m where m.family = fid and m.user_id <> viewer;
$$;

-- Every 15 min: reports for viewers whose Friday Maghrib + 15 min has passed (last week; the week before
-- if a run was missed). Families of one get none.
create or replace function public.fam_build_reports() returns int
language plpgsql security definer set search_path = '' as $$
declare
  v record;
  wk date;
  n int := 0;
begin
  for v in
    select m.family, m.user_id, (now() + make_interval(mins => public.fam_off(m.user_id)))::date as today
    from public.fam_members m join public.families f on f.id = m.family and f.closed_at is null
    where (select count(*) from public.fam_members o where o.family = m.family) >= 2
  loop
    foreach wk in array array[public.rank_week(v.today - 7), public.rank_week(v.today)] loop
      if now() >= public.fam_report_due(v.user_id, wk)
         and not exists (select 1 from public.fam_reports where family = v.family and viewer = v.user_id and week = wk)
         and wk >= (select joined_at::date - 7 from public.fam_members where family = v.family and user_id = v.user_id) then
        insert into public.fam_reports (family, viewer, week, body)
          values (v.family, v.user_id, wk, public.fam_build_report(v.family, v.user_id, wk));
        n := n + 1;
      end if;
    end loop;
  end loop;
  -- Members in later time zones finish their Friday after the viewer's report was made: refresh it until read
  -- (≤ 30 h).
  update public.fam_reports set body = public.fam_build_report(family, viewer, week)
    where read_at is null and made_at > now() - interval '30 hours';
  -- A days goal is met by itself once the member's days with points reach it.
  update public.fam_goals g set state = 'done', done_at = now()
    where g.state = 'accepted' and g.kind = 'days'
      and (select count(*) from public.rank_days d where d.user_id = g.member and d.score > 0
           and d.day between public.rank_week(g.due) and g.due) >= g.target;
  return n;
end $$;

-- The viewer's reports, newest first (the last 8; free history).
create or replace function public.fam_reports() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r public.fam_members := public.fam_mine_row();
begin
  return (select coalesce(jsonb_agg(jsonb_build_object('week', week, 'made_at', made_at, 'read', read_at is not null,
      'body', body) order by week desc), '[]'::jsonb)
    from (select * from public.fam_reports where family = r.family and viewer = r.user_id order by week desc limit 8) x);
end $$;

create or replace function public.fam_report_read(p_week date) returns void
language plpgsql security definer set search_path = '' as $$
declare r public.fam_members := public.fam_mine_row();
begin
  update public.fam_reports set read_at = coalesce(read_at, now()) where family = r.family and viewer = r.user_id and week = p_week;
end $$;

-- Nightly: expired recordings become gone (unplayable, files deleted by their owners' apps), missed goals go
-- quietly on Saturday, old reports, notes and tries go, closed families go after 30 days.
create or replace function public.fam_tidy() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare a int; b int; c int; d int;
begin
  update public.fam_recordings set gone = true where not gone and expires_at <= now();
  get diagnostics a = row_count;
  update public.fam_goals set state = 'gone' where state in ('offered', 'accepted') and due < current_date - 1;
  get diagnostics b = row_count;
  delete from public.fam_reports where week < current_date - 63;
  delete from public.fam_week_notes where week < current_date - 63;
  delete from public.fam_join_tries where at < now() - interval '2 days';
  delete from public.fam_cheers where at < now() - interval '180 days';
  delete from public.fam_goals where state in ('declined', 'gone', 'done') and created_at < now() - interval '180 days';
  get diagnostics c = row_count;
  delete from public.families f where f.closed_at < now() - interval '31 days'
    and not exists (select 1 from public.fam_recordings x where x.family = f.id and not x.gone);
  get diagnostics d = row_count;
  return jsonb_build_object('gone_recordings', a, 'goals_gone', b, 'old_goals', c, 'families_closed', d);
end $$;

-- Export my data (the account sheet): my membership, cheers, goals, recordings' details, notes.
create or replace function public.fam_my_data() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'history', (select coalesce(jsonb_agg(to_jsonb(h) - 'user_id'), '[]') from public.fam_history h where user_id = public.fam_me()),
    'cheers_sent', (select coalesce(jsonb_agg(jsonb_build_object('kind', kind, 'line', line, 'at', at)), '[]') from public.fam_cheers where from_user = public.fam_me()),
    'cheers_got', (select coalesce(jsonb_agg(jsonb_build_object('kind', kind, 'line', line, 'at', at, 'back', back_at)), '[]') from public.fam_cheers where to_user = public.fam_me()),
    'goals', (select coalesce(jsonb_agg(jsonb_build_object('kind', kind, 'target', target, 'promise', promise, 'due', due, 'state', state)), '[]') from public.fam_goals where member = public.fam_me()),
    'recordings', (select coalesce(jsonb_agg(jsonb_build_object('surah', surah, 'from', ayah_from, 'to', ayah_to, 'secs', secs, 'at', created_at, 'path', path)), '[]') from public.fam_recordings where user_id = public.fam_me()),
    'notes', (select coalesce(jsonb_agg(jsonb_build_object('week', week, 'body', body)), '[]') from public.fam_week_notes where user_id = public.fam_me()));
$$;

-- ---------------------------------------------------------------- the measure (owner only)
-- Does a family help? For everyone who joined ≥ 4 weeks ago: active days a week in the 4 weeks before vs the
-- 4 weeks after joining, and surahs memorised at joining vs their latest week note (`kept`); beside it, the
-- same 8 weeks for players who were never in a family and were active in the 4 weeks before the same date.
-- Read it in the Supabase SQL editor: select * from family_effect;
create or replace view public.family_effect as
with joined as (
  select h.user_id, min(h.joined_at) as at, (array_agg(h.base_days order by h.joined_at))[1] as before_days,
         (array_agg(h.base_kept order by h.joined_at))[1] as kept_at_join
  from public.fam_history h group by h.user_id having min(h.joined_at) < now() - interval '28 days'
), fam as (
  select j.user_id, j.at, j.before_days,
    (select round(count(*)::numeric / 4, 2) from public.rank_days d where d.user_id = j.user_id and d.score > 0
       and d.day >= j.at::date and d.day < j.at::date + 28) as after_days,
    j.kept_at_join,
    (select (n.body ->> 'kept')::int from public.fam_week_notes n where n.user_id = j.user_id
       and n.body ? 'kept' order by n.week desc limit 1) as kept_now
  from joined j
), ctl as (
  select f.user_id as for_user, c.user_id,
    (select round(count(*)::numeric / 4, 2) from public.rank_days d where d.user_id = c.user_id and d.score > 0
       and d.day >= f.at::date - 28 and d.day < f.at::date) as before_days,
    (select round(count(*)::numeric / 4, 2) from public.rank_days d where d.user_id = c.user_id and d.score > 0
       and d.day >= f.at::date and d.day < f.at::date + 28) as after_days
  from fam f join public.rank_players c on not exists (select 1 from public.fam_history h where h.user_id = c.user_id)
  where exists (select 1 from public.rank_days d where d.user_id = c.user_id and d.score > 0
                and d.day >= f.at::date - 28 and d.day < f.at::date)
)
select
  (select count(*) from fam) as members,
  (select round(avg(before_days), 2) from fam) as days_before,
  (select round(avg(after_days), 2) from fam) as days_after,
  (select round(avg(kept_now - kept_at_join), 2) from fam where kept_now is not null and kept_at_join is not null) as surahs_gained,
  (select count(distinct user_id) from ctl) as others,
  (select round(avg(before_days), 2) from ctl) as others_days_before,
  (select round(avg(after_days), 2) from ctl) as others_days_after;
revoke all on public.family_effect from public, anon, authenticated;

-- ---------------------------------------------------------------- grants

revoke all on function public.fam_member_week(uuid, uuid, date), public.fam_report_due(uuid, date),
  public.fam_build_report(uuid, uuid, date), public.fam_build_reports(), public.fam_tidy(), public.fam_off(uuid)
  from public, anon, authenticated;

do $$
declare f text;
begin
  foreach f in array array[
    'fam_create(text, text, boolean, integer)', 'fam_preview(text)', 'fam_join(text, text, boolean, integer)',
    'fam_state()', 'fam_set_share(boolean)', 'fam_set_clock(integer, timestamptz)', 'fam_set_push(integer)', 'fam_renew_invite()', 'fam_rename(text)',
    'fam_leave(text)', 'fam_remove(text)', 'fam_close()', 'fam_cheer(text, text, integer)',
    'fam_cheers_seen(bigint[])', 'fam_back(bigint)',
    'fam_goal_offer(text, text, integer, date, text, text)', 'fam_goal_set(bigint, text)',
    'fam_week_note(date, jsonb)', 'fam_recording_add(text, integer, integer, integer, integer)',
    'fam_recordings()', 'fam_fav(bigint, boolean)', 'fam_recording_delete(bigint)', 'fam_recordings_gone()',
    'fam_recordings_purged(text[])', 'fam_reports()', 'fam_report_read(date)', 'fam_my_data()'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;

-- Reports every 15 minutes, tidy nightly, where pg_cron is available.
do $$
begin
  begin
    create extension if not exists pg_cron;
  exception when others then
    raise notice 'pg_cron not available: family jobs are not scheduled';
    return;
  end;
  perform cron.unschedule(jobid) from cron.job where jobname in ('fam-reports', 'fam-tidy');
  perform cron.schedule('fam-reports', '*/15 * * * *', 'select public.fam_build_reports()');
  perform cron.schedule('fam-tidy', '55 2 * * *', 'select public.fam_tidy()');
end $$;
