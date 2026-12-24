-- Nudge a friend (Duolingo's "Nudge", our own way; 2026-12-24): a friend who has not earned XP today can be nudged
-- once a day. Friends only, never across a block, at most 20 nudges sent a day. The table cannot be read; the app asks
-- for its own received nudges (two days) and the friends it nudged today. Kept 14 days. No text: a nudge says one thing.
create table if not exists public.rank_nudges (
  sender uuid not null references auth.users (id) on delete cascade,
  receiver uuid not null references auth.users (id) on delete cascade,
  d date not null,
  at timestamptz not null default now(),
  primary key (sender, receiver, d)
);
create index if not exists rank_nudges_to on public.rank_nudges (receiver, at desc);
alter table public.rank_nudges enable row level security;
revoke all on public.rank_nudges from public, anon, authenticated;

-- Nudge a friend for day d (the sender's ranked day). True when sent now, false when already nudged today.
create or replace function public.rank_friend_nudge(who text, d date) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := public.rank_me();
  them uuid := public.rank_by_pid(who);
  n int;
begin
  if them is null or them = me then raise exception 'Unknown player' using errcode = 'P0002'; end if;
  if d is null or d < current_date - 1 or d > current_date + 1 then raise exception 'Bad day' using errcode = '22023'; end if;
  if not exists (select 1 from public.rank_friends f where f.a = least(me, them) and f.b = greatest(me, them))
    or public.rank_blocked(me, them) then
    raise exception 'Only friends can be nudged' using errcode = '42501';
  end if;
  select count(*) into n from public.rank_nudges x where x.sender = me and x.at > now() - interval '1 day';
  if n >= 20 then raise exception 'You can send 20 nudges a day' using errcode = '22023'; end if;
  delete from public.rank_nudges x where x.receiver = them and x.at < now() - interval '14 days';
  insert into public.rank_nudges (sender, receiver, d) values (me, them, rank_friend_nudge.d) on conflict do nothing;
  return found;
end $$;

-- My nudges: received in the last two days (who, as their face, and when) and the friends I nudged since yesterday.
create or replace function public.rank_my_nudges() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare me uuid := public.rank_me();
begin
  return jsonb_build_object(
    'got', coalesce((select jsonb_agg(public.rank_face(p, me) || jsonb_build_object('at', x.at) order by x.at desc)
      from public.rank_nudges x join public.rank_players p on p.user_id = x.sender
      where x.receiver = me and x.at > now() - interval '2 days' and not public.rank_blocked(me, x.sender)), '[]'::jsonb),
    'sent', coalesce((select jsonb_agg(jsonb_build_object('pid', p.pid, 'd', x.d))
      from public.rank_nudges x join public.rank_players p on p.user_id = x.receiver
      where x.sender = me and x.d >= current_date - 1), '[]'::jsonb));
end $$;

revoke all on function public.rank_friend_nudge(text, date) from public, anon;
revoke all on function public.rank_my_nudges() from public, anon;
grant execute on function public.rank_friend_nudge(text, date) to authenticated;
grant execute on function public.rank_my_nudges() to authenticated;
