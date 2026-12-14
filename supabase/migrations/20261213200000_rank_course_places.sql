-- Friends' faces on the Learn path (owner request 2026-12-13, path idea 9): each player keeps how far they reached in
-- each course (the unit's place on the course, counted from 0) and their friends see them on that unit of the path.
-- Never for a private player, never between a blocked pair (a block already ends the friendship), friends only.
alter table public.rank_players add column if not exists courses jsonb;

-- Own places, sent by the app when they change: {course id: unit place}, at most 40 courses.
create or replace function public.rank_set_courses(j jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := public.rank_me();
  k text;
  v jsonb;
begin
  if not exists (select 1 from public.rank_players where user_id = me) then raise exception 'Not playing yet' using errcode = '22023'; end if;
  if j is null or jsonb_typeof(j) <> 'object' then raise exception 'Not a list of courses' using errcode = '22023'; end if;
  if (select count(*) from jsonb_object_keys(j)) > 40 then raise exception 'Too many courses' using errcode = '22023'; end if;
  for k, v in select * from jsonb_each(j) loop
    if k !~ '^[a-z0-9-]{1,24}$' or jsonb_typeof(v) <> 'number' or (v #>> '{}')::numeric <> floor((v #>> '{}')::numeric)
      or (v #>> '{}')::numeric not between 0 and 2000 then
      raise exception 'Not a course place' using errcode = '22023';
    end if;
  end loop;
  update public.rank_players set courses = j where user_id = me;
end $$;
revoke all on function public.rank_set_courses(jsonb) from public, anon;
grant execute on function public.rank_set_courses(jsonb) to authenticated;

-- Friends who reached a place in course `c` (their face + the place), newest friends last, at most 60.
create or replace function public.rank_friend_courses(c text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(x.face order by x.since), '[]'::jsonb) from (
    select public.rank_face(p, me.id) || jsonb_build_object('u', (p.courses ->> c)::int) as face, f.since
    from (select public.rank_me() as id) me
    join public.rank_friends f on f.a = me.id or f.b = me.id
    join public.rank_players p on p.user_id = case when f.a = me.id then f.b else f.a end
    where c ~ '^[a-z0-9-]{1,24}$' and not p.private and p.courses ? c
      and not public.rank_blocked(me.id, p.user_id)
    order by f.since limit 60) x;
$$;
revoke all on function public.rank_friend_courses(text) from public, anon;
grant execute on function public.rank_friend_courses(text) to authenticated;
