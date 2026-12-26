// The onboarding conversation on the phone (ui/onboard.ts keeps the flow and the answers; this lays it out). One screen,
// Duolingo style (Marwan 2026-12-02): the user's own character stays on screen the whole time and glides to its new place
// and size between steps (big and centred when it speaks, small beside the question when it asks); only the words and
// the choices slide. The bar and Continue stay put. Built from the flow's own state; nothing here reads the page.
import { colN, row, safe, type N } from '../nativeUi';
import { nativeSheet } from '../kit';
import { alpha, drawn, img, mix, surface, svgArt, tx, type Taps } from './base';
import { icon } from '../../ui/icons';
import { flame } from '../../ui/flame';
import { haptic } from '../../ui/dom';
import { dir } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { fe } from '../../i18n/front';
import type { HifzGoalModel } from '../../ui/hifzToday';
import type { Actor } from '../../ui/actor';
import { cssBox, cssSize, cssText, cssVal } from '../tokens';
import '../../ui/onboard.css';
import '../../ui/hifzToday.css';
import { surahName } from '../../i18n';
import { lt } from '../../i18n/learn';

export interface ObOpt { id: string; title: string; sub?: string; tag?: string; ic?: string; num?: string; hue: string; on: boolean }
/** What one step shows: from ui/onboard.ts. */
export interface ObView {
  s: string; i: number; n: number; back: boolean; skip: boolean; line: string; hint?: string; opts: ObOpt[];
  go: string; goOff: boolean; ask: boolean; flame?: boolean; safe?: string; hifz?: HifzGoalModel | null; gifts?: boolean;
  /** "How old is the learner?": a number picker (− the number +, quick numbers under it); picks are `n:-1`, `n:+1`, `n:{age}` */
  age?: { n: number | null; quick: number[]; label: string; less: string; more: string };
  /** The reminders step: a sample note as the phone will show it, so the ask shows what it gives */
  note?: { app: string; when: string; title: string; body: string };
  /** a quiet text button under the main one ("Not now"); it runs `skip` */
  later?: string;
}
export interface ObCtx {
  code: string; view(): ObView; pick(id: string): void; next(): void; back(): void; skip(): void; gifts(): void;
  /** the character's gesture for this step, played once it stands there */
  /** the character's answer to this screen (ui/onboard.ts `cueFor`, the shared character states) */
  cue(s: string, a: Actor): void;
  hifzChanged(): void;
}

const WHITE = '#ffffffff';
// The look, read from the web's own rules (onboard.css: dialog.ob, .ob-*), never typed here (docs/native.md).
const OB = ['dialog:ob'], PG = [...OB, 'ob-stage', 'ob-page'];
/** The web's `filter: grayscale(1)` on a colour (#aarrggbb). */
const gray = (c: string) => { const n = parseInt(c.slice(3), 16), y = Math.round(0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)).toString(16).padStart(2, '0'); return `#${c.slice(1, 3)}${y}${y}${y}`; };
const white = (e: SVGElement | HTMLElement) => { e.style.color = '#fff'; return e; };

export function mountOnboard(d: HTMLDialogElement, ctx: ObCtx) {
  let slide: 1 | -1 | undefined, lastS = '', cued = '';
  const scr = surface('onboard', d, async (tp: Taps, L) => {
    const v = ctx.view();
    const H = innerHeight, W = innerWidth, sf = safe(), low = H < 640;
    const accent = L.accent, accD = mix(accent, '#ff000000', 0.72);
    const big = Math.min(W * (low ? 0.36 : 0.56), low ? 140 : 230), small = low ? 76 : 96;
    const cw = v.ask ? small : big, ch = cw * 262 / 200;
    const TP = [...OB, 'ob-top'], skT = cssText('button:ob-skip', TP), barB = cssBox('ob-bar', TP), fillB = cssBox('span:ob-fill', [...TP, 'ob-bar']);
    const backC = cssText('button:ob-back', TP).c ?? L.muted;
    const [backK, ...icK] = await Promise.all([
      drawn(`ob-back:${backC}`, () => { const e = icon('back', 24); e.style.color = '#' + backC.slice(3); return e; }, 24, 24),
      ...v.opts.map((o) => (o.ic ? drawn(`ob-ic:${o.ic}`, () => white(icon(o.ic!, 24)), 24, 24) : Promise.resolve('')))]);
    const flameK = v.flame ? await drawn('ob-flame:110', () => flame(1, 76, true), 110, 110) : '';
    const bellK = v.note ? await drawn('ob-bell', () => white(icon('bell', 16)), 16, 16) : '';

    const top = row({ p: [sf.t + 12, 16, 8, 16], gap: 12, al: 'c' },
      colN({ w: 40, h: 40, jc: 'c', al: 'c', op: v.back ? 1 : 0, tap: v.back ? tp.on(() => { haptic(8); slide = -1; ctx.back(); }) : undefined, label: fe('ob.back') }, img(backK, 24)),
      row({ ...barB, grow: 1, h: 16, clip: true },
        colN({ ...fillB, h: 16, r: barB.r, pw: Math.max(0.06, (v.i + 1) / v.n) }, colN({ abs: [3, 8, null, 8], h: 4, r: 2, bg: alpha(WHITE, 0.35) }))),
      colN({ p: [8, 4, 8, 4], op: v.skip ? 1 : 0, fit: true, tap: v.skip ? tp.on(() => { haptic(8); slide = 1; ctx.skip(); }) : undefined, label: fe('why.skip') },
        tx(fe('why.skip'), skT.z!, skT.c ?? L.muted, { wt: skT.wt })));

    const TK = [...PG, v.ask ? 'ob-talk ask' : 'ob-talk'], bB = cssBox('ob-bubble', TK), sayT = cssText('p:ob-say', [...TK, 'ob-bubble']);
    // The web's bubble: text-wrap balance (its lines of even length, measured here), and its tail (.ob-bubble::after)
    // under it pointing at the character, or at its start side on a question screen.
    const bp = bB.p ?? [16, 20, 16, 20], maxW = Math.min(W * 0.88, 400), inner = maxW - bp[1] - bp[3] - 4;
    let bw: number | undefined, tw: number | undefined;
    if (!v.ask && v.line) {
      const cx = document.createElement('canvas').getContext('2d')!;
      cx.font = `${sayT.wt ?? 800} ${sayT.z}px Nunito`;
      const total = cx.measureText(v.line).width, lines = Math.ceil(total / inner);
      if (lines > 1) { bw = maxW; tw = Math.min(inner, Math.ceil(total / lines + (sayT.z ?? 20) * 1.6)); }
    }
    const card = bB.bg ?? L.card, ln = bB.bd?.[1] ?? L.line, hx = (c: string) => '#' + c.slice(3);
    const tailK = await svgArt(`ob-tail:${v.ask ? 's' : 'd'}:${card}:${ln}`, v.ask
      ? `<path d="M14 0L1 13L14 26z" fill="${hx(card)}"/><path d="M14 1L1.5 13L14 25" fill="none" stroke="${hx(ln)}" stroke-width="2" stroke-linejoin="round"/>`
      : `<path d="M0 0L13 13L26 0z" fill="${hx(card)}"/><path d="M1 0L13 12L25 0" fill="none" stroke="${hx(ln)}" stroke-width="2" stroke-linejoin="round"/>`,
      v.ask ? 14 : 26, v.ask ? 26 : 14, L.text, v.ask ? '0 0 14 26' : '0 0 26 14');
    const rtl = dir() === 'rtl';
    const tail = v.ask
      ? colN({ abs: [null, rtl ? -12 : null, 12, rtl ? null : -12], w: 14, h: 26 }, img(tailK, 14, 26))
      : row({ abs: [null, 0, -12, 0], jc: 'c' }, img(tailK, 26, 14));
    const bub = colN({ ...bB, self: v.ask ? undefined : 'c', w: bw },
      tx(v.line, sayT.z!, sayT.c ?? L.text, { wt: sayT.wt, lh: sayT.lh, ta: v.ask ? 's' : 'c', w: tw, self: tw ? 'c' : undefined }), tail);
    const bubble = v.ask ? colN({ grow: 1, p: [0, 0, 44, 0] }, bub) : bub;
    let noteCard: N | null = null;
    if (v.note) {
      // A notification as the phone shows it (light card, small app line, bold title, one line), tilted in like it just
      // arrived. Its words are a real reminder of ours, never a promise we do not keep.
      const nb = L.dark ? mix(WHITE, L.card, 0.06) : WHITE;
      noteCard = (row({ self: 'c', w: Math.min(W - 48, 360), p: [12, 14, 12, 14], r: 18, bg: nb, bd: [1, L.line], gap: 12, al: 's', anim: 'up_in' },
        colN({ w: 32, h: 32, r: 9, bg: accent, al: 'c', jc: 'c' }, img(bellK, 16)),
        colN({ grow: 1, gap: 2 },
          tx(`${v.note.app} · ${v.note.when}`, 12, L.muted, { wt: 700 }),
          tx(v.note.title, 15, L.text, { wt: 900 }),
          tx(v.note.body, 14, L.text, { lh: 19 }))));
    }
    const me = tp.actor('ob', ctx.code, cw, ch);
    const talk = v.ask
      ? row({ gap: 6, al: 'e', p: [8, 0, 4, 0] }, me, bubble) // .ob-talk.ask: gap 6px, padding 8px 0 4px
      // .ob-talk: the bubble and the character centred in the room the page has (flex 1, gap 22, 4vh under it)
      : colN({ al: 'c', jc: 'c', gap: noteCard ? 14 : 22, p: [0, 0, noteCard ? 0 : Math.round(H * 0.04), 0], minH: TALK_H() }, bubble, me, flameK ? img(flameK, 110) : null, noteCard);

    const LI = [...PG, 'ob-list'];
    const opt = (o: ObOpt, k: string | undefined): N => {
      const O = `button:ob-opt${o.on ? ' on' : ''}`, oB = cssBox(O, LI), IN = [...LI, O];
      const icB = cssBox(o.num ? 'span:ob-ic ob-num' : 'span:ob-ic', IN), icT = cssText('span:ob-ic ob-num', IN);
      const tT = cssText('b:', [...IN, 'ob-txt']), sT = cssText('small:', [...IN, 'ob-txt']), tick = cssBox('span:ob-tick', IN);
      return row({ ...oB, al: 'c', minH: 64, tap: tp.on(() => { haptic(8); ctx.pick(o.id); }), label: o.title },
        colN({ ...icB, w: 46, h: 46, jc: 'c', al: 'c', bg: o.hue }, k ? img(k, 24) : tx(o.num ?? '', o.num && o.num.length > 2 ? icT.z! - 2 : icT.z!, icT.c ?? WHITE, { wt: icT.wt })),
        colN({ grow: 1, gap: 3 }, tx(o.title, tT.z!, tT.c ?? L.text, { wt: tT.wt }), o.sub ? tx(o.sub, sT.z!, sT.c ?? L.muted, { lh: sT.lh }) : null),
        o.tag ? tx(o.tag, sT.z!, o.on ? o.hue : L.muted, { wt: 800 }) : null, // the goal's name on the right, like Duolingo's "Casual"
        colN({ ...tick, w: 26, h: 26, jc: 'c', al: 'c' }, o.on ? tx('✓', 14, WHITE, { wt: 900 }) : null));
    };

    const below: N[] = [];
    function TALK_H() { return v.hint || v.opts.length || v.hifz || v.age ? undefined : Math.max(0, H - (sf.t + 12 + 40 + 8) - (12 + 56 + 5 + 16 + sf.b) - 8 - 24 - (v.gifts ? 14 + 60 : 0) - (v.safe ? 14 + 44 : 0) - (v.later ? 56 : 0)); } // the body's own padding (8 + 16) and a little room: never taller than the screen, so it never scrolls
    const hT = cssText('p:ob-hint', PG);
    if (v.hint) below.push(tx(v.hint, hT.z!, hT.c ?? L.muted, { wt: hT.wt, lh: hT.lh }));
    if (v.opts.length) below.push(colN({ gap: 10 }, ...v.opts.map((o, k) => opt(o, icK[k] || undefined))));
    if (v.age) {
      // The option buttons' own look (.ob-opt), so the picker sits in the same family as every other answer.
      const A = v.age, oB = cssBox('button:ob-opt', LI), on = cssBox('button:ob-opt on', LI);
      const step = (d: number, label: string) => colN({ ...oB, p: [0, 0, 0, 0], w: 64, h: 64, r: 32, jc: 'c', al: 'c', tap: tp.on(() => { haptic(8); ctx.pick(`n:${d > 0 ? '+1' : '-1'}`); }), label },
        tx(d < 0 ? '−' : '+', 32, L.text, { wt: 900, ta: 'c' }));
      const big = colN({ w: 140, al: 'c', gap: 2, label: A.n === null ? A.label : `${A.label} ${A.n}` },
        tx(A.label, hT.z!, hT.c ?? L.muted, { wt: 800, ta: 'c' }), tx(A.n === null ? '?' : String(A.n), 64, A.n === null ? L.muted : L.text, { wt: 900, ta: 'c' }));
      const chip = (q: number) => { const b = A.n === q ? on : oB;
        return row({ ...b, p: [0, 0, 0, 0], w: 60, h: 48, r: 14, jc: 'c', al: 'c', tap: tp.on(() => { haptic(8); ctx.pick(`n:${q}`); }), label: String(q) },
          tx(String(q), 18, A.n === q ? (cssText('button:ob-opt on', LI).c ?? L.text) : L.text, { wt: 900, ta: 'c' })); };
      below.push(colN({ gap: 18, al: 'c', p: [6, 0, 0, 0] }, row({ gap: 18, al: 'c', jc: 'c' }, step(-1, A.less), big, step(1, A.more)),
        row({ gap: 8, wrap: true, jc: 'c' }, ...A.quick.map(chip))));
    }
    if (v.hifz) below.push(hifzForm(tp, L, v.hifz, accent, () => { ctx.hifzChanged(); scr.paint(); }));
    if (v.gifts) below.push(row({ self: 'c', p: [12, 20, 12, 20], r: 16, bg: '#ff5b3fc4', edge: [4, '#ff3a2392'], fit: true, tap: tp.on(() => { haptic(10); ctx.gifts(); }), label: fe('wg.title') },
      tx(fe('wg.title'), 16, WHITE, { wt: 900 })));
    if (v.safe) below.push(tx(v.safe, hT.z!, hT.c ?? L.muted, { wt: hT.wt, lh: hT.lh, ta: 'c' }));

    // The character and its words stay put; only what is under them scrolls (Marwan 2026-12-05). On the web the whole
    // page scrolled, which on the phone left the character (on the Stage) behind its moving bubble.
    // Only lists pin the talk to the top; a step with one button under it (the week's gifts, the sign-in line) keeps
    // the character big in the middle with the button under it, like the reply steps (Marwan 5 Dec: an empty screen).
    const pinned = !!(v.hint || v.opts.length || v.hifz || v.age);
    const body = colN({ p: [pinned ? 4 : 8, 16, 16, 16], gap: 14, k: `ob:${v.s}` }, ...(pinned ? [] : [talk]), ...below);
    // .ob-foot (a line on top) and .ob-go (the brand fill, its darker edge; greyed and faded while disabled)
    const ft = cssBox('ob-foot', OB), goB = cssBox('button:ob-go', [...OB, 'ob-foot']), goT = cssText('button:ob-go', [...OB, 'ob-foot']);
    const ftLine = cssVal('ob-foot', OB, 'border-top-color');
    const goBg = goB.bg ?? accent, goEdge = goB.edge ?? [5, accD];
    const pageBg = cssBox('dialog:ob').bg ?? L.bg;
    // .ob-foot sits under the page on the web, never over it: here the list scrolls under it, so it is solid.
    const dock = colN({ p: [ft.p?.[0] ?? 12, 16, 16 + sf.b, 16], bg: pageBg },
      ftLine ? colN({ h: 2, bg: ftLine, abs: [0, 0, null, 0] }) : null,
      row({ ...goB, g: v.goOff ? undefined : goB.g, bg: v.goOff ? gray(goBg) : goBg, edge: v.goOff ? [goEdge[0], gray(goEdge[1])] : goEdge, op: v.goOff ? 0.45 : undefined, minH: 56, jc: 'c', al: 'c',
        tap: v.goOff ? undefined : tp.on(() => { haptic(12); slide = 1; ctx.next(); }), label: v.go },
      tx(v.go.toUpperCase(), goT.z!, goT.c ?? WHITE, { wt: goT.wt, ls: goT.ls, ta: 'c' })),
      v.later ? colN({ minH: 48, al: 'c', jc: 'c', p: [8, 0, 0, 0], tap: tp.on(() => { haptic(8); slide = 1; ctx.skip(); }), label: v.later },
        tx(v.later.toUpperCase(), goT.z!, accent, { wt: goT.wt, ls: goT.ls, ta: 'c' })) : null);

    const moved = lastS !== '' && lastS !== v.s;
    const s = slide;
    slide = undefined;
    lastS = v.s;
    if (cued !== v.s) {
      cued = v.s;
      // Its gesture once it has glided to its place (and on the first step once it stood up).
      setTimeout(() => { const a = scr.actor('ob'); if (a) ctx.cue(v.s, a); }, moved ? 520 : 700);
    }
    const obg = cssBox('dialog:ob');
    // dark: a radial glow of the accent from the top (radial-gradient(120% 70% at 50% 0%, accent 22%, bg 62%))
    const sky = obg.g?.s ?? (L.dark ? [[0, mix(accent, L.bg, 0.22)], [(0.7 * 0.62 * H) / Math.max(H, 1200), L.bg], [1, L.bg]] as [number, string][] : undefined);
    // The pinned part is solid so the list passes under it; in dark it carries the sky's glow down to where it ends.
    // Pinned, the list scrolls under the top: the sky's start is drawn in the top, fading to the colour the rest of the
    // page holds (the sky behind a scrolling list would slide away from it).
    let topLook: Partial<N> = { bg: pageBg }, rest = pageBg;
    if (sky) {
      rest = sky.length > 2 ? sky[Math.floor(sky.length / 2)][1] : sky[sky.length - 1][1];
      topLook = { g: { a: 180, s: [[0, sky[0][1]], [1, rest]] } };
    }
    const topAll = pinned ? colN(topLook, top, colN({ p: [0, 16, 6, 16] }, talk)) : top;
    return { top: topAll, body, dock: pinned ? { ...dock, bg: rest } : dock, bg: pinned ? rest : obg.bg ?? L.bg, sky: pinned ? undefined : sky, slide: moved ? s ?? 1 : undefined, glide: moved ? 460 : 0 };
  }, ['theme-changed', 'language-changed']);
  return { paint: () => scr.paint(), gone: () => scr.gone(), actor: (id: string) => scr.actor(id) };
}

/** The hifz goal's three questions (ui/hifzToday.ts hifzGoalForm), its look read from hifzToday.css (.hg-*) inside the
 *  onboarding's .ob-hifz, so it is the web's form: option cards with their 3D edge (green when picked), the picked surah /
 *  juz as the web's select box, chips, and the promise on its green card. */
function hifzForm(tp: Taps, L: { text: string; muted: string; card: string; line: string; soft: string }, m: HifzGoalModel, _accent: string, changed: () => void): N {
  const F = [...PG, 'ob-hifz', 'hg-form'];
  const h3 = cssText('h3:', F);
  const head = (s: string, first = false) => colN({ p: [first ? 0 : 16, 0, 8, 0] }, tx(s, h3.z!, h3.c ?? L.muted, { wt: h3.wt }));
  const CH = [...F, 'hg-chips'];
  const chip = (on: boolean, label: string, f: () => void): N => {
    const C = `button:chip${on ? ' on' : ''}`, cb = cssBox(C, CH), ct0 = cssText(C, CH), cz = cssSize(C, CH);
    return row({ p: cb.p, r: cb.r, bg: cb.bg, bd: cb.bd, edge: cb.edge, minH: cz.minH || undefined, fit: true, al: 'c', tap: tp.on(() => { haptic(8); f(); changed(); }), label },
      tx(label, ct0.z ?? 14, ct0.c ?? L.text, { wt: ct0.wt }));
  };
  const k = m.kind();
  const O = [...F, 'hg-opts', 'hg-opt-wrap'];
  const selB = cssBox('select:hg-select', O), selT = cssText('select:hg-select', O);
  const kinds = m.kinds.map(([id, title, sub]) => {
    const on = k === id, pickWhich = id === 'surah' || id === 'juz';
    const C = `button:hg-opt${on ? ' on' : ''}`, ob = cssBox(C, O), IN = [...O, C, 'hg-opt-t'];
    const bT = cssText('b:', IN), sT = cssText('span:', IN);
    return colN({ gap: 8 },
      colN({ ...ob, gap: 2, tap: tp.on(() => { haptic(8); m.pick(id); changed(); if (pickWhich && !on) openWhich(m, id, changed); }), label: title },
        tx(title, bT.z!, bT.c ?? L.text, { wt: bT.wt }), tx(sub, sT.z!, sT.c ?? L.muted, { wt: sT.wt })),
      on && pickWhich ? row({ ...selB, minH: 44, al: 'c', tap: tp.on(() => openWhich(m, id, changed)), label: m.titles[id] },
        colN({ grow: 1 }, tx(m.whichLabel(), selT.z ?? 15, selT.c ?? L.text, { wt: selT.wt, ln: 1 })), tx('▾', 14, L.muted, { wt: 900 })) : null);
  });
  const pB = cssBox('p:hg-promise', [...PG, 'ob-hifz']), pT = cssText('p:hg-promise', [...PG, 'ob-hifz']);
  return colN({ gap: 0, p: [0, 0, 8, 0] },
    head(m.titles.what, true), colN({ gap: 8 }, ...kinds),
    head(m.titles.time), row({ gap: 8, wrap: true }, ...m.minutes.map(([n, label]) => chip(n === m.mins(), label, () => m.setMins(n)))),
    head(m.titles.chunk), row({ gap: 8, wrap: true }, ...m.chunks.map(([c, label]) => chip(c === m.chunk(), label, () => m.setChunk(c)))),
    colN({ p: [14, 0, 0, 0] }, colN({ ...pB, p: pB.p ?? [12, 14, 12, 14] }, tx(m.promise(), pT.z ?? 15, pT.c ?? L.text, { wt: pT.wt ?? 800, lh: pT.lh }))));
}

/** Which surah / juz: a kit list sheet. */
export function openWhich(m: HifzGoalModel, id: 'surah' | 'juz', changed: () => void) {
  // The web's own <select> options: "n. surah name" (the interface language's names) and "Juz n".
  const items: [number, string][] = id === 'surah' ? m.meta.map((x, i) => [i + 1, `${i + 1}. ${surahName(x)}`]) : Array.from({ length: 30 }, (_, i) => [i + 1, lt('learn.juzN', { n: i + 1 })]);
  nativeSheet((t, L, close) => colN({ gap: 2 },
    colN({ p: [0, 4, 8, 4] }, tx(m.titles[id], 20, L.text, { wt: 900 })),
    ...items.map(([n, label]) => row({ p: [12, 14, 12, 14], r: 12, bg: n === m.which() ? L.soft : '#00000000',
      tap: t.on(() => { haptic(8); m.pick(id, n); close(); changed(); }), label },
    tx(label, 16, L.text, { wt: 800, rtl: dir() === 'rtl' })))), undefined, true);
}
