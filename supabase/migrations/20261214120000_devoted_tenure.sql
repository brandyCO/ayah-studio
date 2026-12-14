-- How long someone has been Devoted (Marwan 2026-12-14: the crest grows at 3, 6 and 12 months, like a member's years):
-- each kept purchase remembers when it was first kept; a member counts from the first one of their account (a family
-- member from joining the family), while Devoted is on. Others see it on the boards (rank_face.dvm, whole months).

alter table public.devoted_subs add column if not exists started_at timestamptz not null default now();
alter table public.devoted_family_members add column if not exists joined_at timestamptz not null default now();

create or replace function public.devoted_months(uid uuid) returns int
language plpgsql stable security definer set search_path = '' as $$
declare
  st jsonb := public.devoted_state(uid);
  since timestamptz;
begin
  if not coalesce((st->>'on')::boolean, false) then return 0; end if;
  if coalesce((st->>'member')::boolean, false) then
    select m.joined_at into since from public.devoted_family_members m where m.user_id = uid;
  else
    select min(s.started_at) into since from public.devoted_subs s where s.user_id = uid and s.state not in ('revoked', 'refunded');
  end if;
  return greatest(0, floor(extract(epoch from now() - coalesce(since, now())) / (30.44 * 86400)))::int;
end $$;
revoke all on function public.devoted_months(uuid) from public, anon, authenticated;

-- The account's own state + its months, for the crest it wears.
create or replace function public.my_devoted() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  return public.devoted_state(auth.uid()) || jsonb_build_object('months', public.devoted_months(auth.uid()));
end $$;
revoke all on function public.my_devoted() from public, anon;
grant execute on function public.my_devoted() to authenticated;

-- The face: + dvm, the member's whole months (0 when Devoted is off).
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
      'persona', case when public.rank_devoted_persona(p.persona) and not d.on then 'calm' else p.persona end, 'dv', d.on, 'dvm', case when d.on then public.devoted_months(p.user_id) else 0 end)
      from (select coalesce((public.devoted_state(p.user_id)->>'on')::boolean, false) as on) d) end;
$$;
