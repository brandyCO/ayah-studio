// His own face inside a suit's hood: the wearer's head as figure.ts draws it, lit like the suit it looks out of, with its
// hair and beard closed into one clean edge where the hood covers his ears, and acted: the heavy line of his upper lids
// moves like a brow (up at the nose for a worry, down over a tired eye, shut), his mouth has the scene's own shapes.
// The shape of his face, his eyes, his nose and his beard stay as they are.
import { curve, fill, inside, leaf, oval, poly, rope, shift, soften, type P2 } from '../costume3d';
import { COSTUME_KIT } from '../figure';
import type { Fig } from './common';

export interface Acting {
  /** Wide open for joy, open in alarm, turned down; or on its way to one of these. */
  mouth?: 'cheer' | 'gasp' | 'part' | 'oh' | 'worry' | 'sob';
  /** How far each upper lid is down, at the nose and at the outer corner (0 open, 1 shut), and how much its line is arched;
   *  `shut`: there it closes. */
  lids?: { l: [number, number]; r: [number, number]; arch?: number; shut?: boolean };
}
const HAIR = '#3A2A22', LASH = '#22160F', D = Math.PI / 180;

/** His mouth of a feeling (figure.ts: `wow` and `excited` for an open one, `think` and `dua` for a line) made another. */
function mouthed(h: string, m?: Acting['mouth']): string {
  if (!m) return h;
  if (m === 'worry' || m === 'sob') return h.replace(/M-6\.9,[\d.]+ Q5,[\d.]+ 16\.9,[\d.]+/g, m === 'worry' ? 'M-7,43.5 Q3,34 17,40.5' : 'M-8,45 Q-3,37.5 4,40.5 Q11,43.5 17,42');
  const [d, teeth, tongue] = ({
    cheer: ['M-13,32 Q5,31 26,27 Q27,52 8,53 Q-13,51 -13,32 Z', 11, [8, 53, 12, 7]], gasp: ['M-10,46 Q-12,31 5,29.5 Q24,28 22.5,45 Q20,52 6,52.5 Q-8,52.5 -10,46 Z', 8, [7, 54, 10.5, 6]],
    part: ['M-9,35 Q6,34 21,31.5 Q22,43 8,44 Q-8,44 -9,35 Z', 9.5, [8, 46, 9, 4]], oh: ['M-3,43 Q-4,35 6,34 Q17,33 16,42 Q14,46 6,46 Q-2,46.5 -3,43 Z', 0, [7, 48, 7, 4]],
  } as const)[m];
  return h.replace(/M-12,34 Q5,32 25,30[^"]*Z/g, d).replace(/<rect x="-17" y="26" width="44" height="[\d.]+" rx="3" fill="#fff"\/>(<ellipse [^>]*\/>)?/g, () => { const [x, y, a, b] = tongue; return `<rect x="-17" y="26" width="46" height="${teeth}" rx="3" fill="#fff"/><ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="#F15A5A"/>`; });
}

type Lid = { skin: string; fold: string; edge: string };
/** An upper lid over an eye (figure.ts: 30 by 40, round (±19.5, -2); `X`: where the turned head has it): the skin that comes
 *  down, the crease where it folds in, and its lashes along the edge, wherever that is; open, it is the line he always has.
 *  Past `shut` nothing of the eye is left. */
function lidOf(d: -1 | 1, X: (x: number) => number, [inn, out]: [number, number], arch: number, shut: boolean): Lid {
  const cx = d * 19.5, w = shut ? 1 : 0, R = 16.2 + w, top = -23.6 - w, low = 19.4 + w, N = 40, dome: P2[] = [], edge: P2[] = [], run: [P2, number][] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, k = -0.99 + 1.98 * u, x = X(cx + d * k * R), ring = Math.sqrt(1 - k * k), y0 = top + R - R * ring, y1 = low - R + R * ring, want = top + (low - top) * (inn + (out - inn) * u) - arch * 13 * (1 - k * k), y = Math.max(y0, Math.min(y1, want));
    dome.push([x, y0]); edge.push([x, shut ? y1 : y]);
    if (shut ? i > 3 && want < y1 + 3 : want < y1 + 0.5) run.push([[x, shut ? want : Math.max(y0, want)], 0.7 + 2.5 * Math.sin(Math.PI * Math.min(1, 0.06 + u * 1.14)) ** 0.7 * (u > 0.8 ? 1 - (u - 0.8) * 2.4 : 1)]);
  }
  const m = run.length - 1, [p, q] = [run[m - 3][0], run[m][0]], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, L: P2[] = [...run.map((r) => r[0]), [q[0] + ((q[0] - p[0]) / l) * 2.4, q[1] + ((q[1] - p[1]) / l) * 2.4]], down = Math.min(1, (inn + out) * 1.4), fold = dome.slice(5, -5).map(([x, y]): P2 => [x, y + 0.8]);
  return { skin: poly([...dome, ...edge.slice().reverse()]), fold: down > 0.15 ? leaf(fold, 2.6 * down, true) : '', edge: rope(L, [...run.map((r) => r[1]), 0.5]) };
}

/** The head `h` (figure.ts, turned `deg`) under the suit's light: the same skin, beard and nose, each with its lit edge and
 *  its one hard shade, and the hood's shade over the brow (`gloom`). All of that is laid under his eyes: they stay clear. */
export function suitFace(h: string, f: Fig, deg: number, gloom: string, act: Acting = {}): string {
  const [skin, shade] = COSTUME_KIT.skin[f.skin]; h = mouthed(h, act.mouth);
  // (the turned head: its near side, its far side, and the beard over both)
  const all = [...h.slice(0, Math.max(0, h.indexOf('class="fg-eyes'))).matchAll(/<path d="([^"]+)" fill="(#\w{6})"\/>/g)], sides = all.filter((q) => q[2] === skin), face = sides[sides.length - 1], top = all[all.length - 1];
  if (!face) return h;
  const beard = top.index > face.index ? top : null, a = beard ? beard.index : face.index + face[0].length, from = a + (beard ? beard[0].length : 0), ny = +(/<rect x="-10" y="([\d.]+)"/.exec(h)?.[1] ?? 13), nx = 9 + +(/translate\((-?[\d.]+) [\d.]+\) scale\([\d.]+ 1\) translate\(0 -[\d.]+\)"><g data-p="n"/.exec(h)?.[1] ?? -28.6), hood = (c: string) => `<path fill-rule="evenodd" d="${gloom}" fill="${c}" fill-opacity=".42"/>`, whole = sides.map((q) => q[1]).join('');
  const side = curve([[60, -70], [28, -34], [20.5, -14], [21.5, 1], [19, 11], [12, 18], [2, 22], [0, 40], [70, 40]], true), nose = poly(oval(nx, ny + 11, 6.4, 7.6, 40));
  const lit = fill(whole, '#FFC9AC') + fill(shift(whole, 3.4, 2.4), skin) + fill(side, shade), cheek = inside(whole, lit + fill(nose, shade) + hood('#8E2C2C'));
  const dark = curve([[70, -90], [30, -72], [38, -40], [38, -14], [27, 6], [22, 22], [13, 35], [1, 43.5], [-14, 47.5], [-34, 50], [0, 80], [70, 60]], true);
  const hairs = beard ? inside(beard[1], fill(beard[1], '#5C4334') + fill(shift(beard[1], 1.2, 2.2), beard[2]) + fill(dark, '#231510') + hood('#3A0F12')) : '';
  // (the hood covers his ears: from the temple to the beard his hair runs down in one line)
  const at = (t: number) => 50 * Math.sin(Math.max(-90, Math.min(90, t + deg)) * D), burn = (s: -1 | 1, a: number[]) => { const e = soften(a.map((t, i): P2 => [at(s * t), -17 + i * 7.5]), 6); return poly([...e, [s * 70, 20.5], [s * 70, -17]]); };
  let after = h.slice(from).replace(/<circle [^>]*r="(12|5\.5)" fill="#\w{6}"\/>/g, (c, r) => c.replace(/fill="[^"]*"/, `fill="${r === '12' ? shade : '#D07A58'}"`));
  if (beard) {
    const own = [...after.slice(after.lastIndexOf('data-p="m"')).matchAll(/<path d="([^"]+)" fill="#3A2A22"\/>/g)].map((q) => q[1]), whole = [...own, burn(-1, [56, 60, 63, 64.5, 64, 64]), burn(1, [50, 57, 62.5, 64, 63, 62])];
    after = after.replace(/<\/g><\/g>$/, `${whole.map((d) => inside(d, fill(d, HAIR) + fill(dark, '#231510'))).join('')}</g></g>`);
  }
  if (act.lids) {
    const { l, r, arch = 0, shut = false } = act.lids, E = [...after.matchAll(/translate\((-?[\d.]+) -?[\d.]+\) scale\(([\d.]+) 1\) translate\((-?[\d.]+) -?[\d.]+\)"><g class="fg-eyes/g)];
    const L = ([-1, 1] as const).flatMap((d) => { const e = E.find((q) => Math.sign(+q[3]) === -d); return e ? [lidOf(d, (x) => +e[1] + +e[2] * (x + +e[3]), d < 0 ? l : r, arch, shut)] : []; });
    const art = inside(whole, L.map((q) => inside(q.skin, lit + hood('#8E2C2C')) + fill(q.fold, '#C9684A') + fill(q.edge, LASH)).join('')), nose = after.lastIndexOf('<g transform="translate(', after.indexOf('data-p="n"'));
    after = after.slice(0, nose).replace(/<path d="M-?4\.83,-12\.81[^"]*" fill="#22160F"\/>/g, '') + art + after.slice(nose);
  }
  return h.slice(0, a) + cheek + hairs + after;
}
