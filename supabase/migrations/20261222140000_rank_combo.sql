-- Combo bonus (owner approval 2026-12-22, lessons plan item 18): answers in a row in a Learn lesson give up to 5 extra
-- XP a lesson, shown on Lesson complete. The app reports the day's total after rank_report; it never goes down and can
-- never be more than 5 × that day's lessons (lessons are already rate-limited by rank_report). Like rank_flawless, the
-- extra goes to the week's score and the all-time total.
alter table public.rank_days add column if not exists combo smallint not null default 0;

create or replace function public.rank_combo(d date, n int) returns int
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := public.rank_me();
  r public.rank_days;
  nc int;
begin
  perform public.rank_check_day(d);
  select * into r from public.rank_days where user_id = me and day = d for update;
  if not found then return 0; end if;
  nc := greatest(r.combo, least(greatest(coalesce(n, 0), 0), r.lessons * 5));
  if nc > r.combo then
    update public.rank_days set combo = nc where user_id = me and day = d;
    update public.rank_weeks set score = score + (nc - r.combo) where user_id = me and week = public.rank_week(d);
    update public.rank_players set total = total + (nc - r.combo) where user_id = me;
  end if;
  return nc;
end $$;
revoke all on function public.rank_combo(date, int) from public, anon;
grant execute on function public.rank_combo(date, int) to authenticated;
