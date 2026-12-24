-- Board rows as a shop window (supabase/migrations/20261224120000_rank_board_look.sql): the flame streak only when the
-- player shows it, and "fresh" for a week after a look changes.
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select plan(8);

insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-0000000000a1', 'amal@example.com'),
  ('bbbbbbbb-0000-0000-0000-0000000000b2', 'bilal@example.com');
insert into public.rank_players (user_id, name, streak, show) values
  ('aaaaaaaa-0000-0000-0000-0000000000a1', 'Amal', 12, 63), ('bbbbbbbb-0000-0000-0000-0000000000b2', 'Bilal', 40, 61);

create function pg_temp.face(who text, viewer text) returns jsonb language sql as $$
  select rank_face(p, viewer::uuid) from rank_players p where name = who
$$;

select is(pg_temp.face('Amal', 'bbbbbbbb-0000-0000-0000-0000000000b2')->>'streak', '12', 'a shown streak is on the row');
select ok(pg_temp.face('Bilal', 'aaaaaaaa-0000-0000-0000-0000000000a1')->'streak' = 'null'::jsonb, 'a hidden streak is not');
select is(pg_temp.face('Bilal', 'bbbbbbbb-0000-0000-0000-0000000000b2')->>'streak', '40', 'your own row always has yours');
select is(pg_temp.face('Amal', 'bbbbbbbb-0000-0000-0000-0000000000b2')->>'fresh', 'false', 'no look change yet: not fresh');

update rank_players set figure = '0123456789abcd' where name = 'Amal';
select is(pg_temp.face('Amal', 'bbbbbbbb-0000-0000-0000-0000000000b2')->>'fresh', 'true', 'a new character is fresh');

update rank_players set look_at = now() - interval '8 days' where name = 'Amal';
select is(pg_temp.face('Amal', 'bbbbbbbb-0000-0000-0000-0000000000b2')->>'fresh', 'false', 'fresh lasts a week');
update rank_players set figure = '0123456789abcd' where name = 'Amal';
select is(pg_temp.face('Amal', 'bbbbbbbb-0000-0000-0000-0000000000b2')->>'fresh', 'false', 'the same figure sent again changes nothing');

update rank_players set private = true where name = 'Amal';
select ok(pg_temp.face('Amal', 'bbbbbbbb-0000-0000-0000-0000000000b2')->'streak' is null, 'a private player shows nothing');

select * from finish();
rollback;
