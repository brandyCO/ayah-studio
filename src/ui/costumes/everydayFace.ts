// The everyday face under the same light as the camel's (costumes/suitFace.ts, Marwan 2026-12-24 "yes" to lighting his face
// like the suit): the head as figure.ts draws it, each skin and the beard with a lit edge and one hard shade, and acted
// (the heavy line of the upper lids moves like a brow; the mouth has the scene's own shapes). Bare heads keep their ears:
// no hood shade, no sideburns closing over them. A copy of suitFace's way until it takes an `ears` option (asked).
// The shape of his face, his eyes, his nose and his beard stay as they are.
import { curve, fill, inside, leaf, oval, poly, rope, shift, soften, type P2 } from '../dayCostume3d';
import { COSTUME_KIT } from '../dayFigure';
import type { Fig } from './dayCommon';

export interface DayActing {
  /** Wide open for joy, open in alarm, turned down; or on its way to one of these. */
  mouth?: 'cheer' | 'gasp' | 'part' | 'oh' | 'worry' | 'sob' | 'laugh' | 'calm' | 'grit' | 'grin';
  /** How far each upper lid is down, at the nose and at the outer corner (0 open, 1 shut), and how much its line is arched;
   *  `shut`: there it closes. */
  lids?: { l: [number, number]; r: [number, number]; arch?: number; shut?: boolean };
  /** How far the cheeks push each lower lid up (0..1): the kit's finish only (a laugh that reaches the eyes, a hard squint). */
  low?: [number, number];
}
const HAIR = '#3A2A22', LASH = '#22160F', D = Math.PI / 180;

/** No star in anyone's eyes (excited's sparkle: figure.ts's star4, drawn with lines or with curves): the eye keeps its two round
 *  catch lights. */
export const noStars = (h: string): string => h.replace(/<path d="M-?[\d.]+ -?[\d.]+(?:L-?[\d.]+ -?[\d.]+){7}Z" fill="#fff"\/>/g, '')
  .replace(/<path d="M-?[\d.]+,-?[\d.]+(?:C-?[\d.]+,-?[\d.]+ -?[\d.]+,-?[\d.]+ -?[\d.]+,-?[\d.]+){8}Z" fill="#fff"\/>/g, '');

/** His mouth of a feeling (figure.ts: `wow` and `excited` for an open one, `think` and `dua` for a line) made another. */
function mouthed(h: string, m?: DayActing['mouth'], hood = false): string {
  if (!m) return h;
  // (worry: a line mouth (`think`) bowed up in the middle, on any head's own line wherever and however wide it is drawn)
  if (m === 'worry') return h.replace(/<path d="M(-?[\d.]+),(-?[\d.]+) Q(-?[\d.]+),(-?[\d.]+) (-?[\d.]+),(-?[\d.]+)" fill="none" stroke="([^"]+)" stroke-width="6"/g, (_, a, b, c, d, e, f, col) => {
    const s = (+e - +a) / 23.8, r = (v: number) => Math.round(v * 100) / 100;
    return `<path d="M${a},${r(+b + 1.5 * s)} Q${r(+c - 2 * s)},${r(+d - 10 * s)} ${e},${r(+f + 0.5 * s)}" fill="none" stroke="${col}" stroke-width="6"`;
  });
  // (laugh: any head's grin (figure.ts's one shape: top line falling 2 then 2 more, three curves back to the start; wherever it
  // sits, whichever side it leans) opened into a full D, the top nearly level, the tongue under the teeth; the eyes stay open,
  // unlike figure.ts's own laugh. The grin and its clip are drawn apart in the turned head, so each is opened where it is.)
  // (under a hood the face opening ends above the chin: the open laugh (`cheer`) is this D a little less deep, with a shorter
  // row of teeth, so the cloth never cuts it to a clenched row of teeth; the same dark of the mouth and tongue as his)
  if (m === 'laugh' || (hood && m === 'cheer')) {
    const n = String.raw`(-?[\d.]+)`, r = (v: number) => Math.round(v * 100) / 100, H = hood ? 16.5 : 19;
    return h.replace(new RegExp(`M${n},${n} Q${n},${n} ${n},${n} Q${n},${n} ${n},${n} Q${n},${n} ${n},${n} Z`, 'g'), (all, l, y0, mx, y1, rr, y2, ...q) => {
      const L = +l, y = +y0, X = +mx, R = +rr;
      if (Math.abs(+y1 - (y - 2)) > 0.01 || Math.abs(+y2 - (y - 4)) > 0.01 || +q[6] !== L || +q[7] !== y) return all;
      const sd = Math.sign(R - L) || 1;
      return `M${L},${y} Q${X},${r(y - 0.6)} ${R},${r(y - 1.5)} Q${r(R - sd)},${r(y + H)} ${r(X + 2 * sd)},${r(y + H)} Q${r(L + sd)},${r(y + H - 2)} ${L},${y} Z`;
    }).replace(/(<rect x="(-?[\d.]+)" y="(-?[\d.]+)" width="44" height=")([\d.]+)(" rx="3" fill="#fff"\/>)/g, (_, a, x, y, tall, b) =>
      `${a}${hood ? 10 : tall}${b}<ellipse cx="${r(+x + 24)}" cy="${r(+y + 12 + H)}" rx="${hood ? 11.5 : 11}" ry="${hood ? 6 : 7}" fill="#F15A5A"/>`);
  }
  // (calm: the smile made small and even, both corners at one height: figure.ts's leans to one side, which with the lids down
  // read smug at phone size. The plain line on any head, and inside a beard the small open smile, wherever it is drawn.)
  if (m === 'calm') {
    const n = String.raw`(-?[\d.]+)`, r = (v: number) => Math.round(v * 100) / 100;
    return h.replace(new RegExp(`(<path d=")M${n},${n} Q${n},${n} ${n},${n}(" fill="none" stroke="[^"]+" stroke-width="6" stroke-linecap="round")`, 'g'), (_, pre, a, b, _c, _d, e, f, post) => {
      const A = +a, E = +e, s = (E - A) / 34, mx = (A + E) / 2, y = (+b + +f) / 2;
      return `${pre}M${r(mx - 14 * s)},${r(y)} Q${r(mx)},${r(y + 12 * Math.abs(s))} ${r(mx + 14 * s)},${r(y)}${post}`;
    }).replace(new RegExp(`M${n},${n} Q${n},${n} ${n},${n} Q${n},${n} ${n},${n} Z`, 'g'), (all, l, y0, _mx, y1, rr, y2, _x3, y3, l2, y4) => {
      const L = +l, R = +rr;
      if (+l2 !== L || +y4 !== +y0 || Math.abs(R - L) < 24 || Math.abs(R - L) > 34 || +y2 >= +y0) return all;
      const y = (+y0 + +y2) / 2, X = (L + R) / 2;
      return `M${L},${r(y)} Q${r(X)},${r(+y1 + 1)} ${R},${r(y)} Q${r(X)},${r(+y3 - 1)} ${L},${r(y)} Z`;
    });
  }
  // (the kit's finish draws these (suitFace). Seen through a hood the head is figure.ts's own, whose grin shows a row of teeth over
  // the dark of the mouth, which read as clenched: there they are drawn as his, all teeth (`grin`), or all teeth with the line
  // between the rows (`grit`).)
  if (m === 'grit' || m === 'grin') return !hood ? h : h.replace(/(<rect x="(-?[\d.]+)" y="(-?[\d.]+)" width="44" height=")[\d.]+(" rx="3" fill="#fff"\/>)/g, (_, a, x, y, b) =>
    `${a}30${b}` + (m === 'grit' ? `<path d="M${+x - 14},${+y + 12} L${+x + 58},${+y + 11}" fill="none" stroke="#B9BCC8" stroke-width="2.4"/>` : ''));
  if (m === 'sob') return h.replace(/M-6\.9,[\d.]+ Q5,[\d.]+ 16\.9,[\d.]+/g, 'M-8,45 Q-3,37.5 4,40.5 Q11,43.5 17,42');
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

/** The head `h` (figure.ts, turned `deg`) under the costumes' light: the same skin, beard and nose, each with its lit edge
 *  and its one hard shade. All of that is laid under his eyes: they stay clear. `hood`: seen through a hood's opening. */
export function dayFace(h: string, f: Fig, deg: number, act: DayActing = {}, hood = false): string {
  // (no star in anyone's eyes (excited's sparkle, figure.ts star4): the eye keeps its two round catch lights)
  const [skin, shade] = COSTUME_KIT.skin[f.skin]; h = noStars(mouthed(h, act.mouth, hood));
  // (the turned head: its near side, its far side, and the beard over both)
  const all = [...h.slice(0, Math.max(0, h.indexOf('class="fg-eyes'))).matchAll(/<path d="([^"]+)" fill="(#\w{6})"\/>/g)], sides = all.filter((q) => q[2] === skin), face = sides[sides.length - 1], top = all[all.length - 1];
  if (!face) return h;
  // (only a bearded face has a beard: on a boy the last shape before the eyes is the hair at his temple)
  const beard = f.beard && top.index > face.index ? top : null, a = beard ? beard.index : face.index + face[0].length, from = a + (beard ? beard[0].length : 0), ny = +(/<rect x="-10" y="([\d.]+)"/.exec(h)?.[1] ?? 13), nx = 9 + +(/translate\((-?[\d.]+) [\d.]+\) scale\([\d.]+ 1\) translate\(0 -[\d.]+\)">(?:<g transform="matrix\([^)]*\)">)?<g data-p="n"/.exec(h)?.[1] ?? -28.6), whole = sides.map((q) => q[1]).join('');
  const side = curve([[60, -70], [28, -34], [20.5, -14], [21.5, 1], [19, 11], [12, 18], [2, 22], [0, 40], [70, 40]], true), nose = poly(oval(nx, ny + 11, 6.4, 7.6, 40));
  const lit = fill(whole, '#FFC9AC') + fill(shift(whole, 3.4, 2.4), skin) + fill(side, shade), cheek = inside(whole, lit + fill(nose, shade));
  const dark = curve([[70, -90], [30, -72], [38, -40], [38, -14], [27, 6], [22, 22], [13, 35], [1, 43.5], [-14, 47.5], [-34, 50], [0, 80], [70, 60]], true);
  const hairs = beard ? inside(beard[1], fill(beard[1], '#5C4334') + fill(shift(beard[1], 1.2, 2.2), beard[2]) + fill(dark, '#231510')) : '';
  // (the cheeks' round blush takes the skin's own shade; a round nose keeps its colour, under the light it is no darker)
  // (the light is laid over the whole skin, and under the cap the hair lies on that skin: what was drawn over the skin
  // before the light (the hair at the back and at the temples, the cap's lower edge) comes again on top of it, so the hair
  // is the same at every angle and never lit away. Their clips are already in the picture; only the drawn shapes repeat.)
  const head = sides[0], over = (from0: number, to: number) => from0 < to ? h.slice(from0, to).replace(/<clipPath[\s\S]*?<\/clipPath>/g, '').replace(new RegExp(`<path d="[^"]+" fill="${skin}"\\/>`, 'g'), '') : '';
  const again = head === face ? '' : over(head.index + head[0].length, face.index) + over(face.index + face[0].length, a);
  let after = h.slice(from).replace(/<circle [^>]*r="12" fill="#\w{6}"\/>/g, (c) => c.replace(/fill="[^"]*"/, `fill="${shade}"`));
  if (beard) {
    const own = [...after.slice(after.lastIndexOf('data-p="m"')).matchAll(/<path d="([^"]+)" fill="#3A2A22"\/>/g)].map((q) => q[1]);
    after = after.replace(/<\/g><\/g>$/, `${own.map((d) => inside(d, fill(d, HAIR) + fill(dark, '#231510'))).join('')}</g></g>`);
  }
  if (act.lids) {
    const { l, r, arch = 0, shut = false } = act.lids, E = [...after.matchAll(/translate\((-?[\d.]+) -?[\d.]+\) scale\(([\d.]+) 1\) translate\((-?[\d.]+) -?[\d.]+\)"><g class="fg-eyes/g)];
    const L = ([-1, 1] as const).flatMap((d) => { const e = E.find((q) => Math.sign(+q[3]) === -d); return e ? [lidOf(d, (x) => +e[1] + +e[2] * (x + +e[3]), d < 0 ? l : r, arch, shut)] : []; });
    const art = inside(whole, L.map((q) => inside(q.skin, lit) + fill(q.fold, '#C9684A') + fill(q.edge, LASH)).join('')), nose = after.lastIndexOf('<g transform="translate(', after.indexOf('data-p="n"'));
    after = after.slice(0, nose).replace(/<path d="M-?4\.83,-12\.81[^"]*" fill="#22160F"\/>/g, '') + art + after.slice(nose);
  }
  // (her round nose was the colour of her lips and closed lids, and with the eyes shut it stood out as a red ball: closer to
  // her skin, the shade line under it kept)
  if (f.body === 1) { const [fe, , sk] = [COSTUME_KIT.feat[f.skin], 0, COSTUME_KIT.skin[f.skin][1]], mixC = (x: string, y: string, t: number) => `#${[1, 3, 5].map((i) => Math.round(parseInt(x.slice(i, i + 2), 16) * (1 - t) + parseInt(y.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('')}`;
    after = after.replace(/(<g data-p="n">(?:<g [^>]*>)?<rect [^>]*fill=")(#\w{6})"/, (all, pre, c) => (c.toUpperCase() === fe.toUpperCase() ? `${pre}${mixC(fe, sk, 0.7)}"` : all)); }
  return h.slice(0, a) + cheek + again + hairs + after;
}
