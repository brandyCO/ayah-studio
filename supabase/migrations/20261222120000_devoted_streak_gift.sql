-- The 100-day streak gift (owner 2026-12-22, item 28: "a 100-day streak gives 3 days of Devoted"): once per account, three
-- days of Devoted, granted here and never by the phone alone. The streak is counted on the phone, so the server checks
-- what it can: the account is at least 99 days old and it reported progress (rank_days) on at least 70 of the last 100
-- days (freezes and days lit without points leave room). A gift is a row of devoted_subs with store 'gift' and the ref
-- 'streak100:{user}', so a second call finds it and changes nothing; someone Devoted already gets it once that has ended.
-- It never renews; it does not count towards the
-- Devoted crest's months once it has ended.

create or replace function public.devoted_streak_gift(p_streak int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  gref text;
  born timestamptz;
  days int;
begin
  if uid is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then raise exception 'Sign in first'; end if;
  gref := 'streak100:' || uid::text;
  if exists (select 1 from public.devoted_subs s where s.ref = gref) then
    return public.devoted_state(uid) || jsonb_build_object('gift', false, 'given', true);
  end if;
  -- Devoted already (paid or in a family): kept for when it has ended.
  if coalesce((public.devoted_state(uid)->>'on')::boolean, false) then
    return public.devoted_state(uid) || jsonb_build_object('gift', false, 'given', false);
  end if;
  if coalesce(p_streak, 0) < 100 then raise exception 'The gift comes at a 100-day streak'; end if;
  select u.created_at into born from auth.users u where u.id = uid;
  select count(*) into days from public.rank_days d where d.user_id = uid and d.day > current_date - 100;
  if born is null or born > now() - interval '99 days' or days < 70 then
    raise exception 'The gift comes at a 100-day streak';
  end if;
  insert into public.devoted_subs (user_id, store, product, plan, ref, expires_at, trial, renews, state)
  values (uid, 'gift', 'streak-100', 'month', gref, now() + interval '3 days', false, false, 'active');
  return public.devoted_state(uid) || jsonb_build_object('gift', true, 'given', true);
end $$;
revoke all on function public.devoted_streak_gift(int) from public, anon;
grant execute on function public.devoted_streak_gift(int) to authenticated;

-- The crest's months: a gift counts only while it is on (else three gifted days would date someone's first month).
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
    select min(s.started_at) into since from public.devoted_subs s where s.user_id = uid and s.state not in ('revoked', 'refunded')
      and (s.store <> 'gift' or s.expires_at > now());
  end if;
  return greatest(0, floor(extract(epoch from now() - coalesce(since, now())) / (30.44 * 86400)))::int;
end $$;
revoke all on function public.devoted_months(uuid) from public, anon, authenticated;
