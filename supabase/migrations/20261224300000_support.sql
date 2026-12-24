-- Support Monaya: a one-time purchase that keeps the app free and without ads for everyone (Devoted thread, Marwan
-- 2026-12-24 "Then do it"). It buys nothing inside the app: no Light, no lanterns, no advantage, nothing in worship.
-- The supporter gets one quiet thing others can see: the "Monaya supporter" mark on their profile and board row
-- (rank_face.sp). It can be bought again (consumable in the stores); one mark, never tiers by amount.
-- The phone never writes this: the billing Edge Function checks each purchase with Google Play / Apple and records it
-- with support_keep() as the service role; the app reads it back with my_support().

create table if not exists public.support_purchases (
  ref text primary key check (char_length(ref) <= 200),        -- sha-256 of the Play token / Apple transaction id
  user_id uuid not null references auth.users (id) on delete cascade,
  store text not null check (store in ('play', 'apple')),
  product text not null check (product ~ '^support[._][a-z0-9_]{1,20}$'),
  refunded boolean not null default false,
  at timestamptz not null default now()
);
create index if not exists support_purchases_user on public.support_purchases (user_id, at);
alter table public.support_purchases enable row level security;
revoke all on public.support_purchases from public, anon, authenticated;

-- What the account has: { on, since (ms), times }.
create or replace function public.support_state(uid uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('on', count(*) > 0, 'since', (extract(epoch from min(at)) * 1000)::bigint, 'times', count(*))
  from public.support_purchases where user_id = uid and not refunded;
$$;
revoke all on function public.support_state(uuid) from public, anon, authenticated;

create or replace function public.my_support() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sign in first' using errcode = '42501'; end if;
  return public.support_state(auth.uid());
end $$;
revoke all on function public.my_support() from public, anon;
grant execute on function public.my_support() to authenticated;

-- The billing function, after the store said the purchase is real and made for this account.
create or replace function public.support_keep(uid uuid, p_store text, p_product text, p_ref text) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.support_purchases (ref, user_id, store, product) values (p_ref, uid, p_store, p_product)
  on conflict (ref) do nothing;
  if exists (select 1 from public.support_purchases where ref = p_ref and user_id <> uid) then
    raise exception 'This purchase belongs to another account' using errcode = '42501';
  end if;
  return public.support_state(uid);
end $$;
revoke all on function public.support_keep(uuid, text, text, text) from public, anon, authenticated;
grant execute on function public.support_keep(uuid, text, text, text) to service_role;

-- A refund or a voided purchase (store notification or by hand): the mark goes when nothing paid is left.
create or replace function public.support_refund(p_ref text) returns void
language sql security definer set search_path = '' as $$
  update public.support_purchases set refunded = true where ref = p_ref;
$$;
revoke all on function public.support_refund(text) from public, anon, authenticated;
grant execute on function public.support_refund(text) to service_role;

create or replace function public.support_on(uid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.support_purchases where user_id = uid and not refunded);
$$;
revoke all on function public.support_on(uuid) from public, anon, authenticated;

-- rank_face as in 20261224120000_rank_board_look.sql (frames thread: flame, fresh), plus 'sp' (shown like the rest of a public face; hidden when private
-- or blocked).
create or replace function public.rank_face(p public.rank_players, me uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select case
    when p.user_id <> me and exists (select 1 from public.rank_blocks b where b.blocker = me and b.blocked = p.user_id)
      then jsonb_build_object('name', null, 'private', false, 'blocked', true, 'avatar', null, 'frame', 0, 'figure', null, 'room', null,
        'tier', p.tier, 'me', false, 'pid', p.pid, 'xp', null, 'lamp', 0, 'flag', null, 'fx', 0, 'persona', 'calm')
    when p.private and p.user_id <> me
      then jsonb_build_object('name', null, 'private', true, 'avatar', null, 'frame', 0, 'figure', null, 'room', null, 'tier', p.tier, 'me', false, 'pid', null, 'xp', null, 'lamp', 0, 'flag', null, 'fx', 0, 'persona', 'calm')
    else (select jsonb_build_object('name', p.name, 'avatar', p.avatar, 'frame', p.frame, 'figure', p.figure, 'room', p.room, 'tier', p.tier,
      'me', p.user_id = me, 'pid', p.pid, 'xp', p.total, 'lamp', p.lamp, 'flag', p.flag, 'fx', p.fx,
      'persona', case when public.rank_devoted_persona(p.persona) and not d.on then 'calm' else p.persona end, 'dv', d.on, 'dvm', case when d.on then public.devoted_months(p.user_id) else 0 end,
      'flame', case when p.show & 2 = 2 or p.user_id = me then p.streak else null end,
      'fresh', coalesce(p.look_at > now() - interval '7 days', false),
      'sp', public.support_on(p.user_id))
      from (select coalesce((public.devoted_state(p.user_id)->>'on')::boolean, false) as on) d) end;
$$;
