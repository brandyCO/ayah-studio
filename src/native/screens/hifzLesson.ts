// A hifz lesson on the phone (ui/lesson.ts keeps the logic and the web's screen): the meaning, the listening with the
// words lit, the practice with fading hints, the exercises, the tasmi' from memory with Follow my voice, the check and
// the end, all built from the lesson's own state (`LessonModel`) and drawn by the kit; the real Madinah page is the
// phone's page view (../mushafPageView.ts) between the kit's top bar and its dock, each word in its state. The Quran
// text goes over as it is, word by word, never cut (rule 1); the reference stays in the top bar (rule 2).
import { colN, row, safe, type N } from '../nativeUi';
import { alpha, drawn, iconArt, img, mix, surface, svgArt, tx, type Look, type Taps } from './base';
import { overlay, type Overlay } from './overlay';
import { BLUE, BLUE_E, GREEN, GREEN_E, RED, RED_E, WHITE, arText, btn } from '../courseUi';
import { lampInner } from './courseViews';
import { openPageView, pageViewAvailable, type PageView } from '../mushafPageView';
import type { DrillRun, KindCtx } from '../../ui/lessonKinds';
import { LAMPS, REFILL_PRICE, lamps, refillLamps } from '../../data/learnLamps';
import { earnTarget, untilNext } from '../../ui/learnLamps';
import { loadMeta } from '../../data/quran';
import { surahName, t } from '../../i18n';
import { lt } from '../../i18n/learn';
import { hifzBadge } from '../../ui/hifzBadge';
import { haptic, toast } from '../../ui/dom';
import { sfx } from '../../ui/sfx';

export type Act = { t: 'b'; label: string; on: () => void; main?: boolean; live?: boolean; beta?: boolean; dot?: 'rec' | 'mic' }
  | { t: 'p'; text: string; muted?: boolean } | { t: 'r'; acts: Act[] };
export interface PageMap { pages: number[]; /** page key "s:a:p" → state */ states: Record<string, string>; lines: Record<string, string>; /** page key → [a, i] */ at: Map<string, [number, number]>; /** "a:i" → page keys */ keysOf: Map<string, string[]> }
export type End =
  | { k: 'done'; tier: number; state: '' | 'locked'; title: string; sub: string; acts: Act[] }
  | { k: 'plain'; title: string; sub: string; acts: Act[] }
  | { k: 'rest'; recite?: () => void; resume: () => void; review: (s: number) => void };
export interface LessonModel {
  s: number; title: string; back: string; backLabel: string; figure: string;
  ref(): string;
  badge(): { tier: number; state: '' | 'due' | 'locked' };
  steps(): { label: string; on: boolean }[];
  goal(): string; phases(): string[]; cur(): number;
  phase(): string;
  page(): boolean; meaningOn(): boolean;
  range(): [number, number]; words: string[][]; trans: string[]; tr: { lang: string; dir: string; name: string };
  state(a: number, i: number): string;
  pageMap(): PageMap;
  pop(): { ar: string; mean: string; ref: string } | null;
  status(): string; playing(): boolean; speed(): string; reps(): string;
  acts(): Act[];
  kind(): 'meaning' | DrillRun | null; ctx(): KindCtx;
  end(): End | null;
  tap(a: number, i: number): void; play(): void; cycleSpeed(): void; cycleReps(): void; toggleView(): void; toggleMeaning(): void;
  reciter(): { name: string; open(): void };
}
export interface LessonKit { paint(): void; words(keys: Iterable<string>): void; similar(pairs: Promise<SimPair[]>): void; gone(): void }
export interface SimPair { here: { ref: string; ws: string[]; same: boolean[] }; there: { ref: string; ws: string[]; same: boolean[] } }

const TOOLS = new Set(['listen', 'practice', 'memory', 'check']);
const TRANS = new Set(['listen', 'practice', 'check']);
const AMBER = '#ffe08a00';

/** Ayat view and exercise words: a word's look from its lesson state. */
function wordLook(st: string, L: Look): { bg?: string; c: string; bar?: string } {
  const has = (k: string) => st.split(' ').includes(k);
  if (has('lit')) return { bg: alpha(L.accent, 0.2), c: L.accent };
  if (has('missed')) return { bg: alpha(RED, 0.14), c: RED, bar: RED };
  if (has('wrong') || has('skipped')) return { c: RED, bar: RED };
  if (has('harakah')) return { c: L.text, bar: AMBER };
  if (has('heard')) return { c: L.accent };
  if (has('hint')) return { bg: alpha(L.text, 0.12), c: alpha(L.text, 0.22) };
  if (has('hidden')) return { bg: alpha(L.text, 0.12), c: '#00000000' };
  if (has('helped')) return { c: L.text, bar: '#fff59f00' };
  if (has('unclear')) return { c: L.text, bar: alpha(L.text, 0.4) };
  return { c: L.text };
}
const wordBox = (w: string, st: string, L: Look, tap: string, z = 30): N => {
  const lk = wordLook(st, L);
  return colN({ p: [2, 5, lk.bar ? 0 : 3, 5], r: 8, bg: lk.bg, tap, label: w, fit: true, al: 'x' },
    tx(w, z, lk.c, { f: 'q', wt: 400, lh: Math.round(z * 1.9), rtl: true }),
    lk.bar ? colN({ h: 3, r: 2, bg: lk.bar }) : null);
};

export function mountLessonKit(root: HTMLElement, m: LessonModel): LessonKit {
  let pv: PageView | null = null, pvKey = '', opening = false, noPv = !pageViewAvailable(), covered = 0, gone = false;
  let rect: { x: number; y: number; w: number; h: number } | null = null;
  let meta: Awaited<ReturnType<typeof loadMeta>> | null = null;
  void loadMeta().then((x) => { meta = x; });
  const usePage = () => m.page() && !noPv;
  const pageOn = () => usePage() && !m.kind() && !m.end() && covered === 0;

  async function syncPv() {
    if (gone) return;
    if (!pageOn() || !rect) { if (pv) await pv.move({ ...(rect ?? { x: 0, y: 0, w: 1, h: 1 }), hidden: true }).catch(() => {}); return; }
    const map = m.pageMap();
    const key = map.pages.join(',');
    if (pv && key !== pvKey) { const old = pv; pv = null; await old.close().catch(() => {}); }
    if (!pv) {
      if (opening) return;
      opening = true;
      try {
        const v = await openPageView({ pages: map.pages, ...rect, pageH: rect.h });
        if (gone) { void v.close(); return; }
        pv = v; pvKey = key;
        v.onTap((e) => { const at = e.key ? m.pageMap().at.get(e.key) : null; if (at) m.tap(at[0], at[1]); });
        v.onFail(() => { noPv = true; pv = null; scr.paint(); });
      } catch (e) {
        console.warn('lesson page view', e);
        noPv = true; scr.paint(); return;
      } finally { opening = false; }
    } else await pv.move({ ...rect, pageH: rect.h, hidden: false }).catch(() => {});
    await pv.words(map.states, true).catch(() => {});
    await pv.lines(map.lines, true).catch(() => {});
  }

  const cover = (o: Overlay | null) => { if (!o) return; covered++; void syncPv(); };
  const uncover = () => { covered = Math.max(0, covered - 1); void syncPv(); };

  function openMore() {
    let o: Overlay | null = null;
    o = overlay('ls-more', async (tp, L, close) => {
      const rc = m.reciter();
      const chip = (label: string, on: boolean, f: () => void) => row({ p: [8, 14, 8, 14], r: 99, fit: true, bg: on ? L.accent : L.soft, bd: [1.5, on ? L.accent : L.line], tap: tp.on(() => { f(); haptic(6); o?.paint(); scr.paint(); }), label },
        tx(label, 14, on ? L.ink : L.text, { wt: 800 }));
      const top = row({ p: [safe().t + 10, 12, 8, 12], gap: 8, bg: L.bg }, tx(lt('learn.lessonOpts'), 22, L.text, { wt: 900, grow: 1 }),
        colN({ w: 42, h: 42, r: 21, jc: 'c', al: 'c', tap: tp.on(close), label: t('common.close') }, tx('✕', 20, L.text)));
      const body = colN({ p: [8, 16, 40 + safe().b, 16], gap: 12 },
        tx(lt('learn.stages'), 13, L.muted, { wt: 900 }),
        row({ gap: 8, wrap: true }, ...m.steps().map((x) => row({ p: [6, 12, 6, 12], r: 99, fit: true, bg: x.on ? alpha(L.accent, 0.16) : L.soft }, tx(x.label, 14, x.on ? L.accent : L.muted, { wt: 800 })))),
        tx(lt('learn.showAs'), 13, L.muted, { wt: 900 }),
        row({ gap: 8, wrap: true }, chip(lt(m.page() ? 'learn.viewAyat' : 'learn.viewPage'), false, () => m.toggleView()), chip(lt('learn.meaning'), m.meaningOn(), () => m.toggleMeaning())),
        row({ p: [14, 14, 14, 14], r: 16, bg: L.card, bd: [1.5, L.line], gap: 10, tap: tp.on(() => { close(); rc.open(); }), label: lt('learn.reciter') },
          tx(lt('learn.reciter'), 16, L.text, { wt: 800, grow: 1 }), tx(rc.name, 13, L.muted, { ln: 1 })));
      return { top, body, bg: L.bg };
    }, { onClose: uncover });
    cover(o);
  }

  function similar(pairs: Promise<SimPair[]>) {
    let list: SimPair[] | null = null;
    const o = overlay('ls-sim', async (tp, L, close) => {
      const side = (x: SimPair['here'], here: boolean) => colN({ p: [12, 12, 12, 12], r: 16, gap: 6, bg: here ? alpha(L.accent, 0.08) : L.card, bd: [1.5, L.line] },
        tx(x.ref, 13, L.muted, { wt: 800 }),
        row({ wrap: true, rtl: true, gap: 4 }, ...x.ws.map((w, i) => colN({ p: [1, 4, 1, 4], r: 6, bg: x.same[i] ? undefined : alpha(AMBER, 0.28), fit: true },
          tx(w, 24, L.text, { f: 'q', wt: 400, lh: 44, rtl: true })))));
      const top = row({ p: [safe().t + 10, 12, 8, 12], gap: 8, bg: L.bg }, tx(lt('learn.simTitle'), 22, L.text, { wt: 900, grow: 1 }),
        colN({ w: 42, h: 42, r: 21, jc: 'c', al: 'c', tap: tp.on(close), label: t('common.close') }, tx('✕', 20, L.text)));
      return { top, bg: L.bg, body: colN({ p: [8, 16, 40 + safe().b, 16], gap: 12 }, tx(lt('learn.simLead'), 14, L.muted),
        ...(list ? list.map((p) => colN({ gap: 8 }, side(p.here, true), side(p.there, false))) : [tx(t('common.loading'), 15, L.muted)])) };
    }, { onClose: uncover });
    cover(o);
    void pairs.then((x) => { list = x; o.paint(); });
  }

  // ---------- pieces ----------
  const actN = (a: Act, tp: Taps, L: Look): N | null => {
    if (a.t === 'p') return tx(a.text, a.muted ? 13 : 15, a.muted ? L.muted : L.text, { ta: 'c', wt: a.muted ? 700 : 800 });
    if (a.t === 'r') return row({ gap: 8, wrap: true, jc: 'c' }, ...a.acts.map((x) => actN(x, tp, L)));
    if (a.main) return btn(a.label, tp.on(a.on), GREEN, GREEN_E);
    const live = a.live ? (a.dot === 'rec' ? RED : L.accent) : '';
    return row({ p: [9, 14, 9, 14], r: 99, fit: true, gap: 6, bg: live ? alpha(live, 0.14) : L.soft, bd: [1.5, live || L.line], edge: [3, live || L.line], tap: tp.on(a.on), label: a.label },
      a.dot ? colN({ w: 10, h: 10, r: 5, bg: a.dot === 'rec' ? RED : L.accent }) : null,
      tx(a.label, 14, live || L.text, { wt: 800 }),
      a.beta ? row({ p: [1, 6, 1, 6], r: 99, bg: alpha(L.accent, 0.16), fit: true }, tx(lt('learn.beta'), 10, L.accent, { wt: 900 })) : null);
  };
  const lampRowN = async (n: number, size = 18) => {
    const [on, off] = await Promise.all([svgArt('lamp-on', lampInner(true), size, size * 1.25, '#ff000000', '0 0 24 30'), svgArt('lamp-off', lampInner(false), size, size * 1.25, '#ff000000', '0 0 24 30')]);
    return row({ gap: 3, fit: true }, ...Array.from({ length: LAMPS }, (_, i) => img(i < n ? on : off, size, size * 1.25)));
  };
  const ghost = (L: Look, label: string, tap: string) => btn(label, tap, L.card, L.line, L.text, { bd: [2, L.line] });

  function meaningNodes(c: KindCtx, tp: Taps, L: Look): N[] {
    const out: N[] = [tx(lt('learn.meaningLead'), 17, L.text, { wt: 800 })];
    for (let a = c.range[0]; a <= c.range[1]; a++) {
      if (c.range[0] < c.range[1]) out.push(tx(c.refOf(a), 13, L.muted, { wt: 800 }));
      out.push(row({ wrap: true, rtl: true, gap: 8 }, ...c.words[a - 1].map((w, i) => {
        const mean = c.meaningOf(a, i);
        return colN({ p: [8, 10, 8, 10], r: 14, gap: 2, al: 'c', bg: L.card, bd: [1.5, L.line], edge: [3, L.line], fit: true, tap: tp.on(() => void c.sayWord(a, i)), label: `${w}: ${mean}` },
          tx(w, 26, L.text, { f: 'q', wt: 400, lh: 48, rtl: true }), tx(mean || '·', 12, L.muted, { ta: 'c', wt: 700 }));
      })));
      if (c.trans[a - 1]) out.push(tx(c.trans[a - 1], 15, L.text, { lh: 22, rtl: c.tr.dir === 'rtl' }));
    }
    out.push(tx(`${lt('learn.wbwCredit')} · ${c.tr.name}`, 12, L.muted));
    return out;
  }

  async function drillNodes(d: DrillRun, tp: Taps, L: Look): Promise<{ body: N[]; dock: N | null }> {
    const c = d.c, sf = safe();
    const head = row({ gap: 10 }, row({ grow: 1, h: 14, r: 7, bg: alpha(L.text, 0.12), clip: true, al: 's' }, row({ h: 14, r: 7, pw: Math.max(0.04, d.progress), g: { a: 180, s: [[0, '#ff7bdc5f'], [1, GREEN]] } })),
      await lampRowN(lamps().n));
    if (d.resting) return { body: [head, ...(await restNodes({ k: 'rest', resume: () => d.resume(), review: (x) => { location.hash = `#/learn/${x}/review`; } }, tp, L))], dock: null };
    if (d.looking) {
      return {
        body: [head, tx(lt('learn.fixTitle'), 22, L.text, { wt: 900 }), tx(lt('learn.fixSub'), 14, L.muted),
          row({ wrap: true, rtl: true, gap: 8 }, ...d.slips.map(([a, i]) => colN({ p: [8, 12, 8, 12], r: 14, gap: 2, al: 'c', bg: L.card, bd: [1.5, L.line], edge: [3, L.line], fit: true, tap: tp.on(() => void c.sayWord(a, i)), label: c.words[a - 1][i] },
            tx(c.words[a - 1][i], 28, L.text, { f: 'q', wt: 400, lh: 52, rtl: true }), tx(c.meaningOf(a, i).trim() || '·', 12, L.muted, { wt: 700, ta: 'c' }), tx(c.refOf(a), 11, L.muted, { wt: 800 }))))],
        dock: colN({ p: [14, 16, 14 + sf.b, 16], bg: L.bg }, btn(lt('learn.fixGo'), tp.on(() => d.finish()), GREEN, GREEN_E)),
      };
    }
    const card = d.card;
    if (!card) return { body: [head], dock: null };
    const right = d.rightOpt();
    const opt = (label: string, k: number) => {
      const st = d.answered ? (k === right ? 'ok' : k === d.chosen ? 'bad' : '') : '';
      const [line, fill, ink] = st === 'bad' ? [RED, mix(RED, L.card, 0.12), RED_E] : st === 'ok' ? [GREEN, mix(GREEN, L.card, 0.14), GREEN_E] : [alpha(L.text, 0.15), L.card, L.text];
      return colN({ p: [10, 16, 10, 16], r: 16, bd: [2, line], edge: [3, line], bg: fill, minH: 56, jc: 'c', al: 'c', tap: d.answered ? undefined : tp.on(() => d.choose(k)), label, k: `o${d.n}:${k}` },
        arText(label, true, 26, ink));
    };
    const body: N[] = [head];
    if (card.k === 'mean') {
      body.push(tx(lt('learn.qMeans'), 20, L.text, { wt: 900 }), tx(`“${c.meaningOf(card.a, card.i)}”`, 18, L.accent, { wt: 800 }),
        colN({ gap: 10 }, ...card.opts.map(([a, i], k) => opt(c.words[a - 1][i], k))));
    } else if (card.k === 'next' || card.k === 'fill') {
      const ws = c.words[card.a - 1];
      const filled = d.answered;
      const line = ws.flatMap((w, i): N[] => i === card.i
        ? [colN({ p: [2, 8, 2, 8], r: 10, minH: 46, w: filled ? undefined : 70, fit: filled, bd: [2, filled ? (d.ok ? GREEN : RED) : alpha(L.text, 0.3)], bg: filled ? alpha(d.ok ? GREEN : RED, 0.1) : undefined, jc: 'c' },
          filled ? tx(w, 26, L.text, { f: 'q', wt: 400, lh: 48, rtl: true }) : null)]
        : card.k === 'next' && i > card.i ? [] : [tx(w, 26, L.text, { f: 'q', wt: 400, lh: 48, rtl: true })]);
      if (card.k === 'next') line.push(tx('…', 26, L.muted));
      body.push(tx(lt(card.k === 'next' ? 'learn.qNext' : 'learn.qFill'), 20, L.text, { wt: 900 }), tx(c.refOf(card.a), 13, L.muted, { wt: 800 }),
        row({ wrap: true, rtl: true, gap: 6, al: 'c' }, ...line),
        colN({ gap: 10 }, ...card.opts.map((w, k) => opt(w, k))));
    } else {
      const piece = (i: number, tap?: string, st = '') => colN({ p: [8, 12, 8, 12], r: 14, fit: true, bd: [2, st === 'ok' ? GREEN : st === 'bad' ? RED : alpha(L.text, 0.15)], edge: [2, st === 'ok' ? GREEN : st === 'bad' ? RED : alpha(L.text, 0.15)],
        bg: st ? mix(st === 'ok' ? GREEN : RED, L.card, 0.12) : L.card, tap, label: card.pieces[i].text, k: `pc${d.n}:${i}` },
      arText(card.pieces[i].text, true, 22, L.text));
      const slots = d.answered
        ? (d.ok ? d.placedAt.map((i) => piece(i, undefined, 'ok')) : card.pieces.map((_, i) => piece(i, undefined, d.placedAt[i] === i ? 'ok' : 'bad')))
        : d.placed.map((i, k) => piece(i, tp.on(() => d.unplace(k))));
      body.push(tx(lt(card.ayat ? 'learn.qOrder' : 'learn.qOrderParts'), 20, L.text, { wt: 900 }),
        colN({ gap: 8, minH: 70, p: [8, 8, 8, 8], r: 14, bd: [2, alpha(L.text, 0.12)] }, ...slots),
        ...(d.answered ? [] : [colN({ gap: 8 }, ...d.mix.filter((i) => !d.placed.includes(i)).map((i) => piece(i, tp.on(() => d.place(i)))))]));
    }
    let dock: N;
    if (d.answered) {
      const ink = d.ok ? GREEN_E : RED_E;
      const goods = ['learn.good1', 'learn.good2', 'learn.good3'] as const;
      const ans = !d.ok && card.k !== 'order' ? c.words[card.a - 1][card.i] : '';
      const mean = ans && card.k !== 'order' && card.k !== 'mean' ? c.meaningOf(card.a, card.i).trim() : '';
      dock = colN({ p: [16, 16, 16 + sf.b, 16], gap: 10, bg: mix(d.ok ? GREEN : RED, L.bg, d.ok ? 0.18 : 0.15), k: `v${d.n}` },
        row({ gap: 10 },
          m.figure ? tp.actor('lk-coach', m.figure, 52, 64) : null,
          colN({ grow: 1, gap: 4 },
            tx(lt(d.ok ? goods[d.right % 3] : 'learn.notQuite'), 20, ink, { wt: 900 }),
            card.k === 'order' && !d.ok ? tx(lt('learn.rightOrder'), 15, L.text) : null,
            ans ? row({ gap: 6, wrap: true }, tx(lt('learn.answerIs'), 15, L.text), tx(ans, 24, L.text, { f: 'q', wt: 400, lh: 44, rtl: true }), mean ? tx(`“${mean}”`, 14, L.muted) : null) : null)),
        btn(lt('learn.continue'), tp.on(() => d.next()), d.ok ? GREEN : RED, d.ok ? GREEN_E : RED_E));
      if (m.figure) setTimeout(() => {
        const a = scr.actor('lk-coach');
        if (!a) return;
        if (!d.ok) a.encourage(); else if (d.streak >= 3 && d.streak % 3 === 0) { a.face('star', 1800); a.cheer(1500); } else a.happy();
      }, 260);
    } else if (card.k === 'order') {
      const ok = d.placed.length === card.pieces.length;
      dock = colN({ p: [14, 16, 14 + sf.b, 16], bg: L.bg }, ok ? btn(lt('learn.check'), tp.on(() => d.check()), GREEN, GREEN_E) : btn(lt('learn.check'), undefined, alpha(L.text, 0.12), '#00000000', L.muted));
    } else dock = colN({ h: sf.b });
    return { body, dock };
  }

  async function restNodes(e: Extract<End, { k: 'rest' }>, tp: Taps, L: Look): Promise<N[]> {
    const { n } = lamps();
    const s = earnTarget() ?? null;
    const big = await svgArt(n > 0 ? 'lamp-on' : 'lamp-off', lampInner(n > 0), 56, 70, '#ff000000', '0 0 24 30');
    return [
      colN({ al: 'c', p: [16, 0, 0, 0] }, img(big, 56, 70)),
      tx(lt('learn.lampsOutTitle'), 22, L.text, { wt: 900, ta: 'c' }),
      tx(lt('learn.lampsOutSub'), 14, L.muted, { ta: 'c' }),
      n > 0 ? btn(lt('learn.lampsGo'), tp.on(e.resume), GREEN, GREEN_E) : null,
      e.recite ? btn(lt('learn.lampsRecite'), tp.on(e.recite), BLUE, BLUE_E) : null,
      tx(n >= LAMPS ? lt('learn.lampsFull') : lt('learn.lampsNext', { t: untilNext() }), 15, L.text, { ta: 'c', wt: 800 }),
      s && meta ? ghost(L, lt('learn.lampsEarn', { name: surahName(meta[s - 1]) }), tp.on(() => e.review(s))) : null,
      ghost(L, lt('learn.lampsEarnPages'), tp.on(() => { location.hash = '#/learn/pages'; })),
      n >= LAMPS ? null : ghost(L, lt('learn.lampsRefill', { n: REFILL_PRICE }), tp.on(() => {
        if (!refillLamps()) { toast(lt('learn.lampsNoLight', { n: REFILL_PRICE })); return; }
        sfx.pop(4); toast(lt('learn.lampsRefilled')); e.resume();
      })),
    ].filter(Boolean) as N[];
  }

  // ---------- the screen ----------
  const scr = surface('hifz-lesson', root, async (tp, L) => {
    const sf = safe(), W = innerWidth;
    const b = m.badge();
    const [backK, badgeK] = await Promise.all([iconArt('back', 22, L.text),
      drawn(`hzl:${m.s}:${b.tier}:${b.state}`, () => hifzBadge(m.s, b.tier, 40, b.state), 44, 44)]);
    const phases = m.phases(), cur = m.cur();
    const top = colN({ id: 'lsTop', bg: L.bg, p: [sf.t + 6, 10, 6, 10], gap: 4 },
      row({ gap: 6 },
        colN({ w: 42, h: 42, r: 21, jc: 'c', al: 'c', tap: tp.on(() => { location.hash = m.back; }), label: m.backLabel }, img(backK, 22)),
        colN({ grow: 1, gap: 0 }, tx(m.title, 19, L.text, { wt: 900, ln: 1 }), tx(m.ref(), 13, L.muted, { wt: 800, ln: 1, rtl: false })),
        colN({ w: 42, h: 42, r: 21, jc: 'c', al: 'c', tap: tp.on(openMore), label: lt('learn.lessonOpts') }, tx('⋯', 24, L.text, { wt: 900 })),
        colN({ w: 44, h: 44, tap: tp.on(() => { haptic(6); toast(lt('learn.hzTip', { name: m.title })); }), label: lt('learn.hzTip', { name: m.title }) }, img(badgeK, 44))),
      m.end() ? null : row({ gap: 8, p: [0, 6, 2, 6] },
        tx(m.goal(), 13, L.muted, { wt: 800, grow: 1, ln: 1 }),
        cur >= 0 ? tx(phases[cur], 13, L.accent, { wt: 900 }) : null),
      !m.end() && phases.length ? row({ gap: 4, p: [0, 6, 0, 6] }, ...phases.map((_, i) => colN({ grow: 1, h: 5, r: 3, bg: i === cur ? L.accent : i < cur ? alpha(L.accent, 0.45) : alpha(L.text, 0.12) }))) : null);

    const end = m.end();
    if (end) {
      let kids: N[];
      if (end.k === 'rest') kids = await restNodes(end, tp, L);
      else {
        const badge = end.k === 'done' ? await drawn(`hzd:${m.s}:${end.tier}:${end.state}`, () => hifzBadge(m.s, end.tier, 132, end.state), 136, 136) : '';
        kids = [badge ? colN({ al: 'c' }, img(badge, 136)) : null, tx(end.title, 24, L.text, { wt: 900, ta: 'c' }), tx(end.sub, 15, L.muted, { ta: 'c', lh: 21 }),
          ...end.acts.map((a) => actN(a, tp, L))].filter(Boolean) as N[];
      }
      return { top, body: colN({ p: [24, 20, 40 + sf.b, 20], gap: 14, al: 'x' }, ...kids), bg: L.bg };
    }

    const kind = m.kind();
    if (kind === 'meaning') {
      return { top, body: colN({ p: [12, 16, 40, 16], gap: 12 }, ...meaningNodes(m.ctx(), tp, L)), bg: L.bg,
        dock: colN({ id: 'lsDock', p: [12, 16, 12 + sf.b, 16], bg: L.bg, gap: 8 }, ...m.acts().map((a) => actN(a, tp, L))) };
    }
    if (kind) {
      const d = await drillNodes(kind, tp, L);
      const skip = m.acts().map((a) => actN(a, tp, L)).filter(Boolean) as N[];
      return { top, body: colN({ p: [12, 16, 40, 16], gap: 14 }, ...d.body, ...(kind.answered ? [] : skip)), bg: L.bg, dock: d.dock ?? undefined };
    }

    const ph = m.phase(), [a0, a1] = m.range();
    const pop = m.pop();
    const [playK] = await Promise.all([iconArt(m.playing() ? 'pause' : 'play', 24, L.ink)]);
    const tools = TOOLS.has(ph) ? row({ gap: 8, jc: 'c' },
      colN({ w: 48, h: 48, r: 24, jc: 'c', al: 'c', bg: L.accent, edge: [3, mix('#ff000000', L.accent, 0.25)], tap: tp.on(() => m.play()), label: lt(m.playing() ? 'learn.pause' : 'learn.listen') }, img(playK, 24)),
      row({ p: [8, 14, 8, 14], r: 99, fit: true, bg: L.soft, bd: [1.5, L.line], tap: tp.on(() => m.cycleSpeed()), label: m.speed() }, tx(m.speed(), 14, L.text, { wt: 800 })),
      row({ p: [8, 14, 8, 14], r: 99, fit: true, bg: L.soft, bd: [1.5, L.line], tap: tp.on(() => m.cycleReps()), label: m.reps() }, tx(m.reps(), 14, L.text, { wt: 800 }))) : null;
    const status = m.status();
    const page = usePage();
    const transOn = m.meaningOn() && TRANS.has(ph);
    const trs: N[] = [];
    if (page && transOn) for (let a = a0; a <= a1; a++) if (m.trans[a - 1]) trs.push(tx(`${a}. ${m.trans[a - 1]}`, 13, L.muted, { lh: 18, ln: 2, rtl: m.tr.dir === 'rtl' }));
    const dock = colN({ id: 'lsDock', p: [10, 16, 10 + sf.b, 16], gap: 8, bg: L.bg },
      colN({ h: 1, bg: L.line, abs: [0, 0, null, 0] }),
      pop ? row({ p: [10, 12, 10, 12], r: 14, gap: 10, bg: L.card, bd: [1.5, L.line] },
        tx(pop.ar, 26, L.text, { f: 'q', wt: 400, lh: 46, rtl: true }), colN({ grow: 1, gap: 2 }, tx(pop.mean, 15, L.text, { wt: 800 }), tx(pop.ref, 11, L.muted))) : null,
      ...trs.slice(0, 2),
      status ? tx(status, 14, L.accent, { wt: 900, ta: 'c' }) : null,
      ...m.acts().map((a) => actN(a, tp, L)),
      tools);
    if (page) return { top, body: colN({ h: 40 }), dock, bg: L.bg };
    // The ayat ay by ayah, word by word in their states.
    const blocks: N[] = [];
    for (let a = a0; a <= a1; a++) {
      blocks.push(row({ wrap: true, rtl: true, gap: 2, jc: 's' }, ...m.words[a - 1].map((w, i) => wordBox(w, m.state(a, i), L, tp.on(() => m.tap(a, i))))));
      if (transOn && m.trans[a - 1]) blocks.push(tx(`${a}. ${m.trans[a - 1]}`, 15, L.muted, { lh: 22, rtl: m.tr.dir === 'rtl' }));
    }
    return { top, body: colN({ p: [12, 16, 40, 16], gap: 12, w: W }, ...blocks), dock, bg: L.bg };
  }, ['lamps-changed', 'theme-changed']);

  scr.onLaid((l) => {
    const tp = l.lsTop, dk = l.lsDock;
    if (!tp) return;
    const y = tp[1] + tp[3], b = dk ? dk[1] : innerHeight - safe().b;
    rect = { x: 0, y, w: innerWidth, h: Math.max(120, b - y) };
    void syncPv();
  });
  const timer = window.setInterval(() => { const e = m.end(); if (e?.k === 'rest' && !document.hidden) scr.paint(); }, 5000);

  return {
    paint: () => { scr.paint(); if (!pageOn()) void syncPv(); },
    words(keys) {
      if (!pv || !pageOn()) { scr.paint(); return; }
      const map = m.pageMap(), set: Record<string, string> = {};
      for (const k of keys) {
        if (!k) continue;
        const [a, i] = k.split(':').map(Number);
        for (const pk of map.keysOf.get(k) ?? []) set[pk] = m.state(a, i) || 'normal';
      }
      void pv.words(set).catch(() => {});
    },
    similar,
    gone() {
      gone = true;
      clearInterval(timer);
      scr.gone();
      if (pv) void pv.close().catch(() => {});
      pv = null;
    },
  };
}
