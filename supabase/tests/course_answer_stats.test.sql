-- Course answers pooled (supabase/migrations/20261213100000_course_answer_stats.sql).
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select plan(12);

select lives_ok($$ select course_answer_add('[{"k":"arbain/h1/0/fade/2","r":1,"ms":5000},{"k":"arbain/h1/0/fade/2","r":0,"ms":9000}]'::jsonb) $$, 'answers are taken');
select is((select n from course_answer_stats where k = 'arbain/h1/0/fade/2'), 2, 'counted per card');
select is((select r from course_answer_stats where k = 'arbain/h1/0/fade/2'), 1, 'right ones counted');
select lives_ok($$ select course_answer_add('[{"k":"bad key!","r":1},{"k":"arbain/h1/0/fade/2","r":1,"ms":999999999}]'::jsonb) $$, 'a bad row is skipped');
select is((select ms from course_answer_stats where k = 'arbain/h1/0/fade/2'), 134000::bigint, 'time capped at 2 minutes a card');
select throws_ok($$ select course_answer_add((select jsonb_agg('{"k":"arbain/h1/0/fade/2","r":1}'::jsonb) from generate_series(1, 41))) $$, '22023', 'Bad rows', 'at most 40 a call');

select course_answer_add('[{"k":"arbain/h2/0/letters/3","r":0,"p":0.5}]'::jsonb) from generate_series(1, 15);
select course_answer_add('[{"k":"arbain/h2/0/letters/3","r":1,"p":0.5}]'::jsonb) from generate_series(1, 5);
select is((select predicted_pct from course_model_check where format = 'letters'), 50.0, 'predicted vs real per format');
select course_answer_add('[{"k":"arbain/h3/0/fade/1","r":1,"pf":"pieces"}]'::jsonb) from generate_series(1, 150);
select course_answer_add('[{"k":"arbain/h3/0/fade/1","r":1,"pf":"letters"}]'::jsonb) from generate_series(1, 100);
select course_answer_add('[{"k":"arbain/h3/0/fade/1","r":0,"pf":"letters"}]'::jsonb) from generate_series(1, 100);
select is((select n from course_format_effect where fmt = 'letters'), 200, 'later answers counted by the earlier format');
select course_card_tune();
select ok((course_card_difficulties('arbain')->>'~fx/arbain/letters')::real < 0 and not (course_card_difficulties('arbain') ? '~fx/arbain/pieces'), 'a format that holds less well gets a lower lift; too few answers: none');
select ok((course_card_difficulties('arbain')->>'arbain/h2/0/letters/3')::real > 0.9, 'a card mostly missed is hard');
select ok(not (course_card_difficulties('arbain') ? 'arbain/h1/0/fade/2'), 'too few answers: no difficulty yet');

set local role anon;
select throws_ok($$ select * from course_answer_stats $$, '42501', null, 'the app cannot read the totals');
reset role;

select * from finish();
rollback;
