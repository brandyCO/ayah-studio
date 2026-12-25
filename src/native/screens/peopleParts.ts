// Pieces for screens about people learning together, drawn by the phone (docs/native.md): Family (13 and up,
// familyNative.ts) and a teacher's class. No strings and no server calls of their own: words, pictures' codes and what a
// tap does come from the caller. Sizes and roles from docs/style.md (flat, a chunky foot, one green button a screen).
import { colN, gap, row, safe, Ui, type N } from '../nativeUi';
import type { StageActor } from '../stageActor';
import { alpha, drawn, drawnDone, drawnLater, drawnReady, iconArt, img, keepsRoom, mix, svgArt, tx, type Look, type Taps } from './base';
import { figureSvg, bustMarkup, parse, type PoseName, type Xp } from '../../ui/figure';
import { circlePath, edge, shine, starPath, two } from '../../ui/flat';
import { haptic } from '../../ui/dom';
import { dir, locale } from '../../i18n';

export const SIDE = 16;
/** A role's colour and its foot (docs/style.md). */
export const GO: Role = ['#ff58cc02', '#ff58a700'], INFO: Role = ['#ff1cb0f6', '#ff1899d6'], STOP: Role = ['#ffff4b4b', '#ffea2b2b'], VIOLET: Role = ['#ff6c5ce7', '#ff5344c4'];
export type Role = [string, string];
const WHITE = '#ffffffff';
/** A control's outline (light) and its foot (3:1 against the page), as on the profile. */
export const lineOf = (L: Look) => mix(L.outline, L.line, 0.35), footOf = (L: Look) => mix(L.outline, L.line, 0.6);
/** The green of good news as text: darker on white, bright on dark. */
export const good = (L: Look) => (L.dark ? '#ff7ad63a' : '#ff3f8a00');
export const upper = (s: string) => s.toLocaleUpperCase(locale());

// ---------- buttons and labels ----------

/** The screen's main button: 50 high, flat with its foot, capitals. `off`: grey, no tap. */
export const mainBtn = (text: string, tap: string, o: { c?: Role; icon?: string; off?: boolean; L?: Look; k?: string; grow?: number } = {}): N => {
  const [bg, foot] = o.c ?? GO, L = o.L;
  const dim = o.off && L;
  return row({ k: o.k ?? 'main', grow: o.grow, h: 50, r: 16, gap: 10, al: 'c', jc: 'c', p: [0, 14, 0, 14], tap: o.off ? undefined : tap, label: text,
    bg: dim ? L.line : bg, edge: [4, dim ? mix(L.outline, L.line, 0.3) : foot] },
    o.icon ? img(o.icon, 22) : null, tx(upper(text), 16, dim ? L.muted : WHITE, { wt: 900, ls: 0.6, ln: 1 }));
};
/** The quiet button beside or under it: the page's surface, an outline and a foot. */
export const plainBtn = (L: Look, text: string, tap: string, o: { icon?: string; c?: string; k?: string; grow?: number } = {}): N =>
  row({ k: o.k ?? 'plain', grow: o.grow, h: 50, r: 16, gap: 10, al: 'c', jc: 'c', p: [0, 14, 0, 14], tap, label: text, bg: L.card, bd: [2, lineOf(L)], edge: [4, footOf(L)] },
    o.icon ? img(o.icon, 22) : null, tx(upper(text), 16, o.c ?? L.text, { wt: 900, ls: 0.6, ln: 1 }));
/** A button of words only (Not now). */
export const textBtn = (L: Look, text: string, tap: string, c = L.muted): N =>
  row({ k: 'text', h: 46, al: 'c', jc: 'c', tap, label: text }, tx(upper(text), 15, c, { wt: 900, ls: 0.6, ln: 1 }));
/** Buttons stacked at the foot of the screen, a line over them; the page over them scrolls clear of them. */
export const dockOf = (L: Look, ...kids: (N | null | false)[]): N =>
  keepsRoom(colN({ bg: L.bg }, colN({ h: 2, bg: L.line }), colN({ gap: 10, p: [12, SIDE, 14 + safe().b, SIDE] }, ...kids)));

/** A part of the page: its name in small capitals, what is in it. `end`: something at the end of the name's line. */
export const part = (L: Look, k: string, name: string, end: N | null, ...kids: (N | null | false | undefined)[]): N => colN({ k, gap: 10, p: [24, SIDE, 0, SIDE] },
  row({ gap: 8, al: 'c', minH: 28 }, tx(upper(name), 15, L.muted, { wt: 900, ls: 0.8, grow: 1, ln: 1 }), end), ...kids);
/** Rows in one outlined box, a line between them. */
export const rowsBox = (L: Look, k: string, rows: (N | null | false | undefined)[]): N => {
  const list = rows.filter(Boolean) as N[];
  return colN({ k, r: 16, bg: L.card, bd: [2, L.line], clip: true, gap: 0 }, ...list.flatMap((r, i) => (i ? [colN({ k: `l${i}`, h: 2, bg: L.line }), r] : [r])));
};
/** A box of its own (a card): outline, 16 round. */
export const box = (L: Look, o: Partial<N>, ...kids: (N | null | false | undefined)[]): N => colN({ r: 16, bg: L.card, bd: [2, L.line], p: [14, 14, 14, 14], gap: 10, ...o }, ...kids);
export const pillN = (s: string, c: string, bg: string): N => row({ p: [2, 8, 2, 8], r: 99, bg, fit: true }, tx(s, 12, c, { wt: 900, ln: 1 }));
/** A switch, 52 × 32. */
export const switchN = (L: Look, on: boolean, tap: string, label: string): N => row({ w: 52, h: 32, r: 16, p: [4, 4, 4, 4], jc: on ? 'e' : 's', fit: true, bg: on ? GO[0] : lineOf(L), tap, label },
  colN({ w: 24, h: 24, r: 12, bg: WHITE }));

// ---------- pictures ----------

// Every person here is an <svg> of its own, so `drawn` pictures them from their markup, in their turn (its `lazy` and `svg`):
// about a fifth of the time of a page picture, which on a slow phone is a page that fills at once or in ten seconds.
const html = (s: string) => { const d = document.createElement('div'); d.innerHTML = s; return d.firstElementChild as SVGElement; };
/** The widths each person's standing picture was asked for at (figNow). */
const widths = new Map<string, Set<number>>();
/** A person's whole character, standing still (`w` wide, 1.31 as tall). '' for no character. `first`: wanted on screen now. */
export const figPic = (code: string | null | undefined, w: number, pose?: 'cheer' | 'salam' | 'dua', first = false): Promise<string> => {
  const f = parse(code);
  if (code && f && !pose) widths.set(code, (widths.get(code) ?? new Set()).add(w));
  return f ? drawn(`pp-f:${code}:${pose ?? ''}:${w}`, () => html(figureSvg({ ...f, pet: 0 }, { size: w, still: true, plain: true, ...(pose === 'cheer' ? { cheer: true } : pose ? { pose } : {}) })), w, Math.round(w * 1.31), first, true, true) : Promise.resolve('');
};
const coming = new Set<string>();
/** What can be shown of a person this very moment: the picture wanted (`want`, or their standing one at this width), else
 *  the same person standing at the nearest width the phone already holds. '' = nothing yet. A slow phone takes seconds to
 *  make a picture, so the page paints itself again when the one wanted has come. */
async function figNow(code: string, w: number, want: Promise<string> = figPic(code, w, undefined, true), near = true): Promise<string> {
  const key = await want;
  if (!key || drawnReady(key)) return key;
  if (!coming.has(key)) { coming.add(key); void drawnDone(key).then((ok) => { coming.delete(key); if (ok) dispatchEvent(new Event('kit-art')); }); }
  if (near) for (const x of [...widths.get(code) ?? []].filter((x) => x > w * 0.7 && x < w * 1.5).sort((a, b) => Math.abs(a - w) - Math.abs(b - w))) {
    const k = await figPic(code, x);
    if (drawnReady(k)) return k;
  }
  return '';
}
/** Family listening to one of their own is glad (eyes closed, a smile); the plain listening face reads as doubt when still. */
const GLAD: Partial<Record<PoseName, Xp>> = { listen: 'thanks' };
/** The same person in a feeling, their hands free for it (a cheer to pick): the page doesn't wait for it, the phone draws it
 *  the moment it is made. `hold`: standing with that in their hands instead. `flip`: seen in a mirror (their other hand up). */
export const posePic = (code: string, w: number, pose: PoseName | null, hold = 0, flip = false): Promise<string> => {
  const f = parse(code), xp = pose ? GLAD[pose] : undefined;
  return f ? drawnLater(`pp-p:${code}:${pose ?? ''}:${hold}:${w}${flip ? ':m' : ''}`, () => {
    const el = html(figureSvg({ ...f, pet: 0, hold }, { size: w, still: true, plain: true, ...(xp ? { xp } : {}), ...(pose === 'cheer' ? { cheer: true } : pose ? { pose } : {}) }));
    if (flip) el.innerHTML = `<g transform="matrix(-1 0 0 1 200 0)">${el.innerHTML}</g>`;
    return el;
  }, w, Math.round(w * 1.31), false, true, true) : Promise.resolve('');
};
/** Someone not known yet (or with no character of their own): a plain person, never a guess at who they are. */
export const plainPic = (w: number, c: string): Promise<string> => svgArt(`pp-n:${w}:${c}`, `<g fill="currentColor"><path d="M66 246V214Q66 206 74 206H94V252Q94 256 88 256H74Q66 256 66 246ZM106 206H126Q134 206 134 214V246Q134 256 126 256H112Q106 256 106 252Z"/><path d="M100 112C140 112 158 134 162 172L167 216Q168 230 154 230H46Q32 230 33 216L38 172C42 134 60 112 100 112Z"/><rect x="58" y="22" width="84" height="100" rx="40"/></g>`, w, Math.round(w * 1.31), c, '0 0 200 262');
/** The same shape in one flat colour: a place not taken yet. */
export const silPic = (code: string, w: number, c: string): Promise<string> => {
  const f = parse(code);
  if (!f) return Promise.resolve('');
  const css = `#${c.slice(3)}`;
  return drawn(`pp-s:${code}:${w}:${c}`, () => html(figureSvg({ ...f, pet: 0, hold: 0 }, { size: w, still: true, plain: true })
    .replace(/<rect[^>]*class="fg-shadow"[^>]*\/>/, '').replace(/(fill|stroke)="(?!none|url\(#[^"]*clip)[^"]+"/g, `$1="${css}"`).replace(/ opacity="[^"]*"/g, '')), w, Math.round(w * 1.31), false, true, true);
};
const LETTER: string[] = ['#ffff6b4a', '#ff12a594', '#ff1cb0f6', '#ffa560e8', '#fff59f00', '#ffe5548c'];
const pick = (id: string) => { let n = 0; for (const ch of id) n = (n * 31 + ch.charCodeAt(0)) >>> 0; return LETTER[n % LETTER.length]; };
/** A person's disc: their character's head and shoulders, else the first letter of their name on a colour of their own. */
export async function disc(p: { id: string; name: string; code?: string | null }, size: number): Promise<N> {
  // One picture for every small size: a face drawn on one page is there at once on the next.
  const f = parse(p.code), d = Math.max(56, size);
  const k = f ? await drawn(`pp-b:${p.code}:${d}`, () => html(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="3 3 34 34" width="${d}" height="${d}">${bustMarkup(f)}</svg>`), d, d, false, true, true) : '';
  // Still being made (a slow phone): its round place shows, so a row never looks broken; the face covers it.
  if (k) return drawnReady(k) ? img(k, size)! : colN({ w: size, h: size, r: size / 2, fit: true, bg: '#2e808080' }, img(k, size));
  return colN({ w: size, h: size, r: size / 2, al: 'c', jc: 'c', bg: pick(p.id), fit: true }, tx([...p.name.trim()][0]?.toLocaleUpperCase(locale()) ?? '?', Math.round(size * 0.46), WHITE, { wt: 900, ta: 'c' }));
}

// Small objects in the app's flat two-tone style (48 × 48), our own.
const P = (d: string, c: string, o = 1) => `<path d="${d}" fill="${c}"${o < 1 ? ` opacity="${o}"` : ''}/>`;
const HEART = 'M24 42C10 32.5 4 25.5 4 17.2C4 10.6 9 6 14.8 6C18.6 6 22 8 24 11.4C26 8 29.4 6 33.2 6C39 6 44 10.6 44 17.2C44 25.5 38 32.5 24 42Z';
const ART: Record<string, () => string> = {
  heart: () => `${edge(HEART, '#a82240', 3)}${two(HEART, '#ff5f7e', '#e63a5e', -2.6, -2.6)}${shine('M10.5 17Q11 12 15.5 11.5', 3, 0.7)}`,
  // Two hands held up together, a light over them.
  dua: () => {
    const l = 'M22.8 43C15 43 10.6 39.4 9 32.6L5.6 19.6C4.9 16.7 6.4 15 8.3 14.8C10.2 14.6 11.6 15.8 12.2 17.8L14 23.6L13.4 12.4C13.3 10 14.7 8.8 16.4 8.8C18.2 8.8 19.4 10 19.7 12.2L21.4 25C22.3 27.4 22.8 30 22.8 33Z';
    const r = 'M25.2 43C33 43 37.4 39.4 39 32.6L42.4 19.6C43.1 16.7 41.6 15 39.7 14.8C37.8 14.6 36.4 15.8 35.8 17.8L34 23.6L34.6 12.4C34.7 10 33.3 8.8 31.6 8.8C29.8 8.8 28.6 10 28.3 12.2L26.6 25C25.7 27.4 25.2 30 25.2 33Z';
    return `${edge(l, '#a8603a', 2.4)}${edge(r, '#a8603a', 2.4)}${two(l, '#ffc79d', '#eda679', -1.8, -1.6)}${two(r, '#ffc79d', '#eda679', -1.8, -1.6)}${P(starPath(24, 7, 6.4, 2.6, 4), '#ffc800')}`;
  },
  goal: () => `${edge(circlePath(24, 22, 18.5), '#8a1f2a', 3)}${P(circlePath(24, 22, 18.5), '#ff5a5a')}${P(circlePath(24, 22, 12.6), '#ffffff')}${P(circlePath(24, 22, 7.2), '#ff5a5a')}${shine('M11 16Q13 10.5 18.5 8.6', 2.6, 0.6)}`,
  mic: () => {
    const b = 'M24 4A9 9 0 0 1 33 13V22A9 9 0 0 1 15 22V13A9 9 0 0 1 24 4Z';
    return `<path d="M9.5 21V22.5A14.5 14.5 0 0 0 38.5 22.5V21M24 37V43M16 44H32" stroke="#3a4a63" stroke-width="4" stroke-linecap="round" fill="none"/>${edge(b, '#0f77a8', 2)}${two(b, '#4cc7ff', '#1899d6', -2, -2)}${P('M18 14.6H30V17H18ZM18 19.6H30V22H18Z', '#0f77a8', 0.55)}${shine('M19 12Q19.4 8.6 22.4 7.8', 2, 0.7)}`;
  },
  report: () => `${edge(starPath(24, 23, 20, 9.6, 5), '#b47a06', 3)}${two(starPath(24, 23, 20, 9.6, 5), '#ffd84a', '#f2ae1c', -2.2, -2.2)}${shine('M20.6 14.6L22.4 11', 2.4, 0.8)}`,
  lock: () => {
    const b = 'M10 20H38Q41 20 41 23V39Q41 42 38 42H10Q7 42 7 39V23Q7 20 10 20Z';
    return `<path d="M15 21V15A9 9 0 0 1 33 15V21" stroke="#8a93a3" stroke-width="5" fill="none" stroke-linecap="round"/>${edge(b, '#b47a06', 2.6)}${two(b, '#ffd24a', '#f0a91c', -2, -2)}${P('M24 27.4A3 3 0 0 1 25.6 33L26.4 36.6H21.6L22.4 33A3 3 0 0 1 24 27.4Z', '#8a5a0c')}`;
  },
  eye: () => {
    const e = 'M3 24Q12 10 24 10Q36 10 45 24Q36 38 24 38Q12 38 3 24Z';
    return `${edge(e, '#c3ccd9', 2.4)}${P(e, '#ffffff')}<path d="${e}" fill="none" stroke="#c3ccd9" stroke-width="1.6"/>${P(circlePath(24, 24, 9.4), '#1cb0f6')}${P(circlePath(24, 24, 4.8), '#1f3a52')}${P(circlePath(20.8, 20.6, 2.4), '#ffffff')}`;
  },
};
/** A bold tick, and a solid gear (flat, as thick as the letters beside them). */
export const tickArt = (size: number, c = WHITE) => svgArt(`pp-tick:${size}:${c}`, '<path d="M5 12.6L10 17.4L19.2 7.4" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>', size, size, c, '0 0 24 24');
const TEETH = Array.from({ length: 8 }, (_, i) => `<rect x="10" y="1.6" width="4" height="6" rx="1.4" transform="rotate(${i * 45} 12 12)"/>`).join('');
export const gearArt = (size: number, c = WHITE) => svgArt(`pp-gear:${size}:${c}`, `<g fill="currentColor">${TEETH}<path fill-rule="evenodd" d="M12 4.6a7.4 7.4 0 1 0 0 14.8a7.4 7.4 0 0 0 0-14.8Zm0 4.2a3.2 3.2 0 1 1 0 6.4a3.2 3.2 0 0 1 0-6.4Z"/></g>`, size, size, c, '0 0 24 24');
export const objArt = (name: keyof typeof ART | string, size: number) => svgArt(`pp-o:${name}:${size}`, (ART[name] ?? ART.heart)(), size, size, WHITE, '0 0 48 48');

// ---------- a person's row ----------

export interface Person {
  id: string; name: string; code?: string | null;
  /** a small tag beside the name (You, Kept by me) */ tag?: string;
  /** the line under the name, its colour and a small picture before it */ line: string; lineC?: string; icon?: string;
  /** the days learned this week (bit 0 = the week's first day), null when not shown */ days?: number | null;
  /** the button at the end */ act?: { icon: string; label: string; tap: string } | null;
  tap?: string; /** dimmed: not sharing */ off?: boolean;
}
/** The week as seven small rounds, the learned ones green. No red, no gaps called out: only what was done. */
export const weekDots = (L: Look, mask: number, size = 9, gapW = 5): N => row({ gap: gapW, al: 'c', fit: true },
  ...Array.from({ length: 7 }, (_, i) => colN({ w: size, h: size, r: size / 2, bg: mask & (1 << i) ? GO[0] : L.dark ? alpha(L.text, 0.16) : L.line, fit: true })));
/** The week as seven wide pills with the day's letter under each (a person's own page, the weekly report). */
export function weekPills(L: Look, mask: number, names: string[], tickK: string, h = 28): N {
  return row({ gap: 6, al: 's' }, ...names.map((d, i) => {
    const on = !!(mask & (1 << i));
    return colN({ grow: 1, gap: 7 }, colN({ h, r: 9, al: 'c', jc: 'c', ...(on ? { bg: GO[0], edge: [3, GO[1]] as [number, string] } : { bg: L.dark ? alpha(L.text, 0.1) : L.line }) }, on ? img(tickK, 20) : null),
      tx(d, 12, on ? L.text : L.muted, { wt: 800, ta: 'c', ln: 1 }));
  }));
}
/** A person: disc, name, one line of good news, the week, one button. */
export async function personRow(L: Look, p: Person): Promise<N> {
  const d = await disc(p, 52);
  // The person and the button side by side, never one inside the other: a screen reader reads a tappable row as one.
  return row({ k: `p:${p.id}`, gap: 0, al: 'c', p: [0, p.act ? 12 : 0, 0, 0] },
    row({ grow: 1, gap: 12, al: 'c', p: [12, 12, 12, 12], minH: 78, tap: p.tap, label: `${p.name}. ${p.line}` },
      p.off ? { ...d, op: 0.55 } : d,
      colN({ grow: 1, gap: 2 },
        row({ gap: 7, al: 'c' }, tx(p.name, 17, L.text, { wt: 900, ln: 1, fit: true }), p.tag ? pillN(p.tag, L.muted, alpha(L.text, L.dark ? 0.1 : 0.06)) : null),
        row({ gap: 4, al: 'c' }, p.icon ? img(p.icon, 16) : null, tx(p.line, 14, p.lineC ?? L.muted, { wt: 800, ln: 2, grow: 1 })),
        p.days != null ? row({ p: [5, 0, 0, 0] }, weekDots(L, p.days)) : null)),
    p.act ? colN({ w: 48, h: 44, r: 14, al: 'c', jc: 'c', fit: true, bg: L.card, bd: [2, lineOf(L)], edge: [4, footOf(L)], tap: p.act.tap, label: p.act.label }, img(p.act.icon, 26)) : null);
}

/** One slim line of news over the people: a picture, what it is, where it leads. `over`: a small line over it (who it is
 *  from); `c`: in a colour of its own (the week's report). */
export async function newsRow(L: Look, o: { k: string; icon: string; text: string; over?: string; tap: string; c?: Role }): Promise<N> {
  const chev = await iconArt('right', 20, o.c ? WHITE : L.muted);
  return row({ k: o.k, r: 16, minH: 56, p: [8, 12, 8, 12], gap: 12, al: 'c', tap: o.tap, label: o.over ? `${o.over}. ${o.text}` : o.text, ...(o.c ? { bg: o.c[0], edge: [4, o.c[1]] as [number, string] } : { bg: L.card, bd: [2, lineOf(L)] as [number, string], edge: [4, footOf(L)] as [number, string] }) },
    img(o.icon, 32), colN({ grow: 1, gap: 0 }, o.over ? tx(o.over, 13, o.c ? '#e6ffffff' : L.muted, { wt: 800, ln: 1 }) : null, tx(o.text, 16, o.c ? WHITE : L.text, { wt: 900, lh: 21, ln: 2 })), img(chev, 20));
}

// ---------- the group, standing together ----------

export interface Stander { id: string; code: string | null; /** their name: with no character of their own they stand there in their own colour, its first letter on them */ name?: string; /** only a shape (someone not known yet) */ off?: boolean; /** an empty place: a shape with a plus */ add?: boolean; /** the user's own: alive */ me?: boolean; /** comes in after this many seconds */ ad?: number; /** in this feeling, their hands free */ pose?: PoseName; tap?: string; label?: string }
/** The bigger the group the smaller each, the user's own in the middle and in front, the others a step back on each side. */
function spots(n: number, W: number): { x: number; h: number; z: number; y: number }[] {
  // The k-th person's place: 0 in the middle, then right, left, right…
  const seat = (i: number) => (i === 0 ? 0 : i % 2 ? (i + 1) / 2 : -i / 2);
  const min = Math.min(...Array.from({ length: n }, (_, i) => seat(i))), max = Math.max(...Array.from({ length: n }, (_, i) => seat(i)));
  const mid = (min + max) / 2, H = [184, 166, 152, 140];
  const step = Math.min(98, (W - 24 - 112) / Math.max(1, n - 1)); // shoulder to shoulder, nobody's hands behind the next
  return Array.from({ length: n }, (_, i) => { const s = seat(i), a = Math.abs(s); return { x: W / 2 + (s - mid) * step, h: H[Math.min(3, a)], z: a, y: Math.min(3, a) * 6 }; });
}
const widthOf = (h: number) => Math.round(h / 1.31);
/** A raised hand is the one away from the middle, so nobody stands in front of it (both ways round: Arabic mirrors the row). */
const mirrored = (x: number, W: number) => (x > W / 2) !== (dir() === 'rtl');
/** The others of a group of `n` (the user first, then `codes` in their order) drawn ahead for its band, in a quiet moment:
 *  opened then, everyone stands there at once. */
export function warmGroup(codes: (string | null | undefined)[], n: number, W: number, pose?: PoseName) {
  const at = spots(Math.max(n, codes.length + 1), W);
  codes.forEach((c, i) => { const s = at[i + 1]; if (c) void (pose ? posePic(c, widthOf(s.h), pose, 0, mirrored(s.x, W)) : figPic(c, widthOf(s.h))); });
}
/** Who had no picture yet when a band was painted, and when it came: they step in then. */
const late = new Map<string, number>();
export interface Page { actor(id: string): StageActor | undefined }
/** Characters (code and width) that have stood alive in this session: their parts are with the phone from then on. */
const lived = new Set<string>(), waking = new Set<string>();
/** A living character's place, with the same person as a still picture under it until they stand there: a slow phone takes
 *  seconds to draw a character's parts, and nobody should be missing from their own family meanwhile (12x: an empty place
 *  for as long as the page was looked at). `pg`: the page it is on. */
async function living(tp: Taps, pg: () => Page, id: string, code: string, w: number, h: number): Promise<(N | null)[]> {
  const key = `${code}|${w}`, still = lived.has(key) ? null : (await figNow(code, w)) || (await figPic(code, w));
  if (still && !waking.has(key)) {
    waking.add(key);
    void (async () => {
      const end = performance.now() + 30_000;
      let a: StageActor | undefined;
      while (!(a = pg().actor(id)) && performance.now() < end) await new Promise((r) => { setTimeout(r, 120); });
      await a?.ready;
      waking.delete(key);
      if (a) { lived.add(key); dispatchEvent(new Event('kit-art')); }
    })();
  }
  return [still ? { ...img(still, w, h)!, k: 'still', abs: [0, null, null, 0] } : null, tp.actor(id, code, w, h)];
}
/** Someone with no character: their shape in their own colour with their first letter, or a plain dark one. */
async function shapeOf(p: Stander, w: number, h: number, sil: string): Promise<(N | null)[]> {
  const ch = p.off ? '' : [...(p.name ?? '').trim()][0]?.toLocaleUpperCase(locale()) ?? '';
  return [img(await plainPic(w, ch ? pick(p.id) : sil), w, h), ch ? colN({ abs: [Math.round(h * 0.52), 0, null, 0], h: Math.round(h * 0.26), al: 'c', jc: 'c' }, tx(ch, Math.round(h * 0.2), WHITE, { wt: 900, ta: 'c', ln: 1 })) : null];
}
/** The coloured top of a group's page: the people on it, shoulder to shoulder, reaching up under the status bar. */
export async function groupBand(tp: Taps, L: Look, people: Stander[], o: { W: number; H: number; c: Role; ghost: string; back?: string; id?: string; pg: () => Page }): Promise<N> {
  const at = spots(people.length, o.W), [bg, foot] = o.c, sil = mix(bg, '#ff000000', L.dark ? 0.72 : 0.78);
  const plusK = people.some((p) => p.add) ? await iconArt('plus', 22, bg) : '';
  const nodes = await Promise.all(people.map(async (p, i) => {
    const s = at[i], w = widthOf(s.h), h = s.h, x = Math.round(s.x - w / 2);
    const place = { abs: [null, null, 12 + s.y, x] as (number | null)[], w, h };
    const shade = colN({ abs: [null, null, 8 + s.y, Math.round(s.x - w * 0.36)], w: Math.round(w * 0.72), h: 14, r: -1, bg: '#33000000' });
    if (p.me && p.code) return { z: s.z, n: [shade, colN({ ...place, k: `s:${p.id}`, tap: p.tap, label: p.label }, ...await living(tp, o.pg, o.id ?? 'grp-me', p.code, w, h))] };
    // A character still being made is not there yet (never a bare shadow): they step in the moment they are drawn.
    const seen = `${o.id ?? 'grp'}:${p.id}`, fig = p.add ? await figNow(p.code ?? o.ghost, w, silPic(p.code ?? o.ghost, w, sil), false)
      : !p.off && p.code && parse(p.code) ? await figNow(p.code, w, p.pose ? posePic(p.code, w, p.pose, 0, mirrored(s.x, o.W)) : undefined) : null;
    if (fig === '') { late.set(seen, Infinity); return { z: s.z, n: [] }; }
    if (late.get(seen) === Infinity) late.set(seen, performance.now());
    const stepsIn = performance.now() - (late.get(seen) ?? -Infinity) < 1500;
    const pic = fig ? [img(fig, w, h)] : await shapeOf(p, w, h, sil);
    return { z: s.z, n: [shade, colN({ ...place, k: `s:${p.id}`, tap: p.tap, label: p.label ?? p.name, ...(p.ad != null ? { anim: 'in' as const, ad: p.ad } : stepsIn ? { anim: 'in' as const } : {}) }, ...pic,
      p.add ? colN({ abs: [Math.round(h * 0.46), null, null, Math.round(w / 2 - 19)], w: 38, h: 38, r: 19, al: 'c', jc: 'c', bg: WHITE, edge: [3, mix(bg, WHITE, 0.4)] }, img(plusK, 22)) : null)] };
  }));
  return colN({ k: 'band', h: o.H, bg, clip: true },
    o.back ? { ...img(o.back, o.W, o.H)!, abs: [0, null, null, 0] } : null,
    colN({ abs: [null, 0, 0, 0], h: 40, bg: foot }),
    ...nodes.sort((a, b) => b.z - a.z).flatMap((x) => x.n));
}

/** Two people facing one another at the top of a page, `a` at the line's start: what one gives the other is seen between
 *  them. `say`: words over one of them, in a bubble; `gift`: a small picture beside one of them. Both alive (unless `off`). */
export async function duoBand(tp: Taps, L: Look, a: Stander, b: Stander, o: {
  W: number; H: number; c: Role; back?: string; id: string; pg: () => Page; /** how tall they stand */ h?: number; say?: { text: string; at: 'a' | 'b'; id?: string } | null; gift?: { img: string; at: 'a' | 'b'; k: string; id?: string } | null;
}): Promise<N> {
  const [bg, foot] = o.c, h = o.h ?? 172, w = Math.round(h / 1.31), sil = mix(bg, '#ff000000', L.dark ? 0.72 : 0.78), mid = { a: Math.round(o.W * 0.27), b: Math.round(o.W * 0.73) };
  const one = async (p: Stander, at: 'a' | 'b'): Promise<N[]> => {
    const x = mid[at] - w / 2;
    const place = { abs: [null, null, 12, x] as (number | null)[], w, h };
    return [colN({ abs: [null, null, 8, Math.round(mid[at] - w * 0.36)], w: Math.round(w * 0.72), h: 14, r: -1, bg: '#33000000' }),
      colN({ ...place, k: `s:${p.id}`, label: p.label ?? p.name }, ...(p.code && !p.off ? await living(tp, o.pg, `${o.id}-${at}`, p.code, w, h) : await shapeOf(p, w, h, sil)))];
  };
  const [A, B] = await Promise.all([one(a, 'a'), one(b, 'b')]);
  const s = o.say, g = o.gift, tail = s ? await svgArt(`pp-tail:${L.card}`, '<path d="M2 0H28C24 4 20 10 16 17Q15 19 13.6 17Q8 7 2 0Z" fill="currentColor"/>', 30, 19, L.card, '0 0 30 19') : '';
  return colN({ k: 'band', h: o.H, bg, clip: true },
    o.back ? { ...img(o.back, o.W, o.H)!, abs: [0, null, null, 0] } : null,
    colN({ abs: [null, 0, 0, 0], h: 40, bg: foot }), ...A, ...B,
    // The words over whoever says them (or has them now), the tail pointing at them.
    s ? colN({ k: `say:${s.at}:${s.text}`, id: s.id, anim: 'tipu', abs: s.at === 'a' ? [null, null, 12 + h + 4, 18] : [null, 18, 12 + h + 4, null], fit: true, gap: 0,
      p: s.at === 'a' ? [0, 18, 0, 0] : [0, 0, 0, 18] }, // never wider than the band less its margins
      colN({ r: 20, bg: L.card, p: [13, 18, 13, 18], fit: true }, tx(s.text, s.text.length > 24 && o.W < 380 ? 18 : 20, L.text, { wt: 900, lh: 25, ta: 'c' })),
      colN({ h: 19 }), { ...img(tail, 30, 19)!, abs: s.at === 'a' ? [null, null, 0, mid.a - 18 - 15] : [null, mid.a - 18 - 15, 0, null] }) : null,
    g ? colN({ k: `g:${g.k}:${g.at}`, id: g.id, abs: [null, null, 12 + h - 40, (g.at === 'a' ? mid.a + 34 : mid.b - 34 - 52)], w: 52, h: 52, anim: 'in' }, img(g.img, 52)) : null);
}

/** Who something reached: each one's face with a green tick, their name under it, one after another. */
export async function reached(L: Look, people: { id: string; name: string; code?: string | null }[], ad = 0.35, step = 0.18): Promise<N> {
  const tick = await tickArt(14);
  return row({ k: 'reached', gap: 14, jc: 'c', al: 's', wrap: true }, ...await Promise.all(people.map(async (p, i) => colN({ k: `r:${p.id}`, w: 64, fit: true, gap: 6, al: 'c', label: p.name },
    colN({ w: 52, h: 52, fit: true }, await disc(p, 52), colN({ k: `t:${p.id}`, abs: [null, -5, -3, null], w: 24, h: 24, r: 12, bg: GO[0], bd: [3, L.bg], al: 'c', jc: 'c', anim: 'in', ad: ad + i * step + 0.25 }, img(tick, 14))),
    tx(p.name.trim().split(/\s+/)[0], 13, L.muted, { wt: 800, ta: 'c', ln: 1 })))));
}
/** Something the character in a page's `tp.actor(id)` place does, once it stands there (`late` ms from now; not at all when
 *  the page has gone or there is no character). */
export function act(pg: Page, id: string, f: (a: StageActor) => void, late = 0) {
  let tries = 0;
  const go = () => { const a = pg.actor(id); if (a) f(a); else if (++tries < 20) setTimeout(go, 120); };
  setTimeout(go, late);
}
/** Once these characters stand there (at most `ms`): a small scene starts when the people in it are seen, not while the
 *  page still opens (a slow phone needs a moment to draw them). Someone with no character is not waited for. */
export async function standing(pg: Page, ids: string[], ms = 3500): Promise<void> {
  const end = performance.now() + ms, wait = (n: number) => new Promise<void>((r) => { setTimeout(r, n); });
  while (ids.some((id) => !pg.actor(id)) && performance.now() < end) await wait(60);
  await Promise.race([Promise.all(ids.map((id) => pg.actor(id)?.ready)), wait(Math.max(0, end - performance.now()))]);
}
/** What is given goes from one to the other: the picture in node `from` flies to where `to` is laid next (paint right after). */
export const give = (sid: string, from: string, to: string, ms = 520) => void Ui.hero?.({ from: { sid, id: from }, to: { sid, id: to }, ms }).catch(() => {});

// ---------- choices ----------

/** One choice of several, a full-width row: picked = blue outline and tint. */
export const choice = (L: Look, k: string, text: string, on: boolean, tap: string, o: { sub?: string; f?: N['f']; pre?: N | null; z?: number; rtl?: boolean } = {}): N =>
  row({ k, gap: 12, al: 'c', p: [13, 14, 13, 14], minH: 54, r: 14, bg: on ? mix(INFO[0], L.card, L.dark ? 0.2 : 0.13) : L.card, bd: [2, on ? mix(INFO[0], L.card, 0.6) : L.line], edge: [4, on ? mix(INFO[0], L.card, 0.6) : L.line], tap, label: text },
    o.pre ?? null,
    colN({ grow: 1, gap: 4 }, tx(text, o.z ?? 17, on ? (L.dark ? '#ff7fd3ff' : '#ff0f7fb5') : L.text, { wt: 800, f: o.f, rtl: o.rtl, lh: o.f === 'q' ? Math.round((o.z ?? 17) * 1.95) : undefined }), o.sub ? tx(o.sub, 14, L.muted, { wt: 700 }) : null));
/** Small choices side by side (chips), the picked one blue. */
export const pickChip = (L: Look, text: string, on: boolean, tap: string): N => row({ k: `c:${text}`, h: 44, p: [0, 15, 0, 15], r: 14, al: 'c', jc: 'c', fit: true, tap, label: text,
  bg: on ? mix(INFO[0], L.card, L.dark ? 0.2 : 0.13) : L.card, bd: [2, on ? mix(INFO[0], L.card, 0.6) : L.line], edge: [3, on ? mix(INFO[0], L.card, 0.6) : L.line] },
  tx(text, 15, on ? (L.dark ? '#ff7fd3ff' : '#ff0f7fb5') : L.text, { wt: 800, ln: 1 }));

/** Six (or `n`) boxes for a code: the phone's own number field lies over them, its text unseen, the digits drawn here. */
export function codeBoxes(L: Look, value: string, n: number, W: number, bad = false): N {
  const g = 8, w = Math.min(50, Math.floor((W - g * (n - 1)) / n));
  return row({ k: 'code', id: 'code', gap: g, jc: 'c', h: 62, rtl: false, bd: [0, L.line] },
    ...Array.from({ length: n }, (_, i) => { const d = value[i], cur = i === value.length;
      return colN({ w, h: 58, r: 14, al: 'c', jc: 'c', fit: true, bg: L.card, bd: [2, bad ? STOP[0] : cur ? INFO[0] : L.outline], edge: [4, bad ? STOP[1] : cur ? INFO[1] : footOf(L)] },
        d ? tx(d, 28, bad ? STOP[0] : L.text, { wt: 900, ta: 'c' }) : null); }));
}
/** A code to show: big digits, three and three. */
export const codeShown = (L: Look, code: string): N => row({ k: 'code', gap: 8, jc: 'c', al: 'c', rtl: false, label: [...code].join(' ') },
  ...[...code].flatMap((d, i) => [i === Math.ceil(code.length / 2) ? colN({ k: 'mid', w: 6, fit: true }) : null,
    colN({ k: `d${i}`, w: 42, h: 56, r: 12, al: 'c', jc: 'c', fit: true, bg: L.dark ? alpha(L.text, 0.08) : mix(VIOLET[0], L.card, 0.09) }, tx(d, 30, L.dark ? '#ffb9afff' : VIOLET[1], { wt: 900, ta: 'c' }))]));

export const say = (f: () => void) => () => { haptic(6); f(); };
export { gap };

/** A recitation drawn as bars (`h` high), the part already played in `c`. `peaks`: how loud it was (0–1); without them the
 *  same calm shape for one recitation every time (`seed`). Two pictures, the played one cut at its place. */
export async function waveN(L: Look, w: number, h: number, k: number, o: { peaks?: number[]; seed?: number; c?: string; rtl?: boolean } = {}): Promise<N> {
  const n = Math.floor((w + 3) / 7), c = o.c ?? INFO[0];
  let r = (o.seed ?? 1) * 7919 + 13;
  const at = Array.from({ length: n }, (_, i) => {
    if (o.peaks?.length) return Math.max(0.12, Math.min(1, o.peaks[Math.floor(i * o.peaks.length / n)]));
    r = (r * 48271) % 2147483647;
    return 0.22 + 0.5 * Math.abs(Math.sin(i * 0.47 + (o.seed ?? 0))) * (0.55 + 0.45 * ((r % 997) / 997)) + 0.18 * ((r % 101) / 101);
  });
  const bars = `<g fill="currentColor">${at.map((v, i) => { const b = Math.max(4, Math.round(v * h)); return `<rect x="${i * 7}" y="${(h - b) / 2}" width="4" height="${b}" rx="2"/>`; }).join('')}</g>`;
  const key = `pp-w:${o.peaks ? at.map((v) => Math.round(v * 20)).join('.') : o.seed}:${w}:${h}`;
  const [a, b] = await Promise.all([svgArt(`${key}:a`, bars, w, h, k > 0 ? (L.dark ? alpha(L.text, 0.26) : lineOf(L)) : c, `0 0 ${w} ${h}`), k > 0 ? svgArt(`${key}:b`, bars, w, h, c, `0 0 ${w} ${h}`) : '']);
  // Sound runs left to right on every phone, as in the phone's own voice notes.
  return colN({ k: 'wave', w, h, fit: true, rtl: false }, { ...img(a, w, h)!, abs: [0, null, null, 0] }, b ? colN({ abs: [0, null, null, 0], w: Math.max(1, Math.round(w * k)), h, clip: true }, { ...img(b, w, h)!, abs: [0, null, null, 0] }) : null);
}
