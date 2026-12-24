-- Misreading test recordings (owner 2026-12-24): a private web page (Automater tagger site, misread/) where people sent a
-- private link read short ayat, some with one described mistake on purpose and some correctly, to test whether the
-- recitation checker hears word and letter mistakes. Kept apart from everything else: never shown, never used for any
-- user's recitation, streak or points. No account: each person has a long random link code made by the tagger owner.
-- Nobody reads or writes the tables directly; everything goes through the functions below.
create table public.misread_links (
  code text primary key,
  name text not null,
  live boolean not null default true,
  heldout boolean not null default false,   -- this voice is kept out of any training (exam only)
  max_clips int not null default 120,
  created_at timestamptz not null default now()
);
create table public.misread_clips (
  id bigint generated always as identity primary key,
  code text not null references public.misread_links (code) on delete cascade,
  pid text not null,
  kind text not null,
  surah int not null,
  ayah int not null,
  word int,
  confirm text not null,
  mime text not null,
  dur_ms int not null,
  audio bytea not null,
  at timestamptz not null default now(),
  unique (code, pid)
);
create table public.misread_switch (id int primary key default 1 check (id = 1), live boolean not null default true);
insert into public.misread_switch values (1, true);
alter table public.misread_links enable row level security;
alter table public.misread_clips enable row level security;
alter table public.misread_switch enable row level security;
revoke all on public.misread_links, public.misread_clips, public.misread_switch from public, anon, authenticated;

create or replace function public.misread_who(p_code text) returns public.misread_links
language plpgsql stable security definer set search_path = public as $$
declare l misread_links;
begin
  select * into l from misread_links where code = trim(p_code);
  if l.code is null or not l.live or not (select live from misread_switch) then
    raise exception 'This link is not open' using errcode = '28000';
  end if;
  return l;
end $$;
revoke execute on function public.misread_who(text) from public, anon, authenticated;

-- the page's first call: name, prompts already saved, how many are allowed
create or replace function public.misread_hello(p_code text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare l misread_links := misread_who(p_code);
begin
  return jsonb_build_object('name', l.name, 'max', l.max_clips,
    'done', (select coalesce(jsonb_agg(pid), '[]') from misread_clips where code = l.code));
end $$;

create or replace function public.misread_add(p_code text, p_pid text, p_kind text, p_surah int, p_ayah int, p_word int,
  p_confirm text, p_mime text, p_dur_ms int, p_audio text) returns bigint
language plpgsql security definer set search_path = public as $$
declare l misread_links := misread_who(p_code); b bytea; n bigint;
begin
  if p_pid !~ '^p[0-9]{1,5}$'
     or p_kind not in ('letter_drop', 'letter_swap', 'word_drop', 'word_twice', 'correct')
     or p_surah not between 1 and 114 or p_ayah not between 1 and 286 or (p_word is not null and p_word not between 0 and 200)
     or p_confirm not in ('yes', 'also', 'unclear') or p_mime not in ('webm', 'ogg', 'mp4')
     or p_dur_ms not between 500 and 25500 or p_audio is null or length(p_audio) > 560000 then
    raise exception 'Bad clip' using errcode = '22023';
  end if;
  b := decode(p_audio, 'base64');
  if octet_length(b) > 410000 or not (substring(b from 1 for 4) = '\x1a45dfa3'::bytea or substring(b from 1 for 4) = '\x4f676753'::bytea
     or substring(b from 5 for 4) = '\x66747970'::bytea) then -- WebM, Ogg, MP4 (ftyp)
    raise exception 'Bad clip' using errcode = '22023';
  end if;
  -- strangers cannot fill the free plan: the link's own cap, 200 a day per link, 2000 a day in all, never past 300 MB
  if (select count(*) from misread_clips where code = l.code and pid <> p_pid) >= l.max_clips
     or (select count(*) from misread_clips where code = l.code and at > now() - interval '1 day') >= 200
     or (select count(*) from misread_clips where at > now() - interval '1 day') >= 2000
     or pg_total_relation_size('public.misread_clips') > 300 * 1024 * 1024 then
    raise exception 'Too many' using errcode = '54000';
  end if;
  insert into misread_clips (code, pid, kind, surah, ayah, word, confirm, mime, dur_ms, audio)
  values (l.code, p_pid, p_kind, p_surah, p_ayah, p_word, p_confirm, p_mime, p_dur_ms, b)
  on conflict (code, pid) do update set kind = excluded.kind, confirm = excluded.confirm, mime = excluded.mime,
    dur_ms = excluded.dur_ms, audio = excluded.audio, at = now()
  returning id into n;
  return n;
end $$;

-- "Delete my recordings": works even after the link was switched off
create or replace function public.misread_forget(p_code text) returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  delete from misread_clips where code = trim(p_code);
  get diagnostics n = row_count;
  return n;
end $$;

-- owner only (the tagger's owner code): make / switch links, the global switch, read counts and clips
create or replace function public.misread_admin(p_admin text) returns void
language plpgsql stable security definer set search_path = public as $$
begin
  if not coalesce((tag_who(p_admin)).admin, false) then raise exception 'Not allowed' using errcode = '42501'; end if;
end $$;
revoke execute on function public.misread_admin(text) from public, anon, authenticated;

create or replace function public.misread_new_link(p_admin text, p_name text, p_heldout boolean) returns text
language plpgsql security definer set search_path = public as $$
declare c text;
begin
  perform misread_admin(p_admin);
  if coalesce(length(trim(p_name)), 0) = 0 then raise exception 'Name needed' using errcode = '22023'; end if;
  c := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  insert into misread_links (code, name, heldout) values (c, left(trim(p_name), 40), coalesce(p_heldout, false));
  return c;
end $$;

create or replace function public.misread_set(p_admin text, p_code text, p_live boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform misread_admin(p_admin);
  if p_code = '*' then update misread_switch set live = p_live; else update misread_links set live = p_live where code = p_code; end if;
end $$;

create or replace function public.misread_list(p_admin text) returns table (code text, name text, live boolean, heldout boolean, n bigint, by_kind jsonb)
language plpgsql stable security definer set search_path = public as $$
begin
  perform misread_admin(p_admin);
  return query select l.code, l.name, l.live, l.heldout, count(c.id),
    (select coalesce(jsonb_object_agg(k, m), $j${}$j$) from (select kind k, count(*) m from misread_clips x where x.code = l.code group by kind) q)
    from misread_links l left join misread_clips c on c.code = l.code group by l.code order by l.created_at;
end $$;

create or replace function public.misread_clip(p_admin text, p_id bigint) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  perform misread_admin(p_admin);
  return (select jsonb_build_object('id', id, 'code', code, 'pid', pid, 'kind', kind, 'surah', surah, 'ayah', ayah, 'word', word,
    'confirm', confirm, 'mime', mime, 'dur_ms', dur_ms, 'audio', encode(audio, 'base64')) from misread_clips where id = p_id);
end $$;

create or replace function public.misread_index(p_admin text) returns table (id bigint, code text, heldout boolean, pid text, kind text, confirm text, dur_ms int, at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  perform misread_admin(p_admin);
  return query select c.id, c.code, l.heldout, c.pid, c.kind, c.confirm, c.dur_ms, c.at from misread_clips c join misread_links l using (code) order by c.id;
end $$;

grant execute on function public.misread_hello(text), public.misread_add(text, text, text, int, int, int, text, text, int, text),
  public.misread_forget(text), public.misread_new_link(text, text, boolean), public.misread_set(text, text, boolean),
  public.misread_list(text), public.misread_clip(text, bigint), public.misread_index(text) to anon, authenticated;
