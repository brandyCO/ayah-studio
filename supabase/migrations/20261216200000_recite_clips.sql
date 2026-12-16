-- Recite mode, phase 3 (owner 2026-12-16): whole-ayah clips from people who opted in to "Help Monaya listen better".
-- Each row = one ayah (≤ 20 s, Ogg Opus, ~2 KB/s) where the checker flagged something, with what it flagged (word,
-- kind, how sure, phone or cloud) and the reciter's own press (Good catch / Not a mistake + an optional reason).
-- Kept for the tagging page (tag_app_clips / tag_app_clip_audio). No account needed (install id); nothing from the
-- Kids space is ever sent (the app never records there). No direct table access: everything through these functions.
create table public.recite_clips (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  uid uuid,
  install text not null,
  surah int not null,
  ayah int not null,
  words text[] not null,
  flag jsonb not null,
  verdict text,
  why text,
  level text,
  dur_ms int not null,
  audio bytea not null
);
create index recite_clips_at on public.recite_clips (at desc);
create index recite_clips_install on public.recite_clips (install, at);
alter table public.recite_clips enable row level security;
revoke all on public.recite_clips from public, anon, authenticated;

create or replace function public.recite_clip_add(p_install text, p_surah int, p_ayah int, p_words text[], p_flag jsonb,
  p_verdict text, p_why text, p_level text, p_dur_ms int, p_audio text) returns bigint
language plpgsql security definer set search_path = public as $$
declare b bytea; me uuid := auth.uid(); n bigint;
begin
  if p_install is null or length(p_install) not between 8 and 40 or p_surah not between 1 and 114 or p_ayah not between 1 and 286
     or coalesce(array_length(p_words, 1), 0) not between 1 and 200 or jsonb_typeof(p_flag) <> 'object' or octet_length(p_flag::text) > 4000
     or (p_verdict is not null and p_verdict not in ('good', 'not'))
     or (p_why is not null and p_why not in ('right', 'qiraah', 'noise', 'cut', 'other'))
     or (p_level is not null and p_level not in ('beginner', 'standard', 'hafiz'))
     or p_dur_ms not between 300 and 21000 or p_audio is null or length(p_audio) > 120000 then
    raise exception 'Bad clip' using errcode = '22023';
  end if;
  b := decode(p_audio, 'base64');
  if octet_length(b) > 90000 or substring(b from 1 for 4) <> '\x4f676753'::bytea then -- "OggS"
    raise exception 'Bad clip' using errcode = '22023';
  end if;
  -- fair and inside the free plan: 40 a day per phone / account, 1500 a day in all, and never past 250 MB
  if (select count(*) from recite_clips where install = p_install and at > now() - interval '1 day') >= 40
     or (me is not null and (select count(*) from recite_clips where uid = me and at > now() - interval '1 day') >= 40)
     or (select count(*) from recite_clips where at > now() - interval '1 day') >= 1500
     or pg_total_relation_size('public.recite_clips') > 250 * 1024 * 1024 then
    raise exception 'Too many today' using errcode = '54000';
  end if;
  insert into recite_clips (uid, install, surah, ayah, words, flag, verdict, why, level, dur_ms, audio)
  values (me, p_install, p_surah, p_ayah, p_words, p_flag, p_verdict, p_why, p_level, p_dur_ms, b)
  returning id into n;
  return n;
end $$;
revoke execute on function public.recite_clip_add(text, int, int, text[], jsonb, text, text, text, int, text) from public;
grant execute on function public.recite_clip_add(text, int, int, text[], jsonb, text, text, text, int, text) to anon, authenticated;

-- "Forget my clips": everything this phone (and this account) sent
create or replace function public.recite_clips_forget(p_install text) returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  delete from recite_clips where install = p_install or (auth.uid() is not null and uid = auth.uid());
  get diagnostics n = row_count;
  return n;
end $$;
revoke execute on function public.recite_clips_forget(text) from public;
grant execute on function public.recite_clips_forget(text) to anon, authenticated;

-- the tagging page: app clips (id 1000000 + row id in tag_labels), newest first, 200 a page, without their sound
create or replace function public.tag_app_clips(p_code text, p_before bigint default null) returns table (
  id bigint, at timestamptz, surah int, ayah int, words text[], flag jsonb, verdict text, why text, level text, dur_ms int)
language plpgsql stable security definer set search_path = public as $$
begin
  if (tag_who(p_code)).code is null then raise exception 'Unknown invite code' using errcode = '28000'; end if;
  return query select c.id, c.at, c.surah, c.ayah, c.words, c.flag, c.verdict, c.why, c.level, c.dur_ms
    from recite_clips c where p_before is null or c.id < p_before order by c.id desc limit 200;
end $$;
revoke execute on function public.tag_app_clips(text, bigint) from public;
grant execute on function public.tag_app_clips(text, bigint) to anon, authenticated;

create or replace function public.tag_app_clip_audio(p_code text, p_id bigint) returns text
language plpgsql stable security definer set search_path = public as $$
begin
  if (tag_who(p_code)).code is null then raise exception 'Unknown invite code' using errcode = '28000'; end if;
  return (select encode(audio, 'base64') from recite_clips where id = p_id);
end $$;
revoke execute on function public.tag_app_clip_audio(text, bigint) from public;
grant execute on function public.tag_app_clip_audio(text, bigint) to anon, authenticated;

-- tags may now name app clips (1000000 + id); the check round keeps to the packed clips
create or replace function public.tag_save(p_code text, p_clip int, p_label jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare w tag_invites;
begin
  w := tag_who(p_code);
  if w.code is null then raise exception 'Unknown invite code' using errcode = '28000'; end if;
  if p_clip < 0 or (p_clip > 100000 and p_clip < 1000000) or jsonb_typeof(p_label) <> 'object' or octet_length(p_label::text) > 6000
     or not (p_label->>'v' in ('ok', 'bad', 'unsure')) then
    raise exception 'Bad label' using errcode = '22023';
  end if;
  if (select count(*) from tag_labels where code = w.code and at > now() - interval '1 day') >= 3000 then
    raise exception 'Too many today' using errcode = '54000';
  end if;
  insert into tag_labels (clip, code, label) values (p_clip, w.code, p_label)
  on conflict (clip, code) do update set label = excluded.label, at = now();
end $$;

create or replace function public.tag_trial(p_code text) returns int[]
language plpgsql security definer set search_path = public as $$
declare w tag_invites; t int[];
begin
  w := tag_who(p_code);
  if w.code is null then raise exception 'Unknown invite code' using errcode = '28000'; end if;
  if w.admin then return '{}'; end if;
  if w.trial is not null then return w.trial; end if;
  select array_agg(clip order by clip) into t from (
    (select l.clip from tag_labels l join tag_invites i on i.code = l.code where i.admin and l.clip < 1000000 and l.label->>'v' = 'bad' order by l.clip limit 15)
    union all
    (select l.clip from tag_labels l join tag_invites i on i.code = l.code where i.admin and l.clip < 1000000 and l.label->>'v' = 'ok' order by l.clip limit 15)) x;
  update tag_invites set trial = t where code = w.code;
  return t;
end $$;

-- the tagging page's small leaderboard (owner 2026-12-16): names and counts only, never anyone's tags. state: owner,
-- passed, check (still in the check round) or failed. Counts leave out the check round's own clips.
create or replace function public.tag_board(p_code text) returns table (name text, tagged int, state text, me boolean)
language plpgsql stable security definer set search_path = public as $$
declare w tag_invites;
begin
  w := tag_who(p_code);
  if w.code is null then raise exception 'Unknown invite code' using errcode = '28000'; end if;
  return query
    select i.name,
      (select count(*)::int from tag_labels l where l.code = i.code and not (l.clip = any(coalesce(i.trial, '{}')))),
      case when i.admin then 'owner'
           when (tag_check(i.code))->>'pass' = 'true' then 'passed'
           when (tag_check(i.code))->>'pass' = 'false' then 'failed'
           else 'check' end,
      i.code = w.code
    from tag_invites i
    where i.admin or exists (select 1 from tag_labels l where l.code = i.code) or i.code = w.code
    order by 2 desc, 1;
end $$;
revoke execute on function public.tag_board(text) from public;
grant execute on function public.tag_board(text) to anon, authenticated;
