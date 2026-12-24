// Family (13 and up): a cheer or a du'a for one person (both from fixed lists: nothing to moderate, nothing to word), the
// cheers waiting for you, and a small goal for someone. Du'a are whole ayat from the bundled Quran with their translation
// (rule 1: never typed, never cut), always as a card of their own, never as a character's words in a bubble.
import { colN, row, type N } from '../nativeUi';
import { iconArt, img, mix, tx, type Built, type Look, type Taps } from './base';
import { overlay } from './overlay';
import { fieldStyle } from './dialogs';
import { nativeSheet } from '../kit';
import { choice, dockOf, groupBand, INFO, mainBtn, objArt, part, pickChip, say, SIDE, textBtn, tickArt, VIOLET } from './peopleParts';
import { archBack, bandBar, failed, firstName, memberOf, metaKept, needMeta } from './familyNative';
import { plainBar, plainTitle } from './familyFlows';
import { CHEERS, DUAS, famBack, famCheer, famGoalOffer, famKept, famSeen, type FamCheer, type FamGoal } from '../../together/fam';
import { surahText, surahTranslation, loadMeta } from '../../data/quran';
import { weekEndAt } from '../../data/rankDay';
import { dayKey } from '../../data/readLog';
import { FOLK } from '../../ui/pathFolk';
import { DEFAULT, encode, parse } from '../../ui/figure';
import { myFigureCode } from '../../ui/nowArt';
import { haptic, toast } from '../../ui/dom';
import { locale, surahName, uiRef } from '../../i18n';
import { fyt, type FamKey } from '../../i18n/family';

const mine = () => myFigureCode() ?? encode({ ...DEFAULT, hold: 0 });
const cheerText = (i: number) => fyt(`fy.c${i}` as FamKey);
/** The user's character with its hands raised in du'a (their own look; what it holds is put down). */
const duaCode = (code: string) => { const f = parse(code); return f ? encode({ ...f, hold: 4 }) : code; };

interface Dua { ar: string; tr: string; ref: string }
let duas: Dua[] | null = null;
async function loadDuas(): Promise<Dua[]> {
  if (duas) return duas;
  const meta = await loadMeta();
  return (duas = await Promise.all(DUAS.map(async ([s, a]) => { const [ar, tr] = await Promise.all([surahText(s), surahTranslation(s).catch(() => [] as string[])]); return { ar: ar[a - 1], tr: tr[a - 1] ?? '', ref: uiRef(meta[s - 1], a) }; })));
}
const rtlText = (s: string) => /[\u0590-\u08ff]/.test(s);
/** A du'a from the Quran, whole: the ayah, its translation, where it is. */
const duaCard = (L: Look, d: Dua, z = 25): N[] => [tx(d.ar, z, L.text, { f: 'q', wt: 400, lh: Math.round(z * 1.95), rtl: true, ta: 'c' }),
  ...(d.tr ? [tx(d.tr, 15, L.muted, { wt: 600, ta: 'c', lh: 22, rtl: rtlText(d.tr) })] : []), tx(d.ref, 13, L.muted, { wt: 800, ta: 'c' })];

/** What the character says, beside it: a bubble with its tail toward the character. */
const bubble = (L: Look, s: string): N => row({ k: 'bub', grow: 1, al: 'c', gap: 0 }, colN({ grow: 1, r: 18, bg: L.card, bd: [2, L.line], p: [14, 16, 14, 16] }, tx(s, 19, L.text, { wt: 800, lh: 26 })));

// ---------- sending ----------

export function openCheer(mid: string, tab: 'cheer' | 'dua' = 'cheer') {
  let which: 'cheer' | 'dua' = tab, line = 0, busy = false;
  void loadDuas().then(() => pg.paint()).catch(() => {});
  const pg = overlay('fam-cheer', async (tp, L, close): Promise<Built> => {
    const m = memberOf(famKept(), mid), name = firstName(m?.name ?? '');
    const send = async () => {
      if (busy || !m) return;
      busy = true; pg.paint();
      try {
        const now = await famCheer(mid, which, line);
        haptic(14);
        toast(now ? fyt('fy.sentTo', { name }) : fyt('fy.sending'));
        close();
      } catch (e) { failed(e); busy = false; pg.paint(); }
    };
    const [heartK, duaK] = await Promise.all([objArt('heart', 26), objArt('dua', 26)]);
    const seg = (k: 'cheer' | 'dua', ic: string, text: string) => { const on = which === k; return row({ k: `t:${k}`, grow: 1, h: 48, r: 14, gap: 8, al: 'c', jc: 'c', label: text, tap: tp.on(say(() => { if (which !== k) { which = k; line = 0; pg.paint(); } })),
      bg: on ? mix(INFO[0], L.card, L.dark ? 0.2 : 0.13) : L.card, bd: [2, on ? mix(INFO[0], L.card, 0.6) : L.line], edge: [4, on ? mix(INFO[0], L.card, 0.6) : L.line] }, img(ic, 26), tx(text, 16, on ? (L.dark ? '#ff7fd3ff' : '#ff0f7fb5') : L.text, { wt: 900, ln: 1 })); };
    const list: N[] = which === 'cheer'
      ? Array.from({ length: CHEERS }, (_, i) => choice(L, `c${i}`, cheerText(i), line === i, tp.on(say(() => { line = i; pg.paint(); }))))
      : (duas ?? []).map((d, i) => { const on = line === i; return colN({ k: `d${i}`, r: 16, gap: 8, p: [14, 16, 14, 16], label: `${d.ref}. ${d.tr}`, tap: tp.on(say(() => { line = i; pg.paint(); })),
        bg: on ? mix(INFO[0], L.card, L.dark ? 0.2 : 0.13) : L.card, bd: [2, on ? mix(INFO[0], L.card, 0.6) : L.line], edge: [4, on ? mix(INFO[0], L.card, 0.6) : L.line] }, ...duaCard(L, d)); });
    const w = 96, h = Math.round(w * 1.31);
    return { top: await plainTitle(tp, L, fyt(which === 'cheer' ? 'fy.cheerFor' : 'fy.duaForThem', { name }), () => close()), bg: L.bg,
      body: colN({ p: [6, SIDE, 28, SIDE], gap: 18 },
        // The same head for both, so the two halves stay where they are when one is tapped.
        row({ k: 'say', gap: 12, al: 'c' }, colN({ w, h, fit: true }, tp.actor('fam-say', which === 'dua' ? duaCode(mine()) : mine(), w, h)), bubble(L, which === 'cheer' ? cheerText(line) : fyt('fy.duaSay'))),
        row({ gap: 10 }, seg('cheer', heartK, fyt('fy.cheer')), seg('dua', duaK, fyt('fy.dua'))),
        colN({ k: `l:${which}`, gap: 10 }, ...list)),
      dock: dockOf(L, mainBtn(fyt('fy.send'), tp.on(say(() => void send())), { off: busy || !m || (which === 'dua' && !duas), L })) };
  }, { events: ['theme-changed'] });
}

// ---------- cheers waiting for you ----------

let showing = false;
/** The cheers not seen yet, one page each, the newest first; each can be answered once (a heart, or Ameen). */
export async function showWaiting(only?: number) {
  const all = (famKept()?.cheers ?? []).filter((c) => (only ? c.id === only : !c.seen)).sort((a, b) => b.id - a.id);
  if (showing || !all.length) return;
  showing = true;
  let i = 0;
  if (all.some((c) => c.kind === 'dua')) await loadDuas().catch(() => {});
  const pg = overlay('fam-got', async (tp, L, close): Promise<Built> => {
    const c: FamCheer = all[i], from = memberOf(famKept(), c.from), name = firstName(from?.name ?? ''), left = all.length - i - 1, dua = c.kind === 'dua';
    const on = () => { famSeen([c.id]); if (i < all.length - 1) { i++; pg.paint(); } else close(); };
    const back = () => { haptic(14); void famBack(c.id).catch(failed); on(); };
    const W = innerWidth, H = Math.min(300, Math.round(innerHeight * 0.36)), code = from?.figure ?? null, d = dua ? duas?.[c.line] : null;
    const icon = await objArt(dua ? 'dua' : 'heart', 56);
    return { top: await bandBar(tp, '', () => { famSeen(all.map((x) => x.id)); close(); }), bg: L.bg, enter: 'up',
      body: colN({ gap: 0 }, await groupBand(tp, L, [{ id: `f${c.id}`, code: code && dua ? duaCode(code) : code, me: !!code, off: !code }], { W, H, c: VIOLET, ghost: FOLK[1][0], back: await archBack(W, H), id: 'fam-gt' }),
        colN({ k: `c${c.id}`, p: [22, 24, 28, 24], gap: 14 },
          colN({ al: 'c', k: 'ic' }, colN({ self: 'c', anim: 'pop' }, img(icon, 56))),
          tx(fyt(dua ? 'fy.duaFor' : 'fy.n.cheer', { name }), 18, L.muted, { wt: 800, ta: 'c' }),
          ...(d ? duaCard(L, d, 27) : dua ? [] : [tx(cheerText(c.line), 28, L.text, { wt: 900, ta: 'c', lh: 35 })]))),
      dock: dockOf(L, c.back ? mainBtn(fyt('fy.close'), tp.on(say(on))) : mainBtn(dua ? fyt('fy.ameen') : fyt('fy.heart'), tp.on(back)),
        left ? textBtn(L, fyt('fy.more', { n: left }), tp.on(say(on))) : c.back ? null : textBtn(L, fyt('fy.close'), tp.on(say(on)))) };
  }, { events: ['theme-changed'], onClose: () => { showing = false; } });
}

// ---------- a small goal ----------

const DAYS = [3, 5, 7], PAGES = [5, 10, 20];
export function openGoal(mid: string) {
  let kind: FamGoal['kind'] = 'days', surah = 112, days = 5, pages = 5, promise = '', due = 0, busy = false;
  const fri = weekEndAt(), dues = [0, 7, 21].map((d) => { const x = new Date(fri); x.setDate(x.getDate() + d); return dayKey(x); });
  void needMeta().then(() => pg.paint());
  const pg = overlay('fam-goal', async (tp, L, close): Promise<Built> => {
    const st = famKept(), m = memberOf(st, mid), name = firstName(m?.name ?? ''), meta = metaKept();
    const send = async () => {
      if (busy) return;
      busy = true; pg.paint();
      const target = kind === 'surah' ? surah : kind === 'days' ? days : pages;
      try { await famGoalOffer(mid, kind, target, dues[kind === 'days' ? 0 : due], promise); haptic(14); toast(fyt('fy.sentTo', { name })); close(); } catch (e) { failed(e); busy = false; pg.paint(); }
    };
    const set = (k: FamGoal['kind']) => tp.on(say(() => { kind = k; pg.paint(); }));
    const chevK = await iconArt('down', 20, L.muted), goalK = await objArt('goal', 64);
    const nums = (list: number[], v: number, f: (n: number) => void) => row({ k: 'nums', gap: 10, p: [0, 0, 4, 0] }, ...list.map((n) => pickChip(L, String(n), v === n, tp.on(say(() => { f(n); pg.paint(); })))));
    const pickS = tp.on(say(() => pickSurah(surah, (n) => { surah = n; pg.paint(); })));
    const date = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short' });
    return { top: await plainBar(tp, L, () => close()), bg: L.bg,
      body: colN({ p: [4, 0, 28, 0], gap: 0 },
        row({ p: [0, SIDE, 0, SIDE], gap: 14, al: 'c' }, img(goalK, 64), tx(fyt('fy.goalTitle', { name }), 26, L.text, { wt: 900, lh: 32, grow: 1 })),
        colN({ p: [20, SIDE, 0, SIDE], gap: 10 },
          choice(L, 'days', fyt('fy.gDays', { n: days }), kind === 'days', set('days')), kind === 'days' ? nums(DAYS, days, (n) => { days = n; }) : null,
          choice(L, 'surah', fyt('fy.gSurah', { surah: meta ? surahName(meta[surah - 1]) : '' }), kind === 'surah', set('surah')),
          kind === 'surah' ? row({ k: 'ps', h: 50, r: 14, p: [0, 14, 0, 14], gap: 8, al: 'c', bg: L.card, bd: [2, L.line], tap: pickS, label: meta ? surahName(meta[surah - 1]) : '' }, tx(meta ? `${surah}. ${surahName(meta[surah - 1])}` : '', 16, L.text, { wt: 800, grow: 1, ln: 1 }), img(chevK, 20)) : null,
          choice(L, 'pages', fyt('fy.gPages', { n: pages }), kind === 'pages', set('pages')), kind === 'pages' ? nums(PAGES, pages, (n) => { pages = n; }) : null),
        kind === 'days' ? null : part(L, 'due', fyt('fy.byWhen'), null, row({ gap: 10, wrap: true }, ...dues.map((d, i) => pickChip(L, date(d), due === i, tp.on(say(() => { due = i; pg.paint(); })))))),
        part(L, 'pr', fyt('fy.promise'), null, colN({ id: 'f:prom', h: 54, r: 14, bg: L.card, bd: [2, L.line] }))),
      dock: dockOf(L, mainBtn(fyt('fy.sendGoal'), tp.on(say(() => void send())), { off: busy || !m, L })),
      fields: [{ id: 'f:prom', ...fieldStyle(L), z: 17, hint: fyt('fy.promisePh'), enter: 'done' }] };
  }, { events: ['theme-changed'], onField: (_f, v) => { promise = v.slice(0, 80); } });
}

/** The 114 surahs to pick from, the shortest of Juz 'Amma first (where people start), then in order. */
export async function pickSurah(now: number, then: (n: number) => void) {
  const meta = await needMeta();
  if (!meta) return;
  const order = [1, ...Array.from({ length: 37 }, (_, i) => 114 - i), ...Array.from({ length: 76 }, (_, i) => i + 2)];
  nativeSheet(async (tp, L, close) => {
    const tick = await tickArt(20, L.dark ? '#ff7fd3ff' : '#ff0f7fb5');
    return colN({ p: [10, 8, 24, 8], gap: 0 }, ...order.map((n) => row({ k: `s${n}`, gap: 12, al: 'c', p: [0, 12, 0, 12], h: 52, r: 12, tap: tp.on(say(() => { close(); then(n); })), label: surahName(meta[n - 1]) },
      tx(String(n), 15, L.muted, { wt: 800, w: 34, ln: 1 }), tx(surahName(meta[n - 1]), 17, L.text, { wt: n === now ? 900 : 700, grow: 1, ln: 1 }), n === now ? img(tick, 20) : null)));
  }, undefined, true);
}
