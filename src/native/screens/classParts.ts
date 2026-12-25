// The pieces Monaya Class's screens share (docs/class.md): the teacher's (classTeach.ts) and the student's (classStudy.ts).
// Flat with a 3D edge, one accent, orange only for "again" / "not yet".
import { colN, row, type N } from '../nativeUi';
import { nativeSheet } from '../kit';
import { SEP, alpha, backBar, card, chip, iconArt, iconBtn, img, mix, tx, type Look, type Taps } from './base';
import { overlay } from './overlay';
import { WHITE, faceOf, foot } from './classLook';
import { cl } from '../../i18n/classroom';
import { dir, lang, locale, surahName, t } from '../../i18n';
import { loadMeta, type SurahMeta } from '../../data/quran';
import { matchSurahs } from '../../data/search';
import { dayNum, keyOf, localKey, weekBit } from '../../data/classPlan';
import { hasPlugin } from '../../native';
import { haptic, toast } from '../../ui/dom';

/** The one green button's colour and its foot (docs/style.md), and that green as words. */
export const GO = ['#ff58cc02', '#ff58a700'] as const;
export const green = (L: Look) => (L.dark ? '#ff7ad63a' : '#ff3f8a00');
export const orange = (L: Look) => (L.dark ? '#ffff9b5e' : '#ffb8480a');
export const red = (L: Look) => (L.dark ? '#ffff6b6b' : '#ffc8322f');

let meta: SurahMeta[] = [];
/** The surahs' names and lengths; true when they came with this call: what was drawn without them is drawn again. */
export const loadSurahs = async () => { const none = !meta.length; meta = await loadMeta(); return none; };
export const ayahsOf = (s: number) => meta[s - 1]?.ayahs ?? 0;
/** The surah's name in a list: in Arabic without the word سورة and the harakat its full form carries. */
export const nameOf = (s: number) => (meta[s - 1] ? surahName(meta[s - 1]).replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '').replace(/ٱ/g, 'ا').replace(/^سور[ةه]\s+/, '') : String(s));
/** "Al-Mulk 1–10", or the surah alone when it is all of it. */
export const what = (r: { s: number; a: number; b: number }) =>
  r.a === 1 && r.b === ayahsOf(r.s) ? nameOf(r.s) : `${nameOf(r.s)} ${r.a}${r.b > r.a ? `–${r.b}` : ''}`;

const fmt = (o: Intl.DateTimeFormatOptions) => { const m = new Map<string, Intl.DateTimeFormat>(); return (n: number) => {
  const k = String(locale()); let f = m.get(k); if (!f) m.set(k, f = new Intl.DateTimeFormat(locale(), { ...o, timeZone: 'UTC' })); return f.format(new Date(n * 86_400_000)); }; };
const longDay = fmt({ weekday: 'long' }), shortDay = fmt({ weekday: 'short' }), dated = fmt({ day: 'numeric', month: 'short' }), weekOn = fmt({ weekday: 'short', day: 'numeric', month: 'short' }), full = fmt({ weekday: 'long', day: 'numeric', month: 'long' });
export const today = (now = Date.now()) => dayNum(localKey(now));
/** A day as said at a lesson: the weekday within a week either way, else its date. */
export const dayWord = (n: number, short = false) => { const d = n - today(); return Math.abs(d) < 7 ? (short ? shortDay : longDay)(n) : d > 0 && d < 14 ? weekOn(n) : dated(n); };
export const dayFull = (n: number) => full(n);
export const dueWord = (key: string) => { const n = dayNum(key), d = n - today(); return d === 0 ? cl('cl.dueToday') : d === 1 ? cl('cl.dueTomorrow') : d < 0 ? cl('cl.r.late', { n: -d }) : cl('cl.dueDay', { day: dayWord(n) }); };
/** The week's day names from Saturday, one or two letters each. */
export const weekLetters = () => { const sat = today() - weekBit(today()); return Array.from({ length: 7 }, (_, i) => dayLetters(sat + i)); };
const dayLetters = (n: number) => (lang() === 'ar' ? 'سحنثرخج'[weekBit(n)] : shortDay(n).replace(/\.$/, '').slice(0, 2));

// ---------------------------------------------------------------- pieces

/** A card's small heading. */
export const upper = (s: string) => (dir() === 'rtl' ? s : s.toLocaleUpperCase(locale()));
export const cap = (L: Look, s: string, c = L.muted) => tx(upper(s), 14, c, { wt: 900, ls: dir() === 'rtl' ? 0 : 0.4, ln: 1 });
export type Btn = 'go' | 'grey' | 'again';
/** A full-width button: flat with an edge under it. */
export function btn(L: Look, label: string, tap: string, k: Btn = 'go', o: Partial<N> = {}, pre: N | null = null): N {
  const bg = k === 'go' ? GO[0] : k === 'again' ? mix(orange(L), L.card, L.dark ? 0.2 : 0.12) : L.card;
  const c = k === 'go' ? '#ffffffff' : k === 'again' ? orange(L) : L.text;
  return row({ minH: 52, p: [12, 14, 12, 14], r: 16, gap: 8, al: 'c', jc: 'c', bg, tap, label,
    ...(k === 'go' ? {} : { bd: [2, k === 'again' ? mix(orange(L), L.card, 0.55) : L.outline] as [number, string] }),
    edge: [4, k === 'go' ? GO[1] : k === 'again' ? mix(orange(L), L.card, 0.55) : L.outline], ...o },
    pre, tx(upper(label), 16, c, { wt: 900, ta: 'c', ls: dir() === 'rtl' ? 0 : 0.6 }));
}
/** A quiet word that does something. */
export const link = (L: Look, label: string, tap: string, c = L.muted, o: Partial<N> = {}): N =>
  colN({ minH: 44, p: [0, 4, 0, 4], jc: 'c', fit: true, tap, label, ...o }, tx(label, 15, c, { wt: 800 }));

/** Something on or off: its name, what it is for, the switch. */
export const switchRow = (L: Look, on: boolean, label: string, sub: string, tap: string): N =>
  row({ gap: 12, al: 'c', minH: 52, p: [6, 0, 6, 0], tap, label }, colN({ grow: 1, gap: 2 }, tx(label, 17, L.text, { wt: 800 }), sub ? tx(sub, 14, L.muted, { wt: 600 }) : null),
    row({ w: 52, h: 32, r: 16, p: [4, 4, 4, 4], jc: on ? 'e' : 's', fit: true, bg: on ? GO[0] : L.outline }, colN({ w: 24, h: 24, r: 12, bg: '#ffffffff' })));
/** The arrow at the end of a row that opens something: it points the way the language reads. */
export const onward = (size: number, c: string) => iconArt(dir() === 'rtl' ? 'left' : 'right', size, c);
/** Class notices on or off, as the phone answers; when it says no, where to change that. */
export async function askNotices(on: boolean) {
  haptic(8);
  const is = await (await import('../../together/clsCheck')).setNotices(on);
  if (on && !is) toast(cl('cl.nt.no'));
}
/** The switch for class notices (null where the phone has none to bring). */
export async function noticeRow(tp: Taps, L: Look, who: 'study' | 'teach', done: () => void): Promise<N | null> {
  const m = await import('../../together/clsCheck'), all = m.noticesAll(), on = await m.noticesOn();
  if (!all && who === 'teach') return null;
  return switchRow(L, on, cl('cl.nt.on'), cl(who === 'teach' ? 'cl.nt.onT' : all ? 'cl.nt.onSub' : 'cl.nt.onDue'), tp.on(() => { void askNotices(!on).then(done); }));
}
/** Offered where the answer is awaited, while the phone was not asked for leave yet (Android). */
export async function noticeOffer(tp: Taps, L: Look, label: string, done: () => void): Promise<N | null> {
  const m = await import('../../together/clsCheck');
  return m.noticesAll() && (await m.noticesOffer()) ? row({ k: 'offer', jc: 'c' }, link(L, label, tp.on(() => { void askNotices(true).then(done); }), green(L))) : null;
}

const DISCS = ['#ff7c4dff', '#ffd9499b', '#ffc9761b', '#ff1599bd', '#ff24917f', '#ff8d56d8', '#ffd95b38', '#ff3f7de0', '#ff5d8f2c', '#ffb54848'];
/** A student's letter on their own colour (a teacher's list has first names, no pictures). */
export function letterDisc(who: string, name: string, size: number, op = 1): N {
  let x = 0;
  for (const ch of who) x = (x * 31 + ch.charCodeAt(0)) >>> 0;
  const g = [...name.trim().replace(/^ال(?=..)/, '')][0] ?? '?';
  return colN({ w: size, h: size, r: size / 2, al: 'c', jc: 'c', bg: DISCS[x % DISCS.length], op, fit: true }, tx(g.toUpperCase(), Math.round(size * 0.44), '#ffffffff', { wt: 900 }));
}
/** Seven days from Saturday, filled where `bits` says so; today's empty one has a ring. */
export function weekDots(L: Look, bits: number, size: number, letters = false): N {
  const at = weekBit(today()), ls = letters ? weekLetters() : [];
  return row({ gap: letters ? 0 : Math.max(3, size * 0.4), jc: letters ? 'b' : 's', al: 'c' }, ...Array.from({ length: 7 }, (_, i) => {
    const on = !!(bits & (1 << i));
    const dot = colN({ k: `d${i}`, w: size, h: size, r: size / 2, fit: true, bg: on ? green(L) : alpha(L.text, L.dark ? 0.13 : 0.1), ...(i === at && !on ? { bd: [Math.max(1, size / 12), alpha(green(L), 0.7)] as [number, string] } : {}) });
    return letters ? colN({ k: `w${i}`, gap: 6, al: 'c', grow: 1 }, dot, tx(ls[i], 12, i === at ? L.text : L.muted, { wt: i === at ? 900 : 700 })) : dot;
  }));
}
export const pill = (s: string, c: string, L: Look): N => row({ p: [3, 9, 3, 9], r: 99, bg: alpha(c, L.dark ? 0.18 : 0.12), fit: true, al: 'c' }, tx(s, 13, c, { wt: 800, ln: 1 }));
/** Grey shapes while a page's first answer is on its way. */
export const shapes = (L: Look, n = 4): N => colN({ gap: 12, p: [16, 16, 120, 16] }, ...Array.from({ length: n }, (_, i) => colN({ k: `sk${i}`, h: i ? 74 : 120, r: 20, bg: alpha(L.text, 0.06) })));
/** Back · title with a small line under it · buttons. */
export async function head(tp: Taps, L: Look, title: string, sub: string, back: () => void, ...acts: { icon: string; label: string; go: () => void }[]): Promise<N> {
  const [b, ...ks] = await Promise.all([iconArt('back', 22, L.text), ...acts.map((a) => iconArt(a.icon, 22, L.text))]);
  const top = backBar(L, b, tp.on(() => { haptic(6); back(); }), t('common.close'), title, ...acts.map((a, i) => iconBtn(ks[i], tp.on(() => { haptic(6); a.go(); }), a.label)));
  // The title as heavy as the other screens' (their stylesheets say so, ui/screens.css), with a line under it.
  const kids = top.kids?.[0]?.kids, i = kids?.findIndex((x) => x.t === 'x') ?? -1;
  if (kids && i >= 0) {
    const h1 = { ...kids[i], wt: 900 };
    kids[i] = sub ? colN({ grow: 1 }, { ...h1, grow: undefined }, tx(sub, 13, L.muted, { wt: 700, ln: 1 })) : h1;
  }
  return top;
}

// ---------------------------------------------------------------- asking and sharing

/** One question, two answers. */
export function ask(title: string, sub: string, yes: string, danger = true): Promise<boolean> {
  return new Promise((ok) => {
    let said = false;
    nativeSheet((tp, L, close) => colN({ gap: 12, p: [6, 20, 24, 20] },
      tx(title, 21, L.text, { wt: 900, ta: 'c' }), sub ? tx(sub, 15, L.muted, { wt: 500, ta: 'c' }) : null,
      btn(L, yes, tp.on(() => { haptic(10); said = true; close(); }), danger ? 'again' : 'go', { k: 'yes' }),
      btn(L, t('common.cancel'), tp.on(close), 'grey', { k: 'no' })), () => ok(said));
  });
}
/** A short list to pick one line from. */
export function pickLine(title: string, sub: string, lines: string[], done: (i: number) => void) {
  nativeSheet((tp, L, close) => colN({ gap: 10, p: [6, 20, 24, 20] },
    tx(title, 21, L.text, { wt: 900, ta: 'c' }), sub ? tx(sub, 15, L.muted, { wt: 500, ta: 'c' }) : null,
    ...lines.map((s, i) => btn(L, s, tp.on(() => { haptic(10); close(); done(i); }), 'grey', { k: `l${i}` }))));
}
export async function shareText(text: string) {
  try {
    if (hasPlugin('Share')) { const { Share } = await import('@capacitor/share'); await Share.share({ text }); return; }
    if (navigator.share) { await navigator.share({ text }); return; }
    await navigator.clipboard.writeText(text); toast(t('copy.done'), { brief: true });
  } catch { /* closed */ }
}

// ---------------------------------------------------------------- which ayat

/** The 114 surahs with a search box. */
export function pickSurah(now: number, done: (s: number) => void) {
  let q = '';
  const pg = overlay('class-surah', async (tp, L, close) => {
    const rows = matchSurahs(meta, q);
    return { top: await head(tp, L, cl('cl.surah'), '', () => close()),
      body: colN({ p: [12, 16, 120, 16], gap: 0 },
        colN({ id: 'f:q', h: 48, r: 14, bg: L.card, bd: [1.5, L.outline] }),
        colN({ h: 8 }),
        rows.length ? null : tx(t('search.none', { q: q.trim() }), 15, L.muted, { wt: 700, ta: 'c', p: [24, 12, 0, 12] }),
        ...rows.map((m) => row({ k: `s${m.n}`, minH: 52, gap: 12, al: 'c', p: [6, 4, 6, 4], tap: tp.on(() => { haptic(6); close(() => done(m.n)); }), label: nameOf(m.n) },
          tx(String(m.n), 14, L.muted, { wt: 800, w: 34 }), tx(nameOf(m.n), 17, m.n === now ? green(L) : L.text, { wt: 800, grow: 1, ln: 1 }), tx(t('common.ayat', { n: m.ayahs }), 13, L.muted, { wt: 700, fit: true })))),
      fields: [{ id: 'f:q', hint: cl('cl.surahQ'), c: L.text, hc: L.muted, z: 16, pad: 14, enter: 'search', rtl: dir() === 'rtl' }] };
  }, { onField: (_f, v) => { q = v; pg.paint(); } });
}

export interface RangeEdit { s: number; a: number; b: number; kind: 'new' | 'review'; due: string | null }
/** One page for "set a portion" and "heard something else": what, from, to (and the day). */
export function editRange(o: { title: string; sub: string; start: RangeEdit; due: boolean; lines: (s: number, a: number, b: number) => number;
  acts: { label: string; k: Btn; go: (r: RangeEdit) => void }[]; other?: (kind: 'new' | 'review') => RangeEdit | null;
  /** Given to several at once: who can get it, who is picked (changed here), and what to say about the ones picked. */
  who?: { all: { who: string; name: string; fig: string | null }[]; on: Set<string>; say: (kind: 'new' | 'review') => string } }) {
  const r = { ...o.start }, W = o.who;
  let send = true;
  const fit = () => { const n = ayahsOf(r.s) || 1; r.a = Math.min(Math.max(1, r.a || 1), n); r.b = Math.min(Math.max(r.a, r.b || r.a), n); };
  fit();
  const pg = overlay('class-range', async (tp, L, close) => {
    const n = ayahsOf(r.s), a = Math.min(Math.max(1, r.a || 1), n), b = Math.min(Math.max(a, r.b || a), n);
    const [plus, minus, right] = await Promise.all([iconArt('plus', 20, L.text), iconArt('minus', 20, L.text), onward(18, L.muted)]);
    const set = (f: () => void) => tp.on(() => { f(); fit(); send = true; haptic(6); pg.paint(); });
    const step = (id: 'a' | 'b', label: string) => colN({ gap: 6, grow: 1 }, tx(label, 14, L.muted, { wt: 800 }),
      row({ gap: 6, al: 'c' },
        colN({ w: 40, h: 48, r: 14, al: 'c', jc: 'c', fit: true, bg: L.card, bd: [1.5, L.outline], edge: [3, L.outline], tap: set(() => { r[id]--; }), label: `${label} −` }, img(minus, 20)),
        colN({ id: `f:${id}`, grow: 1, h: 48, r: 14, bg: L.card, bd: [1.5, L.outline] }),
        colN({ w: 40, h: 48, r: 14, al: 'c', jc: 'c', fit: true, bg: L.card, bd: [1.5, L.outline], edge: [3, L.outline], tap: set(() => { r[id]++; if (r.a > r.b) r.b = r.a; }), label: `${label} +` }, img(plus, 20))));
    // Three digits in the middle of what the two buttons leave (a 320 px phone too).
    const pad = Math.max(4, ((innerWidth - 44) / 2 - 92 - 46) / 2);
    const lines = o.lines(r.s, a, b);
    const kind = (k: 'new' | 'review') => chip(L, cl(k === 'new' ? 'cl.kNew' : 'cl.kReview'), set(() => { if (r.kind === k) return; r.kind = k; const x = o.other?.(k); if (x) Object.assign(r, x); }), r.kind === k);
    const t0 = today();
    const dues: [string | null, string][] = [[null, cl('cl.noDue')], [keyOf(t0 + 1), cl('cl.tomorrow')], ...Array.from({ length: 6 }, (_, i) => [keyOf(t0 + 2 + i), i < 5 ? dayWord(t0 + 2 + i) : cl('cl.weekOn')] as [string, string])];
    if (r.due && !dues.some(([k]) => k === r.due)) dues.splice(1, 0, [r.due, dayWord(dayNum(r.due))]);
    const out = { ...r, a, b }, sent = send;
    send = false;
    let whoN: N | null = null;
    if (W) {
      const G = green(L), [ck, all] = await Promise.all([iconArt('check', 14, WHITE), iconArt('users', 26, L.text)]), D = 54, every = W.all.every((x) => W.on.has(x.who));
      const one = (k: string, name: string, pic: N, on: boolean, tap: string) => colN({ k, w: 68, gap: 6, al: 'c', fit: true, p: [2, 0, 2, 0], tap, label: on ? `${name} ✓` : name },
        colN({ w: D + 8, h: D + 8, r: (D + 8) / 2, al: 'c', jc: 'c', fit: true, bd: [3, on ? G : '#00000000'] }, pic,
          on ? colN({ abs: [null, -2, -2, null], w: 24, h: 24, r: 12, bg: GO[0], bd: [2, L.bg], al: 'c', jc: 'c', anim: 'pop', k: 'on' }, img(ck, 14)) : null),
        tx(name, 14, on ? L.text : L.muted, { wt: on ? 900 : 700, ln: 1, ta: 'c' }));
      const pics = await Promise.all(W.all.map((x) => faceOf(x.who, x.name, x.fig, D)));
      whoN = colN({ gap: 8 }, colN({ p: [0, 16, 0, 16] }, tx(cl('cl.who'), 14, L.muted, { wt: 800 })),
        row({ id: 'who', hs: true, gap: 6, al: 's', p: [0, 12, 0, 12] },
          one('all', cl('cl.everyone'), colN({ w: D, h: D, r: D / 2, bg: L.card, bd: [2, L.outline], al: 'c', jc: 'c', fit: true }, img(all, 26)), every, tp.on(() => { haptic(6); if (every) W.on.clear(); else for (const x of W.all) W.on.add(x.who); pg.paint(); })),
          ...W.all.map((x, i) => one(x.who, x.name, pics[i], W.on.has(x.who), tp.on(() => { haptic(6); if (!W.on.delete(x.who)) W.on.add(x.who); pg.paint(); })))),
        W.say(r.kind) ? colN({ p: [0, 16, 0, 16] }, tx(W.say(r.kind), 14, L.muted, { wt: 700 })) : null);
    }
    const some = !W || W.on.size > 0;
    return { top: await head(tp, L, o.title, o.sub, () => close()),
      body: colN({ p: [16, 0, 24, 0], gap: 18 }, whoN, colN({ p: [0, 16, 0, 16], gap: 18 },
        row({ gap: 8 }, kind('new'), kind('review')),
        colN({ gap: 6 }, tx(cl('cl.surah'), 14, L.muted, { wt: 800 }),
          row({ h: 52, r: 14, p: [0, 14, 0, 14], al: 'c', gap: 8, bg: L.card, bd: [1.5, L.outline], edge: [3, L.outline], label: nameOf(r.s),
            tap: tp.on(() => { haptic(6); pickSurah(r.s, (s) => { if (s !== r.s) { r.s = s; r.a = 1; r.b = Math.min(ayahsOf(s), s >= 78 ? 999 : 5); } fit(); send = true; pg.paint(); }); }) },
            tx(nameOf(r.s), 18, L.text, { wt: 900, grow: 1, ln: 1 }), tx(t('common.ayat', { n }), 14, L.muted, { wt: 700, fit: true }), img(right, 18))),
        row({ gap: 12 }, step('a', cl('cl.from')), step('b', cl('cl.to'))),
        row({ gap: 10, al: 'c' }, a === 1 && b === n ? null : chip(L, cl('cl.whole'), set(() => { r.a = 1; r.b = n; })), tx(lines <= 1 ? cl('cl.words1') : cl('cl.words', { n: lines }), 14, L.muted, { wt: 600, grow: 1 })),
        o.due ? colN({ gap: 8 }, tx(cl('cl.due'), 14, L.muted, { wt: 800 }), row({ gap: 8, wrap: true }, ...dues.map(([k, s]) => chip(L, s, set(() => { r.due = k; }), r.due === k, { k: `due${k}` })))) : null)),
      dock: foot({ p: [12, 16, 16, 16], gap: 10, bg: L.bg },
        tx([what(out), o.due && r.due ? dueWord(r.due) : ''].filter(Boolean).join(SEP()), 18, L.text, { wt: 900, ta: 'c', ln: 1 }),
        row({ gap: 10 }, ...o.acts.map((x, i) => btn(L, W ? cl('cl.giveN', { n: W.on.size }) : x.label, tp.on(() => { if (!some) { toast(cl('cl.giveWho')); return; } haptic(12); close(() => x.go({ ...out, due: o.due ? r.due : null })); }), some ? x.k : 'grey', { k: `act${i}`, grow: 1 })))),
      fields: (['a', 'b'] as const).map((id) => ({ id: `f:${id}`, num: true, c: L.text, hc: L.muted, z: 18, pad, enter: 'done' as const, ...(sent ? { value: String(r[id]) } : {}) })) };
  }, { onField: (f, v, submit) => { const x = Number(v.replace(/\D/g, '')) || 0; if (f === 'f:a') r.a = x; else r.b = x; if (submit) { fit(); send = true; } pg.paint(); } });
}
export { SEP, card };
