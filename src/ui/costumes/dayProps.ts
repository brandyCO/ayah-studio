// Props for the everyday moments, drawn the costume way (turned solids, a line round them, one shade, the light from the
// top left) so they stand beside the character as one picture. Each takes his view and where it stands on his floor
// (standing body space: the floor is y 216).
import { Lathe, View, fill, line, mass, oval, poly, type P2, type P3, type Tone } from '../costume3d';
import { lit, turned } from './kit/stuff';

export const WOOD: Tone = { c: '#E3944C', sh: '#8C3A1E', op: 0.5, hi: '#FFC98C', back: '#BC6C3C', ink: '#5A2412' };
export const GOLD: Tone = { c: '#FFC83D', sh: '#B0601A', op: 0.5, hi: '#FFF1A8', back: '#E29A30', ink: '#6A3410' };
export const RED: Tone = { c: '#EE4F4A', sh: '#8E1A3A', op: 0.5, hi: '#FF9C8C', back: '#C43A48', ink: '#5C1026' };
export const PAD: Tone = { c: '#5E2C3C', sh: '#2A0E18', op: 0.5, hi: '#8A4A5C', ink: '#1E0812' };

/** Rows of a turned part moved to a place: [y, rx, rz] (y down from its own top). */
const at = (rows: [number, number, number][], [x, y, z]: P3, k: number) => new Lathe(rows.map(([r, a, b]) => [y + r * k, a * k, b * k, x, z]));
/** The way round a turned part that faces the viewer most at a height (degrees round its axis). */
function facing(L: Lathe, y: number, v: View): number { let best = 0, f = -2; for (let t = -180; t < 180; t += 3) { const q = L.face(t, y, v); if (q > f) { f = q; best = t; } } return best; }

/** The big lesson stamp: a wooden knob on a turned neck, a gold collar, a red drum with the lesson's check on it and a
 *  dark rubber pad. `foot`: the middle of its pad on the floor; `k`: its size (1 = about his height). `lift`: how high
 *  it stands off the floor (bouncing). The seal it prints: `seal()`. */
export function stamp(v: View, foot: P3, k = 1, lift = 0): string {
  const o: P3 = [foot[0], foot[1] - 250 * k - lift, foot[2]];
  const knob = at([[0, 0, 0], [4, 17, 17], [14, 29, 29], [34, 35, 35], [54, 30, 30], [66, 18, 18]], o, k);
  const neck = at([[62, 17, 17], [84, 14.5, 14.5], [104, 18, 18], [118, 26, 26]], o, k);
  const collar = at([[114, 40, 40], [118, 50, 50], [130, 54, 54], [138, 52, 52]], o, k);
  const drum = at([[134, 70, 70], [139, 79, 79], [146, 81, 81], [226, 81, 81], [232, 78, 78]], o, k);
  const pad = at([[228, 80, 80], [234, 85, 85], [248, 85, 85], [250, 82, 82]], o, k);
  const part = (L: Lathe, T: Tone, kind: 'wood' | 'metal' | 'leather', over = '') => mass([L.outline(v)], T, { ...lit(turned(L, v, 0.36), kind, T, { k: 0.85 }), over });
  // (the check on the drum: a gold disc and a white tick, turned towards the viewer a little round to its lit side)
  const y = o[1] + 186 * k, th = facing(drum, y, v) - 18;
  const disc = drum.decal(th, y, oval(0, 0, 30 * k, 30 * k, 40), v), tick = drum.line([[th - 14, y + 1 * k], [th - 4, y + 11 * k], [th + 16, y - 11 * k]].map(([t, q]) => [t, q] as P2), v);
  const mark = fill(disc, GOLD.c) + line(disc, GOLD.ink!, 2.2) + line(tick, '#FFFFFF', 7.5 * k, ' stroke-linecap="round" stroke-linejoin="round"');
  const bands = line(drum.ring(() => o[1] + 146 * k, v), RED.hi!, 2.4, ' stroke-opacity=".7"') + line(drum.ring(() => o[1] + 224 * k, v), RED.sh, 2.2, ' stroke-opacity=".45"');
  return mass([pad.outline(v)], PAD, { dx: -5 * k, dy: -3 * k }) + part(drum, RED, 'wood', mark + bands) + part(collar, GOLD, 'metal') + part(neck, WOOD, 'wood') + part(knob, WOOD, 'wood');
}

/** A soft shadow on the floor under something (flat, darker than the ground). */
export function floorShade(v: View, foot: P3, rx: number, rz: number, colour: string, op = 0.35): string {
  const pts: P2[] = []; for (let i = 0; i < 48; i++) { const t = (i / 48) * Math.PI * 2, p: P3 = [foot[0] + rx * Math.cos(t), foot[1], foot[2] + rz * Math.sin(t)]; pts.push([v.x(p), foot[1] + v.z(p) * 0.18]); }
  return fill(poly(pts), colour, ` fill-opacity="${op}"`);
}

// ---------- day 7: the power-up drawn round him (his seven days and the wind they raise; no flame, no light to bow to)
const G = { c: '#FFC83D', d: '#F29A12', pale: '#FFF0A8', ink: '#8A4B08', core: '#FFFBEA' };
const f1 = (x: number) => Math.round(x * 10) / 10;
/** One of his seven days: a gold coin with its check, a darker rim below (the 3D edge) and a glint. */
export function dayCoin(x: number, y: number, r: number, o: { op?: number; tilt?: number } = {}): string {
  const k = o.tilt ?? 1, op = o.op ?? 1;
  return `<g opacity="${op}"><ellipse cx="${f1(x)}" cy="${f1(y + r * 0.16)}" rx="${f1(r * k)}" ry="${f1(r)}" fill="${G.d}" stroke="${G.ink}" stroke-width="${f1(r * 0.13)}"/>`
    + `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(r * k)}" ry="${f1(r)}" fill="${G.c}" stroke="${G.ink}" stroke-width="${f1(r * 0.13)}"/>`
    + `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(r * 0.72 * k)}" ry="${f1(r * 0.72)}" fill="none" stroke="${G.d}" stroke-width="${f1(r * 0.09)}" opacity=".55"/>`
    + `<path d="M${f1(x - r * 0.34 * k)},${f1(y + r * 0.02)}L${f1(x - r * 0.08 * k)},${f1(y + r * 0.28)}L${f1(x + r * 0.38 * k)},${f1(y - r * 0.26)}" fill="none" stroke="#FFFFFF" stroke-width="${f1(r * 0.2)}" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<path d="M${f1(x - r * 0.62 * k)},${f1(y - r * 0.3)}Q${f1(x - r * 0.5 * k)},${f1(y - r * 0.62)} ${f1(x - r * 0.18 * k)},${f1(y - r * 0.7)}" fill="none" stroke="#FFFFFF" stroke-width="${f1(r * 0.12)}" stroke-linecap="round" opacity=".85"/></g>`;
}
/** A coin's streak behind it: wide at its tail, gone at the coin. */
export function streak(x0: number, y0: number, x1: number, y1: number, w: number, op = 0.8): string {
  const l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l, ny = (x1 - x0) / l;
  return `<path d="M${f1(x0 + nx * w)},${f1(y0 + ny * w)}Q${f1((x0 + x1) / 2 + nx * w * 0.7)},${f1((y0 + y1) / 2 + ny * w * 0.7)} ${f1(x1)},${f1(y1)}Q${f1((x0 + x1) / 2 - nx * w * 0.7)},${f1((y0 + y1) / 2 - ny * w * 0.7)} ${f1(x0 - nx * w)},${f1(y0 - ny * w)}Q${f1(x0 - (x1 - x0) / l * w)},${f1(y0 - (y1 - y0) / l * w)} ${f1(x0 + nx * w)},${f1(y0 + ny * w)}Z" fill="${G.pale}" opacity="${op}"/>`;
}
/** A small stone, rounded, lit from the top left, with two short lines under it when it is lifting. */
export function pebble(x: number, y: number, r: number, rot = 0, lift = false): string {
  const P: string[] = []; for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2, q = r * (0.82 + 0.18 * Math.sin(i * 2.3 + rot)); P.push(`${f1(x + Math.cos(a) * q * 1.15)},${f1(y + Math.sin(a) * q * 0.85)}`); }
  const lines = lift ? `<path d="M${f1(x - r * 0.4)},${f1(y + r * 1.3)}v${f1(r * 0.9)}M${f1(x + r * 0.35)},${f1(y + r * 1.5)}v${f1(r * 0.7)}" stroke="#8C7660" stroke-width="${f1(r * 0.22)}" stroke-linecap="round" opacity=".7"/>` : '';
  return `${lines}<path d="M${P.join('L')}Z" fill="#B8A089" stroke="#4A3A2A" stroke-width="${f1(r * 0.2)}" stroke-linejoin="round"/>`
    + `<path d="M${f1(x - r * 0.55)},${f1(y - r * 0.2)}Q${f1(x - r * 0.3)},${f1(y - r * 0.62)} ${f1(x + r * 0.3)},${f1(y - r * 0.55)}" fill="none" stroke="#DCCBB6" stroke-width="${f1(r * 0.26)}" stroke-linecap="round"/>`;
}
/** Short tremble lines beside something shaking (side -1 left, 1 right). */
export function shake(x: number, y: number, h: number, side: number, n = 2): string {
  let s = ''; for (let i = 0; i < n; i++) { const dx = side * i * h * 0.32; s += `<path d="M${f1(x + dx)},${f1(y - h / 2)}Q${f1(x + dx + side * h * 0.22)},${f1(y)} ${f1(x + dx)},${f1(y + h / 2)}" fill="none" stroke="#9AA6B8" stroke-width="${f1(h * 0.09)}" stroke-linecap="round"/>`; }
  return s;
}
/** A puff of dust: three soft round clouds. */
export function dust(x: number, y: number, s: number, op = 1): string {
  return `<g opacity="${op}">${[[-0.9, 0.1, 0.62], [0, -0.25, 0.85], [0.95, 0.12, 0.58]].map(([dx, dy, r]) => `<circle cx="${f1(x + dx * s)}" cy="${f1(y + dy * s)}" r="${f1(r * s)}" fill="#EFE6D8" stroke="#C9B9A2" stroke-width="${f1(s * 0.1)}"/>`).join('')}</g>`;
}
/** The rush of his seven days going up round him: a column of wind and light from the floor, rounded at the top, with streaks rising in it. */
export function updraft(x: number, floor: number, top: number, w: number): string {
  const b = floor, t = top, wb = w, wt = w * 0.78;
  const outer = `M${f1(x - wb)},${f1(b)}C${f1(x - wb * 0.96)},${f1(b - (b - t) * 0.5)} ${f1(x - wt)},${f1(t + wt * 0.9)} ${f1(x - wt * 0.7)},${f1(t + wt * 0.3)}Q${f1(x)},${f1(t - wt * 0.35)} ${f1(x + wt * 0.7)},${f1(t + wt * 0.3)}C${f1(x + wt)},${f1(t + wt * 0.9)} ${f1(x + wb * 0.96)},${f1(b - (b - t) * 0.5)} ${f1(x + wb)},${f1(b)}Z`;
  const inner = `M${f1(x - wb * 0.62)},${f1(b)}C${f1(x - wb * 0.6)},${f1(b - (b - t) * 0.5)} ${f1(x - wt * 0.58)},${f1(t + wt * 1.1)} ${f1(x - wt * 0.4)},${f1(t + wt * 0.6)}Q${f1(x)},${f1(t + wt * 0.15)} ${f1(x + wt * 0.4)},${f1(t + wt * 0.6)}C${f1(x + wt * 0.58)},${f1(t + wt * 1.1)} ${f1(x + wb * 0.6)},${f1(b - (b - t) * 0.5)} ${f1(x + wb * 0.62)},${f1(b)}Z`;
  const rays = [[-0.82, 0.62, 0.36], [-0.5, 0.2, 0.55], [0.46, 0.3, 0.48], [0.8, 0.55, 0.32], [-0.15, 0.08, 0.3], [0.18, 0.5, 0.26]].map(([u, v0, len]) => { const X = x + u * wb * (1 - v0 * 0.2), y0 = t + (b - t) * v0, y1 = y0 + (b - t) * len; return `<path d="M${f1(X)},${f1(y0)}L${f1(X)},${f1(y1)}" stroke="#FFFFFF" stroke-width="${f1(w * 0.07)}" stroke-linecap="round" opacity=".9"/>`; }).join('');
  return `<path d="${outer}" fill="${G.c}" stroke="${G.d}" stroke-width="5" opacity=".95"/><path d="${inner}" fill="${G.pale}"/>${rays}`;
}
/** A ribbon of wind wrapping round the column: a long tapered curve. */
export function windRibbon(x: number, y0: number, y1: number, w: number, turn: number, op = 1): string {
  const P: [number, number][] = []; for (let i = 0; i <= 24; i++) { const t = i / 24, a = turn * (t * Math.PI * 1.2 - 0.3); P.push([x + Math.sin(a) * w * (0.75 + 0.35 * t), y0 + (y1 - y0) * t]); }
  const W = (t: number) => 2 + 7 * Math.sin(Math.PI * t) ** 0.8, A: string[] = [], B: string[] = [];
  P.forEach(([px, py], i) => { const q = P[Math.min(24, i + 1)], p0 = P[Math.max(0, i - 1)], dx = q[0] - p0[0], dy = q[1] - p0[1], l = Math.hypot(dx, dy) || 1, ww = W(i / 24); A.push(`${f1(px - dy / l * ww)},${f1(py + dx / l * ww)}`); B.unshift(`${f1(px + dy / l * ww)},${f1(py - dx / l * ww)}`); });
  return `<path d="M${A.join('L')}L${B.join('L')}Z" fill="#FFFFFF" stroke="${G.d}" stroke-width="2.4" stroke-linejoin="round" opacity="${op}"/>`;
}
/** A ring thrown out along the floor. */
export function floorRing(x: number, y: number, rx: number, ry: number, op = 1): string {
  return `<g opacity="${op}"><ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="none" stroke="${G.d}" stroke-width="9"/><ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="none" stroke="${G.c}" stroke-width="5"/></g>`;
}
/** A soft gold glow (his own hands, his chest as the days reach him). */
export function warmth(id: string, x: number, y: number, r: number, op = 0.9): string {
  return `<defs><radialGradient id="${id}"><stop offset="0" stop-color="${G.core}" stop-opacity="${op}"/><stop offset=".45" stop-color="${G.c}" stop-opacity="${op * 0.55}"/><stop offset="1" stop-color="${G.c}" stop-opacity="0"/></radialGradient></defs><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="url(#${id})"/>`;
}
/** A little glint: a dot and two short strokes. */
export function glint(x: number, y: number, s: number, c = '#FFFFFF'): string {
  return `<path d="M${f1(x - s)},${f1(y)}H${f1(x + s)}M${f1(x)},${f1(y - s)}V${f1(y + s)}" stroke="${c}" stroke-width="${f1(s * 0.34)}" stroke-linecap="round"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(s * 0.28)}" fill="${c}"/>`;
}
/** The big 7: chunky, rounded, gold with its darker 3D edge below (the streak's own number, like Monaya's streak count). */
export function bigSeven(x: number, y: number, h: number): string {
  const k = h / 100, P = (pts: number[][]) => pts.map(([a, b], i) => `${i ? 'L' : 'M'}${f1(x + a * k)},${f1(y + b * k)}`).join('') + 'Z';
  const shape = P([[-34, -50], [36, -50], [36, -34], [2, 50], [-20, 50], [12, -30], [-34, -30]]);
  return `<path d="${shape}" transform="translate(0 ${f1(7 * k)})" fill="${G.d}" stroke="${G.ink}" stroke-width="${f1(13 * k)}" stroke-linejoin="round"/>`
    + `<path d="${shape}" fill="${G.c}" stroke="${G.ink}" stroke-width="${f1(13 * k)}" stroke-linejoin="round"/>`
    + `<path d="${shape}" fill="${G.c}" stroke="${G.c}" stroke-width="${f1(5 * k)}" stroke-linejoin="round"/>`
    + `<path d="M${f1(x - 26 * k)},${f1(y - 41 * k)}H${f1(x + 22 * k)}" stroke="${G.pale}" stroke-width="${f1(6 * k)}" stroke-linecap="round"/>`;
}
/** A puff of grey smoke curling up: the power nearly going out. */
export function fizzle(x: number, y: number, s: number): string {
  return `<path d="M${f1(x)},${f1(y)}c${f1(-s * 0.5)},${f1(-s * 0.4)} ${f1(s * 0.4)},${f1(-s * 0.9)} ${f1(-s * 0.1)},${f1(-s * 1.4)}c${f1(-s * 0.4)},${f1(-s * 0.5)} ${f1(s * 0.5)},${f1(-s * 0.8)} ${f1(s * 0.1)},${f1(-s * 1.3)}" fill="none" stroke="#B9C0CC" stroke-width="${f1(s * 0.3)}" stroke-linecap="round"/>`
    + `<circle cx="${f1(x - s * 0.05)}" cy="${f1(y - s * 2.9)}" r="${f1(s * 0.32)}" fill="#D6DBE3" stroke="#B9C0CC" stroke-width="${f1(s * 0.08)}"/>`;
}

/** A sharp sweep of wind and light up from the floor (the burst): a crescent from its foot (x0, y0) to its point (x1, y1), bulging out
 * to one side (`side` 1 right, -1 left) by `bulge`, `w` wide at the foot. One flat gold shape with a pale core along its inner edge and a
 * deeper gold along the outer one: no outline, no glow, nothing like a flame (its point is a blade's, it never flickers into tongues). */
export function swoosh(x0: number, y0: number, x1: number, y1: number, bulge: number, w: number, side: 1 | -1, o: { op?: number; core?: number; curl?: number } = {}): string {
  // (a splash, not a flame: it leans out and its point curls back in a little, like the crest of a wave of wind)
  const mx = x0 + (x1 - x0) * 0.42 + side * bulge, my = y0 + (y1 - y0) * 0.55, cu = o.curl ?? 0.12, P = (x: number, y: number) => `${f1(x)},${f1(y)}`;
  const tx = x1 - side * Math.abs(x1 - x0) * cu, ty = y1 + Math.abs(y1 - y0) * cu * 0.6;
  const crescent = (a: number, b: number, k: number) => {
    const fo = x0 + (side * w) / 2 * a, fi = x0 - (side * w) / 2 * b;
    return `M${P(fo, y0)}C${P(fo + side * w * 0.6 * k, y0 - (y0 - my) * 0.6)} ${P(mx + side * w * 0.7 * k, my)} ${P(x1, y1)}Q${P(tx, ty + w * 0.08)} ${P(tx - side * w * 0.12 * k, ty + w * 0.3 * k)}`
      + `C${P(mx - side * w * 0.15 * k, my + w * 0.35 * k)} ${P(fi - side * w * 0.1, y0 - (y0 - my) * 0.5)} ${P(fi, y0 - w * 0.05)}Z`;
  };
  const op = o.op ?? 1, core = o.core ?? 1;
  return `<g opacity="${op}"><path d="${crescent(1, 1, 1)}" fill="${G.c}"/><path d="${crescent(1, -0.25, 0.5)}" fill="#F2AE22" fill-opacity=".7"/>`
    + `<path d="${crescent(-0.3, 0.9, 0.3)}" fill="${G.pale}" fill-opacity="${f1(0.95 * core)}"/></g>`;
}
/** Dust thrown flat across the floor by the burst: short sharp wedges out from under him (no ring, nothing round). */
export function floorBurst(x: number, y: number, rx: number, ry: number, op = 1): string {
  let d = '';
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (0.06 + (0.88 * i) / 8), c = Math.cos(a), s = Math.sin(a), r0 = 0.45, r1 = i % 2 ? 0.82 : 1, sp = 0.07;
    const pt = (r: number, da: number) => `${f1(x + Math.cos(a + da) * rx * r)},${f1(y + Math.sin(a + da) * ry * r * (s > 0 ? 0.6 : 1))}`;
    d += `M${pt(r0, -sp)}L${pt(r1, 0)}L${pt(r0, sp)}Z`; void c;
  }
  return `<path d="${d}" fill="#D7DCE4" opacity="${op}"/><ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx * 0.5)}" ry="${f1(ry * 0.42)}" fill="#E4E8EE" opacity="${op}"/>`;
}
/** One day of the seven: a small rounded tile with its number, grey while it waits, gold once it is lit (`lit` 0 to 1 fades it in). */
export function dayTile(x: number, y: number, day: number, lit: number, s = 1, rot = 0): string {
  const w = 26 * s, h = 28 * s, r = 8 * s, L = Math.max(0, Math.min(1, lit)), mixC = (a: string, b: string) => `#${[0, 2, 4].map((i) => Math.round(parseInt(a.slice(1 + i, 3 + i), 16) * (1 - L) + parseInt(b.slice(1 + i, 3 + i), 16) * L).toString(16).padStart(2, '0')).join('')}`;
  const face = mixC('#D3D9E4', G.c), edge = mixC('#AEB6C4', G.d), num = mixC('#8F97A6', '#FFFFFF');
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)})"><rect x="${f1(-w / 2)}" y="${f1(-h / 2 + 3 * s)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(r)}" fill="${edge}"/>`
    + `<rect x="${f1(-w / 2)}" y="${f1(-h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(r)}" fill="${face}"/>`
    + (L > 0.5 ? `<rect x="${f1(-w / 2 + 4 * s)}" y="${f1(-h / 2 + 3 * s)}" width="${f1(w * 0.32)}" height="${f1(4 * s)}" rx="${f1(2 * s)}" fill="#FFF6CC" fill-opacity=".9"/>` : '')
    + `<text x="0" y="${f1(7 * s)}" text-anchor="middle" font-family="Nunito, Arial Rounded MT Bold, sans-serif" font-weight="900" font-size="${f1(19 * s)}" fill="${num}">${day}</text></g>`;
}
/** The power going out: a small gold wisp that rises a little and wilts over, ending in a soft grey puff (the "pfft" of the fizzle). */
export function pfft(x: number, y: number, s: number, side: 1 | -1 = 1): string {
  const P = (a: number, b: number) => `${f1(x + side * a * s)},${f1(y + b * s)}`;
  const wisp = `M${P(-0.25, 0)}C${P(-0.35, -1.1)} ${P(0.2, -1.9)} ${P(0.95, -1.75)}C${P(1.35, -1.65)} ${P(1.45, -1.25)} ${P(1.3, -0.95)}C${P(1.1, -1.3)} ${P(0.5, -1.5)} ${P(0.25, -0.95)}C${P(0.12, -0.6)} ${P(0.2, -0.25)} ${P(0.25, 0)}Z`;
  const puff = [[1.45, -0.7, 0.36], [1.85, -0.95, 0.3], [1.75, -0.42, 0.26], [2.1, -0.6, 0.2]].map(([a, b, r]) => `<circle cx="${f1(x + side * a * s)}" cy="${f1(y + b * s)}" r="${f1(r * s)}" fill="#DADFE7" stroke="#B4BCC8" stroke-width="${f1(s * 0.06)}"/>`).join('');
  return `<path d="${wisp}" fill="${G.c}"/><path d="${wisp}" fill="${G.pale}" fill-opacity=".6" transform="translate(${f1(-side * s * 0.08)} ${f1(s * 0.06)}) scale(1)"/>${puff}`;
}
/** A drop of sweat flying off (his effort, or his worry). */
export function sweat(x: number, y: number, s: number, rot = 0): string {
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)}) scale(${f1(s)})"><path d="M0,-9C3,-4 6,0 6,4A6,6 0 0 1 -6,4C-6,0 -3,-4 0,-9Z" fill="#8FD3FF" stroke="#3F8FD6" stroke-width="1.6"/><path d="M-2.4,1.5a2,3 0 0 1 1.6,-3" fill="none" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round"/></g>`;
}

/** A broad ribbon of wind turning up round him from the floor (a tight spiral, wider as it rises): `part` 'back' gives the turns
 *  behind him, 'front' those in front, so he stands inside it. Its place at t (0 floor .. 1 top) is `spiralAt`, for what it sweeps up. */
export interface Spiral { cx: number; floor: number; top: number; r0: number; r1: number; turns: number; phase: number; w: number; tilt?: number }
export function spiralAt(s: Spiral, t: number): { x: number; y: number; z: number } {
  const th = s.phase + Math.PI * 2 * s.turns * t, r = s.r0 + (s.r1 - s.r0) * t ** 0.8, y = s.floor - (s.floor - s.top) * t;
  return { x: s.cx + r * Math.sin(th), y: y + r * (s.tilt ?? 0.2) * Math.cos(th), z: Math.cos(th) };
}
export function spiral(s: Spiral, part: 'back' | 'front', o: { op?: number; from?: number; to?: number } = {}): string {
  const N = 140, a = o.from ?? 0, b = o.to ?? 1, pts = Array.from({ length: N + 1 }, (_, i) => { const t = a + ((b - a) * i) / N; return { t, ...spiralAt(s, t) }; });
  const W = (t: number) => s.w * (0.25 + 0.75 * Math.sin(Math.PI * Math.min(1, Math.max(0, (t - a) / (b - a)))) ** 0.55);
  const runs: (typeof pts)[] = []; let cur: typeof pts = [];
  pts.forEach((p, i) => { const f = p.z > 0; if (cur.length && (cur[cur.length - 1].z > 0) !== f) { cur.push(p); runs.push(cur); cur = [pts[i - 1]]; } cur.push(p); });
  if (cur.length > 1) runs.push(cur);
  const band = (r: typeof pts, k0: number, k1: number) => { const up = r.map((p) => `${f1(p.x)},${f1(p.y - W(p.t) * k0)}`), dn = r.map((p) => `${f1(p.x)},${f1(p.y + W(p.t) * k1)}`).reverse(); return `M${up.join('L')}L${dn.join('L')}Z`; };
  let svg = '';
  for (const r of runs) {
    const front = r[Math.floor(r.length / 2)].z > 0;
    if ((part === 'front') !== front) continue;
    svg += front ? `<path d="${band(r, 0.5, 0.5)}" fill="${G.c}"/><path d="${band(r, -0.18, 0.5)}" fill="#F2AE22" fill-opacity=".55"/><path d="${band(r, 0.38, -0.05)}" fill="${G.pale}" fill-opacity=".9"/>`
      : `<path d="${band(r, 0.5, 0.5)}" fill="#EFA51E"/><path d="${band(r, 0.5, -0.1)}" fill="#F7C43E" fill-opacity=".6"/>`;
  }
  return `<g opacity="${o.op ?? 1}">${svg}</g>`;
}
/** A flat ring racing out along the floor (the shock of the burst): thick in front, thin and broken behind. */
export function groundRing(cx: number, y: number, rx: number, ry: number, w: number, op = 1): string {
  const arc = (a0: number, a1: number, t: number) => {
    const n = 48, o: string[] = [], i: string[] = [];
    for (let j = 0; j <= n; j++) { const a = a0 + ((a1 - a0) * j) / n, c = Math.cos(a), s = Math.sin(a), th = t * (0.35 + 0.65 * Math.max(0, s)) * Math.sin(Math.PI * j / n) ** 0.4;
      o.push(`${f1(cx + c * (rx + th))},${f1(y + s * (ry + th * 0.5))}`); i.push(`${f1(cx + c * (rx - th))},${f1(y + s * (ry - th * 0.5))}`); }
    return `M${o.join('L')}L${i.reverse().join('L')}Z`;
  };
  return `<g opacity="${op}"><path d="${arc(0.02, Math.PI - 0.02, w)}" fill="${G.c}"/><path d="${arc(0.3, Math.PI - 0.3, w * 0.4)}" fill="${G.pale}"/>`
    + `<path d="${arc(Math.PI + 0.15, Math.PI * 1.42, w * 0.45)}" fill="${G.c}" fill-opacity=".75"/><path d="${arc(Math.PI * 1.58, Math.PI * 2 - 0.15, w * 0.45)}" fill="${G.c}" fill-opacity=".75"/></g>`;
}
/** Three short curved streaks behind something flying (dir = the way it came from, radians; bend = how it curves). */
export function trail(x: number, y: number, dir: number, len: number, bend = 0.5, op = 0.85): string {
  let s = '';
  for (const [o, l, w] of [[-9, 1, 3.2], [0, 1.25, 4], [9, 0.85, 3]] as const) {
    const ox = x + Math.cos(dir + Math.PI / 2) * o, oy = y + Math.sin(dir + Math.PI / 2) * o, L = len * l;
    const ex = ox + Math.cos(dir) * L, ey = oy + Math.sin(dir) * L, cx = ox + Math.cos(dir + bend) * L * 0.55, cy = oy + Math.sin(dir + bend) * L * 0.55;
    s += `<path d="M${f1(ox)},${f1(oy)}Q${f1(cx)},${f1(cy)} ${f1(ex)},${f1(ey)}" fill="none" stroke="${G.c}" stroke-width="${f1(w)}" stroke-linecap="round" opacity="${op}"/>`;
  }
  return s;
}
/** A tiny spark popping off a fingertip: a small burst of four short rays and three crumbs (never a star shape). */
export function pop(x: number, y: number, s: number): string {
  let r = `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(s * 0.45)}" fill="${G.pale}" stroke="${G.c}" stroke-width="${f1(s * 0.18)}"/>`;
  for (const a of [-2.4, -1.5, -0.6, 0.4]) r += `<path d="M${f1(x + Math.cos(a) * s * 0.8)},${f1(y + Math.sin(a) * s * 0.8)}L${f1(x + Math.cos(a) * s * 1.7)},${f1(y + Math.sin(a) * s * 1.7)}" stroke="${G.d}" stroke-width="${f1(s * 0.22)}" stroke-linecap="round"/>`;
  for (const [a, d, c] of [[-1.9, 2.3, 0.2], [-0.9, 2.1, 0.16], [0.9, 1.6, 0.14]]) r += `<circle cx="${f1(x + Math.cos(a) * s * d)}" cy="${f1(y + Math.sin(a) * s * d)}" r="${f1(s * c)}" fill="${G.c}"/>`;
  return r;
}
