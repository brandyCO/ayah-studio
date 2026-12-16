-- Recitation tagging page (owner 2026-12-16): people tag learner clips (Tarteel tlog, CC BY 4.0) from a public page with a
-- name + invite code, no account. Nobody reads or writes the tables directly; everything goes through the functions below.
-- The first code passed to tag_claim_admin() becomes the owner's code (makes invites, reads every tag).
create table public.tag_invites (
  code text primary key,
  name text not null,
  admin boolean not null default false,
  trial int[],
  created_at timestamptz not null default now()
);
create table public.tag_labels (
  clip int not null,
  code text not null references public.tag_invites (code) on delete cascade,
  label jsonb not null,
  at timestamptz not null default now(),
  primary key (clip, code)
);
alter table public.tag_invites enable row level security;
alter table public.tag_labels enable row level security;
revoke all on public.tag_invites, public.tag_labels from anon, authenticated;

create or replace function public.tag_who(p_code text) returns public.tag_invites
language sql stable security definer set search_path = public as $$
  select * from tag_invites where code = upper(trim(p_code))
$$;
revoke execute on function public.tag_who(text) from public, anon, authenticated;

create or replace function public.tag_claim_admin(p_code text, p_name text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from tag_invites where admin) then return false; end if;
  if length(p_code) < 16 then raise exception 'Code too short' using errcode = '22023'; end if;
  insert into tag_invites (code, name, admin) values (upper(trim(p_code)), left(p_name, 40), true);
  return true;
end $$;

create or replace function public.tag_hello(p_code text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare w tag_invites;
begin
  w := tag_who(p_code);
  if w.code is null then raise exception 'Unknown invite code' using errcode = '28000'; end if;
  return jsonb_build_object('name', w.name, 'admin', w.admin, 'n', (select count(*) from tag_labels where code = w.code));
end $$;

create or replace function public.tag_invite(p_code text, p_name text) returns text
language plpgsql security definer set search_path = public as $$
declare w tag_invites; c text;
begin
  w := tag_who(p_code);
  if w.code is null or not w.admin then raise exception 'Not allowed' using errcode = '42501'; end if;
  if coalesce(length(trim(p_name)), 0) = 0 then raise exception 'Name needed' using errcode = '22023'; end if;
  c := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
  insert into tag_invites (code, name) values (c, left(trim(p_name), 40));
  return c;
end $$;

create or replace function public.tag_save(p_code text, p_clip int, p_label jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare w tag_invites;
begin
  w := tag_who(p_code);
  if w.code is null then raise exception 'Unknown invite code' using errcode = '28000'; end if;
  if p_clip < 0 or p_clip > 100000 or jsonb_typeof(p_label) <> 'object' or octet_length(p_label::text) > 6000
     or not (p_label->>'v' in ('ok', 'bad', 'unsure')) then
    raise exception 'Bad label' using errcode = '22023';
  end if;
  if (select count(*) from tag_labels where code = w.code and at > now() - interval '1 day') >= 3000 then
    raise exception 'Too many today' using errcode = '54000';
  end if;
  insert into tag_labels (clip, code, label) values (p_clip, w.code, p_label)
  on conflict (clip, code) do update set label = excluded.label, at = now();
end $$;

-- the caller's own tags (to carry on where they stopped)
create or replace function public.tag_mine(p_code text) returns table (clip int, label jsonb)
language plpgsql stable security definer set search_path = public as $$
declare w tag_invites;
begin
  w := tag_who(p_code);
  if w.code is null then raise exception 'Unknown invite code' using errcode = '28000'; end if;
  return query select l.clip, l.label from tag_labels l where l.code = w.code;
end $$;

-- clips the owner has tagged (ids only, never the owner's answers), so others skip them
create or replace function public.tag_done(p_code text) returns int[]
language plpgsql stable security definer set search_path = public as $$
begin
  if (tag_who(p_code)).code is null then raise exception 'Unknown invite code' using errcode = '28000'; end if;
  return (select coalesce(array_agg(l.clip), '{}') from tag_labels l join tag_invites i on i.code = l.code where i.admin);
end $$;

-- the check round: 30 clips the owner judged (15 with a mistake, 15 correct), fixed per tagger at first ask
create or replace function public.tag_trial(p_code text) returns int[]
language plpgsql security definer set search_path = public as $$
declare w tag_invites; t int[];
begin
  w := tag_who(p_code);
  if w.code is null then raise exception 'Unknown invite code' using errcode = '28000'; end if;
  if w.admin then return '{}'; end if;
  if w.trial is not null then return w.trial; end if;
  select array_agg(clip order by clip) into t from (
    (select l.clip from tag_labels l join tag_invites i on i.code = l.code where i.admin and l.label->>'v' = 'bad' order by l.clip limit 15)
    union all
    (select l.clip from tag_labels l join tag_invites i on i.code = l.code where i.admin and l.label->>'v' = 'ok' order by l.clip limit 15)) x;
  update tag_invites set trial = t where code = w.code;
  return t;
end $$;

create or replace function public.tag_agrees(a jsonb, g jsonb) returns boolean
language sql immutable set search_path = public as $$
  select a is not null and g is not null and a->>'v' <> 'unsure' and a->>'v' = g->>'v' and (a->>'v' = 'ok' or (
    with x as (select jsonb_array_elements_text(coalesce(a->'words', '[]')) w),
         y as (select jsonb_array_elements_text(coalesce(g->'words', '[]')) w)
    select coalesce((select count(*) from x where w in (select w from y))::float
           / nullif((select count(*) from (select w from x union select w from y) u), 0), 0) >= 0.5))
$$;

-- how the caller did on the check round (only once every trial clip is tagged)
create or replace function public.tag_check(p_code text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare w tag_invites; n int; k int; left_ int;
begin
  w := tag_who(p_code);
  if w.code is null then raise exception 'Unknown invite code' using errcode = '28000'; end if;
  if w.admin or w.trial is null then return null; end if;
  select count(*) into left_ from unnest(w.trial) c where not exists (select 1 from tag_labels where code = w.code and clip = c);
  if left_ > 0 then return jsonb_build_object('left', left_); end if;
  select count(*), count(*) filter (where tag_agrees(m.label, g.label)) into n, k
  from unnest(w.trial) c
  join tag_labels m on m.code = w.code and m.clip = c
  join tag_labels g on g.clip = c and g.code = (select code from tag_invites where admin);
  return jsonb_build_object('n', n, 'agree', k, 'pass', n > 0 and k::float / n >= 0.75);
end $$;

-- owner only: every tag with who made it, and every invite
create or replace function public.tag_all(p_code text) returns table (clip int, name text, code text, admin boolean, label jsonb, at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not coalesce((tag_who(p_code)).admin, false) then raise exception 'Not allowed' using errcode = '42501'; end if;
  return query select l.clip, i.name, i.code, i.admin, l.label, l.at from tag_labels l join tag_invites i on i.code = l.code;
end $$;
create or replace function public.tag_people(p_code text) returns table (code text, name text, admin boolean, trial int[], n bigint)
language plpgsql stable security definer set search_path = public as $$
begin
  if not coalesce((tag_who(p_code)).admin, false) then raise exception 'Not allowed' using errcode = '42501'; end if;
  return query select i.code, i.name, i.admin, i.trial, (select count(*) from tag_labels l where l.code = i.code) from tag_invites i;
end $$;

revoke execute on function public.tag_agrees(jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.tag_claim_admin(text, text), public.tag_hello(text), public.tag_invite(text, text),
  public.tag_save(text, int, jsonb), public.tag_mine(text), public.tag_done(text), public.tag_trial(text), public.tag_check(text),
  public.tag_all(text), public.tag_people(text) to anon, authenticated;
