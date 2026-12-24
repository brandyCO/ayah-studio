// Monaya Class, the thinking part (src/data/classPlan.ts): `node scripts/check-class.mjs`. Goes through a halaqah's taps on
// the bundled Quran: what a hearing does to the roster, what is late, who comes first, and the next portion offered.
import { readFile } from 'node:fs/promises';
import { createServer } from 'vite';

const server = await createServer({ root: new URL('..', import.meta.url).pathname, logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' });
const C = await server.ssrLoadModule('/src/data/classPlan.ts');
const quran = JSON.parse(await readFile(new URL('../public/data/quran-uthmani.json', import.meta.url), 'utf8')).surahs;
const ayahs = (s) => quran[s - 1].length;
const len = (s, a) => (quran[s - 1][a - 1] ?? '').split(' ').length - 1;

let n = 0, bad = 0;
const is = (got, want, what) => { n++; if (JSON.stringify(got) !== JSON.stringify(want)) { bad++; console.error(`✗ ${what}\n    got  ${JSON.stringify(got)}\n    want ${JSON.stringify(want)}`); } };
const DAY = 86_400_000, now = new Date(2027, 0, 13, 17, 0).getTime(); // a Wednesday
const who = 'kaaaaaaaaa1';
const empty = { class: { id: 'c', name: 'Sat halaqah' }, plan: { selling: false, seats: 60, used: 0, trial_until: null, paid: null }, at: new Date(now).toISOString(), gone: [], people: [] };
const play = (ops, from = empty) => ops.reduce((r, o) => C.applyOp(r, o, now), from);
const add = { t: 'kept', who, name: 'Yusuf', at: now };
const set = (id, kind, s, a, b, due = null) => ({ t: 'portion', id, who, kind, s, a, b, due, at: now });
let hn = 0;
const hear = (kind, s, a, b, good = true, por = null, ago = 0) => ({ t: 'heard', id: `h${String(++hn).padStart(9, '0')}`, who, kind, s, a, b, good, line: null, rec: null, por, at: now - ago * DAY });
const me = (r) => r.people.find((p) => p.who === who);

// a week starts on Saturday
is(['2027-01-09', '2027-01-13', '2027-01-15'].map((d) => C.weekBit(C.dayNum(d))), [0, 4, 6], 'Saturday is the first day, Friday the last');

// one lesson
let r = play([add]);
is([r.people.length, r.plan.used], [1, 1], 'a child is added');
is(play([add], r).people.length, 1, 'once');
r = play([set('p1', 'new', 67, 1, 10, '2027-01-14')], r);
is(me(play([hear('new', 67, 1, 6, true, 'p1')], r)).portions.length, 1, 'part of the portion leaves it open');
is(me(play([hear('new', 67, 1, 10, false, 'p1')], r)).portions.length, 1, 'Again leaves it open');
const good = hear('new', 67, 1, 10, true, 'p1');
let g = play([good], r);
is([me(g).portions.length, me(g).last[0], me(g).held, C.heardToday(me(g), now), me(g).hdays], [0, { s: 67, a: 1, b: 10, kind: 'new' }, [[67, 1, 10, Math.floor(now / DAY), 1, 0]], true, 1 << 4], 'Good finishes it');
is(me(play([good], g)).heard.length, 1, 'the same tap twice counts once');
is(me(play([{ t: 'unheard', id: good.id }], g)).portions.map((p) => p.id), ['p1'], 'undo opens it again');
is(me(play([set('p2', 'new', 67, 11, 20), set('p3', 'review', 78, 1, 40)], r)).portions.map((p) => p.id), ['p2', 'p3'], 'one open portion of each kind');
let d = play([{ t: 'drop', who }], r);
is([d.people.length, d.gone[0].name, d.plan.used], [0, 'Yusuf', 0], 'taken off the class');
is(play([{ t: 'back', who }], d).people.length, 1, 'and back');

// the next portion
const next = (ops) => C.nextNew(me(play([add, ...ops])), ayahs, len);
is(next([]), null, 'nothing to go by for someone new');
is(next([set('q', 'new', 67, 1, 10), hear('new', 67, 1, 10, true, 'q')]), { s: 67, a: 11, b: 21 }, 'as much as last time, from the next ayah');
is(next([hear('new', 67, 1, 13), hear('new', 67, 14, 27)]), { s: 67, a: 28, b: 30 }, 'to the end of the surah');
is(next([hear('new', 114, 1, 6), hear('new', 113, 1, 5)]), { s: 112, a: 1, b: 4 }, "back through Juz 'Amma");
is(next([hear('new', 1, 1, 7), hear('new', 2, 1, 5)]).s, 2, 'forwards in Al-Baqarah');
is(next([hear('new', 78, 1, 40), hear('new', 79, 1, 46)]), { s: 80, a: 1, b: 42 }, 'and forwards from An-Naba when they go that way');
is(next([hear('new', 109, 1, 6), hear('new', 108, 1, 3)]).s, 107, 'a short surah');
is(next([hear('new', 105, 1, 5), hear('new', 104, 1, 9), hear('new', 103, 1, 3)]), { s: 102, a: 1, b: 8 }, 'does not make the next portion small');
is(next([set('q', 'new', 2, 1, 5)]).a, 6, 'after the open one');
for (let s = 1; s <= 114; s++) {
  let a = 1, steps = 0;
  for (; a <= ayahs(s) && steps < 400; steps++) {
    const b = Math.min(ayahs(s), a + 4), x = next([hear('new', s, a, b)]);
    if (!x) { is(s === 114 || s === 1, true, `${s}: an end`); break; }
    if (x.a < 1 || x.b < x.a || x.b > ayahs(x.s)) { is(x, 'ayat that exist', `after ${s}:${a}-${b}`); break; }
    a = b + 1;
  }
}

// reviews
const late = (ops) => C.reviews(me(play([add, ...ops])), len, now);
is(late([hear('new', 78, 1, 40, true, null, 2)]), [], 'heard two days ago: not yet');
is(late([hear('new', 78, 1, 40, true, null, 7)]).map(({ last: _, ...v }) => v), [{ s: 78, a: 1, b: 40, late: 4, weak: false }], 'a week ago: four days late, as one');
is(late([hear('new', 78, 1, 40, true, null, 20), hear('review', 78, 1, 40, true, null, 9)]).map((x) => x.late), [2], 'heard well twice: a week between');
is(late([hear('new', 78, 1, 40, true, null, 5), hear('review', 78, 1, 20, false, null, 3)]).map((x) => [x.a, x.b, x.weak]), [[1, 40, true]], 'Again brings it back the next day');
is(late([hear('new', 67, 1, 5, true, null, 1), hear('new', 67, 6, 10, false, null, 0)]).length, 0, 'Again on the next ayat leaves the held ones alone');
is(late([hear('new', 78, 1, 40, true, null, 9), set('v', 'review', 78, 1, 40)]), [], 'what is set is not asked twice');
is(late(Array.from({ length: 15 }, (_, i) => hear('new', 2, i * 19 + 1, Math.min(286, (i + 1) * 19), true, null, 30))).length > 4, true, 'Al-Baqarah comes in parts');
is(C.holds(me(play([add, hear('new', 114, 1, 6), hear('new', 78, 1, 20), hear('new', 78, 21, 40), hear('new', 67, 1, 10)])), ayahs), { full: [78, 114], part: [{ s: 67, a: 1, b: 10 }] }, 'held by heart');

// who comes first
const kid = (w, ops) => [{ t: 'kept', who: w, name: w, at: now - 20 * DAY }, ...ops.map((o) => ({ ...o, who: w }))];
r = play([...kid('a-heard', [hear('new', 114, 1, 6)]), ...kid('b-fine', [hear('new', 114, 1, 6, true, null, 1), set('b1', 'new', 113, 1, 5, '2027-01-14')]),
  ...kid('c-none', [hear('new', 114, 1, 6, true, null, 1)]), ...kid('d-late', [set('d1', 'new', 114, 1, 6, '2027-01-11')])]);
is(C.sorted(r, 'need', len, now).map((p) => p.who), ['d-late', 'c-none', 'b-fine', 'a-heard'], 'the late one first, the one heard today last');
is(C.sorted(r, 'name', len, now).map((p) => p.who), ['a-heard', 'b-fine', 'c-none', 'd-late'], 'or by name');
is(C.need(r.people.find((p) => p.who === 'd-late'), len, now), { k: 'late', n: 2, score: 702 }, 'two days late');

// days
is(C.nextDue(me(play([add, hear('new', 114, 1, 6), hear('new', 113, 1, 5, true, null, 4), hear('new', 112, 1, 4, true, null, 7)])), now), '2027-01-17', 'due after the usual gap between lessons');
is(C.nextDue(me(play([add])), now), '2027-01-20', 'or in a week');
is(C.thisWeek({ ...g, at: new Date(now - 7 * DAY).toISOString() }, now).people[0].hdays, 0, "last week's days are not this week's");

// words: English plurals are filled by fill() (src/i18n/index.ts), which wants one / other with no placeholder inside
// ("{n, plural, one {{what} …" showed raw on the phone)
const src = await readFile(new URL('../src/i18n/classroom.ts', import.meta.url), 'utf8'), english = src.slice(0, src.search(/[\u0600-\u06ff]/));
is([...english.matchAll(/^\s*'(cl\.[\w.]+)':(.*)$/gm)].filter(([, , w]) => w.replace(/\{(\w+), plural, one \{([^{}]*)\} other \{([^{}]*)\}\}/g, '').includes(', plural')).map((m) => m[1]), [], 'English plurals the phone can fill');

console.log(bad ? `${bad} of ${n} failed` : `Class: ${n} checks passed`);
await server.close();
process.exit(bad ? 1 : 0);
