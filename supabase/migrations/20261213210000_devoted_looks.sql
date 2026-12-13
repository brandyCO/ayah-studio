-- Devoted monthly looks and personalities (owner approval 2026-12-13, plan "Devoted: monthly outfits and extra
-- personalities"). A Devoted member claims the month's set (outfit, held thing, background) while Devoted is on;
-- claimed pieces are kept for good, also after Devoted ends. Only claimed pieces can be worn on the boards. The
-- character's personality is kept on the player so friends see it; a Devoted personality shows as Calm once Devoted
-- has ended (the choice is kept and comes back with Devoted).

-- The sets, by Hijri month (src/ui/figure.ts DEVOTED_SETS). Code positions: outfit 9, hold 12, bg 14 (base 36);
-- outfits from 36 carry their high part in the face digit (position 1): face % 3 + 3 * (outfit / 36).
create table if not exists public.devoted_looks (
  piece text primary key,
  month int not null check (month between 1 and 12)
);
insert into public.devoted_looks (piece, month) values
  ('outfit:28', 7), ('hold:21', 7), ('bg:15', 7),
  ('outfit:29', 8), ('hold:22', 8), ('bg:16', 8),
  ('outfit:30', 9), ('hold:23', 9), ('bg:17', 9),
  ('outfit:31', 10), ('hold:24', 10), ('bg:18', 10),
  ('outfit:32', 11), ('hold:25', 11), ('bg:19', 11),
  ('outfit:33', 12), ('hold:26', 12), ('bg:20', 12),
  ('outfit:34', 1), ('hold:27', 1), ('bg:21', 1),
  ('outfit:35', 2), ('hold:28', 2), ('bg:22', 2),
  ('outfit:36', 3), ('hold:29', 3), ('bg:23', 3),
  ('outfit:37', 4), ('hold:30', 4), ('bg:24', 4),
  ('outfit:38', 5), ('hold:31', 5), ('bg:25', 5),
  ('outfit:39', 6), ('hold:32', 6), ('bg:26', 6)
on conflict (piece) do update set month = excluded.month;

create table if not exists public.devoted_pieces (
  user_id uuid not null references auth.users (id) on delete cascade,
  piece text not null references public.devoted_looks (piece),
  claimed_at timestamptz not null default now(),
  primary key (user_id, piece)
);
alter table public.devoted_looks enable row level security;
alter table public.devoted_pieces enable row level security;
revoke all on public.devoted_looks, public.devoted_pieces from public, anon, authenticated;

/** Claims a month's set: only while Devoted is on (own or family). Returns the pieces now kept. */
create or replace function public.devoted_claim_set(p_month int) returns text[]
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'Sign in first' using errcode = '42501'; end if;
  if not coalesce((public.devoted_state(me)->>'on')::boolean, false) then raise exception 'Devoted is not on' using errcode = '42501'; end if;
  if not exists (select 1 from public.devoted_looks where month = p_month) then raise exception 'No look this month' using errcode = '22023'; end if;
  insert into public.devoted_pieces (user_id, piece) select me, piece from public.devoted_looks where month = p_month
  on conflict do nothing;
  return array(select piece from public.devoted_pieces where user_id = me order by piece);
end $$;

/** The Devoted pieces this account keeps (another phone, a reinstall). */
create or replace function public.devoted_my_pieces() returns text[]
language sql stable security definer set search_path = '' as $$
  select array(select piece from public.devoted_pieces where user_id = auth.uid() order by piece);
$$;
revoke all on function public.devoted_claim_set(int), public.devoted_my_pieces() from public, anon;
grant execute on function public.devoted_claim_set(int), public.devoted_my_pieces() to authenticated;

/** The value of one base-36 digit. */
create or replace function public.rank_b36v(c text) returns int
language sql immutable set search_path = '' as $$
  select greatest(strpos('0123456789abcdefghijklmnopqrstuvwxyz', c) - 1, 0);
$$;

/** Whether a character code wears a piece ('outfit:31', 'hold:6', 'glasses:3', 'bg:8'); outfit = its decoded outfit. */
create or replace function public.rank_piece_on(code text, outfit int, pc text) returns boolean
language sql immutable set search_path = '' as $$
  select case split_part(pc, ':', 1)
    when 'outfit' then outfit = split_part(pc, ':', 2)::int
    else public.rank_b36v(substr(code, case split_part(pc, ':', 1) when 'glasses' then 11 when 'hold' then 12 else 14 end, 1))
      = split_part(pc, ':', 2)::int end;
$$;

-- The board character: prize pieces (as before) and Devoted pieces only for those who have them.
create or replace function public.rank_set_figure(code text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := public.rank_me();
  pc text;
  v int;
  outfit int;
begin
  if not exists (select 1 from public.rank_players where user_id = me) then raise exception 'Not playing yet' using errcode = '22023'; end if;
  if code is not null and code !~ '^[0-9a-z]{14}([0-9a-z]{8})?$' then raise exception 'No such character' using errcode = '22023'; end if;
  if code is not null then
    outfit := public.rank_b36v(substr(code, 9, 1)) + 36 * (public.rank_b36v(substr(code, 1, 1)) / 3);
  end if;
  if code is not null and outfit = 6
    and not exists (select 1 from public.rank_prizes where user_id = me and place = 1) then
    raise exception 'Not won yet' using errcode = '42501';
  end if;
  if code is not null then
    foreach pc in array array['outfit:7', 'hold:6', 'glasses:3', 'bg:8', 'hold:7', 'bg:9'] loop
      if public.rank_piece_on(code, outfit, pc)
        and not exists (select 1 from public.rank_prizes where user_id = me and piece = pc) then
        raise exception 'Not won yet' using errcode = '42501';
      end if;
    end loop;
    for pc in select piece from public.devoted_looks loop
      if public.rank_piece_on(code, outfit, pc) and not exists (select 1 from public.devoted_pieces where user_id = me and piece = pc) then
        raise exception 'Not claimed' using errcode = '42501';
      end if;
    end loop;
  end if;
  update public.rank_players set figure = code where user_id = me;
end $$;
revoke all on function public.rank_set_figure(text) from public, anon;
grant execute on function public.rank_set_figure(text) to authenticated;

/** One base-36 digit (0–35). */
create or replace function public.rank_b36(n int) returns text
language sql immutable set search_path = '' as $$
  select substr('0123456789abcdefghijklmnopqrstuvwxyz', n + 1, 1);
$$;

-- The personality, kept on the player.
alter table public.rank_players add column if not exists persona text not null default 'calm';
create or replace function public.rank_devoted_persona(p text) returns boolean
language sql immutable set search_path = '' as $$
  select p in ('gentle', 'brave', 'wise', 'joyful', 'curious', 'determined', 'generous', 'grateful');
$$;
create or replace function public.rank_set_persona(p text) returns void
language plpgsql security definer set search_path = '' as $$
declare me uuid := public.rank_me();
begin
  if not exists (select 1 from public.rank_players where user_id = me) then raise exception 'Not playing yet' using errcode = '22023'; end if;
  if p is null or p not in ('calm', 'cheerful', 'thoughtful', 'playful') and not public.rank_devoted_persona(p) then
    raise exception 'No such personality' using errcode = '22023';
  end if;
  if public.rank_devoted_persona(p) and not coalesce((public.devoted_state(me)->>'on')::boolean, false) then
    raise exception 'Devoted is not on' using errcode = '42501';
  end if;
  update public.rank_players set persona = p where user_id = me;
end $$;
revoke all on function public.rank_set_persona(text) from public, anon;
grant execute on function public.rank_set_persona(text) to authenticated;

-- The face: + persona (a Devoted one as Calm once Devoted has ended) + dv, the member badge others see.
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
      'persona', case when public.rank_devoted_persona(p.persona) and not d.on then 'calm' else p.persona end, 'dv', d.on)
      from (select coalesce((public.devoted_state(p.user_id)->>'on')::boolean, false) as on) d) end;
$$;
