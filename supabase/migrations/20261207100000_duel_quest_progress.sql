-- The weekly rival's quests show both sides (Marwan 2026-12-07: "each user should see the progress bar of the other"):
-- each of today's duel quests carries my count (`n`) and my rival's (`t`, none while the rival keeps their reading
-- private), from the same day totals the quests are checked against.
create or replace function public.rank_duel_quest_count(y public.rank_days, q jsonb) returns int
language sql immutable set search_path = '' as $$
  select coalesce(case q ->> 0
    when 'pages' then y.pages
    when 'listen' then y.listen / 60
    when 'lessons' then y.lessons
    when 'adhkar' then y.adhkar
    when 'dhikr' then y.dhikr end, 0)::int;
$$;
revoke all on function public.rank_duel_quest_count(public.rank_days, jsonb) from public, anon, authenticated;

create or replace function public.rank_my_duel(d date) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := public.rank_me();
  p public.rank_players;
  wk date := public.rank_week(d);
  r public.rank_duels;
  w public.rank_duel_wait;
  last jsonb;
  today public.rank_days;
  theirs public.rank_days;
  riv public.rank_players;
begin
  perform public.rank_check_day(d);
  select * into p from public.rank_players where user_id = me;
  if not found then return jsonb_build_object('on', false); end if;
  select jsonb_build_object('id', x.id, 'week', x.week, 'me', public.rank_duel_points(me, x.week),
      'them', public.rank_duel_points(case when x.a = me then x.b else x.a end, x.week),
      'rival', public.rank_face(o, me)) into last
    from public.rank_duels x join public.rank_players o on o.user_id = case when x.a = me then x.b else x.a end
    where x.week = public.rank_prev_week(wk) and (x.a = me and not x.a_claimed or x.b = me and not x.b_claimed)
      and public.rank_week_over(x.week);
  select * into r from public.rank_duels where week = wk and (a = me or b = me);
  if not found then
    perform pg_advisory_xact_lock(hashtext('rank_duel:' || wk::text));
    select * into r from public.rank_duels where week = wk and (a = me or b = me);
    if not found then
      insert into public.rank_duel_wait (week, user_id) values (wk, me) on conflict do nothing;
      select * into w from public.rank_duel_wait where week = wk and user_id = me;
      update public.rank_duel_wait set tried_at = now()
        where week = wk and user_id = me and (tried_at is null or tried_at < now() - interval '5 minutes');
      perform public.rank_pair_one(me, wk, d, w.tried_at is null or w.tried_at < now() - interval '5 minutes');
      select * into r from public.rank_duels where week = wk and (a = me or b = me);
    end if;
  end if;
  select * into today from public.rank_days where user_id = me and day = d;
  if not found then today.pages := 0; today.listen := 0; today.lessons := 0; today.adhkar := 0; today.dhikr := 0; end if;
  if r.id is not null then
    select * into riv from public.rank_players where user_id = case when r.a = me then r.b else r.a end;
    select * into theirs from public.rank_days where user_id = riv.user_id and day = d;
    if not found then theirs.pages := 0; theirs.listen := 0; theirs.lessons := 0; theirs.adhkar := 0; theirs.dhikr := 0; end if;
  end if;
  return jsonb_build_object('on', true, 'last', last,
    'quests', case when r.id is null then null else (select jsonb_agg(jsonb_build_object('kind', q ->> 0, 'target', (q ->> 1)::int,
        'done', public.rank_duel_quest_done(today, q), 'n', public.rank_duel_quest_count(today, q),
        't', case when riv.private then null else public.rank_duel_quest_count(theirs, q) end))
      from jsonb_array_elements(public.rank_duel_quests(d)) q) end,
    'duel', case when r.id is null then null else jsonb_build_object('id', r.id, 'week', r.week, 'end', public.rank_week_last(r.week),
      'day', least(7, greatest(1, d - r.week + 1)),
      'me', public.rank_duel_points(me, r.week),
      'them', public.rank_duel_points(case when r.a = me then r.b else r.a end, r.week),
      'rival', (select public.rank_face(o, me) || jsonb_build_object('act', case when o.private then null else public.rank_act(o.user_id, d) end)
        from public.rank_players o where o.user_id = case when r.a = me then r.b else r.a end)) end);
end $$;
revoke all on function public.rank_my_duel(date) from public, anon;
grant execute on function public.rank_my_duel(date) to authenticated;
