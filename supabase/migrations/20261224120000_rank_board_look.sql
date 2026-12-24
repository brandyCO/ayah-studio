-- The board as a shop window (Ranks selling design, Marwan 24 Dec "Okay"): each row carries, besides what it had,
--   streak  the flame streak, only when the player shows it on their profile (show bit 2) or it is their own row
--           (never for a private or blocked player: those faces carry neither field);
--   fresh   true for 7 days after the player changed their character, avatar, frame or room (a small "new" mark).
-- No new reads: both come from the row itself. look_at is stamped by a trigger, so the rank_set_* functions stay as they are.
-- Nothing about reading now is added (the green dot stays off boards: worship stays private).

alter table public.rank_players add column if not exists look_at timestamptz;

create or replace function public.rank_look_stamp() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.look_at := now();
  return new;
end $$;
drop trigger if exists rank_look_stamp on public.rank_players;
-- Only a real change: the app sends the same figure again on sign-in and on profile saves.
create trigger rank_look_stamp before update of figure, avatar, frame, room on public.rank_players
  for each row when (old.figure is distinct from new.figure or old.avatar is distinct from new.avatar
    or old.frame is distinct from new.frame or old.room is distinct from new.room)
  execute function public.rank_look_stamp();

-- The face: + streak (when shown), + fresh.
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
      'streak', case when p.show & 2 = 2 or p.user_id = me then p.streak else null end,
      'fresh', coalesce(p.look_at > now() - interval '7 days', false))
      from (select coalesce((public.devoted_state(p.user_id)->>'on')::boolean, false) as on) d) end;
$$;
