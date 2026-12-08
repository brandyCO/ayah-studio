// The weekly rival's pieces, shared by Ranks (the league card's "You vs Mona"), Goals (this week's rival under the goals)
// and the duel page: both sides always shown the same way, you first with your score, then your rival with theirs
// (Marwan 2026-12-07: "it's not you versus Mona, it's her avatar versus her name").
import { colN, row, type N } from '../nativeUi';
import { avDrawn, avImg, drawn, drawnLater, iconArt, img, mix, tx, type Look, type Taps } from './base';
import { peekKept, type DuelState, type Status } from '../../together/ranks';

export const GOLD = '#ffffd25e', CORAL = '#ffff6b6b', INK = '#ffffffff', SOFT = '#c8ffffff', SKY = '#ff241a5c';
const num = (n: number) => n.toLocaleString();

/** A player's disc (avatar in its frame, the character's head when they made one). */
export async function avK(r: { private?: boolean; blocked?: boolean; avatar?: number | null; frame?: number | null; figure?: string | null; tier?: number | null }, size: number, withFig = true) {
  const { avatar } = await import('../../ui/rankAvatars');
  const hide = r.private || r.blocked;
  const fig = withFig && !hide ? r.figure ?? '' : '';
  return avDrawn(`rav:${hide ? 'x' : `${r.avatar ?? 0}:${r.frame ?? 0}:${fig}`}:${r.tier ?? 0}:${size}`, () => avatar(hide ? null : r.avatar ?? 0, r.tier ?? 0, size, r.frame ?? 0, fig || null), size);
}
/** XP's own mark (a violet badge with a rising chevron): every score and points reward carries it, never a bare number. */
// Drawn here (the colours ranks.css gives `ptsIcon()`), so no screen loads the whole Ranks page for it: right after a
// start that import held the duel page for seconds (QA 2026-12-07).
export const ptsK = () => drawn('rk:pts', () => {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('width', '20'); s.setAttribute('height', '20');
  s.innerHTML = '<path fill="#6c5ce7" d="M12 1.8 21 7v10l-9 5.2L3 17V7z"/><path fill="#8f83f0" d="M12 1.8 21 7v3.2L12 5 3 10.2V7z"/>'
    + '<path d="m7.6 14.6 4.4-4.4 4.4 4.4" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>';
  return s;
}, 20, 20);
/** The same mark in gold with a white chevron: it stands out on the rival's purple (Marwan 2026-12-08: "the XP in purple
 *  on purple, where is the contrast?"). */
export const ptsGoldK = () => drawn('rk:pts-gold', () => {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('width', '20'); s.setAttribute('height', '20');
  s.innerHTML = '<path fill="#e08a00" d="M12 3.4 21 8.6v10l-9 5.2-9-5.2v-10z"/><path fill="#ffc21a" d="M12 1.8 21 7v10l-9 5.2L3 17V7z"/>'
    + '<path fill="#ffe27a" d="M12 1.8 21 7v3.2L12 5 3 10.2V7z"/>'
    + '<path d="m7.6 14.6 4.4-4.4 4.4 4.4" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>';
  return s;
}, 20, 20);
/** A character standing still, as a picture (kept on the phone, so it shows from memory after a restart). */
export async function figK(code: string, w: number, h: number): Promise<string> {
  const m = await import('../../ui/figure');
  const g = m.parse(code);
  return g ? drawnLater(`rvfig:${code}:${w}x${h}`, () => {
    const e = document.createElement('span');
    e.style.cssText = `display:block;width:${w}px;height:${h}px`;
    e.innerHTML = m.figureSvg(g, { still: true });
    (e.firstElementChild as HTMLElement | null)?.setAttribute('style', 'width:100%;height:100%;display:block');
    return e;
  }, w, h) : '';
}
/** My own face, as Ranks last knew it (null before Ranks ever answered on this phone). */
export const myFace = () => peekKept<Status>('status');

let meas: CanvasRenderingContext2D | null = null;
/** The size (from `z` down to `min`) at which every word of `s` fits `maxW` CSS px on one line, so a long name wraps
 *  only between its words and is never cut ("Abdullah-Rah…" on the league card, QA 2026-12-07). Measured in the
 *  kit's own font, with a little room for the phone's text engine. */
export function fitWords(s: string, z: number, wt: number, maxW: number, min = 9): number {
  meas ??= document.createElement('canvas').getContext('2d');
  if (!meas || maxW <= 0) return z;
  meas.font = `${wt} ${z}px Nunito, ArabicUI, sans-serif`;
  const widest = Math.max(0, ...s.split(/\s+/).map((w) => meas!.measureText(w).width)) * 1.08;
  return widest <= maxW ? z : Math.max(min, Math.floor((z * maxW / widest) * 2) / 2);
}

/** "[me] You 749  VS  793 Mona [her]": the league card's rival pill. `w`: how wide it is laid out (CSS px). */
export async function vsPill(me: Status | null, st: DuelState, you: string, vs: string, w = innerWidth - 56): Promise<N | null> {
  const d = st.duel;
  if (!d) return null;
  const D = 26;
  const [a, b, pK] = await Promise.all([me ? avK(me, D) : Promise.resolve(''), avK({ ...d.rival }, D), ptsK()]);
  const name = d.rival.private ? '…' : d.rival.name ?? '…';
  // Each side's words share what is left of the pill: its padding, the gaps, the VS disc and the two avatars.
  const room = Math.floor((w - 10 - 2 * 6 - 28 - 2 * (D + 5)) / 2);
  const z = Math.min(fitWords(you, 12, 800, room), fitWords(name, 12, 800, room));
  const side = (av: string, who: string, score: number, win: boolean, end: boolean) => {
    const words = colN({ gap: 0, al: end ? 'e' : 's', grow: 1 }, tx(who, z, SOFT, { wt: 800, ln: 2, lh: Math.round(z * 1.18), ta: end ? 'e' : 's' }),
      row({ gap: 3, al: 'c', fit: true }, img(pK, 13, 13), tx(num(score), 15, win ? GOLD : INK, { wt: 900 })));
    const disc = av ? avImg(av, D) : colN({ w: D, h: D, r: D / 2, bg: '#33ffffff' });
    return row({ gap: 5, al: 'c', grow: 1 }, ...(end ? [words, disc] : [disc, words]));
  };
  return row({ gap: 6, al: 'c', p: [5, 5, 5, 5], r: 99, bg: '#59000000', label: `${you} ${num(d.me)} ${vs} ${name} ${num(d.them)}` },
    side(a, you, d.me, d.me > d.them, false),
    colN({ w: 28, h: 28, r: 14, al: 'c', jc: 'c', bg: GOLD }, tx(vs.toUpperCase(), 11, '#ff4a2a00', { wt: 900 })),
    side(b, name, d.them, d.them > d.me, true));
}

/** A score bar: the side's colour filled against the larger of the two scores, the number with XP's mark beside it. */
const scoreBar = (p: number, c: string, n: number, pK: string, end: boolean) => colN({ gap: 4, al: end ? 'e' : 's', pw: 1 },
  row({ gap: 4, al: 'c', fit: true }, img(pK, 16, 16), tx(num(n), 18, c === GOLD ? GOLD : INK, { wt: 900 })),
  row({ h: 12, r: 6, bg: '#26ffffff', clip: true, al: 's', jc: end ? 'e' : 's' },
    p > 0 ? colN({ h: 12, r: 6, bg: c, pw: Math.max(0.06, Math.min(1, p)) }, colN({ abs: [2, 5, null, 5], h: 3, r: 2, bg: '#59ffffff' })) : null));

/** Goals' "This week's rival": both characters squared up over a VS, a score bar under each, who leads; a tap opens the duel. */
export async function rivalCard(tp: Taps, L: Look, st: DuelState, o: { me: string | null; you: string; title: string; vs: string; finding: string;
  ahead: string; behind: string; even: string; ends: string; open: () => void }): Promise<N> {
  const d = st.duel;
  const sw = await iconArt('swords', 20, GOLD);
  const head = row({ gap: 8, al: 'c' }, img(sw, 20), tx(o.title, 17, INK, { wt: 900, grow: 1 }), d ? tx(o.ends, 12, SOFT, { wt: 800 }) : null, tx('›', 20, SOFT, { wt: 900 }));
  const box = { k: 'rival', gap: 12, p: [14, 14, 16, 14] as [number, number, number, number], r: 22, bg: SKY, clip: true,
    g: { a: 160, s: [[0, '#ff3a2392'], [1, '#ff1b123d']] as [number, string][] }, edge: [4, '#ff120c2c'] as [number, string],
    tap: tp.on(o.open), label: o.title };
  if (!d) return colN(box, head, tx(o.finding, 14, SOFT, { wt: 700 }));
  const name = d.rival.private ? '…' : d.rival.name ?? '…';
  const them = !d.rival.private ? d.rival.figure ?? null : null;
  // Both sides as still pictures, never an empty disc (QA 2026-12-07: two blank blobs on Goals): you as your character
  // (the app's own until you make one), your rival as theirs, or the disc Ranks shows for them.
  const meCode: string = o.me ?? await import('../../ui/figure').then((m) => m.encode(m.DEFAULT));
  const [pK, meK, themK, discK] = await Promise.all([ptsGoldK(), figK(meCode, 100, 120), them ? figK(them, 100, 120) : Promise.resolve(''),
    them ? Promise.resolve('') : avK({ ...d.rival }, 80, false)]);
  const top = Math.max(d.me, d.them, 1);
  // each side gets half the row less the VS disc (screen 32, card 28, gaps 8, VS 48): a long name wraps between its words, never cut
  const nameW = Math.max(60, Math.floor((innerWidth - 32 - 28 - 8 - 48) / 2));
  const fighter = (pic: string, disc: string, who: string, lead: boolean) => colN({ grow: 1, al: 'c', gap: 4 },
    colN({ w: 104, h: 124, al: 'c', jc: disc ? 'c' : 'e', r: 52, bg: lead ? mix(GOLD, SKY, 0.16) : '#14ffffff' },
      pic ? img(pic, 100, 120) : disc ? avImg(disc, 80) : tx('?', 46, SOFT, { wt: 900 })),
    tx(who, fitWords(who, 14, 900, nameW), INK, { wt: 900, ta: 'c', ln: 2 }));
  const line = d.me > d.them ? o.ahead : d.me === d.them ? o.even : o.behind;
  return colN(box, head,
    row({ gap: 4, al: 'c' },
      fighter(meK, '', o.you, d.me >= d.them),
      colN({ w: 48, h: 48, r: 24, al: 'c', jc: 'c', bg: GOLD, edge: [4, '#ffc98f12'] }, tx(o.vs.toUpperCase(), 16, '#ff4a2a00', { wt: 900 })),
      fighter(themK, discK, name, d.them > d.me)),
    row({ gap: 14, al: 's' },
      colN({ grow: 1 }, scoreBar(d.me / top, GOLD, d.me, pK, false)),
      colN({ grow: 1 }, scoreBar(d.them / top, CORAL, d.them, pK, true))),
    tx(line, 14, d.me > d.them ? GOLD : d.me === d.them ? INK : CORAL, { wt: 900, ta: 'c' }));
}
