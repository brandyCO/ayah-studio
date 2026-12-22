-- Memory rows, half-life weights and the weekly card-quality report (20261222200000_course_memory_hlr.sql).
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select plan(12);

select lives_ok($$ select course_memory_add('[{"c":"arbain","f":"fade","ln":2,"r":1,"dt":3.25,"n":4,"nr":3,"lg":"en"}]'::jsonb) $$, 'a memory row is taken');
select is((select count(*)::int from course_memory_rows), 1, 'one row kept');
select lives_ok($$ select course_memory_add('[{"c":"arbain","f":"fade","ln":"x","r":1,"dt":1,"n":1,"nr":0,"lg":"en"},{"c":"Arbain!","f":"fade","ln":1,"r":1,"dt":1,"n":1,"nr":0,"lg":"en"}]'::jsonb) $$, 'bad rows are skipped');
select is((select count(*)::int from course_memory_rows), 1, 'nothing bad stored');
select lives_ok($$ select course_memory_add('[{"c":"arbain","f":"fade","ln":1,"r":0,"dt":1,"n":2,"nr":9,"lg":"ar"}]'::jsonb) $$, 'right before capped at seen before');
select is((select nr from course_memory_rows where lg = 'ar'), 2::smallint, 'nr ≤ n');
select throws_ok($$ select course_memory_add((select jsonb_agg('{"c":"arbain"}'::jsonb) from generate_series(1, 41))) $$, '22023', 'Bad rows', 'at most 40 a call');

select is(course_hlr_current(), '{}'::jsonb, 'no weights yet: empty');
insert into course_hlr_weights (w, holdout, beats) values ('{"bias":0.5}', '{"n":3000}', true);
select is(course_hlr_current()->>'beats', 'true', 'the newest weights are read');

-- card quality: an always-right card, and a trap option picked by the strongest third
select course_answer_add('[{"k":"arbain/h1/1/choice/0","r":1,"b":0}]'::jsonb) from generate_series(1, 40);
select course_answer_add('[{"k":"arbain/h1/2/choice/0","r":0,"b":2,"w":1}]'::jsonb) from generate_series(1, 20);
select course_answer_add('[{"k":"arbain/h1/2/choice/0","r":1,"b":2}]'::jsonb) from generate_series(1, 20);
select course_card_quality();
select ok(exists (select 1 from course_card_flags where k = 'arbain/h1/1/choice/0' and why = 'too_easy'), 'a card right > 97 % is flagged');
select ok(exists (select 1 from course_card_flags where k = 'arbain/h1/2/choice/0' and why = 'trap_option'), 'a wrong option the strong third picks > 25 % is flagged');

set local role anon;
select throws_ok($$ select * from course_memory_rows $$, '42501', null, 'the app cannot read memory rows');
reset role;

select * from finish();
rollback;
