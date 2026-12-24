-- Monaya Class (owner 2026-12-24: 10 Quran teachers asked, 5 said yes to $5 a month; docs/class.md). A teacher's class of
-- children, teens and adults, built beside Family (20261224100000_family.sql) with some of its helpers; fam_* is unchanged.
--
--   classes          a class: its teacher (18+), the name the students know them by, a 6-digit code and a link token
--   class_people     who is in it. Joined ('abcd2345'): 13 and up, from their own phone, sharing their week or not.
--                    Kept ('k' + 10): children (or anyone without a phone) the teacher keeps by a nickname; never an account
--   class_portions   what someone prepares next: new ayat or a review, with the day it is due; one open of each kind
--   class_heard      what the teacher heard: these ayat, Good or Again, maybe one of the app's fixed lines
--   class_cheers     a fixed line to a joined student (no free text either way)
--   class_recordings a recitation a student (13+) sent to the teacher: bucket `class-recordings`, 14 days
--   class_store      a teacher's store subscription (Google Play / App Store), written only by the billing function
--   class_notice_keys  a phone's key for the notices that come with the app closed (class_notice): it opens nothing else
--   class_config     `selling`: off until the store products exist. Off = every class is open and the app says nothing of paying
--
-- Everything a teacher does in a lesson goes through class_apply(): small operations with ids made on the phone, so a class
-- works with no internet and sending the same ones twice changes nothing. Every call is a function; no table access.

create table if not exists public.class_config (
  one boolean primary key default true check (one),
  selling boolean not null default false,
  selling_since timestamptz
);
insert into public.class_config (one) values (true) on conflict do nothing;

create table if not exists public.class_teachers (
  user_id uuid primary key references auth.users (id) on delete cascade,
  first_at timestamptz not null default now(),   -- the free month starts here
  adult_at timestamptz not null                  -- said they are 18+ and that the families know of these notes
);

create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  teacher uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  by_name text not null check (char_length(by_name) between 1 and 40),
  code text not null check (code ~ '^[0-9]{6}$'),
  code_until timestamptz not null,
  token text not null unique check (token ~ '^[A-Za-z0-9]{16}$'),
  token_until timestamptz not null,
  created_at timestamptz not null default now(),
  closed_at timestamptz                          -- closed classes can be opened again for 30 days
);
create index if not exists classes_teacher on public.classes (teacher);
create unique index if not exists classes_open_code on public.classes (code) where closed_at is null;

create table if not exists public.class_people (
  class uuid not null references public.classes (id) on delete cascade,
  who text not null check (who ~ '^k[a-z0-9]{10}$' or who ~ '^[a-z0-9]{8}$'),
  user_id uuid references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 24),
  look text check (look ~ '^[0-9a-z]{14}([0-9a-z]{8})?$'), -- a kept student's character, picked by the teacher (a figure code)
  age_band text check (age_band in ('13-15', '16-17', '18+')),
  eu boolean not null default false,
  share boolean not null default true,
  note jsonb,                                    -- the student's app: surahs held by heart, reviews due (only while sharing)
  note_at timestamptz,
  joined_at timestamptz not null default now(),
  gone_at timestamptz,                           -- left or taken off; back within 30 days with everything as it was
  gone_by text check (gone_by in ('teacher', 'student', 'class')),
  primary key (class, who),
  check ((user_id is null) = (char_length(who) = 11))
);
create unique index if not exists class_people_one_class on public.class_people (user_id) where user_id is not null and gone_at is null;
create unique index if not exists class_people_user on public.class_people (class, user_id) where user_id is not null;

create table if not exists public.class_portions (
  class uuid not null,
  id text not null check (id ~ '^[a-z0-9]{10,16}$'),
  who text not null,
  kind text not null check (kind in ('new', 'review')),
  surah smallint not null check (surah between 1 and 114),
  ayah_from smallint not null check (ayah_from >= 1),
  ayah_to smallint not null check (ayah_to >= ayah_from and ayah_to <= 286),
  due date,
  state text not null default 'open' check (state in ('open', 'done', 'gone')),
  done_by text,                                  -- the class_heard row that finished it
  prog smallint not null default 0 check (prog >= 0),   -- ayat of it learned in the app (joined students)
  ready boolean not null default false,          -- "I'm ready to recite"
  created_at timestamptz not null default now(),
  ended_at timestamptz,
  primary key (class, id),
  foreign key (class, who) references public.class_people (class, who) on delete cascade on update cascade
);
create unique index if not exists class_portions_one_open on public.class_portions (class, who, kind) where state = 'open';
create index if not exists class_portions_who on public.class_portions (class, who, created_at desc);

create table if not exists public.class_heard (
  class uuid not null,
  id text not null check (id ~ '^[a-z0-9]{10,16}$'),
  who text not null,
  kind text not null check (kind in ('new', 'review')),
  surah smallint not null check (surah between 1 and 114),
  ayah_from smallint not null check (ayah_from >= 1),
  ayah_to smallint not null check (ayah_to >= ayah_from and ayah_to <= 286),
  good boolean not null,
  line smallint check (line between 0 and 99),   -- index in the app's fixed list
  recording bigint,                              -- the recording it answers
  portion text,
  at timestamptz not null,
  made_at timestamptz not null default now(),
  seen_at timestamptz,
  primary key (class, id),
  foreign key (class, who) references public.class_people (class, who) on delete cascade on update cascade
);
create index if not exists class_heard_who on public.class_heard (class, who, at desc);
create index if not exists class_heard_recording on public.class_heard (recording) where recording is not null;

create table if not exists public.class_cheers (
  class uuid not null,
  id text not null check (id ~ '^[a-z0-9]{10,16}$'),
  who text not null,
  line smallint not null check (line between 0 and 99),
  at timestamptz not null default now(),
  seen_at timestamptz,
  primary key (class, id),
  foreign key (class, who) references public.class_people (class, who) on delete cascade on update cascade
);
create index if not exists class_cheers_who on public.class_cheers (class, who, at desc);

create table if not exists public.class_recordings (
  id bigint generated always as identity primary key,
  class uuid not null,
  who text not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  portion text,
  surah smallint not null check (surah between 1 and 114),
  ayah_from smallint not null check (ayah_from >= 1),
  ayah_to smallint not null check (ayah_to >= ayah_from and ayah_to <= 286),
  path text not null unique,
  bytes int not null check (bytes between 1 and 4000000),
  secs smallint not null check (secs between 1 and 1800),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '14 days',
  gone boolean not null default false
);
create index if not exists class_recordings_class on public.class_recordings (class, created_at desc) where not gone;
create index if not exists class_recordings_user on public.class_recordings (user_id, created_at desc);

create table if not exists public.class_store (
  ref text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  store text not null,
  product text not null,
  seats smallint not null check (seats between 1 and 200),
  expires_at timestamptz not null,
  renews boolean not null default false,
  state text not null default '',
  updated_at timestamptz not null default now()
);
create index if not exists class_store_user on public.class_store (user_id);

-- Wrong codes, 10 a day (its own table: a Family count must not hold back a class, or the other way round).
create table if not exists public.class_tries (user_id uuid not null references auth.users (id) on delete cascade, at timestamptz not null default now());
create index if not exists class_tries_user on public.class_tries (user_id, at);

-- Notices with the app closed (docs/class.md): a phone asks class_notice() with its own key instead of keeping a sign-in in
-- the background. Only the key's hash is here, and all it can ever learn is which kinds of news wait for this account.
create table if not exists public.class_notice_keys (
  hash text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  made_at timestamptz not null default now()
);
create index if not exists class_notice_keys_user on public.class_notice_keys (user_id, made_at desc);

-- A student reports the class or its teacher; the owner reads them in the SQL editor.
create table if not exists public.class_reports (
  id bigint generated always as identity primary key,
  class uuid not null,
  by_user uuid references auth.users (id) on delete set null,
  reason text not null check (reason in ('name', 'person', 'other')),
  class_name text not null,
  teacher_name text not null,
  at timestamptz not null default now()
);

do $$
declare x text;
begin
  foreach x in array array['class_config', 'class_teachers', 'classes', 'class_people', 'class_portions', 'class_heard',
    'class_cheers', 'class_recordings', 'class_store', 'class_tries', 'class_reports', 'class_notice_keys'] loop
    execute format('alter table public.%I enable row level security', x);
    execute format('revoke all on public.%I from public, anon, authenticated', x);
  end loop;
end $$;

-- ---------------------------------------------------------------- helpers

-- A typed name, tidied, or null: no links, no addresses, no numbers of three digits or more (a phone number, a birth year).
create or replace function public.class_clean(p text, n int) returns text
language sql immutable set search_path = '' as $$
  select case when char_length(t) between 1 and n and t !~ '[@/:<>]' and t !~ '[0-9٠-٩۰-۹]{3}' and t !~* 'www\.' then t end
  from (select btrim(regexp_replace(coalesce(p, ''), '\s+', ' ', 'g')) as t) x;
$$;

-- The caller's own open class.
create or replace function public.class_mine(p_class uuid) returns public.classes
language plpgsql stable security definer set search_path = '' as $$
declare c public.classes; me uuid := public.fam_me();
begin
  select * into c from public.classes where id = p_class and teacher = me and closed_at is null;
  if not found then raise exception 'You have no such class' using errcode = 'P0002'; end if;
  return c;
end $$;

-- A code no open class or family has.
create or replace function public.class_new_code() returns text
language plpgsql volatile security definer set search_path = '' as $$
declare c text;
begin
  loop
    c := lpad(floor(random() * 1000000)::int::text, 6, '0');
    exit when not exists (select 1 from public.classes where code = c and closed_at is null)
          and not exists (select 1 from public.families where code = c and closed_at is null);
  end loop;
  return c;
end $$;

-- Students a teacher can have at once, over all their classes. Selling off: 60. Selling: what they paid for; else 30 in the
-- free month (from their first class, or from the day selling began); else 5.
create or replace function public.class_seats(u uuid) returns int
language sql stable security definer set search_path = '' as $$
  select case when not k.selling then 60 else greatest(5,
      coalesce((select max(s.seats) from public.class_store s where s.user_id = u and s.expires_at > now()), 0),
      case when now() < greatest(coalesce((select t.first_at from public.class_teachers t where t.user_id = u), now()), k.selling_since)
                        + interval '30 days' then 30 else 0 end) end::int
  from public.class_config k;
$$;

create or replace function public.class_count(u uuid) returns int
language sql stable security definer set search_path = '' as $$
  select count(*)::int from public.class_people p join public.classes c on c.id = p.class
  where c.teacher = u and c.closed_at is null and p.gone_at is null;
$$;

-- Past the open seats, by order of arrival: paused (nothing is removed; new portions and hearing wait). The first 5 never are.
create or replace function public.class_paused(u uuid) returns table (class uuid, who text)
language sql stable security definer set search_path = '' as $$
  select x.class, x.who from (
    select p.class, p.who, row_number() over (order by p.joined_at, p.who) as n
    from public.class_people p join public.classes c on c.id = p.class
    where c.teacher = u and c.closed_at is null and p.gone_at is null) x
  where x.n > public.class_seats(u);
$$;

-- Where a teacher stands with the stores (the app shows it only while selling is on).
create or replace function public.class_plan(u uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('selling', k.selling, 'seats', public.class_seats(u), 'used', public.class_count(u),
    'trial_until', case when k.selling then greatest((select t.first_at from public.class_teachers t where t.user_id = u), k.selling_since) + interval '30 days' end,
    'paid', (select jsonb_build_object('until', s.expires_at, 'seats', s.seats, 'renews', s.renews, 'store', s.store, 'state', s.state)
             from public.class_store s where s.user_id = u order by s.expires_at > now() desc, s.seats desc, s.expires_at desc limit 1))
  from public.class_config k;
$$;

create or replace function public.class_info(c public.classes) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', c.id, 'name', c.name, 'by', c.by_name, 'created_at', c.created_at, 'closed_at', c.closed_at,
    'code', c.code, 'code_until', c.code_until, 'token', c.token, 'token_until', c.token_until,
    'people', (select count(*) from public.class_people p where p.class = c.id and p.gone_at is null));
$$;

-- ---------------------------------------------------------------- state: the classes someone teaches, the class they study in

create or replace function public.class_state_of(me uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare m public.class_people; c public.classes; study jsonb;
begin
  select p.* into m from public.class_people p join public.classes x on x.id = p.class and x.closed_at is null
    where p.user_id = me and p.gone_at is null;
  if found then
    select * into c from public.classes where id = m.class;
    study := jsonb_build_object(
      'class', c.id, 'name', c.name, 'teacher', c.by_name, 'who', m.who, 'me', m.name, 'share', m.share,
      'record', m.share and (m.age_band <> '13-15' or not m.eu)
        and not exists (select 1 from public.class_paused(c.teacher) z where z.class = c.id and z.who = m.who),
      'portions', (select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'kind', x.kind, 's', x.surah, 'a', x.ayah_from, 'b', x.ayah_to,
          'due', x.due, 'prog', x.prog, 'ready', x.ready, 'at', x.created_at) order by x.kind), '[]'::jsonb)
        from public.class_portions x where x.class = c.id and x.who = m.who and x.state = 'open'),
      'heard', (select coalesce(jsonb_agg(jsonb_build_object('id', h.id, 'kind', h.kind, 's', h.surah, 'a', h.ayah_from, 'b', h.ayah_to,
          'good', h.good, 'line', h.line, 'rec', h.recording, 'at', h.at, 'seen', h.seen_at is not null) order by h.at desc, h.id), '[]'::jsonb)
        from (select * from public.class_heard y where y.class = c.id and y.who = m.who and y.at > now() - interval '60 days'
              order by y.at desc, y.id limit 20) h),
      'cheers', (select coalesce(jsonb_agg(jsonb_build_object('id', h.id, 'line', h.line, 'at', h.at, 'seen', h.seen_at is not null)
          order by h.at desc, h.id), '[]'::jsonb)
        from (select * from public.class_cheers y where y.class = c.id and y.who = m.who and y.at > now() - interval '30 days'
              order by y.at desc, y.id limit 10) h),
      'recordings', (select coalesce(jsonb_agg(jsonb_build_object('id', r.id, 's', r.surah, 'a', r.ayah_from, 'b', r.ayah_to, 'secs', r.secs,
          'at', r.created_at, 'path', r.path) order by r.created_at desc), '[]'::jsonb)
        from public.class_recordings r where r.class = c.id and r.user_id = me and not r.gone and r.expires_at > now()));
  end if;
  return jsonb_build_object(
    'teach', (select coalesce(jsonb_agg(public.class_info(x) order by x.created_at), '[]'::jsonb) from public.classes x
              where x.teacher = me and (x.closed_at is null or x.closed_at > now() - interval '30 days')),
    'plan', case when exists (select 1 from public.class_teachers t where t.user_id = me) then public.class_plan(me) end,
    'study', study, 'now', floor(extract(epoch from now()) * 1000)::bigint);
end $$;

create or replace function public.class_state() returns jsonb
language sql stable security definer set search_path = '' as $$ select public.class_state_of(public.fam_me()); $$;

-- ---------------------------------------------------------------- the teacher: the class itself (needs internet)

create or replace function public.class_create(p_name text, p_by text, p_adult boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := public.fam_me(); n text := public.class_clean(p_name, 40); b text := public.class_clean(p_by, 40);
begin
  if p_adult is not true then raise exception 'Teachers must be 18 or older' using errcode = '22023'; end if;
  if n is null or b is null then raise exception 'bad name' using errcode = '22023'; end if;
  insert into public.class_teachers (user_id, adult_at) values (me, now()) on conflict (user_id) do nothing;
  perform 1 from public.class_teachers where user_id = me for update;   -- one at a time per teacher
  if (select count(*) from public.classes where teacher = me and closed_at is null) >= 3 then
    raise exception 'Three classes is the most for now' using errcode = '22023';
  end if;
  insert into public.classes (teacher, name, by_name, code, code_until, token, token_until)
    values (me, n, b, public.class_new_code(), now() + interval '7 days',
            public.fam_rand(16, 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'), now() + interval '30 days');
  return public.class_state_of(me);
end $$;

-- The invite: opening it keeps the code going for a week more; p_new makes new ones and the old stop working.
create or replace function public.class_invite(p_class uuid, p_new boolean default false) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c public.classes := public.class_mine(p_class);
begin
  update public.classes set
    code = case when p_new then public.class_new_code() else code end, code_until = now() + interval '7 days',
    token = case when p_new then public.fam_rand(16, 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789') else token end,
    token_until = now() + interval '30 days'
    where id = c.id;
  return public.class_state();
end $$;

create or replace function public.class_rename(p_class uuid, p_name text, p_by text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c public.classes := public.class_mine(p_class); n text := public.class_clean(p_name, 40); b text := public.class_clean(p_by, 40);
begin
  if n is null or b is null then raise exception 'bad name' using errcode = '22023'; end if;
  update public.classes set name = n, by_name = b where id = c.id;
  return public.class_state();
end $$;

-- Closing lets the students go and keeps everything for 30 days; opening again brings back whoever is not in another class.
create or replace function public.class_close(p_class uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c public.classes := public.class_mine(p_class);
begin
  update public.classes set closed_at = now() where id = c.id;
  update public.class_people set gone_at = now(), gone_by = 'class' where class = c.id and gone_at is null;
  return public.class_state();
end $$;

create or replace function public.class_reopen(p_class uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := public.fam_me(); c public.classes;
begin
  perform 1 from public.class_teachers where user_id = me for update;
  select * into c from public.classes where id = p_class and teacher = me and closed_at > now() - interval '30 days';
  if not found then raise exception 'You have no such class' using errcode = 'P0002'; end if;
  if (select count(*) from public.classes where teacher = me and closed_at is null) >= 3 then
    raise exception 'Three classes is the most for now' using errcode = '22023';
  end if;
  update public.classes set closed_at = null, code = public.class_new_code(), code_until = now() + interval '7 days' where id = c.id;
  update public.class_people p set gone_at = null, gone_by = null where p.class = c.id and p.gone_by = 'class'
    and (p.user_id is null or not exists (select 1 from public.class_people o where o.user_id = p.user_id and o.gone_at is null));
  return public.class_state_of(me);
end $$;

-- ---------------------------------------------------------------- the teacher: the lesson (works with no internet)

-- One operation. `t` says which; ids are made on the phone. P0001 carries the reason the app shows.
--   kept {who, name, look, at}      a student the teacher keeps, with the character picked for them
--   look {who, look}                another character for a kept student
--   name {who, name}                what the teacher calls someone
--   drop {who} / back {who}         off the class (30 days to come back)
--   portion {id, who, kind, s, a, b, due}   the next portion; it replaces the open one of its kind
--   unportion {id}                  no portion after all
--   heard {id, who, kind, s, a, b, good, line, rec, por, at}   finishes the portion when Good reaches its last ayah
--   unheard {id}                    undo
--   line {id, line}                 the fixed line said with a hearing (or none), picked after the tap
--   cheer {id, who, line, at}       a fixed line to a joined student
create or replace function public.class_op(c public.classes, o jsonb) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare
  t text := o ->> 't';
  w text := o ->> 'who';
  i text := o ->> 'id';
  n text;
  p public.class_people;
  po public.class_portions;
  h public.class_heard;
  s int := (o ->> 's')::int; a int := (o ->> 'a')::int; b int := (o ->> 'b')::int;
  at timestamptz := least(now(), greatest(now() - interval '60 days', coalesce(to_timestamp((o ->> 'at')::double precision / 1000), now())));
begin
  if t = 'unportion' then
    update public.class_portions set state = 'gone', ended_at = now() where class = c.id and id = i and state = 'open';
    return;
  elsif t = 'line' then
    update public.class_heard set line = (o ->> 'line')::int where class = c.id and id = i;
    return;
  elsif t = 'unheard' then
    delete from public.class_heard where class = c.id and id = i returning * into h;
    if found and h.portion is not null then
      update public.class_portions x set state = 'open', done_by = null, ended_at = null
        where x.class = c.id and x.id = h.portion and x.state = 'done' and x.done_by = h.id
          and not exists (select 1 from public.class_portions y where y.class = c.id and y.who = x.who and y.kind = x.kind and y.state = 'open');
    end if;
    return;
  elsif t = 'kept' then
    if w is null or w !~ '^k[a-z0-9]{10}$' then raise exception 'bad' using errcode = 'P0001'; end if;
    if exists (select 1 from public.class_people where class = c.id and who = w) then return; end if;
    n := public.class_clean(o ->> 'name', 24);
    if n is null then raise exception 'name' using errcode = 'P0001'; end if;
    if public.class_count(c.teacher) >= public.class_seats(c.teacher) then raise exception 'full' using errcode = 'P0001'; end if;
    insert into public.class_people (class, who, name, look, joined_at)
      values (c.id, w, n, case when o ->> 'look' ~ '^[0-9a-z]{14}([0-9a-z]{8})?$' then o ->> 'look' end, at);
    return;
  end if;

  select * into p from public.class_people where class = c.id and who = w;
  if not found then raise exception 'gone' using errcode = 'P0001'; end if;
  if t = 'name' then
    n := public.class_clean(o ->> 'name', 24);
    if n is null then raise exception 'name' using errcode = 'P0001'; end if;
    update public.class_people set name = n where class = c.id and who = w;
    return;
  elsif t = 'look' then
    if p.user_id is not null or coalesce(o ->> 'look', '') !~ '^[0-9a-z]{14}([0-9a-z]{8})?$' then raise exception 'bad' using errcode = 'P0001'; end if;
    update public.class_people set look = o ->> 'look' where class = c.id and who = w;
    return;
  elsif t = 'drop' then
    update public.class_people set gone_at = now(), gone_by = 'teacher' where class = c.id and who = w and gone_at is null;
    if p.user_id is not null then update public.class_recordings set gone = true where class = c.id and who = w; end if;
    return;
  elsif t = 'back' then
    if p.gone_at is null then return; end if;
    if p.gone_by = 'student' then raise exception 'left' using errcode = 'P0001'; end if;   -- their own choice stands
    if public.class_count(c.teacher) >= public.class_seats(c.teacher) then raise exception 'full' using errcode = 'P0001'; end if;
    if p.user_id is not null and exists (select 1 from public.class_people x where x.user_id = p.user_id and x.gone_at is null) then
      raise exception 'elsewhere' using errcode = 'P0001';
    end if;
    update public.class_people set gone_at = null, gone_by = null where class = c.id and who = w;
    return;
  end if;

  if p.gone_at is not null then raise exception 'gone' using errcode = 'P0001'; end if;
  if i is null or i !~ '^[a-z0-9]{10,16}$' then raise exception 'bad' using errcode = 'P0001'; end if;
  if exists (select 1 from public.class_paused(c.teacher) z where z.class = c.id and z.who = w) then
    raise exception 'paused' using errcode = 'P0001';
  end if;

  if t = 'cheer' then
    if p.user_id is null then raise exception 'bad' using errcode = 'P0001'; end if;
    if (select count(*) from public.class_cheers y where y.class = c.id and y.who = w and y.at > now() - interval '20 hours' and y.id <> i) >= 3 then
      raise exception 'often' using errcode = 'P0001';
    end if;
    insert into public.class_cheers (class, id, who, line, at) values (c.id, i, w, (o ->> 'line')::int, at) on conflict do nothing;
    return;
  end if;

  if t not in ('portion', 'heard') or s is null or s not between 1 and 114 or a is null or a < 1 or b is null or b < a
     or b > public.ayah_count(s) or coalesce(o ->> 'kind', '') not in ('new', 'review') then
    raise exception 'bad' using errcode = 'P0001';
  end if;
  if t = 'portion' then
    if exists (select 1 from public.class_portions where class = c.id and id = i) then
      -- the same portion changed before it was heard
      update public.class_portions set surah = s, ayah_from = a, ayah_to = b, due = (o ->> 'due')::date,
        prog = case when surah = s and ayah_from = a then least(prog, b - a + 1) else 0 end,
        ready = ready and surah = s and ayah_from = a and ayah_to = b
        where class = c.id and id = i and who = w and state = 'open';
      return;
    end if;
    update public.class_portions set state = 'gone', ended_at = now() where class = c.id and who = w and kind = o ->> 'kind' and state = 'open';
    insert into public.class_portions (class, id, who, kind, surah, ayah_from, ayah_to, due)
      values (c.id, i, w, o ->> 'kind', s, a, b, (o ->> 'due')::date);
    return;
  end if;

  -- heard
  if exists (select 1 from public.class_heard where class = c.id and id = i) then return; end if;
  if (select count(*) from public.class_heard y where y.class = c.id and y.made_at > now() - interval '1 day') >= 1500 then
    raise exception 'often' using errcode = 'P0001';
  end if;
  if o ? 'rec' and o ->> 'rec' is not null and not exists (
      select 1 from public.class_recordings r where r.id = (o ->> 'rec')::bigint and r.class = c.id and r.who = w) then
    raise exception 'bad' using errcode = 'P0001';
  end if;
  insert into public.class_heard (class, id, who, kind, surah, ayah_from, ayah_to, good, line, recording, portion, at)
    values (c.id, i, w, o ->> 'kind', s, a, b, (o ->> 'good')::boolean, (o ->> 'line')::int, (o ->> 'rec')::bigint, o ->> 'por', at);
  if o ->> 'por' is not null then
    if (o ->> 'good')::boolean then
      update public.class_portions set state = 'done', done_by = i, ended_at = at
        where class = c.id and id = o ->> 'por' and who = w and state = 'open' and surah = s and ayah_to <= b;
    end if;
    update public.class_portions set ready = false where class = c.id and id = o ->> 'por' and who = w and state = 'open';
  end if;
end $$;

-- A batch from the phone, in order. Safe to send twice. Each refused one comes back with its place and why; a passing fault
-- of the database is raised, so the phone keeps the batch and sends it again.
create or replace function public.class_apply(p_class uuid, p_ops jsonb) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare c public.classes := public.class_mine(p_class); o jsonb; i int := -1; no jsonb := '[]'::jsonb;
begin
  if jsonb_typeof(p_ops) is distinct from 'array' or jsonb_array_length(p_ops) > 200 then raise exception 'bad ops' using errcode = '22023'; end if;
  perform 1 from public.class_teachers where user_id = c.teacher for update;
  for o in select value from jsonb_array_elements(p_ops) with ordinality order by ordinality loop
    i := i + 1;
    begin
      perform public.class_op(c, o);
    exception when others then
      if sqlstate = 'P0001' then no := no || jsonb_build_object('i', i, 'why', sqlerrm);
      elsif left(sqlstate, 2) in ('22', '23') then no := no || jsonb_build_object('i', i, 'why', 'bad');
      else raise; end if;
    end;
  end loop;
  return jsonb_build_object('refused', no, 'roster', public.class_roster(p_class));
end $$;

-- What someone holds by heart as the teacher heard it: [surah, from, to, last Good (days since 1970), Goods since the last
-- Again, 1 when the last hearing was Again], in blocks of 20 ayat so a long surah's parts age on their own.
create or replace function public.class_held(cid uuid, p_who text) returns jsonb
language sql stable security definer set search_path = '' set jit = off as $$
  with x as (
    select h.surah as s, k as blk, greatest(h.ayah_from, k * 20 + 1) as a, least(h.ayah_to, k * 20 + 20) as b, h.good, h.at, h.made_at
    from public.class_heard h, generate_series((h.ayah_from - 1) / 20, (h.ayah_to - 1) / 20) k
    where h.class = cid and h.who = p_who),
  y as (select x.*, range_agg(int4range(a, b, '[]')) filter (where good) over (partition by s, blk) as mr from x),
  -- an Again counts against what is held only where it covers some of it (the next ayat still being learned do not)
  z as (select y.*, max(at) filter (where not good and int4range(a, b, '[]') && mr) over (partition by s, blk) as again from y where mr is not null),
  g as (
    select s, blk, mr, max(at) filter (where good) as last, count(*) filter (where good and (again is null or at > again)) as goods,
      coalesce(max(again) >= max(at) filter (where good), false) as weak
    from z group by s, blk, mr)
  select coalesce(jsonb_agg(jsonb_build_array(g.s, lower(r), upper(r) - 1, floor(extract(epoch from g.last) / 86400)::int, g.goods,
      case when g.weak then 1 else 0 end) order by g.s, lower(r)), '[]'::jsonb)
  from g, unnest(g.mr) r;
$$;

-- A recording waiting for the teacher: not marked, the same ayat not heard since, and not recorded again since.
create or replace function public.class_waits(r public.class_recordings) returns boolean
language sql stable set search_path = '' as $$
  select not exists (select 1 from public.class_heard y where y.class = r.class and y.who = r.who and (y.recording = r.id
      or (y.surah = r.surah and y.ayah_from <= r.ayah_from and y.ayah_to >= r.ayah_to and y.at > r.created_at)))
    and not exists (select 1 from public.class_recordings z where z.class = r.class and z.who = r.who and not z.gone
      and z.surah = r.surah and z.ayah_from = r.ayah_from and z.ayah_to = r.ayah_to and z.created_at > r.created_at);
$$;

-- Everything the teacher's screens need, in one answer (the phone keeps it and paints from it first). A joined student's
-- character, streak and days come only while they share. `days` = this week's days they opened the Quran (joined), `hdays` =
-- this week's days the teacher heard them: bits, Saturday first.
create or replace function public.class_roster(p_class uuid) returns jsonb
language plpgsql stable security definer set search_path = '' set jit = off as $$
declare c public.classes := public.class_mine(p_class);
begin
  return jsonb_build_object('class', public.class_info(c), 'plan', public.class_plan(c.teacher), 'at', now(),
    'gone', (select coalesce(jsonb_agg(jsonb_build_object('who', p.who, 'name', p.name, 'at', p.gone_at, 'by', p.gone_by) order by p.gone_at desc), '[]'::jsonb)
             from public.class_people p where p.class = c.id and p.gone_at > now() - interval '30 days'),
    'people', (select coalesce(jsonb_agg(jsonb_build_object(
        'who', p.who, 'name', p.name, 'at', p.joined_at, 'joined', p.user_id is not null, 'share', p.share,
        'look', case when p.user_id is null then p.look end, 'paused', z.who is not null,
        'figure', case when p.share then rp.figure end,
        'streak', case when p.share then rp.streak end,
        'days', case when p.share and p.user_id is not null then (select coalesce(sum(1 << (d.day - public.rank_week(lt.d))), 0) from public.rank_days d
                 where d.user_id = p.user_id and d.score > 0
                   and d.day between public.rank_week(lt.d) and public.rank_week_last(public.rank_week(lt.d))) end,
        'hdays', (select coalesce(sum(distinct 1 << (y.d - public.rank_week(tt.d))), 0) from (
                 select (h.at + make_interval(mins => tt.off))::date as d from public.class_heard h where h.class = c.id and h.who = p.who and h.at > now() - interval '9 days') y
                 where y.d between public.rank_week(tt.d) and public.rank_week_last(public.rank_week(tt.d))),
        'note', case when p.share then p.note end,
        'portions', (select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'kind', x.kind, 's', x.surah, 'a', x.ayah_from, 'b', x.ayah_to,
            'due', x.due, 'at', x.created_at, 'prog', case when p.share then x.prog else 0 end, 'ready', x.ready) order by x.kind), '[]'::jsonb)
          from public.class_portions x where x.class = c.id and x.who = p.who and x.state = 'open'),
        'last', (select jsonb_agg(jsonb_build_object('s', y.surah, 'a', y.ayah_from, 'b', y.ayah_to, 'kind', y.kind))
          from (select distinct on (kind) * from public.class_portions x where x.class = c.id and x.who = p.who and x.state = 'done'
                order by kind, ended_at desc) y),
        'heard', (select coalesce(jsonb_agg(jsonb_build_object('id', h.id, 'kind', h.kind, 's', h.surah, 'a', h.ayah_from, 'b', h.ayah_to,
            'good', h.good, 'line', h.line, 'rec', h.recording, 'por', h.portion, 'at', h.at) order by h.at desc, h.id), '[]'::jsonb)
          from (select * from public.class_heard y where y.class = c.id and y.who = p.who order by y.at desc, y.id limit 10) h),
        'held', public.class_held(c.id, p.who),
        'recs', (select coalesce(jsonb_agg(jsonb_build_object('id', r.id, 's', r.surah, 'a', r.ayah_from, 'b', r.ayah_to, 'secs', r.secs,
            'path', r.path, 'por', r.portion, 'at', r.created_at,
            'new', public.class_waits(r)) order by r.created_at desc), '[]'::jsonb)
          from public.class_recordings r where r.class = c.id and r.who = p.who and p.share and not r.gone and r.expires_at > now()),
        'cheered', (select max(y.at) from public.class_cheers y where y.class = c.id and y.who = p.who)
      ) order by p.joined_at, p.who), '[]'::jsonb)
      from public.class_people p
      left join public.rank_players rp on rp.user_id = p.user_id
      left join public.class_paused(c.teacher) z on z.class = p.class and z.who = p.who
      cross join lateral (select (now() + make_interval(mins => case when p.user_id is null then 0 else public.fam_off(p.user_id) end))::date as d) lt
      cross join lateral (select public.fam_off(c.teacher) as off, (now() + make_interval(mins => public.fam_off(c.teacher)))::date as d) tt
      where p.class = c.id and p.gone_at is null));
end $$;

-- Older hearings of one student, 50 at a time.
create or replace function public.class_history(p_class uuid, p_who text, p_before timestamptz default null) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare c public.classes := public.class_mine(p_class);
begin
  return (select coalesce(jsonb_agg(jsonb_build_object('id', h.id, 'kind', h.kind, 's', h.surah, 'a', h.ayah_from, 'b', h.ayah_to,
      'good', h.good, 'line', h.line, 'at', h.at) order by h.at desc, h.id), '[]'::jsonb)
    from (select * from public.class_heard y where y.class = c.id and y.who = p_who and y.at < coalesce(p_before, now() + interval '1 day')
          order by y.at desc, y.id limit 50) h);
end $$;

-- A kept student turned 13 and joined from their own phone: what the teacher heard moves to them, and the kept row goes.
create or replace function public.class_link(p_class uuid, p_kept text, p_who text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c public.classes := public.class_mine(p_class); k public.class_people; j public.class_people;
begin
  select * into k from public.class_people where class = c.id and who = p_kept and user_id is null;
  if not found then raise exception 'No such student' using errcode = 'P0002'; end if;
  select * into j from public.class_people where class = c.id and who = p_who and user_id is not null and gone_at is null;
  if not found then raise exception 'No such student' using errcode = 'P0002'; end if;
  update public.class_portions x set state = 'gone', ended_at = now() where x.class = c.id and x.who = k.who and x.state = 'open'
    and exists (select 1 from public.class_portions y where y.class = c.id and y.who = j.who and y.kind = x.kind and y.state = 'open');
  update public.class_portions set who = j.who where class = c.id and who = k.who;
  update public.class_heard set who = j.who, seen_at = coalesce(seen_at, now()) where class = c.id and who = k.who;
  update public.class_people set name = k.name, joined_at = least(k.joined_at, j.joined_at) where class = c.id and who = j.who;
  delete from public.class_people where class = c.id and who = k.who;
  return public.class_roster(p_class);
end $$;

-- ---------------------------------------------------------------- the student (13 and up)

-- A typed code or a link's token. A wrong code is counted and comes back as null: raising would undo the count. Ten wrong
-- codes a day close the codes only; the teacher's link (16 letters, not to be guessed) still opens.
create or replace function public.class_find(me uuid, p text) returns public.classes
language plpgsql volatile security definer set search_path = '' as $$
declare c public.classes;
begin
  select * into c from public.classes where closed_at is null and ((p ~ '^[0-9]{6}$' and code = p and code_until > now())
                                                                or (p ~ '^[A-Za-z0-9]{16}$' and token = p and token_until > now()));
  if found and not exists (select 1 from public.rank_blocks k where (k.blocker = me and k.blocked = c.teacher) or (k.blocker = c.teacher and k.blocked = me))
     and not exists (select 1 from public.class_people x where x.class = c.id and x.user_id = me and x.gone_by = 'teacher') then
    return c;
  end if;
  if p ~ '^[0-9]{6}$' then insert into public.class_tries (user_id) values (me); end if;
  return null;
end $$;

create or replace function public.class_preview(p text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare me uuid := public.fam_me(); c public.classes;
begin
  if p ~ '^[0-9]{6}$' and (select count(*) from public.class_tries where user_id = me and at > now() - interval '1 day') >= 10 then
    return jsonb_build_object('error', 'tries');
  end if;
  c := public.class_find(me, p);
  if c.id is null then return jsonb_build_object('error', 'code'); end if;
  return jsonb_build_object('name', c.name, 'teacher', c.by_name, 'mine', c.teacher = me,
    'full', public.class_count(c.teacher) >= public.class_seats(c.teacher));
end $$;

create or replace function public.class_join(p text, p_name text, p_age text, p_eu boolean default false, p_share boolean default false) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare me uuid := public.fam_me(); c public.classes; n text := public.class_clean(p_name, 24); old public.class_people;
begin
  if n is null then return jsonb_build_object('error', 'name'); end if;
  if p_age is null or p_age not in ('13-15', '16-17', '18+') then raise exception 'bad age' using errcode = '22023'; end if;
  if p ~ '^[0-9]{6}$' and (select count(*) from public.class_tries where user_id = me and at > now() - interval '1 day') >= 10 then
    return jsonb_build_object('error', 'tries');
  end if;
  c := public.class_find(me, p);
  if c.id is null then return jsonb_build_object('error', 'code'); end if;
  if c.teacher = me then return jsonb_build_object('error', 'own'); end if;
  perform 1 from public.class_teachers where user_id = c.teacher for update;
  if exists (select 1 from public.class_people where user_id = me and gone_at is null) then
    if exists (select 1 from public.class_people where user_id = me and gone_at is null and class = c.id) then
      return jsonb_build_object('state', public.class_state_of(me));   -- the first answer never arrived
    end if;
    return jsonb_build_object('error', 'already');
  end if;
  if public.class_count(c.teacher) >= public.class_seats(c.teacher) then return jsonb_build_object('error', 'full'); end if;
  select * into old from public.class_people where class = c.id and user_id = me;
  if found then
    update public.class_people set gone_at = null, gone_by = null, name = n, age_band = p_age, eu = coalesce(p_eu, false), share = coalesce(p_share, false)
      where class = c.id and who = old.who;
  else
    insert into public.class_people (class, who, user_id, name, age_band, eu, share)
      values (c.id, public.class_new_who(c.id), me, n, p_age, coalesce(p_eu, false), coalesce(p_share, false));
  end if;
  return jsonb_build_object('state', public.class_state_of(me));
end $$;

create or replace function public.class_new_who(cid uuid) returns text
language plpgsql volatile security definer set search_path = '' as $$
declare w text;
begin
  loop
    w := public.fam_rand(8, 'abcdefghijkmnpqrstuvwxyz23456789');
    exit when not exists (select 1 from public.class_people where class = cid and who = w);
  end loop;
  return w;
end $$;

-- What the student's phone knows (how far each portion is, "I'm ready", what was seen, what they hold by heart), all in one
-- call that can be sent again: {prog: [{id, n, ready}], seen: [ids], note: {...}, share}.
create or replace function public.class_study(p jsonb) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare me uuid := public.fam_me(); m public.class_people; o jsonb;
begin
  select x.* into m from public.class_people x join public.classes c on c.id = x.class and c.closed_at is null
    where x.user_id = me and x.gone_at is null;
  if not found then return public.class_state_of(me); end if;
  if jsonb_typeof(p -> 'share') = 'boolean' then
    m.share := (p ->> 'share')::boolean;
    update public.class_people set share = m.share, note = case when m.share then note end where class = m.class and who = m.who;
    if not m.share then update public.class_recordings set gone = true where class = m.class and who = m.who; end if;
  end if;
  if m.share and jsonb_typeof(p -> 'note') = 'object' and octet_length((p -> 'note')::text) <= 4000 then
    update public.class_people set note = p -> 'note', note_at = now() where class = m.class and who = m.who;
  end if;
  if jsonb_typeof(p -> 'prog') = 'array' then
    for o in select value from jsonb_array_elements(p -> 'prog') limit 4 loop
      update public.class_portions set prog = least(greatest((o ->> 'n')::int, prog), ayah_to - ayah_from + 1),
        ready = coalesce((o ->> 'ready')::boolean, ready)
        where class = m.class and who = m.who and id = o ->> 'id' and state = 'open';
    end loop;
  end if;
  if jsonb_typeof(p -> 'seen') = 'array' then
    update public.class_heard set seen_at = now() where class = m.class and who = m.who and seen_at is null and id in (select jsonb_array_elements_text(p -> 'seen'));
    update public.class_cheers set seen_at = now() where class = m.class and who = m.who and seen_at is null and id in (select jsonb_array_elements_text(p -> 'seen'));
  end if;
  return public.class_state_of(me);
end $$;

create or replace function public.class_leave() returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare me uuid := public.fam_me();
begin
  update public.class_recordings r set gone = true from public.class_people p
    where p.user_id = me and p.gone_at is null and r.class = p.class and r.user_id = me;
  update public.class_people set gone_at = now(), gone_by = 'student', note = null where user_id = me and gone_at is null;
  return public.class_state_of(me);
end $$;

create or replace function public.class_report(p_reason text) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare me uuid := public.fam_me(); c public.classes;
begin
  select x.* into c from public.classes x join public.class_people p on p.class = x.id where p.user_id = me order by p.gone_at desc nulls first limit 1;
  if not found then raise exception 'You are not in a class' using errcode = 'P0002'; end if;
  if (select count(*) from public.class_reports where by_user = me and at > now() - interval '1 day') >= 5 then return; end if;
  insert into public.class_reports (class, by_user, reason, class_name, teacher_name) values (c.id, me, p_reason, c.name, c.by_name);
end $$;

-- ---------------------------------------------------------------- recordings (a student 13+ → the teacher, 14 days)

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

create or replace function public.class_may_record(me uuid) returns public.class_people
language sql stable security definer set search_path = '' as $$
  select p.* from public.class_people p join public.classes c on c.id = p.class and c.closed_at is null
  where p.user_id = me and p.gone_at is null and p.share and (p.age_band <> '13-15' or not p.eu)
    and not exists (select 1 from public.class_paused(c.teacher) z where z.class = p.class and z.who = p.who);
$$;

-- Upload: own folder `{user id}/{class id}/…`, may record, ≤ 10 a day, the bucket under 250 MB (free plan: 1 GB of files,
-- shared with Family's recordings and the voice clips).
create or replace function public.class_can_upload(p_name text) returns boolean
language plpgsql stable security definer set search_path = '' as $$
declare me uuid := auth.uid(); m public.class_people;
begin
  if me is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then return false; end if;
  m := public.class_may_record(me);
  if m.class is null then return false; end if;
  if p_name !~ ('^' || me::text || '/' || m.class::text || '/[A-Za-z0-9_-]{8,64}\.(ogg|opus|webm|m4a)$') then return false; end if;
  if (select count(*) from public.class_recordings where user_id = me and created_at > now() - interval '1 day') >= 10 then return false; end if;
  return (select coalesce(sum((metadata ->> 'size')::bigint), 0) from storage.objects where bucket_id = 'class-recordings') < 250000000;
end $$;

-- Play: one's own file, or the class's teacher while the recording stands.
create or replace function public.class_can_read(p_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select split_part(p_name, '/', 1) = auth.uid()::text or exists (
    select 1 from public.class_recordings r join public.classes c on c.id = r.class
    where r.path = p_name and not r.gone and r.expires_at > now() and c.teacher = auth.uid() and c.closed_at is null);
$$;
-- Delete: one's own, or the teacher's phone clearing files whose time is over (a student may never open the app again).
create or replace function public.class_can_clear(p_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select split_part(p_name, '/', 1) = auth.uid()::text or exists (
    select 1 from public.class_recordings r join public.classes c on c.id = r.class
    where r.path = p_name and (r.gone or r.expires_at < now()) and c.teacher = auth.uid());
$$;

drop policy if exists "class recordings: upload own" on storage.objects;
drop policy if exists "class recordings: read" on storage.objects;
drop policy if exists "class recordings: delete own" on storage.objects;
create policy "class recordings: upload own" on storage.objects for insert to authenticated
  with check (bucket_id = 'class-recordings' and public.class_can_upload(name));
create policy "class recordings: read" on storage.objects for select to authenticated
  using (bucket_id = 'class-recordings' and (public.class_can_read(name) or public.class_can_clear(name)));
create policy "class recordings: delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'class-recordings' and public.class_can_clear(name));

create or replace function public.class_recording_add(p_path text, p_surah int, p_from int, p_to int, p_secs int, p_portion text default null) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare me uuid := public.fam_me(); m public.class_people := public.class_may_record(me); sz bigint;
begin
  if m.class is null then raise exception 'Recordings are off' using errcode = '42501'; end if;
  if p_path !~ ('^' || me::text || '/' || m.class::text || '/[A-Za-z0-9_-]{8,64}\.(ogg|opus|webm|m4a)$') then
    raise exception 'bad path' using errcode = '22023';
  end if;
  if exists (select 1 from public.class_recordings where path = p_path) then return public.class_state_of(me); end if;
  select coalesce((o.metadata ->> 'size')::bigint, 0) into sz from storage.objects o where o.bucket_id = 'class-recordings' and o.name = p_path;
  if not found then raise exception 'no such file' using errcode = '22023'; end if;
  if p_surah is null or p_surah not between 1 and 114 or p_from is null or p_to is null or p_from < 1 or p_to < p_from
     or p_to > public.ayah_count(p_surah) then
    raise exception 'bad ayat' using errcode = '22023';
  end if;
  insert into public.class_recordings (class, who, user_id, portion, surah, ayah_from, ayah_to, path, bytes, secs)
    values (m.class, m.who, me, p_portion, p_surah, p_from, p_to, p_path, sz, p_secs);
  update public.class_portions set ready = true where class = m.class and who = m.who and id = p_portion and state = 'open';
  return public.class_state_of(me);
end $$;

create or replace function public.class_recording_drop(p_id bigint) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare me uuid := public.fam_me(); r public.class_recordings;
begin
  update public.class_recordings set gone = true where id = p_id and user_id = me and not gone returning * into r;
  -- Sending it had said "ready to recite": nothing left to hear takes that back.
  update public.class_portions p set ready = false where p.class = r.class and p.who = r.who and p.id = r.portion and p.state = 'open'
    and not exists (select 1 from public.class_recordings x where x.class = p.class and x.who = p.who and x.portion = p.id and not x.gone);
  return public.class_state_of(me);
end $$;

-- Files whose time is over: the student's own and those sent to the caller's classes. The app deletes them, then says so.
create or replace function public.class_recordings_gone() returns text[]
language sql stable security definer set search_path = '' as $$
  select coalesce(array_agg(r.path), '{}') from (
    select r.path from public.class_recordings r left join public.classes c on c.id = r.class
    where (r.user_id = public.fam_me() or c.teacher = public.fam_me()) and (r.gone or r.expires_at < now()) limit 100) r;
$$;
create or replace function public.class_recordings_purged(p_paths text[]) returns int
language plpgsql volatile security definer set search_path = '' as $$
declare n int; me uuid := public.fam_me();
begin
  delete from public.class_recordings r where (r.gone or r.expires_at < now()) and r.path = any(p_paths)
    and (r.user_id = me or exists (select 1 from public.classes c where c.id = r.class and c.teacher = me))
    and not exists (select 1 from storage.objects o where o.bucket_id = 'class-recordings' and o.name = r.path);
  get diagnostics n = row_count;
  return n;
end $$;
-- Files without a row (an account deleted before its app removed them), for a sweep with the service key.
create or replace function public.class_orphan_files() returns table (name text, bytes bigint)
language sql stable security definer set search_path = '' as $$
  select o.name, (o.metadata ->> 'size')::bigint from storage.objects o
  where o.bucket_id = 'class-recordings' and not exists (select 1 from public.class_recordings r where r.path = o.name);
$$;

-- ---------------------------------------------------------------- the stores (called by supabase/functions/billing only)

create or replace function public.class_store_keep(uid uuid, p_store text, p_product text, p_seats int, p_ref text,
  p_expires timestamptz, p_renews boolean, p_state text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare other uuid;
begin
  select s.user_id into other from public.class_store s where s.ref = p_ref;
  if other is not null and other <> uid then raise exception 'This purchase belongs to another account'; end if;
  insert into public.class_store as s (ref, user_id, store, product, seats, expires_at, renews, state)
    values (p_ref, uid, p_store, p_product, p_seats, p_expires, coalesce(p_renews, false), coalesce(p_state, ''))
    on conflict (ref) do update set product = excluded.product, seats = excluded.seats, expires_at = excluded.expires_at,
      renews = excluded.renews, state = excluded.state, updated_at = now();
  return public.class_state_of(uid);
end $$;
create or replace function public.class_store_update(p_ref text, p_expires timestamptz, p_renews boolean, p_state text) returns uuid
language sql volatile security definer set search_path = '' as $$
  update public.class_store s set expires_at = p_expires, renews = coalesce(p_renews, false), state = coalesce(p_state, ''), updated_at = now()
  where s.ref = p_ref returning s.user_id;
$$;
-- The owner, in the SQL editor, once the store products are live: select class_selling(true);
create or replace function public.class_selling(p_on boolean) returns boolean
language sql volatile security definer set search_path = '' as $$
  update public.class_config set selling = p_on, selling_since = case when p_on then coalesce(selling_since, now()) else selling_since end returning selling;
$$;

-- ---------------------------------------------------------------- my data, tidying

create or replace function public.class_my_data() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare me uuid := public.fam_me();
begin
  return jsonb_build_object(
    'teaching', (select coalesce(jsonb_agg(jsonb_build_object('class', c.name, 'as', c.by_name, 'created_at', c.created_at, 'closed_at', c.closed_at,
        'students', (select coalesce(jsonb_agg(jsonb_build_object('name', p.name, 'joined', p.user_id is not null, 'since', p.joined_at, 'gone_at', p.gone_at,
            'portions', (select coalesce(jsonb_agg(to_jsonb(x) - 'class' - 'who' - 'id' order by x.created_at), '[]') from public.class_portions x where x.class = c.id and x.who = p.who),
            'heard', (select coalesce(jsonb_agg(to_jsonb(h) - 'class' - 'who' - 'id' order by h.at), '[]') from public.class_heard h where h.class = c.id and h.who = p.who))
          order by p.joined_at), '[]') from public.class_people p where p.class = c.id)) order by c.created_at), '[]') from public.classes c where c.teacher = me),
    'studying', (select coalesce(jsonb_agg(jsonb_build_object('class', c.name, 'teacher', c.by_name, 'name', p.name, 'age_band', p.age_band, 'share', p.share,
        'note', p.note, 'since', p.joined_at, 'gone_at', p.gone_at,
        'portions', (select coalesce(jsonb_agg(to_jsonb(x) - 'class' - 'who' - 'id' order by x.created_at), '[]') from public.class_portions x where x.class = c.id and x.who = p.who),
        'heard', (select coalesce(jsonb_agg(to_jsonb(h) - 'class' - 'who' - 'id' order by h.at), '[]') from public.class_heard h where h.class = c.id and h.who = p.who),
        'cheers', (select coalesce(jsonb_agg(jsonb_build_object('line', h.line, 'at', h.at) order by h.at), '[]') from public.class_cheers h where h.class = c.id and h.who = p.who))
      order by p.joined_at), '[]') from public.class_people p join public.classes c on c.id = p.class where p.user_id = me),
    'recordings', (select coalesce(jsonb_agg(jsonb_build_object('surah', surah, 'from', ayah_from, 'to', ayah_to, 'secs', secs, 'at', created_at)), '[]')
      from public.class_recordings where user_id = me and not gone),
    'purchases', (select coalesce(jsonb_agg(jsonb_build_object('store', store, 'product', product, 'expires_at', expires_at, 'state', state)), '[]')
      from public.class_store where user_id = me));
end $$;

-- ---------------------------------------------------------------- notices with the app closed

-- What came for someone since a moment, as kinds only (never a name, an ayah or a mark):
--   portion   the teacher set something new          answer   the teacher answered a recording
--   rec       recordings wait for this teacher (one kind however many)
-- Real push, when the app has it, sends the same kinds from here.
create or replace function public.class_news(u uuid, since timestamptz) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(k), '[]'::jsonb) from (
    select 'portion' as k where exists (select 1 from public.class_people p join public.classes c on c.id = p.class and c.closed_at is null
      join public.class_portions x on x.class = p.class and x.who = p.who
      where p.user_id = u and p.gone_at is null and x.state = 'open' and not x.ready and x.created_at > since)
    union all
    select 'answer' where exists (select 1 from public.class_people p join public.classes c on c.id = p.class and c.closed_at is null
      join public.class_heard h on h.class = p.class and h.who = p.who
      where p.user_id = u and p.gone_at is null and h.recording is not null and h.seen_at is null and h.made_at > since)
    union all
    select 'rec' where exists (select 1 from public.classes c join public.class_recordings r on r.class = c.id
      join public.class_people p on p.class = r.class and p.who = r.who and p.gone_at is null and p.share
      where c.teacher = u and c.closed_at is null and not r.gone and r.expires_at > now() and r.created_at > since and public.class_waits(r))
  ) n;
$$;

-- Whether someone teaches an open class or studies in one: nobody else has notices, and their keys stop answering.
create or replace function public.class_has(u uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.classes c where c.teacher = u and c.closed_at is null)
    or exists (select 1 from public.class_people p join public.classes c on c.id = p.class and c.closed_at is null where p.user_id = u and p.gone_at is null);
$$;

-- A key for this phone (null without a class). The one it had goes; an account keeps the newest 4.
create or replace function public.class_notice_key(p_old text default null) returns text
language plpgsql volatile security definer set search_path = '' as $$
declare me uuid := public.fam_me(); k text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
begin
  delete from public.class_notice_keys where user_id = me and (hash = encode(sha256(coalesce(p_old, '')::bytea), 'hex')
    or hash in (select x.hash from public.class_notice_keys x where x.user_id = me order by x.made_at desc, x.hash offset 3));
  if not public.class_has(me) then return null; end if;
  insert into public.class_notice_keys (hash, user_id) values (encode(sha256(k::bytea), 'hex'), me);
  return k;
end $$;

-- Asked by the phone every two hours by day, signed in or not: null = the key is no longer good (left the class, signed
-- out, older than 120 days) and the phone stops asking; else the kinds that came since `p_since` (ms, the last answer's `now`).
create or replace function public.class_notice(p_key text, p_since bigint default null) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('now', floor(extract(epoch from now()) * 1000)::bigint,
    'new', case when p_since is null then '[]'::jsonb else public.class_news(k.user_id, greatest(now() - interval '7 days', to_timestamp(p_since / 1000.0))) end)
  from public.class_notice_keys k where k.hash = encode(sha256(p_key::bytea), 'hex') and k.made_at > now() - interval '120 days' and public.class_has(k.user_id);
$$;

-- Notices switched off, or signed out: the key itself is what may end it.
create or replace function public.class_notice_off(p_key text) returns void
language sql volatile security definer set search_path = '' as $$
  delete from public.class_notice_keys where hash = encode(sha256(p_key::bytea), 'hex');
$$;

-- Nightly: people gone and classes closed over 30 days, old cheers, tries, answered reports' names stay for the owner.
create or replace function public.class_tidy() returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare a int; b int; d int;
begin
  update public.class_recordings r set gone = true where not r.gone and (r.expires_at < now()
    or not exists (select 1 from public.class_people p where p.class = r.class and p.who = r.who and p.gone_at is null));
  get diagnostics a = row_count;
  delete from public.classes where closed_at < now() - interval '31 days';
  get diagnostics b = row_count;
  delete from public.class_people p where p.gone_at < now() - interval '31 days';
  get diagnostics d = row_count;
  delete from public.class_cheers where at < now() - interval '90 days';
  delete from public.class_portions where state <> 'open' and ended_at < now() - interval '400 days';
  delete from public.class_tries where at < now() - interval '2 days';
  delete from public.class_reports where at < now() - interval '400 days';
  delete from public.class_notice_keys where made_at < now() - interval '120 days' or not public.class_has(user_id);
  return jsonb_build_object('recordings', a, 'classes', b, 'people', d);
end $$;

-- How the free month goes, for the owner in the SQL editor: a line a teacher, no student names.
create or replace view public.class_use with (security_invoker = true) as
  select t.user_id as teacher, public.fam_name(t.user_id) as name, t.first_at::date as since,
    count(distinct p.who) filter (where p.gone_at is null and p.user_id is null) as kept,
    count(distinct p.who) filter (where p.gone_at is null and p.user_id is not null) as joined,
    (select count(*) from public.class_heard h join public.classes x on x.id = h.class where x.teacher = t.user_id and h.at > now() - interval '7 days') as heard_7d,
    (select count(distinct h.at::date) from public.class_heard h join public.classes x on x.id = h.class where x.teacher = t.user_id and h.at > now() - interval '28 days') as teaching_days_28d,
    (select max(h.at)::date from public.class_heard h join public.classes x on x.id = h.class where x.teacher = t.user_id) as last_heard,
    (select max(s.expires_at)::date from public.class_store s where s.user_id = t.user_id) as paid_until
  from public.class_teachers t left join public.classes c on c.teacher = t.user_id and c.closed_at is null
    left join public.class_people p on p.class = c.id group by t.user_id, t.first_at order by t.first_at;
revoke all on public.class_use from public, anon, authenticated;

-- ---------------------------------------------------------------- grants

do $$
declare f text; r regprocedure;
begin
  -- closed by default, then open what the app calls
  for r in select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'public' and p.proname like 'class\_%' loop
    execute format('revoke all on function %s from public, anon, authenticated', r);
  end loop;
  foreach f in array array[
    'class_state()', 'class_create(text, text, boolean)', 'class_invite(uuid, boolean)', 'class_rename(uuid, text, text)', 'class_close(uuid)',
    'class_reopen(uuid)', 'class_apply(uuid, jsonb)', 'class_roster(uuid)', 'class_history(uuid, text, timestamptz)', 'class_link(uuid, text, text)',
    'class_preview(text)', 'class_join(text, text, text, boolean, boolean)', 'class_study(jsonb)', 'class_leave()', 'class_report(text)',
    'class_can_upload(text)', 'class_can_read(text)', 'class_can_clear(text)',
    'class_recording_add(text, integer, integer, integer, integer, text)', 'class_recording_drop(bigint)', 'class_recordings_gone()',
    'class_recordings_purged(text[])', 'class_my_data()', 'class_notice_key(text)'] loop
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
  foreach f in array array['class_notice(text, bigint)', 'class_notice_off(text)'] loop
    execute format('grant execute on function public.%s to anon, authenticated', f);
  end loop;
  foreach f in array array['class_store_keep(uuid, text, text, integer, text, timestamptz, boolean, text)',
    'class_store_update(text, timestamptz, boolean, text)', 'class_selling(boolean)', 'class_orphan_files()'] loop
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
end $$;

do $$
begin
  begin
    create extension if not exists pg_cron;
  exception when others then
    return;   -- the local test database has none
  end;
  perform cron.schedule('class-tidy', '58 2 * * *', 'select public.class_tidy()');
end $$;
