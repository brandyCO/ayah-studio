-- Misreading test recordings (20261224160000_misread_clips.sql): only a live link saves, caps hold, owner-only admin,
-- delete works, no direct table access.
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;
select plan(9);
insert into tag_invites (code, name, admin) values ('MRADMINTESTCODE0001', 'owner', true) on conflict do nothing;
select misread_new_link('MRADMINTESTCODE0001', 'Tester', false) as c \gset
select is(length(:'c'), 64, 'links are 64 random hex characters');
select throws_ok($$select misread_new_link('nope', 'x', false)$$, '42501', 'Not allowed', 'only the owner makes links');
select is((misread_hello(:'c'))->>'name', 'Tester', 'hello names the reader');
select lives_ok(format($$select misread_add(%L, 'p1', 'correct', 67, 3, null, 'yes', 'webm', 4000, %L)$$, :'c', encode('\x1a45dfa3aabb'::bytea, 'base64')), 'a WebM clip saves');
select throws_ok(format($$select misread_add(%L, 'p2', 'correct', 67, 4, null, 'yes', 'webm', 4000, %L)$$, :'c', encode('hello'::bytea, 'base64')), '22023', 'Bad clip', 'not audio is refused');
select throws_ok(format($$select misread_add(%L, 'p3', 'correct', 67, 4, null, 'yes', 'webm', 30000, %L)$$, :'c', encode('\x1a45dfa3'::bytea, 'base64')), '22023', 'Bad clip', 'over 25 s is refused');
select misread_set('MRADMINTESTCODE0001', :'c', false);
select throws_ok(format($$select misread_hello(%L)$$, :'c'), '28000', 'This link is not open', 'a switched-off link is closed');
select is(misread_forget(:'c'), 1, 'delete works after switching off');
set local role anon;
select throws_ok($$select * from misread_clips$$, '42501', null, 'no direct table access');
select * from finish();
rollback;
