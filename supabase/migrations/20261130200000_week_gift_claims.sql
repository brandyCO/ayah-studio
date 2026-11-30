-- Seven days of gifts belong to the account (Marwan 2026-11-30: "the feature should uniquely be connected to the
-- account"). Each tile taken is recorded once here, so a second phone, a reinstall or a cleared phone can never take
-- the same day again; the app reads these before it shows the calendar. Ids as the app's claims:
--   wg:0:{1..7}               the user's first week, Day 1 … Day 7 (one a local day, in order)
--   wg:{saturday}:{0..6}      a Saturday → Friday week, its weekday
-- No table access: only the two functions below. Rows go with the account (on delete cascade).
create table if not exists public.week_gift_claims (
  user_id uuid not null references auth.users (id) on delete cascade,
  gift text not null,
  day date not null,             -- the user's local day it was taken
  at timestamptz not null default now(),
  primary key (user_id, gift)
);
alter table public.week_gift_claims enable row level security;
revoke all on public.week_gift_claims from public, anon, authenticated;

-- Takes a tile for the signed-in account. True when it is taken now, false when this account already took it (on
-- another phone, or before a reinstall) or it is not takeable today. d = the phone's local day.
create or replace function public.week_gift_claim(g text, d date) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  n int;
  sat date;
  wd int;
begin
  if uid is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then
    raise exception 'Sign in first';
  end if;
  -- The phone's day can be a day either side of the server's (time zones), never further.
  if d is null or d < current_date - 1 or d > current_date + 1 then return false; end if;
  if g ~ '^wg:0:[1-7]$' then
    n := substr(g, 6)::int;
    -- In order (Day n after Day n−1), one a day. Accounts from before this table have none recorded yet: their
    -- next day is accepted as it comes.
    if n > 1 and exists (select 1 from public.week_gift_claims where user_id = uid and gift like 'wg:0:%')
       and not exists (select 1 from public.week_gift_claims where user_id = uid and gift = 'wg:0:' || (n - 1)) then
      return false;
    end if;
    if exists (select 1 from public.week_gift_claims where user_id = uid and gift like 'wg:0:%' and day = d) then
      return false;
    end if;
  elsif g ~ '^wg:\d{4}-\d{2}-\d{2}:[0-6]$' then
    begin
      sat := substr(g, 4, 10)::date;
    exception when others then return false;
    end;
    wd := substr(g, 15, 1)::int;
    -- A Saturday's week, and only the tile of the phone's own day.
    if extract(dow from sat) <> 6 or sat + wd <> d then return false; end if;
  else
    return false;
  end if;
  insert into public.week_gift_claims (user_id, gift, day) values (uid, g, d) on conflict do nothing;
  return found;
end $$;

-- What this account has taken: every first-week day and the last 15 days' weekly tiles.
create or replace function public.week_gift_claims_mine() returns table (gift text, day date)
language sql stable security definer set search_path = '' as $$
  select c.gift, c.day from public.week_gift_claims c
  where c.user_id = auth.uid() and (c.gift like 'wg:0:%' or c.day >= current_date - 15)
  order by c.at;
$$;

revoke all on function public.week_gift_claim(text, date) from public, anon;
revoke all on function public.week_gift_claims_mine() from public, anon;
grant execute on function public.week_gift_claim(text, date) to authenticated;
grant execute on function public.week_gift_claims_mine() to authenticated;
