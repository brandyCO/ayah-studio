// The onboarding conversation on the phone (ui/onboard.ts keeps the flow and the answers; this lays it out). One screen,
// Duolingo style (Marwan 2026-12-02): the user's own character stays on screen the whole time and glides to its new place
// and size between steps (big and centred when it speaks, small beside the question when it asks); only the words and
// the choices slide. The bar and Continue stay put. Built from the flow's own state; nothing here reads the page.
import { colN, row, safe, type N } from '../nativeUi';
import { nativeSheet } from '../kit';
import { alpha, drawn, img, mix, surface, tx, type Taps } from './base';
import { icon } from '../../ui/icons';
import { flame } from '../../ui/flame';
import { haptic } from '../../ui/dom';
import { dir } from '../../i18n';
import { fe } from '../../i18n/front';
import type { HifzGoalModel } from '../../ui/hifzToday';

export interface ObOpt { id: string; title: string; sub?: string; ic?: string; num?: string; hue: string; on: boolean }
/** What one step shows: from ui/onboard.ts. */
export interface ObView {
  s: string; i: number; n: number; back: boolean; skip: boolean; line: string; hint?: string; opts: ObOpt[];
  go: string; goOff: boolean; ask: boolean; flame?: boolean; safe?: string; hifz?: HifzGoalModel | null; gifts?: boolean;
}
export interface ObCtx {
  code: string; view(): ObView; pick(id: string): void; next(): void; back(): void; skip(): void; gifts(): void;
  /** the character's gesture for this step, played once it stands there */
  cue(s: string, a: { wave(ms?: number): void; cheer(ms?: number): void; nod(): void; hop(k?: number): void; think(): void }): void;
  hifzChanged(): void;
}

const WHITE = '#ffffffff', SKY: [number, string][] = [[0, '#ffd9f1ea'], [0.46, '#fff3f8f1'], [1, '#fffff9ee']];
const white = (e: SVGElement | HTMLElement) => { e.style.color = '#fff'; return e; };

export function mountOnboard(d: HTMLDialogElement, ctx: ObCtx) {
  let slide: 1 | -1 | undefined, lastS = '', cued = '';
  const scr = surface('onboard', d, async (tp: Taps, L) => {
    const v = ctx.view();
    const H = innerHeight, W = innerWidth, sf = safe(), low = H < 640;
    const accent = L.accent, accD = mix(accent, '#ff000000', 0.72);
    const big = Math.min(W * (low ? 0.36 : 0.56), low ? 140 : 230), small = low ? 76 : 96;
    const cw = v.ask ? small : big, ch = cw * 262 / 200;
    const [backK, ...icK] = await Promise.all([
      drawn(`ob-back:${L.dark}`, () => { const e = icon('back', 24); e.style.color = L.dark ? '#cfd8d4' : '#5f6b66'; return e; }, 24, 24),
      ...v.opts.map((o) => (o.ic ? drawn(`ob-ic:${o.ic}`, () => white(icon(o.ic!, 24)), 24, 24) : Promise.resolve('')))]);
    const flameK = v.flame ? await drawn('ob-flame', () => flame(1, 76, true), 76, 76) : '';

    const top = row({ p: [sf.t + 10, 14, 8, 14], gap: 12, al: 'c' },
      colN({ w: 40, h: 40, jc: 'c', al: 'c', op: v.back ? 1 : 0, tap: v.back ? tp.on(() => { haptic(8); slide = -1; ctx.back(); }) : undefined, label: fe('ob.back') }, img(backK, 24)),
      row({ grow: 1, h: 16, r: 8, bg: alpha(L.text, 0.1), clip: true },
        colN({ h: 16, r: 8, bg: accent, pw: Math.max(0.06, (v.i + 1) / v.n) }, colN({ abs: [3, 8, null, 8], h: 4, r: 2, bg: alpha(WHITE, 0.35) }))),
      colN({ p: [8, 4, 8, 4], op: v.skip ? 1 : 0, fit: true, tap: v.skip ? tp.on(() => { haptic(8); slide = 1; ctx.skip(); }) : undefined, label: fe('why.skip') },
        tx(fe('why.skip'), 15, L.muted, { wt: 800 })));

    const bubble = colN({ p: [16, 20, 16, 20], r: 22, bg: L.card, bd: [2, L.line], edge: [3, L.line], grow: v.ask ? 1 : 0, self: v.ask ? undefined : 'c' },
      tx(v.line, v.ask ? 18 : 20, L.text, { wt: 800, lh: v.ask ? 25 : 28, ta: v.ask ? 's' : 'c' }));
    const me = tp.actor('ob', ctx.code, cw, ch);
    const talk = v.ask
      ? row({ gap: 12, al: 'e', p: [6, 0, 8, 0] }, me, bubble)
      : colN({ al: 'c', gap: 14, p: [low ? 8 : 28, 0, 0, 0] }, bubble, me, flameK ? img(flameK, 76) : null);

    const opt = (o: ObOpt, k: string | undefined): N => row({ p: [12, 14, 12, 14], r: 18, gap: 12, al: 'c', minH: 64,
      bg: o.on ? mix(accent, L.card, 0.12) : L.card, bd: [2, o.on ? accent : L.line], edge: [4, o.on ? accD : L.line],
      tap: tp.on(() => { haptic(8); ctx.pick(o.id); }), label: o.title },
    colN({ w: 46, h: 46, r: 14, jc: 'c', al: 'c', bg: o.hue }, k ? img(k, 24) : tx(o.num ?? '', o.num && o.num.length > 2 ? 15 : 17, WHITE, { wt: 900 })),
    colN({ grow: 1, gap: 2 }, tx(o.title, 16, L.text, { wt: 900 }), o.sub ? tx(o.sub, 13.5, L.muted, { wt: 700, lh: 18 }) : null),
    colN({ w: 26, h: 26, r: 13, jc: 'c', al: 'c', bg: o.on ? accent : '#00000000', bd: [2, o.on ? accent : L.line] }, o.on ? tx('✓', 14, WHITE, { wt: 900 }) : null));

    const below: N[] = [];
    if (v.hint) below.push(tx(v.hint, 14, L.muted, { wt: 700, lh: 20, p: undefined }));
    if (v.opts.length) below.push(colN({ gap: 10 }, ...v.opts.map((o, k) => opt(o, icK[k] || undefined))));
    if (v.hifz) below.push(hifzForm(tp, L, v.hifz, accent, () => { ctx.hifzChanged(); scr.paint(); }));
    if (v.gifts) below.push(row({ self: 'c', p: [12, 20, 12, 20], r: 16, bg: '#ff5b3fc4', edge: [4, '#ff3a2392'], fit: true, tap: tp.on(() => { haptic(10); ctx.gifts(); }), label: fe('wg.title') },
      tx(fe('wg.title'), 16, WHITE, { wt: 900 })));
    if (v.safe) below.push(tx(v.safe, 14, L.muted, { wt: 700, lh: 20, ta: 'c' }));

    const body = colN({ p: [4, 18, 110, 18], gap: 14, minH: H - sf.t - 160, k: `ob:${v.s}` }, talk, ...below);
    const dock = colN({ p: [10, 18, 14 + sf.b, 18], bg: alpha(L.card, 0.0) },
      row({ h: 56, r: 18, jc: 'c', al: 'c', bg: v.goOff ? alpha(L.text, 0.12) : accent, edge: [5, v.goOff ? alpha(L.text, 0.18) : accD],
        tap: v.goOff ? undefined : tp.on(() => { haptic(12); slide = 1; ctx.next(); }), label: v.go },
      tx(v.go.toUpperCase(), 17, v.goOff ? L.muted : WHITE, { wt: 900, ls: 0.8, ta: 'c' })));

    const moved = lastS !== '' && lastS !== v.s;
    const s = slide;
    slide = undefined;
    lastS = v.s;
    if (cued !== v.s) {
      cued = v.s;
      // Its gesture once it has glided to its place (and on the first step once it stood up).
      setTimeout(() => { const a = scr.actor('ob'); if (a) ctx.cue(v.s, a); }, moved ? 520 : 700);
    }
    return { top, body, dock, bg: L.dark ? L.bg : '#fff3f8f1', sky: L.dark ? undefined : SKY, slide: moved ? s ?? 1 : undefined, glide: moved ? 460 : 0 };
  }, ['theme-changed', 'language-changed']);
  return { paint: () => scr.paint(), gone: () => scr.gone(), actor: (id: string) => scr.actor(id) };
}

/** The hifz goal's three questions (ui/hifzToday.ts hifzGoalForm, as kit rows). */
function hifzForm(tp: Taps, L: { text: string; muted: string; card: string; line: string; soft: string }, m: HifzGoalModel, accent: string, changed: () => void): N {
  const chip = (on: boolean, label: string, f: () => void): N => row({ p: [9, 14, 9, 14], r: 99, fit: true, bg: on ? accent : L.soft, bd: [1.5, on ? accent : L.line],
    tap: tp.on(() => { haptic(8); f(); changed(); }), label }, tx(label, 14, on ? WHITE : L.text, { wt: 800 }));
  const k = m.kind();
  const head = (s: string) => tx(s, 16, L.text, { wt: 900 });
  const kinds = m.kinds.map(([id, title, sub]) => {
    const on = k === id;
    const pickWhich = id === 'surah' || id === 'juz';
    return colN({ p: [12, 14, 12, 14], r: 16, gap: 6, bg: on ? mix(accent, L.card, 0.12) : L.card, bd: [2, on ? accent : L.line],
      tap: tp.on(() => { haptic(8); m.pick(id); changed(); if (pickWhich && !on) openWhich(m, id, changed); }), label: title },
    tx(title, 15.5, L.text, { wt: 900 }), tx(sub, 13, L.muted, { wt: 700 }),
    on && pickWhich ? row({ p: [7, 12, 7, 12], r: 99, fit: true, bg: L.soft, bd: [1.5, L.line], tap: tp.on(() => openWhich(m, id, changed)), label: m.titles[id] },
      tx(`${m.whichLabel()}  ▾`, 14, L.text, { wt: 800 })) : null);
  });
  return colN({ gap: 10 },
    head(m.titles.what), ...kinds,
    head(m.titles.time), row({ gap: 8, wrap: true }, ...m.minutes.map(([n, label]) => chip(n === m.mins(), label, () => m.setMins(n)))),
    head(m.titles.chunk), row({ gap: 8, wrap: true }, ...m.chunks.map(([c, label]) => chip(c === m.chunk(), label, () => m.setChunk(c)))),
    tx(m.promise(), 15, L.text, { wt: 800, lh: 21 }));
}

/** Which surah / juz: a kit list sheet. */
function openWhich(m: HifzGoalModel, id: 'surah' | 'juz', changed: () => void) {
  const items: [number, string][] = id === 'surah' ? m.meta.map((x, i) => [i + 1, `${i + 1}. ${x.en ?? x.ar}`]) : Array.from({ length: 30 }, (_, i) => [i + 1, `${i + 1}`]);
  nativeSheet((t, L, close) => colN({ gap: 2 },
    colN({ p: [0, 4, 8, 4] }, tx(m.titles[id], 20, L.text, { wt: 900 })),
    ...items.map(([n, label]) => row({ p: [12, 14, 12, 14], r: 12, bg: n === m.which() ? L.soft : '#00000000',
      tap: t.on(() => { haptic(8); m.pick(id, n); close(); changed(); }), label },
    tx(id === 'juz' ? `${m.titles.juz} ${label}` : label, 16, L.text, { wt: 800, rtl: dir() === 'rtl' })))));
}
