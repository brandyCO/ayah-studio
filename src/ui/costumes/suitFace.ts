// His own face inside a suit's hood: the wearer's head as figure.ts draws it, lit like the suit it looks out of, with its
// hair and beard closed into one clean edge where the hood covers his ears, and acted: the heavy line of his upper lids
// moves like a brow (up at the nose for a worry, down over a tired eye, shut), his mouth has the scene's own shapes.
// The shape of his face, his eyes, his nose and his beard stay as they are.
import { curve, fill, inside, patched, leaf, oval, poly, rope, shift, soften, type P2 } from '../costume3d';
import { COSTUME_KIT } from '../figure';
import type { Fig } from './common';

export interface Acting {
  /** Wide open for joy (`cheer`), open in alarm (`gasp`), or on its way to one of these (`part`, `oh`), blowing, teeth on
   *  teeth (`grit`): on top of `xp` 'excited' or 'wow'. Turned down (`worry`, `sob`), closed: `smile`, `flat`, drawn to one
   *  `side`: on top of 'think'. */
  mouth?: 'cheer' | 'gasp' | 'part' | 'oh' | 'blow' | 'grit' | 'worry' | 'sob' | 'smile' | 'flat' | 'side';
  /** How far each upper lid is down, at the nose and at the outer corner (0 open, 1 shut), and how much its line is arched;
   *  `shut`: there it closes. */
  lids?: { l: [number, number]; r: [number, number]; arch?: number; shut?: boolean };
}
const HAIR = '#3A2A22', LASH = '#22160F', D = Math.PI / 180;

const blend = (a: string, b: string, t: number) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');

type Mouth = NonNullable<Acting['mouth']>;
/** Mouths that are one line, and open ones: the outline, how far down the teeth come, the tongue (`grit`: teeth on teeth). */
const LINES: Partial<Record<Mouth, string>> = { worry: 'M-7,43.5 Q3,34 17,40.5', sob: 'M-8,45 Q-3,37.5 4,40.5 Q11,43.5 17,42', smile: 'M-7.5,37 Q5,47.5 18.5,34.5', flat: 'M-4,40.5 Q5,41 14,39.5', side: 'M-7,41.5 Q6,45 17,35.5' };
const OPEN: Partial<Record<Mouth, [string, number, [number, number, number, number]]>> = {
  cheer: ['M-13,32 Q5,31 26,27 Q27,52 8,53 Q-13,51 -13,32 Z', 11, [8, 53, 12, 7]], gasp: ['M-10,46 Q-12,31 5,29.5 Q24,28 22.5,45 Q20,52 6,52.5 Q-8,52.5 -10,46 Z', 8, [7, 54, 10.5, 6]],
  part: ['M-9,35 Q6,34 21,31.5 Q22,43 8,44 Q-8,44 -9,35 Z', 9.5, [8, 46, 9, 4]], oh: ['M-3,43 Q-4,35 6,34 Q17,33 16,42 Q14,46 6,46 Q-2,46.5 -3,43 Z', 0, [7, 48, 7, 4]],
  blow: ['M1,41 Q1,35 7,35 Q13,35 13,41 Q13,46.5 7,46.5 Q1,46.5 1,41 Z', 0, [7, 52, 1, 1]], grit: ['M-10,36 Q-9,32.5 -4,32.5 Q8,32 19,30 Q24,30 23.5,36 Q23,43.5 18,44.5 Q6,47 -5,46 Q-10,45 -10,36 Z', 24, [7, 60, 1, 1]],
};
const BITE = '<path d="M-14,39.6 Q6,40 27,36.6" fill="none" stroke="#B9A9A4" stroke-width="2.2"/>', inMouth = (m: Mouth) => { const [, teeth, [x, y, a, b]] = OPEN[m]!; return `<rect x="-17" y="26" width="46" height="${teeth}" rx="3" fill="#fff"/>${m === 'grit' ? BITE : ''}<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="#F15A5A"/>`; };
/** His mouth of a feeling (figure.ts: `wow` and `excited` for an open one, `think` and `dua` for a line) made another. */
function mouthed(h: string, lip: string, m?: Mouth): string {
  if (!m) return h;
  if (!h.includes('M-6.9,') && !h.includes('M-12,34')) return plainMouth(h, lip, m);
  if (LINES[m]) return h.replace(/M-6\.9,[\d.]+ Q5,[\d.]+ 16\.9,[\d.]+/g, LINES[m]);
  return h.replace(/M-12,34 Q5,32 25,30[^"]*Z/g, OPEN[m]![0]).replace(/<rect x="-17" y="26" width="44" height="[\d.]+" rx="3" fill="#fff"\/>(<ellipse [^>]*\/>)?/g, () => inMouth(m));
}
/** Without a beard the mouth sits a little higher: whatever is there is taken away, and the same shapes drawn in its place. */
function plainMouth(h: string, lip: string, m: Mouth): string {
  const at = /<g transform="(translate\(-?[\d.]+ [\d.]+\) scale\([\d.]+ 1\) translate\(-?[\d.]+ -[\d.]+\))"><g data-p="m">/.exec(h); if (!at) return h;
  let i = h.indexOf('<g data-p="m">'), first = true;
  while (i >= 0) {
    let d = 0, j = i; const re = /<g[\s>]|<\/g>/g; re.lastIndex = i; for (let q = re.exec(h); q; q = re.exec(h)) { d += q[0] === '</g>' ? -1 : 1; if (!d) { j = q.index + 4; break; } }
    const own = first ? `<g data-p="m"><g transform="translate(-.6 -5)">${LINES[m] ? `<path d="${LINES[m]}" fill="none" stroke="${blend(lip, '#7A2E22', 0.55)}" stroke-width="5" stroke-linecap="round"/>` : fill(OPEN[m]![0], '#B03A3A') + inside(OPEN[m]![0], inMouth(m))}</g></g>` : '<g></g>';
    h = h.slice(0, i) + own + h.slice(j); i = h.indexOf('<g data-p="m">', i + own.length); first = false;
  }
  return h;
}

type Lid = { skin: string; fold: string; edge: string };
/** An upper lid over an eye (figure.ts: 30 by 40, round (±19.5, -2); `X`: where the turned head has it): the skin that comes
 *  down, the crease where it folds in, and its lashes along the edge, wherever that is; open, it is the line he always has.
 *  Past `shut` nothing of the eye is left, and in a laugh the cheeks push it up: no crease. */
function lidOf(d: -1 | 1, X: (x: number) => number, [inn, out]: [number, number], arch: number, shut: boolean): Lid {
  const cx = d * 19.5, w = shut ? 2 : 0, R = 16.2 + w, top = -23.6 - w, low = 19.4 + w, N = 48, dome: P2[] = [], edge: P2[] = [], run: [P2, number][] = [];
  for (let i = 0; i <= N; i++) {
    const k = -0.99 * Math.cos((Math.PI * i) / N), u = (k / 0.99 + 1) / 2, x = X(cx + d * k * R), ring = Math.sqrt(1 - k * k), y0 = top + R - R * ring, y1 = low - R + R * ring, want = top + (low - top) * (inn + (out - inn) * u) - arch * 13 * (1 - k * k), y = Math.max(y0, Math.min(y1, want));
    dome.push([x, y0]); edge.push([x, shut ? y1 : y]);
    if (shut ? u > 0.08 && want < y1 + 3 : want < y1 + 0.5) run.push([[x, shut ? want : Math.max(y0, want)], 0.7 + 2.5 * Math.sin(Math.PI * Math.min(1, 0.06 + u * 1.14)) ** 0.7 * (u > 0.8 ? 1 - (u - 0.8) * 2.4 : 1)]);
  }
  const m = run.length - 1, [p, q] = [run[m - 6][0], run[m][0]], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, L: P2[] = [...run.map((r) => r[0]), [q[0] + ((q[0] - p[0]) / l) * 2.4, q[1] + ((q[1] - p[1]) / l) * 2.4]], down = Math.min(1, (inn + out) * 1.4), fold = dome.slice(5, -5).map(([x, y]): P2 => [x, y + 0.8]);
  return { skin: poly([...dome, ...edge.slice().reverse()]), fold: down > 0.15 && !(shut && arch > 0.5) ? leaf(fold, 2.6 * down, true) : '', edge: rope(L, [...run.map((r) => r[1]), 0.5]) };
}

/** The head `h` (figure.ts, turned `deg`) under the suit's light: the same skin, beard and nose, each with its lit edge and
 *  its one hard shade, and the hood's shade over the brow (`gloom`; '' for a bare head: his ears and his hair stay). All of that is laid under his eyes: they stay clear. */
export function suitFace(h: string, f: Fig, deg: number, gloom: string, act: Acting = {}): string {
  const bare = !gloom;
  // (the pin of her own scarf stays in the drawer: a suit has its own opening, and the pin looked out at its rim as a yellow dot)
  h = h.replace(/<circle[^>]*fill="#FFC800"[^>]*\/>/g, '');
  // (a clean-shaven face's nose: its own darker skin, only lifted towards the light it now stands in)
  h = h.replace(/(<rect x="-9" y="[\d.]+" width="18" height="15" rx="7\.5" fill=")(#\w{6})/g, (_, a: string, c: string) => a + blend(c, COSTUME_KIT.skin[f.skin][0], 0.42));
  const [skin, shade] = COSTUME_KIT.skin[f.skin]; h = mouthed(h, shade, act.mouth);
  // (the turned head: its near side, its far side, and the beard over both)
  const all = [...h.slice(0, Math.max(0, h.indexOf('class="fg-eyes'))).matchAll(/<path d="([^"]+)" fill="(#\w{6})"\/>/g)], sides = all.filter((q) => q[2] === skin), face = sides[sides.length - 1], top = all[all.length - 1];
  if (!face) return h;
  const beard = top.index > face.index ? top : null, a = beard ? beard.index : face.index + face[0].length, from = a + (beard ? beard[0].length : 0), ny = +(/<rect x="-(?:10|9)" y="([\d.]+)"/.exec(h)?.[1] ?? 13), nx = 9 + +(/translate\((-?[\d.]+) [\d.]+\) scale\([\d.]+ 1\) translate\(0 -[\d.]+\)">(?:<g transform="matrix\([^)]*\)">)?<g data-p="n"/.exec(h)?.[1] ?? -28.6), hood = (c: string) => (bare ? '' : `<path fill-rule="evenodd" d="${gloom}" fill="${c}" fill-opacity=".42"/>`), whole = sides.map((q) => q[1]).join('');
  const side = curve([[60, -70], [28, -34], [20.5, -14], [21.5, 1], [19, 11], [12, 18], [2, 22], [0, 40], [70, 40]], true), nose = poly(oval(nx, ny + 11, 6.4, 7.6, 40));
  const lit = fill(whole, '#FFC9AC') + fill(shift(whole, 3.4, 2.4), skin) + fill(side, shade), cheek = inside(whole, lit + (beard ? fill(nose, shade) : '') + hood('#8E2C2C'));
  const dark = curve([[70, -90], [30, -72], [38, -40], [38, -14], [27, 6], [22, 22], [13, 35], [1, 43.5], [-14, 47.5], [-34, 50], [0, 80], [70, 60]], true);
  // (his beard's own colour, lit and in the shade: a white one turns lilac there, never black)
  const hair = beard?.[2] ?? HAIR, pale = parseInt(hair.slice(3, 5), 16) > 110, [hairLit, hairDark] = hair === HAIR ? ['#5C4334', '#231510'] : [blend(hair, '#FFFFFF', pale ? 0.75 : 0.22), blend(hair, pale ? '#6A5FA8' : '#1A0E1C', pale ? 0.36 : 0.4)];
  const hairs = beard ? inside(beard[1], fill(beard[1], hairLit) + fill(shift(beard[1], 1.2, 2.2), hair) + fill(dark, hairDark) + hood(pale ? '#5A3F78' : '#3A0F12')) : '';
  // (the hood covers his ears: from the temple to the beard his hair runs down in one line)
  const at = (t: number) => 50 * Math.sin(Math.max(-90, Math.min(90, t + deg)) * D), burn = (s: -1 | 1, a: number[]) => { const e = soften(a.map((t, i): P2 => [at(s * t), -17 + i * 7.5]), 6); return poly([...e, [s * 70, 20.5], [s * 70, -17]]); };
  let after = bare ? h.slice(from) : h.slice(from).replace(/<circle [^>]*r="(12|5\.5)" fill="#\w{6}"\/>/g, (c, r, i: number, all: string) => (all.slice(Math.max(0, i - 160), i).includes('data-p="n"') ? c : c.replace(/fill="[^"]*"/, `fill="${r === '12' ? shade : '#D07A58'}"`))); // (his ears; a round nose keeps its colour)
  if (beard) {
    const own = [...after.slice(after.lastIndexOf('data-p="m"')).matchAll(new RegExp(`<path d="([^"]+)" fill="${hair}"/>`, 'g'))].map((q) => q[1]), whole = bare ? own : [...own, burn(-1, [56, 60, 63, 64.5, 64, 64]), burn(1, [50, 57, 62.5, 64, 63, 62])];
    after = after.replace(/<\/g><\/g>$/, `${whole.map((d) => inside(d, fill(d, hair) + fill(dark, hairDark))).join('')}</g></g>`);
  }
  if (act.lids) {
    const { l, r, arch = 0, shut = false } = act.lids, E = [...after.matchAll(/translate\((-?[\d.]+) -?[\d.]+\) scale\(([\d.]+) 1\) translate\((-?[\d.]+) -?[\d.]+\)"><g class="fg-eyes/g)];
    const L = ([-1, 1] as const).flatMap((d) => { const e = E.find((q) => Math.sign(+q[3]) === -d); return e ? [lidOf(d, (x) => +e[1] + +e[2] * (x + +e[3]), d < 0 ? l : r, arch, shut && (d < 0 ? l[0] + l[1] : r[0] + r[1]) > 1)] : []; }); // (one eye can be shut, the other look)
    const art = inside(whole, L.map((q) => patched(q.skin, lit + hood('#8E2C2C')) + fill(q.fold, '#C9684A') + fill(q.edge, LASH)).join('')), n = after.indexOf('data-p="n"'), nose = n < 0 ? after.length - 8 : after.lastIndexOf('<g transform="translate(', n); // (straight from the front it has no nose of its own: over all of it, before its last two ends)
    after = after.slice(0, nose).replace(/<path d="M-?\d\.\d+,-12\.81[^"]*" fill="#22160F"\/>/g, '') + art + after.slice(nose);
  }
  return h.slice(0, a) + cheek + hairs + after;
}
