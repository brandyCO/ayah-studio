-- Challenges wait for an answer at most 3 days, and only one at a time (owner request 2026-12-07: "there shouldn't be
-- 2 requests at the same time … after 3 days it gets cancelled"). A player's challenge sent and not yet started (a link
-- invite or one sent straight to a friend) blocks another until it is answered, taken back or 3 days old. An unanswered
-- one is then over: the friend no longer sees it, the sender sees "{name} didn't answer" with Send again (a new
-- challenge, which also clears the old one). Before, invites stayed open 7 days and any number could wait.

-- The checks every new challenge makes: one waiting at a time (old unanswered ones of mine are cleared first, so they
-- never count), then the 3 a week / 10 going limits as before. Volatile now (it clears and locks).
create or replace function public.rank_challenge_room(me uuid) returns void
language plpgsql set search_path = '' as $$
begin
  if not exists (select 1 from public.rank_players where user_id = me) then
    raise exception 'Read or listen once to join the ranks first' using errcode = '22023';
  end if;
  -- One player's sends one after another, so two taps at once cannot both get through.
  perform pg_advisory_xact_lock(hashtextextended('rank_challenge:' || me::text, 0));
  delete from public.rank_challenges where a = me and start is null and created_at <= now() - interval '3 days';
  if exists (select 1 from public.rank_challenges where a = me and start is null) then
    raise exception 'You have a challenge waiting for an answer' using errcode = '22023';
  end if;
  if (select count(*) from public.rank_challenges where a = me and created_at > now() - interval '7 days') >= 3 then
    raise exception 'You can start 3 challenges a week' using errcode = '22023';
  end if;
  if (select count(*) from public.rank_challenges where (a = me or b = me)
      and (start is null or start >= current_date - 8)) >= 10 then
    raise exception 'You have 10 challenges going' using errcode = '22023';
  end if;
end $$;
revoke all on function public.rank_challenge_room(uuid) from public, anon, authenticated;

-- Straight to a friend: as before, with the 3-day window.
create or replace function public.rank_challenge_friend(who text, k text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := public.rank_me();
  kk text := public.rank_challenge_kind(k);
  them uuid := public.rank_by_pid(who);
  c text;
  i uuid;
begin
  if them is null or not exists (select 1 from public.rank_friends where a = least(me, them) and b = greatest(me, them)) then
    raise exception 'You can challenge your friends' using errcode = '22023';
  end if;
  if exists (select 1 from public.rank_challenges where ((a = me and b = them) or (a = them and b = me))
      and (start is null and created_at > now() - interval '3 days' or start >= current_date - 6)) then
    raise exception 'You already have a challenge with them' using errcode = '22023';
  end if;
  perform public.rank_challenge_room(me);
  loop
    select string_agg(substr('abcdefghjkmnpqrstuvwxyz23456789', 1 + get_byte(x, n) % 31, 1), '' order by n) into c
      from (select decode(replace(gen_random_uuid()::text, '-', ''), 'hex') x) u, generate_series(0, 7) n;
    exit when not exists (select 1 from public.rank_challenges where code = c);
  end loop;
  insert into public.rank_challenges (code, a, b, kind) values (c, me, them, kk) returning id into i;
  return i;
end $$;
revoke all on function public.rank_challenge_friend(text, text) from public, anon;
grant execute on function public.rank_challenge_friend(text, text) to authenticated;

-- A team quest with a friend: as before, with the 3-day window.
create or replace function public.rank_challenge_team(who text, k text, g int) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := public.rank_me();
  kk text := public.rank_challenge_kind(k);
  them uuid := public.rank_by_pid(who);
  c text;
  i uuid;
begin
  if g is null or g < 1 or g > 20000 then raise exception 'Pick a goal' using errcode = '22023'; end if;
  if them is null or not exists (select 1 from public.rank_friends where a = least(me, them) and b = greatest(me, them)) then
    raise exception 'You can challenge your friends' using errcode = '22023';
  end if;
  if exists (select 1 from public.rank_challenges where ((a = me and b = them) or (a = them and b = me))
      and (start is null and created_at > now() - interval '3 days' or start >= current_date - 6)) then
    raise exception 'You already have a challenge with them' using errcode = '22023';
  end if;
  perform public.rank_challenge_room(me);
  loop
    select string_agg(substr('abcdefghjkmnpqrstuvwxyz23456789', 1 + get_byte(x, n) % 31, 1), '' order by n) into c
      from (select decode(replace(gen_random_uuid()::text, '-', ''), 'hex') x) u, generate_series(0, 7) n;
    exit when not exists (select 1 from public.rank_challenges where code = c);
  end loop;
  insert into public.rank_challenges (code, a, b, kind, goal) values (c, me, them, kk, g) returning id into i;
  return i;
end $$;
revoke all on function public.rank_challenge_team(text, text, int) from public, anon;
grant execute on function public.rank_challenge_team(text, text, int) to authenticated;

-- The friend's answer: a yes only within the 3 days.
create or replace function public.rank_challenge_answer(ch uuid, yes boolean, d date) returns void
language plpgsql security definer set search_path = '' as $$
declare me uuid := public.rank_me();
begin
  perform public.rank_check_day(d);
  if yes then
    update public.rank_challenges set start = d where id = ch and b = me and start is null and created_at > now() - interval '3 days';
    if not found then raise exception 'This challenge has ended' using errcode = '22023'; end if;
  else
    delete from public.rank_challenges where id = ch and b = me and start is null;
  end if;
end $$;
revoke all on function public.rank_challenge_answer(uuid, boolean, date) from public, anon;
grant execute on function public.rank_challenge_answer(uuid, boolean, date) to authenticated;

-- An invite link: what it shows, and taking it, within the 3 days.
create or replace function public.rank_challenge_preview(ch_code text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('from', public.rank_face(p, coalesce(auth.uid(), '00000000-0000-0000-0000-000000000000'::uuid)),
    'taken', c.b is not null, 'expired', c.b is null and c.created_at < now() - interval '3 days',
    'mine', c.a = auth.uid(), 'joined', c.b = auth.uid())
  from public.rank_challenges c join public.rank_players p on p.user_id = c.a
  where c.code = lower(ch_code);
$$;
revoke all on function public.rank_challenge_preview(text) from public;
grant execute on function public.rank_challenge_preview(text) to anon, authenticated;

create or replace function public.rank_challenge_accept(ch_code text, d date) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := public.rank_me();
  r public.rank_challenges;
begin
  perform public.rank_check_day(d);
  select * into r from public.rank_challenges where code = lower(ch_code) for update;
  if not found then raise exception 'This challenge is not valid' using errcode = 'P0002'; end if;
  if r.b = me then return r.id; end if;
  if r.a = me then raise exception 'Send this link to a friend' using errcode = '22023'; end if;
  if r.b is not null then raise exception 'Someone took this challenge already' using errcode = '22023'; end if;
  if r.created_at < now() - interval '3 days' then raise exception 'This challenge has ended' using errcode = '22023'; end if;
  if not exists (select 1 from public.rank_players where user_id = me) then
    raise exception 'Read or listen once to join the ranks first' using errcode = '22023';
  end if;
  if (select count(*) from public.rank_challenges where (a = me or b = me)
      and (start is null or start >= current_date - 8)) >= 10 then
    raise exception 'You have 10 challenges going' using errcode = '22023';
  end if;
  update public.rank_challenges set b = me, start = d where id = r.id;
  return r.id;
end $$;
revoke all on function public.rank_challenge_accept(text, date) from public, anon;
grant execute on function public.rank_challenge_accept(text, date) to authenticated;

-- My challenges: as before (team goal included), 3 days to answer; one that came to me and was never answered is gone.
create or replace function public.rank_my_challenges(d date) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare me uuid := public.rank_me();
begin
  perform public.rank_check_day(d);
  return coalesce((
    select jsonb_agg(x order by created_at desc) from (
      select c.created_at, jsonb_build_object(
        'id', c.id, 'code', case when c.a = me and c.b is null then c.code end, 'kind', c.kind, 'goal', c.goal,
        'start', c.start, 'end', c.start + 6,
        'waiting', c.b is null, 'expired', c.start is null and c.created_at < now() - interval '3 days',
        'asked', c.b is not null and c.start is null and c.a = me,
        'incoming', c.b = me and c.start is null,
        'day', case when c.start is not null then least(7, greatest(1, d - c.start + 1)) end,
        'over', c.start is not null and current_date > c.start + 7,
        'claimed', case when c.a = me then c.a_claimed else c.b_claimed end,
        'me', case when c.start is not null then public.rank_challenge_points(me, c.start, c.kind) end,
        'them', case when c.start is not null then public.rank_challenge_points(case when c.a = me then c.b else c.a end, c.start, c.kind) end,
        'friend', case when c.b is not null then public.rank_face(o, me) end) x
      from public.rank_challenges c
      left join public.rank_players o on o.user_id = case when c.a = me then c.b else c.a end
      where (c.a = me or c.b = me)
        and (c.start >= d - 28 or (c.start is null and c.created_at > now() - interval '14 days'))
        and not (c.b = me and c.start is null and c.created_at <= now() - interval '3 days')
      order by c.created_at desc limit 20) y), '[]'::jsonb);
end $$;
revoke all on function public.rank_my_challenges(date) from public, anon;
grant execute on function public.rank_my_challenges(date) to authenticated;
