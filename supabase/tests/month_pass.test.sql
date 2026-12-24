-- The month's set as a season pass (supabase/migrations/20261224200000_month_pass.sql): pieces are earned by days
-- played, the outfit also needs Devoted, and anything else is refused.
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select plan(9);

insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-0000000000f1', 'amal@example.com'),
  ('bbbbbbbb-0000-0000-0000-0000000000f2', 'bilal@example.com');
insert into public.rank_players (user_id, name) values
  ('aaaaaaaa-0000-0000-0000-0000000000f1', 'Amal'), ('bbbbbbbb-0000-0000-0000-0000000000f2', 'Bilal');

create function pg_temp.act_as(uid text) returns void language sql as $$
  reset role;
  select set_config('request.jwt.claims',
    json_build_object('sub', uid, 'role', 'authenticated', 'is_anonymous', false)::text, true);
  set local role authenticated;
$$;

-- Bilal played on 1 day, Amal on 7; Amal has Devoted.
insert into rank_days (user_id, day, score) values ('bbbbbbbb-0000-0000-0000-0000000000f2', current_date, 20);
insert into rank_days (user_id, day, score) select 'aaaaaaaa-0000-0000-0000-0000000000f1', current_date - g, 20 from generate_series(0, 6) g;
reset role; set local role service_role;
select devoted_keep('aaaaaaaa-0000-0000-0000-0000000000f1', 'play', 'devoted', 'year', 'mp1', now() + interval '1 year', false, true, 'active');

select pg_temp.act_as('bbbbbbbb-0000-0000-0000-0000000000f2');
select is(month_pass_claim('bg:15'), array['bg:15'], 'one day played earns the month''s scene, free');
select throws_ok($$ select month_pass_claim('hold:21') $$, '42501', null, 'the piece to hold needs 5 days');
select throws_ok($$ select month_pass_claim('outfit:28') $$, '42501', null, 'the outfit needs Devoted');
select throws_ok($$ select month_pass_claim('outfit:6') $$, '22023', null, 'a piece outside the sets is refused');
select lives_ok($$ select rank_set_figure('0000000000000f') $$, 'a claimed scene can be worn');

select pg_temp.act_as('aaaaaaaa-0000-0000-0000-0000000000f1');
select lives_ok($$ select month_pass_claim('hold:21') $$, '5 days earn the piece to hold');
select lives_ok($$ select month_pass_claim('outfit:28') $$, '7 days with Devoted earn the outfit');
select is(array_length(devoted_my_pieces(), 1), 2, 'claimed pieces are kept on the account');
reset role; select set_config('request.jwt.claims', '', true); set local role anon;
select throws_ok($$ select public.month_pass_claim('bg:15') $$, null, null, 'signed out nothing is claimed');

select * from finish();
rollback;
