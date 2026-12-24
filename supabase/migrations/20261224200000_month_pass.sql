-- The month's set as a small season pass (owner 24 Dec 2026, plan "Monaya: how it earns money without voice checking";
-- app: src/data/monthPass.ts). A piece of a Hijri month's set is earned by days played: the scene after 1 day, the piece
-- to hold after 5, the outfit after 7 and only with Devoted. The app counts the days the flame was lit in the Hijri month;
-- the server cannot read Hijri months, so it checks the days with points in the last 31 days, which is never fewer.
-- Claimed pieces are kept for good (devoted_pieces), like the sets claimed before.

create or replace function public.month_pass_need(p_piece text) returns int
language sql immutable set search_path = '' as $$
  select case split_part(p_piece, ':', 1) when 'bg' then 1 when 'hold' then 5 when 'outfit' then 7 end;
$$;

/** Keeps one earned piece of a month's set. Returns the pieces now kept. */
create or replace function public.month_pass_claim(p_piece text) returns text[]
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); need int; played int;
begin
  if me is null then raise exception 'Sign in first' using errcode = '42501'; end if;
  if not exists (select 1 from public.devoted_looks where piece = p_piece) then raise exception 'Not a piece of a month''s set' using errcode = '22023'; end if;
  need := public.month_pass_need(p_piece);
  if need is null then raise exception 'Not a piece of a month''s set' using errcode = '22023'; end if;
  if split_part(p_piece, ':', 1) = 'outfit' and not coalesce((public.devoted_state(me)->>'on')::boolean, false) then
    raise exception 'The month''s outfit comes with Devoted' using errcode = '42501';
  end if;
  select count(*) into played from public.rank_days where user_id = me and day > current_date - 31 and score > 0;
  if played < need then raise exception 'Not reached yet' using errcode = '42501'; end if;
  insert into public.devoted_pieces (user_id, piece) values (me, p_piece) on conflict do nothing;
  return array(select piece from public.devoted_pieces where user_id = me order by piece);
end $$;

revoke all on function public.month_pass_need(text), public.month_pass_claim(text) from public, anon;
grant execute on function public.month_pass_claim(text) to authenticated;
