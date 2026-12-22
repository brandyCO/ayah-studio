// A hifz lesson on the phone (ui/lesson.ts keeps the logic and the web's screen): the meaning, the listening with the
// words lit, the practice with fading hints, the exercises, the tasmi' from memory with Follow my voice, the check and
// the end, all built from the lesson's own state (`LessonModel`) and drawn by the kit; the real Madinah page is the
// phone's page view (../mushafPageView.ts) between the kit's top bar and its dock, each word in its state. The Quran
// text goes over as it is, word by word, never cut (rule 1); the reference stays in the top bar (rule 2).
import { colN, row, safe, type N } from '../nativeUi';
import { alpha, drawn, iconArt, img, mix, surface, svgArt, tx, type Look, type Taps } from './base';
import { overlay, type Overlay } from './overlay';
import { BLUE, BLUE_E, GREEN, GREEN_E, WHITE, arText } from '../courseUi';
import { dk, lampInner, noteLamps, watchBlowOut } from './courseViews';
import { openPageView, pageViewAvailable, type PageView } from '../mushafPageView';
import { SPEAKER, leadOf, need, wordOf, type DrillRun, type KindCtx } from '../../ui/lessonKinds';
import { LAMPS, REFILL_PRICE, lamps, refillLamps } from '../../data/learnLamps';
import { earnTarget, lampArt, untilNext } from '../../ui/learnLamps';
import { loadMeta } from '../../data/quran';
import { surahName, t } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { lt } from '../../i18n/learn';
import { hifzBadge } from '../../ui/hifzBadge';
import { haptic, toast } from '../../ui/dom';
import { sfx } from '../../ui/sfx';
import { figureSvg, parse as parseFig } from '../../ui/figure';
import { ct } from '../../i18n/course';
import { cssBox, cssSize, cssText, cssVal } from '../tokens';
import '../../ui/learn.css';

export type Act = { t: 'b'; label: string; on: () => void; main?: boolean; live?: boolean; beta?: boolean; dot?: 'rec' | 'mic' }
  | { t: 'p'; text: string; muted?: boolean } | { t: 'r'; acts: Act[] };
export interface PageMap { pages: number[]; /** page key "s:a:p" → state */ states: Record<string, string>; lines: Record<string, string>; /** page key → [a, i] */ at: Map<string, [number, number]>; /** "a:i" → page keys */ keysOf: Map<string, string[]> }
/** The step just passed, for the end screen's tiles: XP earned, the time it took, perfect or the slips. */
export interface EndStats { xp: number; time: string; perfect: boolean; slips: number }
export type End =
  | { k: 'done'; tier: number; state: '' | 'locked'; title: string; sub: string; acts: Act[]; stats?: EndStats }
  | { k: 'plain'; title: string; sub: string; acts: Act[]; stats?: EndStats }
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

const TOOLS = new Set(['listen', 'practice', 'drill', 'memory', 'check']); // the web hides .ls-tools only in Meaning
const TRANS = new Set(['listen', 'practice', 'check']);
const AMBER = '#ffe08a00';

// The lesson's look, read from the web's own rules (learn.css: .ls-*, .lk-*), never typed here (docs/native.md).
export const LS = ['screen learn lesson'];
const LT = [...LS, 'ls-main', 'ls-text ls-kind'];
const LK = [...LT, 'lk lk-drill'], CARD = [...LK, 'lk-stage', 'lk-card'];
const LM = [...LT, 'lk lk-meaning'];
export function sty() {
  const v = (k: string) => cssVal('lk lk-drill', LT, k);
  const good = v('--good'), bad = v('--bad'), goodBg = v('--good-bg'), badBg = v('--bad-bg');
  const prim = cssBox('button:primary', LK), primT = cssText('button:primary', LK);
  const foot = (ok: boolean) => [...LK, `lk-foot show ${ok ? 'good' : 'bad'} with-coach`];
  return {
    good, bad, goodBg, badBg, prim, primT,
    bar: cssBox('lk-bar', [...LK, 'lk-top']), barH: cssSize('lk-bar', [...LK, 'lk-top']).h || 14, fill: cssBox('span:', [...LK, 'lk-top', 'lk-bar']),
    q: cssText('p:lk-q', CARD), meant: cssText('p:lk-meant', CARD), ref: cssText('p:lk-ayahref', CARD), line: cssText('p:lk-line', CARD),
    blank: cssBox('span:lk-blank', [...CARD, 'p:lk-line']),
    opt: (st: '' | ' right' | ' wrong' | ' sel') => ({ b: cssBox(`button:lk-opt${st}`, [...CARD, 'lk-opts']), t: cssText(`button:lk-opt${st}`, [...CARD, 'lk-opts']) }),
    piece: (st: '' | ' right' | ' wrong') => ({ b: cssBox(`button:lk-piece${st}`, [...CARD, 'lk-slots']), t: cssText(`button:lk-piece${st}`, [...CARD, 'lk-slots']) }),
    slots: cssBox('lk-slots', CARD), slotsH: cssSize('lk-slots', CARD).minH || 64,
    foot: (ok: boolean) => cssBox(`lk-foot show ${ok ? 'good' : 'bad'} with-coach`, LK),
    verdict: (ok: boolean) => cssText('strong:', [...foot(ok), 'lk-verdict']),
    cont: (ok: boolean) => cssBox('button:primary lk-continue', foot(ok)),
    tile: cssBox('button:lk-tile', [...LM, 'lk-tiles']), tileW: parseFloat(cssVal('button:lk-tile', [...LM, 'lk-tiles'], 'min-width')) || 64,
    credit: cssText('p:muted small lk-credit', LM), tileAr: cssText('span:lk-ar', [...LM, 'lk-tiles', 'button:lk-tile']),
    gloss: cssText('span:lk-gloss', [...LM, 'lk-tiles', 'button:lk-tile']), lead: cssText('p:lk-lead', LM), trans: cssText('p:lk-trans', LM),
    brand: cssBox('button:primary brand-btn', [...LS, 'ls-actions']), brandT: cssText('button:primary brand-btn', [...LS, 'ls-actions']),
    chip: (cls: string, within: string[]) => ({ b: cssBox(`button:${cls}`, within), t: cssText(`button:${cls}`, within), z: cssSize(`button:${cls}`, within) }),
    fixw: cssBox('button:lk-fixw', [...CARD.slice(0, -1), 'lk-card lk-fix', 'lk-fixlist']),
  };
}
export type Sty = ReturnType<typeof sty>;
/** A chunky button as the web's .primary, in `bg` / `edge` when given (green Check, red Continue…). */
export const prim = (S: Sty, label: string, tap: string | undefined, bg?: string, edge?: string): N =>
  row({ ...S.prim, bg: bg ?? S.prim.bg, g: bg ? undefined : S.prim.g, edge: S.prim.edge ? [S.prim.edge[0], edge ?? S.prim.edge[1]] : undefined, jc: 'c', al: 'c', minH: 50, tap, label },
    tx(label, S.primT.z!, S.primT.c ?? WHITE, { wt: S.primT.wt, ls: S.primT.ls, ta: 'c' }));

/** A lesson action as the web's .ls-actions buttons: .primary.brand-btn for the main one, chips for the rest. */
export function lessonAct(a: Act, tp: Taps, L: Look, within: string[] = [...LS, 'ls-actions']): N | null {
  if (a.t === 'p') return tx(a.text, a.muted ? 13 : 15, a.muted ? L.muted : L.text, { ta: 'c', wt: a.muted ? 700 : 800 });
  if (a.t === 'r') return row({ gap: 8, wrap: true, jc: 'c' }, ...a.acts.map((x) => lessonAct(x, tp, L, within)));
  const S = sty();
  if (a.main) {
    const bB = cssBox('button:primary brand-btn', within), bT = cssText('button:primary brand-btn', within);
    return row({ ...bB, jc: 'c', al: 'c', minH: cssSize('button:primary brand-btn', within).minH || 50, tap: tp.on(a.on), label: a.label }, tx(a.label, bT.z!, bT.c ?? WHITE, { wt: bT.wt, ta: 'c' }));
  }
  // a chip in .ls-actions; the record / follow chips light up as the web's .ts-rec.on / .ts-follow.live
  const ch = S.chip(a.live ? (a.dot === 'rec' ? 'chip ts-rec on' : 'chip ts-follow live') : 'chip', within);
  const live = a.live ? ch.t.c ?? L.accent : '';
  return row({ ...ch.b, fit: true, gap: 6, al: 'c', minH: ch.z.minH || undefined, tap: tp.on(a.on), label: a.label },
    a.dot ? colN({ w: 10, h: 10, r: 5, bg: a.dot === 'rec' ? cssText('button:chip ts-rec on', within).c ?? L.accent : L.accent }) : null,
    tx(a.label, ch.t.z!, live || ch.t.c || L.text, { wt: ch.t.wt }),
    a.beta ? row({ p: [1, 6, 1, 6], r: 99, bg: alpha(L.accent, 0.16), fit: true }, tx(lt('learn.beta'), 10, L.accent, { wt: 900 })) : null);
}

/** Ayat view and exercise words: a word's look from its lesson state. */
function wordLook(st: string, L: Look): { bg?: string; c: string; bar?: string } {
  const has = (k: string) => st.split(' ').includes(k);
  const RED = cssText('span:lw missed', [...LS, 'ls-main', 'ls-text', 'p:ls-ayah']).c ?? '#ffd4383d';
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
  let said = -1, cheered = -1, rowAt = -1;
  let pv: PageView | null = null, pvKey = '', opening = false, noPv = !pageViewAvailable(), covered = 0, gone = false;
  let rect: { x: number; y: number; w: number; h: number } | null = null;
  let meta: Awaited<ReturnType<typeof loadMeta>> | null = null;
  void loadMeta().then((x) => { meta = x; });
  // a lesson usually lights the day's flame: a fire day's spin is drawn in its quiet moments, so it starts at once
  void import('../../ui/streakMoment').then((s) => s.warmFireAhead()).catch(() => {});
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
  const actN = lessonAct;
  const lampRowN = async (n: number, size = 18) => {
    const [on, off] = await Promise.all([svgArt('lantern-on', lampInner(true), size, size * 1.25, '#ff000000', '0 0 24 30'), svgArt(`lantern-off:${dk()}`, lampInner(false), size, size * 1.25, '#ff000000', '0 0 24 30')]);
    return row({ gap: 3, fit: true }, ...Array.from({ length: LAMPS }, (_, i) => img(i < n ? on : off, size, size * 1.25, { id: `lamp${i}` })));
  };

  function meaningNodes(c: KindCtx, tp: Taps, L: Look): N[] {
    const S = sty();
    const out: N[] = [tx(lt('learn.meaningLead'), S.lead.z!, S.lead.c ?? L.text, { wt: S.lead.wt, f: S.lead.f })];
    for (let a = c.range[0]; a <= c.range[1]; a++) {
      if (c.range[0] < c.range[1]) out.push(tx(c.refOf(a), 13, L.muted, { wt: 800 }));
      out.push(row({ wrap: true, rtl: true, gap: 8, jc: 'c' }, ...c.words[a - 1].map((w, i) => {
        const mean = c.meaningOf(a, i);
        const pad = (S.tile.p?.[1] ?? 10) + (S.tile.p?.[3] ?? 10) + 2 * (S.tile.bd?.[0] ?? 2);
        return colN({ ...S.tile, op: undefined, al: 'c', fit: true, tap: tp.on(() => void c.sayWord(a, i)), label: `${w}: ${mean}` },
          colN({ w: Math.max(0, S.tileW - pad), h: 0 }), // the web's min-width
          tx(w, S.tileAr.z!, S.tileAr.c ?? L.text, { f: 'q', wt: 400, lh: S.tileAr.lh || Math.round(S.tileAr.z! * 1.9), rtl: true }), tx(mean || '·', S.gloss.z!, S.gloss.c ?? L.muted, { ta: 'c', wt: S.gloss.wt, f: S.gloss.f, lh: S.gloss.lh }));
      })));
      if (c.trans[a - 1]) out.push(tx(c.trans[a - 1], S.trans.z!, S.trans.c ?? L.text, { wt: S.trans.wt, f: S.trans.f, lh: S.trans.lh, ta: 'c', rtl: c.tr.dir === 'rtl' }));
    }
    out.push(tx(`${lt('learn.wbwCredit')} · ${c.tr.name}`, S.credit.z!, S.credit.c ?? L.muted, { wt: S.credit.wt, f: S.credit.f, ta: 'c' }));
    return out;
  }

  async function drillNodes(d: DrillRun, tp: Taps, L: Look): Promise<{ body: N[]; dock: N | null }> {
    const c = d.c, sf = safe(), S = sty();
    const head = row({ gap: 10 }, row({ grow: 1, h: S.barH, r: S.bar.r, bg: S.bar.bg, clip: true, al: 's' }, row({ h: S.barH, r: S.bar.r, pw: Math.max(0.04, d.progress), g: S.fill.g, bg: S.fill.g ? undefined : S.fill.bg })),
      d.usesLamps ? await lampRowN(lamps().n) : null);
    if (d.resting) return { body: [head, ...(await restNodes({ k: 'rest', resume: () => d.resume(), review: (x) => { location.hash = `#/learn/${x}/review`; } }, tp, L))], dock: null };
    if (d.looking) {
      return {
        body: [head, tx(lt('learn.fixTitle'), 22, L.text, { wt: 900 }), tx(lt('learn.fixSub'), 14, L.muted),
          row({ wrap: true, rtl: true, gap: 8 }, ...d.slips.map(([a, i]) => colN({ ...S.fixw, gap: 2, al: 'c', fit: true, tap: tp.on(() => void c.sayWord(a, i)), label: c.words[a - 1][i] },
            tx(c.words[a - 1][i], 28, L.text, { f: 'q', wt: 400, lh: 52, rtl: true }), tx(c.meaningOf(a, i).trim() || '·', 12, L.muted, { wt: 700, ta: 'c' }), tx(c.refOf(a), 11, L.muted, { wt: 800 }))))],
        dock: colN({ p: [14, 16, 14 + sf.b, 16], bg: L.bg }, prim(S, lt('learn.fixGo'), tp.on(() => d.finish()))),
      };
    }
    const card = d.card;
    if (!card) return { body: [head], dock: null };
    const right = d.rightOpt();
    const q = (key: Parameters<typeof lt>[0]) => tx(lt(key), S.q.z!, S.q.c ?? L.text, { wt: S.q.wt, ta: 'c' });
    const refN = (a: number) => tx(c.refOf(a), S.ref.z!, S.ref.c ?? L.muted, { wt: S.ref.wt, ls: S.ref.ls, ta: 'c' });
    // An option as the web's .lk-opt: picked (.sel) until Check, then right / wrong.
    const opt = (k: number, inner: (c: string, z: number) => N, label: string) => {
      const st = d.answered ? (k === right ? ' right' : k === d.chosen ? ' wrong' : '') : k === d.chosen ? ' sel' : '';
      const o = S.opt(st as '' | ' right' | ' wrong' | ' sel');
      return colN({ ...o.b, minH: 56, jc: 'c', al: 'c', tap: d.answered ? undefined : tp.on(() => d.select(k)), label, k: `o${d.n}:${k}` }, inner(o.t.c ?? L.text, o.t.z!));
    };
    const arOpt = (w: string, k: number) => opt(k, (col, z) => arText(w, true, z, col), w);
    const lineW = (w: string, col = L.text) => tx(w, S.line.z!, col, { f: 'q', wt: 400, lh: S.line.lh, rtl: true });
    // A blank in the line: the word picked shows in it (blue), after Check always the right one (green): the line teaches.
    const blank = (answer: string) => {
      const pick = d.chosen >= 0 && 'opts' in card && card.k !== 'mean' ? card.opts[d.chosen] : '';
      const col = d.answered ? S.good : BLUE;
      const show = d.answered ? answer : pick;
      return colN({ minH: 46, w: show ? undefined : S.line.z! * 2.4, fit: !!show, jc: 'e', r: S.blank.r },
        show ? lineW(show, col) : null, colN({ h: 3, r: 2, bg: show ? col : L.accent }));
    };
    const body: N[] = [head];
    if (card.k === 'mean') {
      body.push(q('learn.qMeans'), tx(`“${c.meaningOf(card.a, card.i)}”`, S.meant.z!, S.meant.c ?? L.accent, { wt: S.meant.wt, ta: 'c' }),
        colN({ gap: 10 }, ...card.opts.map(([a, i], k) => arOpt(c.words[a - 1][i], k))));
    } else if (card.k === 'trans') {
      const rtl = c.tr.dir === 'rtl';
      body.push(q('learn.qTrans'), refN(card.a), row({ wrap: true, rtl: true, gap: 6, jc: 'c' }, ...c.words[card.a - 1].map((w) => lineW(w))),
        colN({ gap: 10 }, ...card.opts.map((t, k) => opt(k, (col, z) => tx(t, Math.min(z, 16), col, { ta: 'c', rtl, lh: 22 }), t))));
    } else if (card.k === 'start') {
      body.push(q('learn.qStart'),
        row({ wrap: true, rtl: true, gap: 6, jc: 'c' }, tx('…', S.line.z!, L.muted), ...card.prev.split(' ').map((w) => lineW(w, L.muted))),
        refN(card.a),
        row({ wrap: true, rtl: true, gap: 6, al: 'e', jc: 'c' }, blank(card.opts[right]), tx('…', S.line.z!, L.muted)),
        colN({ gap: 10 }, ...card.opts.map((w, k) => arOpt(w, k))));
    } else if (card.k === 'listen') {
      const say = await svgArt('lk-say', SPEAKER, 34, 34, WHITE);
      if (card.back) body.push(tx(lt('learn.reviewKicker'), 13, BLUE_E, { wt: 900, ta: 'c', ls: 1 }));
      body.push(q('learn.qListen'),
        colN({ al: 'c' }, colN({ w: 96, h: 96, r: 24, bg: BLUE, edge: [5, BLUE_E], jc: 'c', al: 'c', tap: tp.on(() => void c.sayWord(card.a, card.i)), label: lt('learn.qListen') }, img(say, 34))),
        colN({ gap: 10 }, ...card.opts.map((w, k) => arOpt(w, k))));
      if (said !== d.n) { said = d.n; setTimeout(() => { if (d.card === card) void c.sayWord(card.a, card.i); }, 300); }
    } else if (card.k === 'next' || card.k === 'fill') {
      const ws = c.words[card.a - 1];
      const line = ws.flatMap((w, i): N[] => i === card.i ? [blank(w)] : card.k === 'next' && i > card.i ? [] : [lineW(w)]);
      if (card.k === 'next') line.push(tx('…', S.line.z!, L.muted));
      if (card.back) body.push(tx(lt('learn.reviewKicker'), 13, BLUE_E, { wt: 900, ta: 'c', ls: 1 }));
      body.push(q(card.k === 'next' ? 'learn.qNext' : 'learn.qFill'), refN(card.a),
        row({ wrap: true, rtl: true, gap: 6, al: 'e', jc: 'c' }, ...line),
        colN({ gap: 10 }, ...card.opts.map((w, k) => arOpt(w, k))));
    } else if (card.k === 'match') {
      const tile = (side: 'l' | 'r', p: number) => {
        const [a, i] = card.pairs[p];
        const found = d.found.includes(p), sel = d.pickM?.side === side && d.pickM.k === p, bad = d.flash?.[side === 'l' ? 0 : 1] === p;
        const o = S.opt(sel ? ' sel' : bad ? ' wrong' : '');
        const label = side === 'l' ? c.words[a - 1][i] : c.meaningOf(a, i).trim();
        return colN({ ...o.b, minH: 62, jc: 'c', al: 'c', op: found ? 0.35 : undefined, tap: found ? undefined : tp.on(() => d.pair(side, p)), hx: !!d.pickM && d.pickM.side !== side, label, k: `m${d.n}:${side}${p}` }, // (the second of a pair is felt as right / wrong)
          side === 'l' ? arText(label, true, o.t.z!, o.t.c ?? L.text) : tx(label, 16, o.t.c ?? L.text, { ta: 'c', lh: 21 }));
      };
      body.push(q('learn.qMatch'), row({ gap: 10, al: 's' },
        colN({ grow: 1, gap: 10 }, ...card.left.map((p) => tile('l', p))),
        colN({ grow: 1, gap: 10 }, ...card.right.map((p) => tile('r', p)))));
    } else if (card.k === 'order') {
      const words = !!card.words;
      const piece = (i: number, tap?: string, st = '') => {
        const o = S.piece(st === 'ok' ? ' right' : st === 'bad' ? ' wrong' : '');
        return colN({ ...o.b, tap, label: card.pieces[i].text, k: `pc${d.n}:${i}`, fit: words },
          arText(card.pieces[i].text, true, o.t.z!, o.t.c ?? L.text));
      };
      const n = need(card);
      const slots = d.answered
        ? (d.ok ? d.placedAt.map((i) => piece(i, undefined, 'ok')) : card.pieces.slice(0, n).map((p, k) => piece(k, undefined, card.pieces[d.placedAt[k]]?.text === p.text ? 'ok' : 'bad')))
        : d.placed.map((i, k) => piece(i, tp.on(() => d.unplace(k))));
      // the word bank keeps a placed word's place (an empty tile), so it never jumps; ayat and parts leave it
      const pool = d.answered ? [] : d.mix.flatMap((i) => !d.placed.includes(i) ? [piece(i, tp.on(() => d.place(i)))] : words ? [colN({ ...S.piece('').b, fit: true, bg: alpha(L.text, 0.08), bd: undefined, edge: undefined, k: `pc${d.n}:${i}g` }, arText(card.pieces[i].text, true, S.piece('').t.z!, '#00000000'))] : []);
      const a = card.a ?? 0, whole = words && a && n === c.words[a - 1].length ? c.trans[a - 1] : '';
      const wrapRow = (xs: N[], minH?: number) => words ? row({ ...S.slots, wrap: true, rtl: true, gap: 8, jc: 'c', minH }, ...xs) : colN({ ...S.slots, gap: 8, minH }, ...xs);
      body.push(q(words ? 'learn.qBuild' : card.ayat ? 'learn.qOrder' : 'learn.qOrderParts'),
        ...(words && a ? [refN(a)] : []),
        ...(whole ? [tx(whole, S.trans.z!, S.trans.c ?? L.text, { wt: S.trans.wt, f: S.trans.f, lh: S.trans.lh, ta: 'c', rtl: c.tr.dir === 'rtl' })] : []),
        ...(leadOf(c, card) ? [row({ wrap: true, rtl: true, gap: 6, jc: 'c' }, ...leadOf(c, card).split(' ').map((w) => lineW(w, L.muted)), tx('…', S.line.z!, L.muted))] : []),
        wrapRow(slots, S.slotsH),
        ...(pool.length ? [words ? row({ wrap: true, rtl: true, gap: 8, jc: 'c' }, ...pool) : colN({ gap: 8 }, ...pool)] : []));
    }
    let dock: N;
    if (d.answered) {
      const ink = d.ok ? S.good : S.bad, fB = S.foot(d.ok), vT = S.verdict(d.ok), cB = S.cont(d.ok);
      const goods = ['learn.good1', 'learn.good2', 'learn.good3'] as const;
      const at = !d.ok ? wordOf(card) : null;
      const ans = card.k === 'start' ? card.opts[card.right] : at ? c.words[at[0] - 1][at[1]] : '';
      const mean = at && card.k !== 'mean' && card.k !== 'start' ? c.meaningOf(at[0], at[1]).trim() : '';
      const title = d.ok ? (d.inRow ? ct('c.combo', { n: d.streak }) : lt(goods[d.right % 3])) : lt('learn.notQuite');
      // the web's .lk-foot: a rounded box at the bottom of the card, in the verdict's colour
      // the verdict and Continue side by side, as the web's flex row; Continue is at least 140 wide (.lk-continue)
      const fT = cssText(`lk-foot show ${d.ok ? 'good' : 'bad'}`, LK), ansT = cssText('span:lk-ar', [...LK, `lk-foot show ${d.ok ? 'good' : 'bad'}`, 'lk-verdict', 'lk-answer']);
      const cMin = parseFloat(cssVal('button:primary lk-continue', [...LK, `lk-foot show ${d.ok ? 'good' : 'bad'}`], 'min-width')) || 140;
      dock = colN({ p: [0, 12, 8 + sf.b, 12], k: `v${d.n}` }, row({ ...fB, op: undefined, gap: fB.gap ?? 10, al: 'c' },
        m.figure ? tp.actor('lk-coach', m.figure, 52, 64) : null,
        colN({ grow: 1, gap: 2 },
          tx(title, vT.z!, ink, { wt: vT.wt }),
          card.k === 'order' && !d.ok ? tx(lt('learn.rightOrder'), fT.z!, fT.c ?? ink) : null,
          card.k === 'trans' && !d.ok ? tx(card.opts[card.right], fT.z!, fT.c ?? ink, { rtl: c.tr.dir === 'rtl' }) : null,
          ans ? row({ gap: 6, wrap: true, al: 'c' }, tx(lt('learn.answerIs'), fT.z!, fT.c ?? ink), tx(ans, ansT.z || 26, fT.c ?? ink, { f: 'q', wt: 400, lh: Math.round((ansT.z || 26) * 1.7), rtl: true }), mean ? tx(`“${mean}”`, fT.z!, fT.c ?? ink) : null) : null),
        colN({ w: cMin }, prim(S, lt('learn.continue'), tp.on(() => d.next()), cB.bg, mix('#ff000000', cB.bg ?? ink, 0.25)))));
      if (rowAt !== d.n) {
        rowAt = d.n;
        // Five and ten in a row: the character's leap over the lesson (rowScene.ts), made ready from three and eight
        if (d.ok && (d.streak === 5 || d.streak === 10)) { const n = d.streak; void import('../moments/rowScene').then((r) => r.playInARow(n)).catch(() => {}); }
        else if (d.ok && (d.streak === 3 || d.streak === 8)) { const n = d.streak === 3 ? 5 : 10; void import('../moments/rowScene').then((r) => r.warmInARow(n)).catch(() => {}); }
        else if (!d.ok) void import('../moments/rowScene').then((r) => r.dropInARow()).catch(() => {});
      }
      if (m.figure && cheered !== d.n) {
        cheered = d.n;
        setTimeout(() => {
          const a = scr.actor('lk-coach');
          if (!a) return;
          if (!d.ok) a.encourage(); else if (d.inRow) { a.face('star', 1800); a.cheer(1500); } else a.happy();
        }, 260);
      }
    } else if (card.k === 'match') dock = colN({ h: sf.b + 12 });
    else {
      // Duolingo's Check: grey until an answer is picked, then green
      const ok = d.ready;
      dock = colN({ p: [14, 16, 14 + sf.b, 16], bg: L.bg }, ok ? { ...prim(S, lt('learn.check'), tp.on(() => d.check()), GREEN, GREEN_E), hx: true } : prim(S, lt('learn.check'), undefined, alpha(L.text, 0.12), alpha(L.text, 0.12)));
    }
    return { body, dock };
  }

  async function restNodes(e: Extract<End, { k: 'rest' }>, tp: Taps, L: Look): Promise<N[]> {
    const { n } = lamps();
    const s = earnTarget() ?? null;
    // The web's lamps-out panel (learn.css .lamp-out, .lamp-btn go / recite / review / refill / ghost), the lamp drawn by its own art.
    const O = [...LS, `lamp-out${n > 0 ? ' lit' : ''}`];
    const artB = cssBox('lamp-out-art', O), artZ = cssSize('lamp-out-art', O);
    const art = await drawn(`lamp-out:${n > 0}`, () => { const w = document.createElement('div'); w.className = `lamp-out${n > 0 ? ' lit' : ''}`; w.style.display = 'contents'; const i = document.createElement('div'); i.className = 'lamp-out-art'; i.style.cssText = 'background:none;width:64px;height:64px'; i.append(lampArt(64)); w.append(i); return w; }, 64, 64);
    const hT = cssText('h2:', O), pT = cssText('p:muted', O), wT = cssText('p:lamp-wait', [...O, 'lamp-ways']);
    const lb = (cls: string, label: string, tap: string | undefined) => {
      const W = cls === 'review' || cls === 'ghost' ? [...O, 'lamp-ways', 'lamp-earn'] : cls.startsWith('refill') ? [...O, 'lamp-ways'] : O;
      const b = cssBox(`button:lamp-btn ${cls}`, W), t = cssText(`button:lamp-btn ${cls}`, W);
      return row({ ...b, jc: 'c', al: 'c', minH: cssSize(`button:lamp-btn ${cls}`, W).minH || 50, tap, label }, tx(label, t.z!, t.c ?? WHITE, { wt: t.wt, ta: 'c' }));
    };
    return [
      colN({ al: 'c' }, colN({ ...artB, w: artZ.w || 104, h: artZ.h || 104, r: (artZ.w || 104) / 2, jc: 'c', al: 'c' }, img(art, 64))),
      tx(lt('learn.lampsOutTitle'), hT.z!, hT.c ?? L.text, { wt: hT.wt, ta: 'c' }),
      tx(lt('learn.lampsOutSub'), pT.z!, pT.c ?? L.muted, { ta: 'c', lh: pT.lh }),
      n > 0 ? lb('go', lt('learn.lampsGo'), tp.on(e.resume)) : null,
      e.recite ? lb('recite', lt('learn.lampsRecite'), tp.on(e.recite)) : null,
      tx(n >= LAMPS ? lt('learn.lampsFull') : lt('learn.lampsNext', { t: untilNext() }), wT.z!, wT.c ?? L.muted, { ta: 'c', wt: wT.wt }),
      s && meta ? lb('review', lt('learn.lampsEarn', { name: surahName(meta[s - 1]) }), tp.on(() => e.review(s))) : null,
      lb('ghost', lt('learn.lampsEarnPages'), tp.on(() => { location.hash = '#/learn/pages'; })),
      lb(n >= LAMPS ? 'refill short' : 'refill', lt('learn.lampsRefill', { n: REFILL_PRICE }), n >= LAMPS ? undefined : tp.on(() => {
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
      drawn(`hzl:${m.s}:${b.tier}:${b.state}`, () => hifzBadge(m.s, b.tier, 52, b.state), 56, 56)]);
    const phases = m.phases(), cur = m.cur();
    // Header and phase bar as the web's .ls-head / .ls-phase (learn.css).
    const H = [...LS, 'ls-head'], P = [...LS, 'p:ls-phase'];
    const hd = cssBox('ls-head', LS), ttl = cssText('h1:', [...H, 'ls-title']), rf = cssText('p:ls-ref', [...H, 'ls-title']);
    const ib = cssSize('button:icon-btn', H), ibB = cssBox('button:icon-btn', H), bz = cssSize('button:ls-badge', H).w || 56;
    const mo = cssText('button:icon-btn ls-more-btn', H);
    const goalT = cssText('span:ls-goal', P), nowT = cssText('span:ls-ph-now', P);
    const phZ = cssSize('ls-phases', P), seg = (k: string) => cssBox(`span:${k}`, [...P, 'ls-phases']);
    const segH = cssSize('span:', [...P, 'ls-phases']).h || 6;
    const top = colN({ id: 'lsTop', bg: L.bg, p: [sf.t + (hd.p?.[0] ?? 10), 10, 6, 10], gap: 4 },
      row({ gap: hd.gap ?? 8, al: 'c' },
        colN({ ...ibB, p: undefined, w: ib.w || 44, h: ib.h || 44, jc: 'c', al: 'c', tap: tp.on(() => { location.hash = m.back; }), label: m.backLabel }, img(backK, 22)),
        colN({ grow: 1, gap: 0, al: 'c' }, tx(m.title, ttl.z!, ttl.c ?? L.text, { wt: ttl.wt, ln: 1, ta: 'c' }), tx(m.ref(), rf.z!, rf.c ?? L.muted, { wt: rf.wt, ln: 1, rtl: false, ta: 'c' })),
        colN({ ...ibB, p: undefined, w: ib.w || 44, h: ib.h || 44, jc: 'c', al: 'c', tap: tp.on(openMore), label: lt('learn.lessonOpts') }, tx('⋯', mo.z || 22, mo.c ?? L.text, { wt: mo.wt || 900 })),
        colN({ w: bz, h: bz, jc: 'c', al: 'c', tap: tp.on(() => { haptic(6); toast(lt('learn.hzTip', { name: m.title })); }), label: lt('learn.hzTip', { name: m.title }) }, img(badgeK, bz))),
      m.end() ? null : row({ gap: 0, jc: 'c', p: [6, 6, 0, 6] },
        tx(m.goal(), goalT.z!, goalT.c ?? L.text, { wt: goalT.wt, ln: 1 }),
        cur >= 0 ? tx(` · ${phases[cur]}`, nowT.z!, nowT.c ?? L.accent, { wt: nowT.wt }) : null),
      !m.end() && phases.length ? row({ jc: 'c', p: [2, 0, 4, 0] }, row({ gap: phZ.gap || 5, w: Math.min(innerWidth - 32, 300) }, ...phases.map((_, i) => {
        const b = seg(i === cur ? 'on' : i < cur ? 'past' : '');
        return colN({ grow: 1, h: segH, r: b.r, bg: b.bg, sh: b.sh });
      }))) : null);

    // The web's .ls-tools row (play, speed, repeats), under the text and under the exercises alike.
    const toolsRow = async (): Promise<N | null> => {
      if (!TOOLS.has(m.phase())) return null;
      const playK = await iconArt(m.playing() ? 'pause' : 'play', 24, cssText('button:ls-play', [...LS, 'ls-tools']).c ?? WHITE);
      const TL = [...LS, 'ls-tools'], pl = cssBox('button:ls-play', TL), plZ = cssSize('button:ls-play', TL), tc = sty().chip('chip', TL);
      const tchip = (label: string, f: () => void) => row({ ...tc.b, fit: true, al: 'c', minH: tc.z.minH || undefined, tap: tp.on(f), label }, tx(label, tc.t.z!, tc.t.c ?? L.text, { wt: tc.t.wt }));
      return row({ gap: cssSize('ls-tools', LS).gap || 8, jc: 'c', al: 'c', p: [8, 0, 0, 0] },
      colN({ abs: [0, 0, null, 0], h: 1, bg: cssBox('ls-tools', LS).bd?.[1] ?? L.line }),
      colN({ ...pl, w: plZ.w || 48, h: plZ.h || 48, jc: 'c', al: 'c', tap: tp.on(() => m.play()), label: lt(m.playing() ? 'learn.pause' : 'learn.listen') }, img(playK, 24)),
      tchip(m.speed(), () => m.cycleSpeed()), tchip(m.reps(), () => m.cycleReps()));
    };
    const end = m.end();
    if (end) {
      let kids: N[];
      if (end.k === 'rest') kids = await restNodes(end, tp, L);
      else {
        const badge = end.k === 'done' ? await drawn(`hzd:${m.s}:${end.tier}:${end.state}`, () => hifzBadge(m.s, end.tier, 132, end.state), 136, 136) : '';
        const dH = cssText('h2:', [...LS, 'ls-done']), dP = cssText('p:', [...LS, 'ls-done']);
        // Duolingo's end screen (as the courses' Lesson complete): the user's own character cheering beside the Hifz badge,
        // the title, then tiles: XP (gold), time (blue), perfect (gold) or slips (green).
        const st = end.stats;
        const meK = st && m.figure ? await drawn(`hzl-end:${m.figure}`, () => {
          const f = parseFig(m.figure); const d = document.createElement('div'); d.style.cssText = 'width:110px;height:124px';
          if (f) d.innerHTML = figureSvg(f, { still: true, cheer: true });
          const g = d.firstElementChild as SVGElement | null; g?.setAttribute('width', '110'); g?.setAttribute('height', '124');
          return d;
        }, 110, 124) : '';
        const xpK = st?.xp ? await import('./rivalParts').then((x) => x.ptsK()).catch(() => '') : '';
        const tile = (head: string, value: string, c: string, e2: string, ic = '') => colN({ grow: 1, r: 16, bg: c, edge: [4, e2], p: [2, 2, 2, 2], gap: 0 },
          colN({ p: [6, 4, 6, 4] }, tx(head.toUpperCase(), 12, '#ffffffff', { wt: 900, ta: 'c', ls: 0.6, ln: 1 })),
          colN({ bg: L.card, r: 14, minH: 52, jc: 'c', al: 'c', p: [8, 4, 8, 4] },
            row({ gap: 4, al: 'c', fit: true }, ic ? img(ic, 18, 18) : null, tx(value, 19, c === '#ffffc800' ? '#ffff9600' : c, { wt: 900, ta: 'c', ln: 1 }))));
        const tiles = st ? row({ gap: 10, al: 's', p: [4, 0, 4, 0] },
          st.xp ? tile(ct('c.xp'), String(st.xp), '#ffffc800', '#ffff9600', xpK) : null,
          tile(t('morning.time'), st.time, '#ff1cb0f6', '#ff1899d6'),
          st.perfect ? tile(ct('c.accuracy'), ct('c.perfect'), '#ffffc800', '#ffff9600') : tile(ct('c.accuracy'), lt('learn.slipsN', { n: st.slips }).replace(/[.。]$/, ''), '#ff58cc02', '#ff58a700')) : null;
        const hero = row({ jc: 'c', al: 'e', gap: 4 }, meK ? img(meK, 110, 124, { anim: 'bob' }) : null, badge ? img(badge, meK ? 112 : 136) : null);
        if (st) { sfx.shimmer(); }
        kids = [badge || meK ? hero : null, tx(end.title, dH.z!, dH.c ?? L.text, { wt: dH.wt, ta: 'c' }), tx(end.sub, dP.z!, dP.c ?? L.muted, { ta: 'c', lh: dP.lh }),
          tiles, ...end.acts.map((a) => actN(a, tp, L))].filter(Boolean) as N[];
      }
      return { top, body: colN({ p: [24, 20, 40 + sf.b, 20], gap: 14, al: 'x' }, ...kids), bg: L.bg };
    }

    const kind = m.kind();
    if (kind === 'meaning') {
      return { top, body: colN({ p: [12, 18, 40, 18], gap: cssSize('lk lk-meaning', LT).gap || 10 }, ...meaningNodes(m.ctx(), tp, L)), bg: L.bg,
        dock: colN({ id: 'lsDock', p: [12, 16, 12 + sf.b, 16], bg: L.bg, gap: 8 }, ...m.acts().map((a) => actN(a, tp, L))) };
    }
    if (kind) {
      const d = await drillNodes(kind, tp, L);
      const skip = m.acts().map((a) => actN(a, tp, L)).filter(Boolean) as N[];
      const tl = !kind.answered && !kind.resting && !kind.looking ? await toolsRow() : null;
      const dock = tl ? colN({ p: [0, 16, 10 + sf.b, 16], gap: 8, bg: L.bg }, ...(kind.card && kind.card.k !== 'match' && d.dock ? [colN({ p: [10, 0, 0, 0] }, ...(d.dock.kids ?? []))] : []), tl) : d.dock ?? undefined;
      // every lantern out: the screen dims a little until one is lit again (the web's .lamp-out)
      const dim = kind.resting && lamps().n === 0 ? mix('#ff0c1018', L.bg, 0.16) : L.bg;
      return { top: dim === L.bg ? top : { ...top, bg: dim }, body: colN({ p: [12, 16, 40, 16], gap: 14 }, ...d.body, ...(kind.answered ? [] : skip)), bg: dim, dock };
    }

    const ph = m.phase(), [a0, a1] = m.range();
    const pop = m.pop();
    const status = m.status(), rf0 = cssText('p:ls-ref', [...LS, 'ls-head', 'ls-title']);
    const page = usePage();
    const transOn = m.meaningOn() && TRANS.has(ph);
    const trs: N[] = [];
    const trT = cssText('p:ls-tr', [...LS, 'ls-trs']), stT = cssText('p:ls-status', [...LS, 'ls-main']);
    const popB = cssBox('ls-pop', [...LS, 'ls-main']), popAr = cssText('ls-pop-ar', [...LS, 'ls-main', 'ls-pop']), popEn = cssText('ls-pop-en', [...LS, 'ls-main', 'ls-pop']);
    if (page && transOn) for (let a = a0; a <= a1; a++) if (m.trans[a - 1]) trs.push(tx(`${a}. ${m.trans[a - 1]}`, trT.z!, trT.c ?? L.muted, { lh: trT.lh, ln: 2, ta: 'c', rtl: m.tr.dir === 'rtl' }));
    const dock = colN({ id: 'lsDock', p: [10, 16, 10 + sf.b, 16], gap: 8, bg: L.bg },
      colN({ h: 1, bg: L.line, abs: [0, 0, null, 0] }),
      pop ? colN({ ...popB, op: undefined, gap: 2, al: 'c', self: 'c', fit: true },
        tx(pop.ar, popAr.z!, popAr.c ?? L.text, { f: 'q', wt: 400, lh: popAr.lh, rtl: true }), tx(pop.mean, popEn.z!, popEn.c ?? L.text, { wt: popEn.wt, ta: 'c' }), tx(pop.ref, rf0.z!, rf0.c ?? L.muted, { ta: 'c' })) : null,
      ...trs.slice(0, 2),
      status ? tx(status, stT.z!, stT.c ?? L.muted, { wt: stT.wt, ta: 'c' }) : null,
      ...m.acts().map((a) => actN(a, tp, L)),
      await toolsRow());
    if (page) return { top, body: colN({ h: 40 }), dock, bg: L.bg };
    // The ayat ay by ayah, word by word in their states.
    const blocks: N[] = [], trA = cssText('p:ls-tr', [...LS, 'ls-main', 'ls-text']);
    for (let a = a0; a <= a1; a++) {
      blocks.push(row({ wrap: true, rtl: true, gap: 2, jc: 's' }, ...m.words[a - 1].map((w, i) => wordBox(w, m.state(a, i), L, tp.on(() => m.tap(a, i))))));
      if (transOn && m.trans[a - 1]) blocks.push(tx(`${a}. ${m.trans[a - 1]}`, trA.z!, trA.c ?? L.muted, { lh: trA.lh, rtl: m.tr.dir === 'rtl' }));
    }
    return { top, body: colN({ p: [12, 16, 40, 16], gap: 12, w: W }, ...blocks), dock, bg: L.bg };
  }, ['lamps-changed', 'theme-changed']);

  const stopBlow = watchBlowOut(() => lamps().n);
  scr.onLaid((l) => {
    noteLamps(l);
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
      stopBlow();
      scr.gone();
      if (pv) void pv.close().catch(() => {});
      pv = null;
    },
  };
}
