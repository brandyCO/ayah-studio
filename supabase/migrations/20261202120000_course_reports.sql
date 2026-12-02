-- Course answer reports (owner request 2026-12-02, levelled courses): the flag on every answer sheet sends a problem
-- report of kind 'course' with the card's key, course, unit, the reasons ticked and the learner's answer in `context`.
-- The owner reads them grouped by card in the view course_reports (dashboard only; the app cannot read it).

alter table public.problem_reports drop constraint if exists problem_reports_kind_check;
alter table public.problem_reports add constraint problem_reports_kind_check
  check (kind in ('start', 'highlight', 'voice', 'skip', 'cut', 'text', 'reel', 'app', 'other', 'follow', 'course'));

create or replace function public.send_report(kind text, note text, context jsonb, install text) returns void
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_variable
declare
  n int;
begin
  if kind is null or kind not in ('start', 'highlight', 'voice', 'skip', 'cut', 'text', 'reel', 'app', 'other', 'follow', 'course') then
    raise exception 'Unknown kind' using errcode = '22023';
  end if;
  if note is not null and length(note) > 500 then raise exception 'Note too long' using errcode = '22023'; end if;
  if context is null or jsonb_typeof(context) <> 'object' or length(context::text) > 2000 then
    raise exception 'Bad context' using errcode = '22023';
  end if;
  if install is not null and length(install) > 64 then raise exception 'Bad install id' using errcode = '22023'; end if;
  -- Limits: 20 a day per install (or account), 5000 a day in all.
  select count(*) into n from public.problem_reports r
    where r.created_at > now() - interval '1 day'
      and ((install is not null and r.install = install) or (auth.uid() is not null and r.user_id = auth.uid()));
  if n >= 20 then raise exception 'Too many reports today' using errcode = '54000'; end if;
  select count(*) into n from public.problem_reports r where r.created_at > now() - interval '1 day';
  if n >= 5000 then raise exception 'Too many reports today' using errcode = '54000'; end if;
  insert into public.problem_reports (kind, note, context, install, user_id)
    values (kind, nullif(btrim(note), ''), context, install, auth.uid());
end $$;

revoke all on function public.send_report(text, text, jsonb, text) from public;
grant execute on function public.send_report(text, text, jsonb, text) to anon, authenticated;

-- One row per reported card: how many different people, the reasons, the latest notes.
create or replace view public.course_reports with (security_invoker = true) as
  select context->>'course' as course, context->>'card' as card,
    count(distinct coalesce(install, user_id::text)) as people,
    string_agg(distinct context->>'why', ', ') as reasons,
    (array_agg(note order by created_at desc) filter (where note is not null))[1:3] as notes,
    max(created_at) as last_at
  from public.problem_reports where kind = 'course'
  group by 1, 2;
revoke all on public.course_reports from anon, authenticated;
