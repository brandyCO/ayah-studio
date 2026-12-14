-- Devoted, the optional paid plan (owner decisions 10 + 13 Dec 2026; docs/devoted.md).
-- What a user has is decided here and only here. The phone never writes it: the billing Edge Function
-- (supabase/functions/billing) checks each store purchase with Google Play / Apple and records it with
-- devoted_keep() as the service role; the app reads it back with my_devoted().
--   devoted_subs            one row per store subscription (Play purchase token / Apple original transaction),
--                           tied to the account it was bought for (the store carries our account id with it)
--   devoted_families        a family plan's code, one per paying owner
--   devoted_family_members  up to 6 people in all (owner included), each with what they share on the family
--                           hifz board (pages memorised, streak days) and nothing more
-- No table access for the app: only the functions below. Everything goes with the account (on delete cascade).

create table if not exists public.devoted_subs (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  store text not null check (store in ('play', 'apple', 'gift')),
  product text not null check (char_length(product) <= 80),
  plan text not null check (plan in ('month', 'year', 'family')),
  ref text not null unique check (char_length(ref) <= 200),  -- sha-256 of the purchase token / original transaction id
  expires_at timestamptz not null,
  trial boolean not null default false,
  renews boolean not null default true,
  state text not null default 'active' check (char_length(state) <= 40),
  updated_at timestamptz not null default now()
);
create index if not exists devoted_subs_user on public.devoted_subs (user_id, expires_at desc);

create table if not exists public.devoted_families (
  owner uuid primary key references auth.users (id) on delete cascade,
  code text not null unique check (code ~ '^[A-Z2-9]{8}$'),
  created_at timestamptz not null default now()
);
create table if not exists public.devoted_family_members (
  user_id uuid primary key references auth.users (id) on delete cascade,
  owner uuid not null references public.devoted_families (owner) on delete cascade,
  name text not null default '' check (char_length(name) <= 40),
  pages int not null default 0 check (pages between 0 and 604),
  streak int not null default 0 check (streak between 0 and 100000),
  joined_at timestamptz not null default now()
);
create index if not exists devoted_family_members_owner on public.devoted_family_members (owner);

alter table public.devoted_subs enable row level security;
alter table public.devoted_families enable row level security;
alter table public.devoted_family_members enable row level security;
revoke all on public.devoted_subs, public.devoted_families, public.devoted_family_members from public, anon, authenticated;

-- A user's own subscription that is on now (the one ending last), else null.
create or replace function public.devoted_own(uid uuid) returns public.devoted_subs
language sql stable security definer set search_path = '' as $$
  select s.* from public.devoted_subs s
  where s.user_id = uid and s.expires_at > now() and s.state not in ('revoked', 'refunded')
  order by s.expires_at desc limit 1;
$$;

-- What the account has now, as the app keeps it (data/devoted.ts `Devoted`, times in ms).
create or replace function public.devoted_state(uid uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  s public.devoted_subs;
  fo uuid;
begin
  s := public.devoted_own(uid);
  if s.id is not null then
    return jsonb_build_object('on', true, 'plan', s.plan, 'until', (extract(epoch from s.expires_at) * 1000)::bigint,
      'trial', s.trial, 'renews', s.renews, 'member', false, 'via', s.store);
  end if;
  -- a member of a family whose owner pays for a family plan now
  select m.owner into fo from public.devoted_family_members m where m.user_id = uid and m.owner <> uid;
  if fo is not null then
    s := public.devoted_own(fo);
    if s.id is not null and s.plan = 'family' then
      return jsonb_build_object('on', true, 'plan', 'family', 'until', (extract(epoch from s.expires_at) * 1000)::bigint,
        'trial', s.trial, 'renews', s.renews, 'member', true, 'via', 'family');
    end if;
  end if;
  return jsonb_build_object('on', false, 'plan', null, 'until', 0, 'trial', false, 'renews', false, 'member', false, 'via', null);
end $$;
revoke all on function public.devoted_own(uuid), public.devoted_state(uuid) from public, anon, authenticated;

create or replace function public.my_devoted() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  return public.devoted_state(auth.uid());
end $$;
revoke all on function public.my_devoted() from public, anon;
grant execute on function public.my_devoted() to authenticated;

-- Records a purchase the billing function has checked with the store (service role only). A purchase already kept for
-- another account is refused (a token passed around unlocks nobody else). A family plan gets its code.
create or replace function public.devoted_keep(uid uuid, p_store text, p_product text, p_plan text, p_ref text,
  p_expires timestamptz, p_trial boolean, p_renews boolean, p_state text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  other uuid;
  c text;
begin
  select s.user_id into other from public.devoted_subs s where s.ref = p_ref;
  if other is not null and other <> uid then raise exception 'This purchase belongs to another account'; end if;
  insert into public.devoted_subs as s (user_id, store, product, plan, ref, expires_at, trial, renews, state, updated_at)
  values (uid, p_store, p_product, p_plan, p_ref, p_expires, p_trial, p_renews, p_state, now())
  on conflict (ref) do update set product = excluded.product, plan = excluded.plan, expires_at = excluded.expires_at,
    trial = excluded.trial, renews = excluded.renews, state = excluded.state, updated_at = now();
  if p_plan = 'family' and not exists (select 1 from public.devoted_families f where f.owner = uid) then
    -- an owner who was in someone else's family moves to their own
    delete from public.devoted_family_members m where m.user_id = uid;
    loop
      c := (select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 1 + floor(random() * 32)::int, 1), '') from generate_series(1, 8));
      exit when not exists (select 1 from public.devoted_families f where f.code = c);
    end loop;
    insert into public.devoted_families (owner, code) values (uid, c);
    insert into public.devoted_family_members (user_id, owner, name)
      values (uid, uid, coalesce((select left(p.name, 40) from public.profiles p where p.id = uid), ''));
  end if;
  return public.devoted_state(uid);
end $$;
-- The store says a subscription changed (renewed, cancelled, refunded): by its ref, whoever owns it.
create or replace function public.devoted_update(p_ref text, p_expires timestamptz, p_renews boolean, p_state text) returns uuid
language sql security definer set search_path = '' as $$
  update public.devoted_subs s set expires_at = p_expires, renews = p_renews, state = p_state, trial = false, updated_at = now()
  where s.ref = p_ref returning s.user_id;
$$;
revoke all on function public.devoted_keep(uuid, text, text, text, text, timestamptz, boolean, boolean, text),
  public.devoted_update(text, timestamptz, boolean, text) from public, anon, authenticated;
grant execute on function public.devoted_keep(uuid, text, text, text, text, timestamptz, boolean, boolean, text),
  public.devoted_update(text, timestamptz, boolean, text) to service_role;

-- The caller's family (as owner or member) with its hifz board, or null.
create or replace function public.devoted_family() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  fo uuid;
begin
  if uid is null then raise exception 'Sign in first'; end if;
  select m.owner into fo from public.devoted_family_members m where m.user_id = uid;
  if fo is null then return null; end if;
  return jsonb_build_object(
    'code', case when fo = uid then (select f.code from public.devoted_families f where f.owner = fo) else '' end,
    'owner', fo = uid, 'max', 6,
    'members', (select coalesce(jsonb_agg(jsonb_build_object('id', m.user_id, 'name', m.name, 'owner', m.user_id = fo,
      'me', m.user_id = uid, 'pages', m.pages, 'streak', m.streak) order by m.user_id <> fo, m.joined_at), '[]'::jsonb)
      from public.devoted_family_members m where m.owner = fo));
end $$;

-- Joins a family with its code: the owner must hold a family plan now, 6 people at most, one family at a time.
create or replace function public.devoted_family_join(join_code text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  fo uuid;
  s public.devoted_subs;
begin
  if uid is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then raise exception 'Sign in first'; end if;
  select f.owner into fo from public.devoted_families f where f.code = upper(trim(join_code));
  if fo is null then raise exception 'No family has this code'; end if;
  if fo = uid then return; end if;
  s := public.devoted_own(fo);
  if s.id is null or s.plan <> 'family' then raise exception 'This family plan is not active'; end if;
  if exists (select 1 from public.devoted_family_members m where m.user_id = uid) then
    if exists (select 1 from public.devoted_family_members m where m.user_id = uid and m.owner = fo) then return; end if;
    raise exception 'Leave your other family first';
  end if;
  perform 1 from public.devoted_families f where f.owner = fo for update; -- one join at a time per family
  if (select count(*) from public.devoted_family_members m where m.owner = fo) >= 6 then raise exception 'This family is full'; end if;
  insert into public.devoted_family_members (user_id, owner, name)
    values (uid, fo, coalesce((select left(p.name, 40) from public.profiles p where p.id = uid), ''));
end $$;

create or replace function public.devoted_family_leave() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  delete from public.devoted_family_members m where m.user_id = auth.uid() and m.owner <> auth.uid();
end $$;

create or replace function public.devoted_family_remove(member uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  delete from public.devoted_family_members m where m.user_id = member and m.owner = auth.uid() and member <> auth.uid();
end $$;

-- What the caller shows the family on the board.
create or replace function public.devoted_family_report(p_pages int, p_streak int) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  update public.devoted_family_members m set pages = least(604, greatest(0, p_pages)),
    streak = least(100000, greatest(0, p_streak)) where m.user_id = auth.uid();
end $$;

revoke all on function public.devoted_family(), public.devoted_family_join(text), public.devoted_family_leave(),
  public.devoted_family_remove(uuid), public.devoted_family_report(int, int) from public, anon;
grant execute on function public.devoted_family(), public.devoted_family_join(text), public.devoted_family_leave(),
  public.devoted_family_remove(uuid), public.devoted_family_report(int, int) to authenticated;
