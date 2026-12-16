-- The tagging page's board, gamified (owner 2026-12-16): per tagger the counts behind their place — clips tagged by
-- verdict, today and this week (Beirut days), days in a row, the check round, and the kinds of mistake they found.
-- Counts only: nobody's tags (which clip, which words) ever leave the database through this.
create or replace function public.tag_stats(p_code text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare w tag_invites; today date := (now() at time zone 'Asia/Beirut')::date;
begin
  w := tag_who(p_code);
  if w.code is null then raise exception 'Unknown invite code' using errcode = '28000'; end if;
  return coalesce((select jsonb_agg(p order by (p->>'tagged')::int desc, p->>'name') from (
    select jsonb_build_object(
      'name', i.name, 'me', i.code = w.code, 'owner', i.admin,
      'tagged', count(l.clip) filter (where not (l.clip = any(coalesce(i.trial, '{}')))),
      'ok', count(l.clip) filter (where l.label->>'v' = 'ok'),
      'bad', count(l.clip) filter (where l.label->>'v' = 'bad'),
      'unsure', count(l.clip) filter (where l.label->>'v' = 'unsure'),
      'today', count(l.clip) filter (where (l.at at time zone 'Asia/Beirut')::date = today),
      'week', count(l.clip) filter (where (l.at at time zone 'Asia/Beirut')::date > today - 7),
      'days', count(distinct (l.at at time zone 'Asia/Beirut')::date),
      'streak', coalesce((with d as (select distinct (x.at at time zone 'Asia/Beirut')::date d from tag_labels x where x.code = i.code),
                              r as (select d, d - (row_number() over (order by d))::int g from d),
                              z as (select g, d from r order by d desc limit 1)
                          select count(*)::int from r, z where r.g = z.g and z.d >= today - 1), 0),
      'first', min(l.at), 'last', max(l.at),
      'check', case when i.admin then null else tag_check(i.code) end,
      'kinds', coalesce((select jsonb_object_agg(k, n) from (
                 select t k, count(*) n from tag_labels x, jsonb_array_elements_text(coalesce(x.label->'types', '[]')) t
                 where x.code = i.code group by t order by 2 desc limit 8) kk), '{}')
    ) p
    from tag_invites i left join tag_labels l on l.code = i.code
    where i.admin or i.code = w.code or exists (select 1 from tag_labels y where y.code = i.code)
    group by i.code, i.name, i.admin, i.trial) s), '[]');
end $$;
revoke execute on function public.tag_stats(text) from public;
grant execute on function public.tag_stats(text) to anon, authenticated;
