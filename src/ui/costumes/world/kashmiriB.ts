// The Kashmiri pheran, round 2 (25 Dec), "The little snow heap". A tall straight bell of brick-red wool to the ankles, a
// wide gold tilla yoke at the neck and two big buta, a karakul cap. The warmth is his kangri, a little wicker firepot
// that stands on the snow beside him, and the warm ring it makes round his boots.
// Story: a small heap of snow on four tiny feet shuffles up, shivering, and sits closer and closer to the ring; it sags
// and shrinks; he finds his boots wet and thinks he has melted it, and pats snow back on in horror; two ears pop out: a
// lamb, which shakes itself clean, all over him. Now he is the snow heap, only his eyes and cap showing; the lamb sits
// warm against his boots, and the snow keeps falling on it.
import { Egg, Lathe, View, curve, fill, line, mass, oval, poly, shift, soften, type P2, type P3, type Tone } from '../../costume3d';
import { headShade } from '../common';
import { bareDeep, bareFace, clothCuff } from '../kit/parts';
import { cuffLine, inkArm } from '../kit/stuff';
import { COSTUME_KIT } from '../../figure';
import { mat, type V3 } from '../../rig/skeleton';
import { deepLathe, HEAD, type Costume, type Face, type Move, type Now, type Piece, type Pose } from '../kit/build';
import { grown, soft, turned, type Stance, type SuitPose } from '../kit/frame';

const WOOL: Tone = { c: '#C8402C', sh: '#6E1418', op: 0.5, hi: '#E8664A', ink: '#3E0A0C', inkW: 1.7 } as Tone;
const TILLA: Tone = { c: '#F6BE45', sh: '#9A5A12', op: 0.42, hi: '#FFE08A', ink: '#5A3008', inkW: 1.2 } as Tone, GOLD = '#FFD45E';
const SHIRT: Tone = { c: '#FBF3E6', sh: '#A89AB8', op: 0.34, ink: '#4A3A5C', inkW: 1.5 } as Tone, LEATHER: Tone = { c: '#6A3A26', sh: '#2A1010', op: 0.5, ink: '#1E0A06', inkW: 1.5 } as Tone;
const KARAKUL: Tone = { c: '#5A4E62', sh: '#1E1626', op: 0.5, hi: '#857A8E', ink: '#140E1A', inkW: 1.5 } as Tone;
const SNOW: Tone = { c: '#FFFFFF', sh: '#9DB2DC', op: 0.55, hi: '#FFFFFF', ink: '#5A6E9E', inkW: 1.6 } as Tone;
const WOOLL: Tone = { c: '#F4E9D2', sh: '#B59A78', op: 0.5, ink: '#5A4632', inkW: 1.6 } as Tone, LFACE = '#3A2A26';
const n = (x: number) => Math.round(x * 100) / 100, SKIN_I = 2;
const HTONE: Tone = { c: COSTUME_KIT.skin[SKIN_I][0], sh: COSTUME_KIT.skin[SKIN_I][1], op: 0.95, ink: '#3A1A0C', inkW: 1.5 } as Tone;

/** The pheran: straight and easy from the shoulders, a tall bell to the ankles. */
const PHERAN = new Lathe([[48, 26, 24], [58, 40, 34], [72, 50, 42], [90, 56, 46], [110, 60, 49], [130, 64, 51], [150, 68, 53], [170, 73, 55], [190, 78, 57], [200, 77, 56]]);
const HEM = 196, DEG = 14;
/** Sitting: the same wool spread out over his knees into a low wide bell on the snow. */
const CROUCH = new Lathe([[48, 26, 24], [58, 40, 34], [72, 50, 42], [88, 56, 46], [104, 63, 51], [122, 74, 58], [140, 86, 65], [156, 96, 71], [168, 102, 74], [174, 100, 72]]);
const HEM_C = 170, CR = 30;
const hemAtC = (th: number) => HEM_C + 2 * Math.cos((th * Math.PI) / 180) + 2.4 * Math.cos((5 * th * Math.PI) / 180);
const hemAt = (th: number) => HEM + 2 * Math.cos((th * Math.PI) / 180) + 2 * Math.cos((5 * th * Math.PI) / 180);

const STANCE: Stance<SuitPose> = { deg: DEG, pose: {
  still: true, xp: 'happy', post: { hip: 3, chest: -4, hips: 0, shoulders: 0.04 },
  arms: [{ s: [-38, 84, 0], e: [-52, 120, -4], h: [-58, 152, 6] }, { s: [38, 84, 0], e: [53, 120, 6], h: [60, 152, 10] }],
  legs: [[[-16, 138, 0], [-16, 168, 6], [-16, 199, 10]], [[16, 138, 0], [17, 168, 4], [18, 199, 2]]], feet: [{ yaw: 14 }, { yaw: 6 }],
  head: { turn: 10, tilt: -2, gaze: [0, 0] },
} };

/** 1, settled: on his log, the cuffs meeting high at the chest, chin up, eyes shut; knees a little apart under the bell. */
const SETTLED: Pose = { a0: 58, b0: -34, u0: 30, f0: 27, w0: 0, a1: 122, b1: 214, u1: 30, f1: 27, w1: 0, s0: 4, s1: 4, roll: 0, bend: -3, bend2: -4, twist: 0, hy: -6, hr: 8, hp: 12, hh: 3, px: 0, py: 30, tall: 0.97, heel0: 0, heel1: 0, x0: -8, x1: 8, y0: 0, y1: 0, knee: 0, flare: 0 };
/** 2, closer: humming, he tips to one side, head tilted the other way. */
const CLOSER: Pose = { ...SETTLED, roll: 7, hr: -14, hy: 4, hp: 6, px: 4 };
/** 3, horror: up on one leg, the other knee jerked high, arms flung out in a T, eyes on the puddle at his feet. */
const HORROR: Pose = { a0: 188, b0: 204, u0: 40, f0: 34, w0: -10, a1: -8, b1: -24, u1: 40, f1: 34, w1: 10, s0: -8, s1: -8, roll: 5, bend: -2, bend2: -6, twist: -6, hy: -40, hr: -10, hp: -14, hh: -2, px: 6, py: -14, tall: 1.05, heel0: 0, heel1: 10, x0: -2, x1: 8, y0: -64, y1: 0, knee: 1, flare: 0.5 };
/** 4, rescue: down in the snow beside the little mound, back upright, face to it, both hands patting at his side. */
const RESCUE: Pose = { a0: 204, b0: 146, u0: 48, f0: 44, w0: -20, a1: 170, b1: 160, u1: 66, f1: 60, w1: -20, s0: -2, s1: -6, roll: -4, bend: -2, bend2: -2, twist: -22, hy: -34, hr: -6, hp: 10, hh: 0, px: -30, py: 32, tall: 1, heel0: 0, heel1: 0, x0: -10, x1: 12, y0: 0, y1: 0, knee: 0, flare: 0 };
/** 5, the snow heap: settled again, buried. */
const HEAPED: Pose = { ...SETTLED, hy: -18, hr: 0, hp: 4, roll: 0 };

const LOOP = 6.4, KO = 0.02;
/** The five stills sit at whole seconds 1..5; each pose holds from half a second before. */
const stageAt = (t: number) => (t < 1.5 || t >= 5.6 ? 1 : Math.min(5, Math.floor(t + 0.5)));
const beats: Move[] = [{ at: -KO, in: 0.01, feel: 'snap', to: SETTLED }, { at: 0, in: 0.3, feel: 'soft', to: SETTLED },
  { at: 1.5, in: 0.2, feel: 'soft', to: CLOSER }, { at: 2.5, in: 0.12, feel: 'snap', to: HORROR }, { at: 3.5, in: 0.2, feel: 'snap', to: RESCUE },
  { at: 4.5, in: 0.2, feel: 'snap', to: HEAPED }, { at: 5.6, in: 0.3, feel: 'soft', to: SETTLED }].map((m) => ({ ...m, at: m.at + KO }) as Move);

/** The buta: a big gold teardrop, its tip curling up and out, a wool heart in it. */
const drop = (s: number, r: number): P2[] => Array.from({ length: 45 }, (_, k) => { const a = (k / 44) * 2 * Math.PI, rr = r * (0.62 + 0.38 * Math.cos(a)); return [s * rr * Math.sin(a) * 0.95, -rr * Math.cos(a) * 1.15 + r * 0.4]; });

/** The karakul cap: a stiff boat of tight curls. */
function karakul(v: View) {
  const C = new Lathe([[-92, 0, 0, 0, -3], [-90.5, 20, 25, 0, -3], [-86, 34, 42, 0, -3], [-78, 45, 54, 0, -3], [-66, 52, 61, 0, -3], [-52, 55.5, 64, 0, -3], [-40, 55.5, 64, 0, -3], [-34, 53.5, 62, 0, -3]]);
  const out = C.outline(v);
  let curls = '', h = 7;
  const rnd = () => { h = (h * 16807) % 2147483647; return h / 2147483647; };
  for (const [y, m, r] of [[-82, 6, 8], [-67, 9, 9], [-51, 10, 8.5], [-41, 12, 6.5]] as [number, number, number][]) for (let k = 0; k < m; k++) {
    const t = (k + rnd() * 0.5) * (360 / m) + (y === -67 ? 20 : 0), yy = y + (rnd() - 0.5) * 5, rr = r * (0.65 + rnd() * 0.6), fc = C.face(t, yy, v); if (fc < 0.2) continue;
    const blob = C.decal(t, yy, oval(0, 0, rr * 1.1, rr * 0.82, 16), v), arc = C.line(Array.from({ length: 9 }, (_, j) => { const a = (0.1 + j * 0.2) * Math.PI; return [t + rr * 0.95 * Math.cos(a), yy - rr * 0.7 * Math.sin(a) + rr * 0.15] as P2; }), v);
    curls += fill(blob, KARAKUL.hi!, ' fill-opacity=".55"') + line(arc, '#241A2C', 3.2);
  }
  return { svg: mass([out], KARAKUL, { dx: -6, dy: -5, over: curls }), out };
}
/** A soft mound of snow: smooth lobes on top, flat on the ground, a blue shade low on its right. */
function mound(cx: number, base: number, w: number, h: number, lumps = 3): string {
  const P: P2[] = [];
  for (let k = 0; k <= 40; k++) { const u = k / 40, x = cx - w / 2 + u * w, top = Math.pow(Math.sin(Math.PI * u), 0.45) * h * (1 + 0.07 * Math.sin(u * Math.PI * lumps * 2)); P.push([x, base - top]); }
  const out = poly([...P, [cx + w / 2, base], [cx - w / 2, base]]);
  return mass([out], SNOW, { dx: -w * 0.08, dy: -h * 0.12, hi: 0.5 });
}
/** A rounded heap of snow: a soft dome, nearly flat on top, bulging at the sides, a lump or two on its crown. */
function dome(cx: number, base: number, w: number, h: number): string {
  const P: P2[] = [];
  for (let k = 0; k <= 60; k++) { const a = Math.PI * (k / 60), c = Math.cos(a), sn = Math.sin(a), e = 0.42; P.push([cx + (w / 2) * Math.sign(c) * Math.pow(Math.abs(c), e), base - h * Math.pow(sn, e) * (1 + 0.04 * Math.sin(a * 5))]); }
  return mass([poly([...P])], SNOW, { dx: -w * 0.06, dy: -h * 0.1, hi: 0.5 });
}
/** The heap over him: the union of soft round lobes (shoulders, knees, a big one over the chest and chin), worked out as
 *  one outline from rays out of a centre, so no inner lines; a cool shade low down and a lit top. */
function drift(cx: number, base: number): string {
  const L: [number, number, number, number][] = [[cx - 10, base - 34, 140, 40], [cx + 54, base - 70, 84, 56], [cx - 4, base - 112, 70, 50], [cx + 34, base - 126, 50, 40], [cx - 74, base - 60, 56, 40], [cx - 128, base - 26, 44, 26], [cx + 110, base - 40, 40, 34], [cx - 44, base - 100, 30, 24], [cx + 82, base - 108, 26, 22], [cx - 100, base - 70, 26, 20]];
  const O: P2 = [cx, base - 70], P: P2[] = [];
  for (let k = 0; k <= 180; k++) {
    const a = Math.PI - 0.5 + (k / 180) * (Math.PI + 1), dx = Math.cos(a), dy = Math.sin(a);
    let r = 0; for (const [x, y, rx, ry] of L) { const ux = (O[0] - x) / rx, uy = (O[1] - y) / ry, vx = dx / rx, vy = dy / ry, A = vx * vx + vy * vy, Bq = 2 * (ux * vx + uy * vy), Cq = ux * ux + uy * uy - 1, D = Bq * Bq - 4 * A * Cq; if (D >= 0) r = Math.max(r, (-Bq + Math.sqrt(D)) / (2 * A)); }
    if (dy > 0 && O[1] + dy * r > base) r = (base - O[1]) / dy;
    P.push([O[0] + dx * r, O[1] + dy * r]);
  }
  P.push([P[P.length - 1][0], base], [P[0][0], base]);
  const shade = `<linearGradient id="dsh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SNOW.sh}" stop-opacity="0"/><stop offset="1" stop-color="${SNOW.sh}" stop-opacity=".55"/></linearGradient>` + fill(poly(P.map(([x, y]): P2 => [x, Math.max(y, base - 40)])), 'url(#dsh)');
  const steps = [[cx - 120, base - 52, cx + 40, base - 66], [cx - 56, base - 116, cx + 70, base - 124]].map(([x0, y0, x1, y1]) => `<path d="M${x0},${y0} Q${(x0 + x1) / 2},${y0 + 10} ${x1},${y1}" fill="none" stroke="${SNOW.sh}" stroke-width="4" stroke-opacity=".6" stroke-linecap="round"/>`).join('');
  const lumps = [[cx - 170, base, 30, 14], [cx - 140, base + 4, 18, 9], [cx + 150, base + 2, 22, 10]].map(([x, y, w, hh]) => mound(x, y, w, hh, 1)).join('');
  const x0 = Math.min(...P.map((q) => q[0])), x1 = Math.max(...P.map((q) => q[0]));
  return mass([poly(soften(P, 3))], SNOW, { dx: -8, dy: -6, over: shade }) + `<path d="M${n(x0 + 4)},${base} L${n(x1 - 4)},${base}" stroke="#E6EFFC" stroke-width="9"/>` + lumps;
}
/** The kangri: a round wicker basket round a clay pot, an arched handle, embers in the pot; its warm light on the snow. */
function kangri(): string {
  const w = 22, ink = '#3A1E0C';
  let s = `<radialGradient id="kgl"><stop offset="0" stop-color="#FFB35A" stop-opacity=".75"/><stop offset=".5" stop-color="#FF9A3C" stop-opacity=".32"/><stop offset="1" stop-color="#FF9A3C" stop-opacity="0"/></radialGradient>`;
  s += `<ellipse cx="0" cy="-26" rx="58" ry="46" fill="url(#kgl)"/>`;
  s += `<path d="M${-w * 0.7},-30 C${-w * 0.9},-70 ${w * 0.9},-70 ${w * 0.7},-30" fill="none" stroke="#8A5A2E" stroke-width="5.5" stroke-linecap="round"/><path d="M${-w * 0.7},-30 C${-w * 0.9},-70 ${w * 0.9},-70 ${w * 0.7},-30" fill="none" stroke="#C08A4A" stroke-width="2.2" stroke-linecap="round"/>`;
  s += `<path d="M${-w},-28 C${-w},-8 ${-w * 0.7},0 0,0 C${w * 0.7},0 ${w},-8 ${w},-28Z" fill="#B07A3E" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"/>`;
  for (let k = 0; k < 5; k++) s += `<path d="M${-w + 2},${-24 + k * 5} Q0,${-20 + k * 5 + 3} ${w - 2},${-24 + k * 5}" fill="none" stroke="#7A4E22" stroke-width="1.6" opacity=".7"/>`;
  s += `<ellipse cx="0" cy="-29" rx="${w + 1}" ry="6.5" fill="#8A4A2A" stroke="${ink}" stroke-width="1.6"/><ellipse cx="0" cy="-30" rx="${w - 4}" ry="4" fill="#E2552A"/><ellipse cx="-3" cy="-31" rx="8" ry="2.4" fill="#FFC25A"/>`;
  s += `<ellipse cx="0" cy="1" rx="${w + 6}" ry="4" fill="#5A6E9E" fill-opacity=".28"/>`;
  return s;
}
/** The lamb: plain cream wool in round lobes, a dark face with soft ears, thin dark legs; chin up, proud. */
function lamb(): string {
  const lobes = [[-20, -40, 15], [-4, -46, 17], [13, -42, 15], [22, -32, 12], [-24, -28, 12], [0, -30, 18]];
  const wool = lobes.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('');
  let s = `<ellipse cx="0" cy="1" rx="30" ry="4" fill="#5A6E9E" fill-opacity=".3"/>`;
  for (const [x, d] of [[-16, 0], [-6, 1], [8, 0], [17, 1]]) s += `<path d="M${x},-20 L${x + d},-1" stroke="${LFACE}" stroke-width="4.6" stroke-linecap="round"/>`;
  s += `<g fill="${WOOLL.c}" stroke="${WOOLL.ink}" stroke-width="3.2">${wool}</g><g fill="${WOOLL.c}">${wool}</g>`;
  s += `<circle cx="-6" cy="-38" r="9" fill="#FFFFFF" fill-opacity=".55"/><circle cx="14" cy="-30" r="8" fill="${WOOLL.sh}" fill-opacity=".35"/>`;
  // (the head, held high, a little forward; the ears out sideways; a tuft of wool on top)
  s += `<g transform="translate(28 -52) rotate(-14)"><ellipse cx="-13" cy="-2" rx="9" ry="4.5" fill="${LFACE}" transform="rotate(-24 -13 -2)"/><ellipse cx="13" cy="-2" rx="9" ry="4.5" fill="${LFACE}" transform="rotate(24 13 -2)"/>`;
  s += `<path d="M-10,-6 C-11,8 -6,18 0,19 C6,18 11,8 10,-6 C7,-12 -7,-12 -10,-6Z" fill="${LFACE}" stroke="#1A100E" stroke-width="1.4"/>`;
  s += `<circle cx="-6" cy="-10" r="5.5" fill="${WOOLL.c}"/><circle cx="1" cy="-12" r="6" fill="${WOOLL.c}"/><circle cx="7" cy="-9" r="5" fill="${WOOLL.c}"/>`;
  s += `<path d="M-6,1 q2.4,-2.6 4.8,0" stroke="#FFFFFF" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M1.6,1 q2.4,-2.6 4.8,0" stroke="#FFFFFF" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  s += `<ellipse cx="0" cy="13" rx="3" ry="2" fill="#7A5A50"/>` + `<circle cx="-5" cy="-14" r="3.6" fill="#FFFFFF"/><circle cx="-1" cy="-15.5" r="2.8" fill="#FFFFFF"/>` + `</g>`;
  s += `<circle cx="-31" cy="-36" r="5" fill="${WOOLL.c}" stroke="${WOOLL.ink}" stroke-width="1.6"/>`;
  return s;
}
/** The heap that is the lamb under snow: a round body on four tiny dark feet clear of the ground, its snowy tip slipping
 *  toward the warmth; it trembles (two shiver marks) and flakes drop off it. No eyes, no ears. */
function heap(lean: number): string {
  let s = `<ellipse cx="0" cy="1" rx="34" ry="4.5" fill="#5A6E9E" fill-opacity=".3"/>`;
  for (const x of [-17, -7, 7, 17]) s += `<path d="M${x},-13 L${x},-1.5" stroke="${LFACE}" stroke-width="5" stroke-linecap="round"/>`;
  const sk = `skewX(${-lean})`;
  const body: P2[] = Array.from({ length: 49 }, (_, k): P2 => { const a = (k / 48) * 2 * Math.PI, r = 1 + 0.05 * Math.sin(a * 3 + 1); return [Math.sin(a) * 36 * r, -40 - Math.cos(a) * 30 * r * (Math.cos(a) < 0 ? 1 : 0.92)]; });
  const tip: P2[] = Array.from({ length: 33 }, (_, k): P2 => { const a = (k / 32) * 2 * Math.PI; return [10 + Math.sin(a) * 15, -70 - Math.cos(a) * 9]; });
  s += `<g transform="translate(0 0) ${sk}">` + mass([poly(soften(body, 2)), poly(tip)], SNOW, { dx: -7, dy: -6 }) + `<path d="M-22,-26 Q0,-14 24,-24" fill="none" stroke="${SNOW.sh}" stroke-width="5" stroke-opacity=".5" stroke-linecap="round"/></g>`;
  for (const q of [-1, 1]) s += `<path d="M${q * 46},-56 q${q * 5},8 0,16 M${q * 53},-52 q${q * 4},6 0,12" fill="none" stroke="${SNOW.ink}" stroke-width="2.2" stroke-linecap="round" opacity=".7"/>`;
  for (const [x, y, r] of [[-38, -20, 3.4], [-44, -8, 2.4], [40, -16, 2.8]]) s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFFFFF" stroke="${SNOW.ink}" stroke-width="1"/>`;
  return s;
}
/** A puddle of meltwater with a sky glint, and what is left of the heap in it (no feet: the surprise holds). */
function puddle(rx: number, w: number, h: number): string {
  return `<ellipse cx="0" cy="0" rx="${rx}" ry="${rx * 0.19}" fill="#86AEE0" stroke="#4E74AE" stroke-width="1.8"/><ellipse cx="${-rx * 0.45}" cy="-1" rx="${rx * 0.22}" ry="2.4" fill="#FFFFFF" fill-opacity=".75"/><ellipse cx="${rx * 0.5}" cy="2" rx="${rx * 0.12}" ry="1.6" fill="#FFFFFF" fill-opacity=".6"/>` + mound(4, 2, w, h, 1);
}
/** The heap he patted back together: lumpy, with the dents of his hands. */
function patted(): string {
  let s = puddle(40, 0, 0).replace(/<path.*$/, '');
  const P: P2[] = Array.from({ length: 41 }, (_, k): P2 => { const u = k / 40, x = -32 + u * 64; return [x * 1.3, -Math.pow(Math.sin(Math.PI * u), 0.38) * 58 * (1 + 0.06 * Math.sin(u * 11 + 1) + 0.04 * Math.sin(u * 23))]; });
  s += mass([poly([...P, [40, 0], [-40, 0]])], SNOW, { dx: -6, dy: -5 });
  s += `<path d="M-30,-20 q10,6 22,2" fill="none" stroke="${SNOW.sh}" stroke-width="4" stroke-opacity=".6" stroke-linecap="round"/><circle cx="30" cy="-6" r="4" fill="#FFFFFF" stroke="${SNOW.ink}" stroke-width="1"/>`;
  return s;
}
/** The ground: soft snow a step lighter than the sky, a wavy edge, footprints of four tiny feet coming in from the left,
 *  and round his boots the thawed patch the kangri made: wet dark earth, a few grass tips, a shining wet edge. */
function ground(): string {
  let s = `<path d="M-300,204 C-220,196 -150,206 -60,200 C30,194 120,206 200,198 C250,194 290,200 320,198 L320,420 L-300,420Z" fill="#E6EFFC"/>`;
  s += `<path d="M-300,204 C-220,196 -150,206 -60,200 C30,194 120,206 200,198 C250,194 290,200 320,198" fill="none" stroke="#C9D9F2" stroke-width="3"/>`;
  for (let k = 0; k < 7; k++) { const x = -290 + k * 18, y = 222 - k * 1.6 + (k % 2) * 5; s += `<ellipse cx="${x}" cy="${y}" rx="3" ry="1.7" fill="#B9CCEC"/><ellipse cx="${x + 5}" cy="${y + 2}" rx="3" ry="1.7" fill="#B9CCEC"/>`; }
  const blob = (rx: number, ry: number, seed: number) => poly(soften(Array.from({ length: 28 }, (_, k): P2 => { const a = (k / 28) * 2 * Math.PI, r = 1 + 0.07 * Math.sin(a * 5 + seed) + 0.05 * Math.sin(a * 9 + seed * 2); return [4 + Math.cos(a) * rx * r, 212 + Math.sin(a) * ry * r]; }), 2));
  s += fill(blob(140, 20, 1), '#A9BFE2') + fill(blob(130, 17, 2), '#8C7A6A') + fill(blob(112, 13, 3), '#977F68');
  s += `<path d="${blob(136, 19, 1.5)}" fill="none" stroke="#FFFFFF" stroke-width="1.6" stroke-opacity=".7" stroke-dasharray="14 22"/>`;
  for (const [x, y] of [[-96, 214], [-60, 220], [54, 221], [98, 213], [-20, 224]]) s += `<path d="M${x},${y} l-3,-7 M${x},${y} l1,-9 M${x},${y} l4,-6" stroke="#6FA24A" stroke-width="2.2" stroke-linecap="round"/>`;
  s += `<path d="M-120,203 Q-60,196 10,195" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-opacity=".8" stroke-linecap="round"/><circle cx="96" cy="200" r="2" fill="#FFFFFF"/>`;
  return s;
}
/** The log he sits on: its end shows at his side, rings and bark. */
function log(): string {
  return `<path d="M-40,176 L112,176 L112,204 L-40,204Z" fill="#7A4A2A" stroke="#2E160A" stroke-width="1.8"/><ellipse cx="112" cy="190" rx="8" ry="14" fill="#D9A86A" stroke="#2E160A" stroke-width="1.8"/><ellipse cx="112" cy="190" rx="4.5" ry="8.5" fill="none" stroke="#A8743E" stroke-width="1.4"/><ellipse cx="112" cy="190" rx="1.6" ry="3" fill="#A8743E"/><path d="M60,182 L96,182 M70,196 L100,196" stroke="#5A3218" stroke-width="2" stroke-linecap="round"/>`;
}
/** Snow over all the frame. */
function snow(front: boolean): string {
  let s = '', h = 11 + (front ? 3 : 0);
  const rnd = () => { h = (h * 16807) % 2147483647; return h / 2147483647; };
  const at: P2[] = [];
  for (let k = 0; k < (front ? 8 : 30); k++) {
    let x = -226 + rnd() * 484; if (front && Math.abs(x - 8) < 100) x = 8 + Math.sign(x - 8 || 1) * (100 + rnd() * 30); const y = -216 + rnd() * 480, r = front ? 4.4 + rnd() * 2.2 : 2 + rnd() * 2;
    if (at.some(([a, b]) => Math.hypot(a - x, b - y) < (front ? 60 : 26))) { k--; continue; } at.push([x, y]);
    for (const dy of [0, -480]) s += `<circle cx="${n(x)}" cy="${n(y + dy)}" r="${n(r)}" fill="#FFFFFF"${front ? '' : ' fill-opacity=".9"'}/>`;
  }
  return s;
}
/** A shalwar leg as seen: wide at the knee, gathered at the ankle. */
function legOutline(v: View, [h, k, a]: P3[]): P2[] {
  const H = v.at(h), K = v.at(k), A = v.at(a), side = (p: P2, q: P2, w: number, s: number): P2 => { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return [p[0] - (dy / l) * w * s, p[1] + (dx / l) * w * s]; };
  const L = [side(H, K, 20, 1), side(K, A, 19, 1), side(A, K, -11, -1), [A[0] - 10, A[1] - 2] as P2], R = [[A[0] + 10, A[1] - 2] as P2, side(A, K, 11, -1), side(K, A, -19, -1), side(H, K, -20, 1)];
  return soften([...L, ...R], 6);
}

export const kashmiriB: Costume = {
  id: 'kashmiriB', who: { body: 0, skin: SKIN_I, hair: 1, beard: 1 }, stance: STANCE, heads: [0, 32], swaps: [15],
  film: { bg: 'BFD3F2', at: [10, 46], high: 520 },
  body(f, F, k) {
    const v = F.view, shade = headShade(f, v, F.pose, 2, 10), legs = F.pose.legs, far = F.far, near = F.near;
    const robe = (B: Lathe, hemAt: (th: number) => number, y1: number) => {
      const bodyD = B.outline(v, 48, hemAt);
      // ---- the pheran: a wide gold tilla yoke round the neck with a scalloped edge, the slit edged in gold, two big buta, a hem band
      const yoke = B.patch([...Array.from({ length: 37 }, (_, q): P2 => [-180 + q * 10, 50]), ...Array.from({ length: 37 }, (_, q): P2 => { const t = 180 - q * 10; return [t, 84 + 5 * Math.cos((t * 6 * Math.PI) / 180) + 4 * Math.cos((t * Math.PI) / 180)]; })], v);
      const yokeIn = B.patch([...Array.from({ length: 37 }, (_, q): P2 => [-180 + q * 10, 55]), ...Array.from({ length: 37 }, (_, q): P2 => { const t = 180 - q * 10; return [t, 77 + 4 * Math.cos((t * 6 * Math.PI) / 180)]; })], v);
      const dots = Array.from({ length: 24 }, (_, q) => fill(B.decal(-180 + q * 15 + 7, 66, oval(0, 0, 4, 4, 12), v), WOOL.c) + fill(B.decal(-180 + q * 15, 72, drop(1, 4), v), WOOL.c)).join('');
      const SL: P2[] = soften([[-4, 66], [-3.5, 86], [-1, 104], [0, 108]], 6), slit = B.patch([...SL, ...SL.map(([t, y]) => [-t, y] as P2).reverse()], v);
      const slitEdge = [-1, 1].map((q) => line(B.line(SL.map(([t, y]) => [t * -q - q * 3, y] as P2), v), GOLD, 3.4)).join('');
      const butaAt = (s: number) => { const th = s * 34, y = 112, tip = B.line(soften([[th + s * 2, y - 15], [th + s * 11, y - 23], [th + s * 19, y - 21], [th + s * 18, y - 14]], 6), v); return fill(B.decal(th, y, drop(s, 15), v), TILLA.c) + line(tip, TILLA.c, 5) + fill(B.decal(th, y + 1, drop(s, 7), v), WOOL.c) + fill(B.decal(th, y + 1.5, oval(0, 0, 3, 3, 14), v), GOLD); };
      const folds = [[-48, 120, y1 - 2, -6], [-14, 126, y1, 3], [22, 124, y1, 5], [56, 120, y1 - 2, 8]].map(([t, y0, y1, b]) => B.fold([[t, y0], [t + b * 0.5, (y0 + y1) / 2], [t + b, y1]], v, 6));
      const hemBand = line(B.ring((th) => hemAt(th) - 6, v), GOLD, 4.4);
      const pheran = fill(slit, '#3A0A10') + mass([bodyD], WOOL, { dx: -15, dy: -5, cast: [shade, ...folds], over: mass([yoke], TILLA, { dx: -2, dy: -2.4, over: fill(yokeIn, '#FFE6A0', ' fill-opacity=".55"') + dots }) + slitEdge + butaAt(-1) + butaAt(1) + hemBand });
      return pheran;
    };
    const B = PHERAN, pheran = robe(PHERAN, hemAt, 192), pheranC = robe(CROUCH, hemAtC, 172);
    const lift = { by: 'knee', d: (_p: V3, x: number, y: number): V3 => { const s = soft((y - 130) / 60), w = soft((-x + 10) / 60); return [-10 * s * w, -86 * s * w, 0]; } };
    const flare = { by: 'flare', d: (_p: V3, x: number, y: number): V3 => { const s = soft((y - 100) / 100); return [x * 0.3 * s, -6 * s * s, 0]; } };
    const cdrop = { by: 'cdrop', d: (_p: V3, _x: number, y: number): V3 => [0, soft((y - 100) / 74), 0] };
    const sink = { by: 'sink', d: (_p: V3, _x: number, y: number): V3 => [0, -soft((y - 120) / 76), 0] };
    // ---- legs (only seen when a knee comes up) and soft pointed shoes
    const shoe = (i: 0 | 1) => {
      const a = legs[i][2], yaw = ((i ? 1 : -1) * (F.pose.feet?.[i].yaw ?? 8) * Math.PI) / 180, c = Math.cos(yaw), q = Math.sin(yaw), Pp = (x: number, y: number, z: number): P3 => [a[0] + x * c + z * q, y, a[2] + 3 - x * q + z * c];
      const body = new Egg(Pp(0, 206.5, 12), [14, 8, 24], -3, (yaw * 180) / Math.PI), tip = new Egg(Pp(0, 205, 32), [6.5, 5.5, 10], -26, (yaw * 180) / Math.PI);
      return mass([body.outline(v), tip.outline(v)], LEATHER, { dx: -3, dy: -3.4 });
    };
    const leg = (i: 0 | 1): Piece => ({ name: `leg${i}`, svg: mass([poly(legOutline(v, legs[i]))], SHIRT, { dx: -6, dy: 0 }), on: (p: V3) => F.leg(i, p[0], p[1]), cell: 8 });
    const cuff = (i: 0 | 1) => clothCuff(k, i, { tone: WOOL, trim: GOLD, w: [14, 18], long: 11, back: 3 });
    const W: [number, number, number] = [15, 15, 16];
    const arm = (i: 0 | 1, sfx = ''): Piece[] => [...k.hand(i, { part: 'back', tone: HTONE }), ...k.hand(i, { part: 'front', tone: HTONE }), ...inkArm(k, i, W, WOOL, { name: `ink${i}${sfx}` }), k.arm(i, W, WOOL, { name: `arm${i}${sfx}` }), Object.assign(cuff(i) as object, { name: `cuff${i}${sfx}` }) as Piece, ...cuffLine(k, i, 13, WOOL, { name: `end${i}${sfx}` })] as Piece[];
    const NP = F.inHead([4, 22, 50])[0];
    const nose = `<ellipse cx="${n(NP[0])}" cy="${n(NP[1] + 4)}" rx="16" ry="6" fill="#FFFFFF"/><circle cx="${n(NP[0])}" cy="${n(NP[1])}" r="6.5" fill="#E0644E" stroke="#6A1E14" stroke-width="1.4"/><circle cx="${n(NP[0] - 2)}" cy="${n(NP[1] - 2.4)}" r="1.8" fill="#FFFFFF" fill-opacity=".8"/>`;
    // (the far arm again, drawn over the robe: in the rescue it crosses high over his chest to pat the snow at his side)
    const FW = { by: 'farF', is: 1 } as const;
    const farFront = (): Piece[] => [...k.hand(far, { part: 'back', tone: HTONE }), ...k.hand(far, { part: 'front', tone: HTONE })].map((h) => Object.assign({}, h, { name: `${h.name}F`, when: { ...(h as { when: object }).when, and: FW } }) as Piece)
      .concat([...inkArm(k, far, W, WOOL, { name: 'inkFF', when: FW }), k.arm(far, W, WOOL, { name: 'armFF', when: FW }), Object.assign(cuff(far) as object, { name: 'cuffFF', when: FW }) as Piece, ...cuffLine(k, far, 13, WOOL, { name: 'endFF', when: FW })] as Piece[]);
    const warm = `<radialGradient id="kwr"><stop offset="0" stop-color="#FFB060" stop-opacity=".8"/><stop offset=".6" stop-color="#FFA050" stop-opacity=".22"/><stop offset="1" stop-color="#FFA050" stop-opacity="0"/></radialGradient><ellipse cx="6" cy="200" rx="160" ry="40" fill="url(#kwr)"/>`;
    return [
      { name: 'snowB', svg: snow(false), on: 'snowB', cell: 60, box: [-240, -700, 500, 980] },
      { name: 'ground', svg: ground(), on: 'world', cell: 30, placed: true, box: [-320, 180, 660, 260] } as Piece,
      { name: 'warm', svg: warm, on: 'world', cell: 40, placed: true } as Piece,
      ...k.floor({ rx: 84 }),
      { name: 'log', svg: log(), on: 'world', cell: 20, placed: true, when: { by: 'cr', is: 1 } } as Piece,
      { name: 'pud2', svg: `<g transform="translate(-86 212)">${puddle(40, 58, 26)}</g>`, on: 'world', cell: 20, placed: true, when: { by: 'hs', is: 2 } } as Piece,
      { name: 'pud3', svg: `<g transform="translate(-74 214)">${puddle(62, 30, 12)}</g>`, on: 'world', cell: 20, placed: true, when: { by: 'hs', is: 3 } } as Piece,
      ...arm(far, 'f'),
      ...[0, 1].flatMap((j) => { const i = (j ? near : far) as 0 | 1; return [Object.assign(leg(i), { when: { by: `lg${i}`, is: 1 } }) as unknown as Piece, k.foot(i, shoe(i))]; }),
      { name: 'neck', svg: fill(new Lathe([[40, 19, 19], [60, 21, 20]]).outline(v), HTONE.c), on: 'neck', cell: 40 },
      { name: 'body', svg: pheran, on: F.robe(0.3), deep: deepLathe(B, v), cell: 7, morph: [k.breath(0.02), flare, lift, sink], when: { by: 'cr', is: 0 } },
      { name: 'bodyC', svg: pheranC, on: F.robe(1), deep: deepLathe(CROUCH, v), cell: 7, morph: [k.breath(0.02), cdrop], when: { by: 'cr', is: 1 } },
      { name: 'patted', svg: `<g transform="translate(-160 212) scale(1.22)">${patted()}</g>`, on: 'world', cell: 20, placed: true, when: { by: 'hs', is: 4 } } as Piece,
      ...farFront(),
      ...arm(near),
      HEAD,
      // (buried: a big soft heap of snow over him to just under the eyes; it is listed after the head, its own cut leaves the eyes)
      { name: 'cover', svg: drift(10, 216), on: 'world', cell: 12, placed: true, when: { by: 'cover', is: 1 } } as Piece,
      { name: 'kangri', svg: `<g transform="translate(150 206)">${kangri()}</g>`, on: 'kangB', cell: 20, placed: true } as Piece,
      { name: 'heap', svg: `<g transform="translate(-146 210)">${heap(9)}</g>`, on: 'world', cell: 20, placed: true, when: { by: 'hs', is: 1 } } as Piece,
      { name: 'lamb', svg: `<g transform="translate(-128 212) scale(1.4)">${lamb()}</g>`, on: 'world', cell: 14, placed: true, when: { by: 'hs', is: 5 } } as Piece,
      { name: 'nose', svg: nose, on: 'noseB', cell: 20, placed: true, when: { by: 'cover', is: 1 } } as Piece,
      { name: 'snowF', svg: snow(true), on: 'snowF', cell: 60, box: [-240, -700, 500, 980] },
    ];
  },
  own(F) { return { cap: { on: 'head', at: F.inHead([0, -40, 0])[0] }, kangB: { on: 'world', at: [150, 206, 0] as V3 }, heapB: { on: 'world', at: [-150, 208, 0] as V3 }, noseB: { on: 'head', at: F.inHead([4, 22, 50])[0] }, snowB: { on: 'world', at: [0, 0, 0] as V3 }, snowF: { on: 'world', at: [0, 0, 0] as V3 } }; },
  head(f, v) {
    const K = karakul(v), under = fill(shift(K.out, 2, 7), '#3A1420', ' fill-opacity=".3"');
    // (the snow on his face up to the eyes, and a cap of snow on the karakul: only on the heap)
    const veil = poly(soften([...Array.from({ length: 13 }, (_, q): P2 => { const x = -66 + q * 11; return [x + v.s * 6, 33 + 3 * Math.sin(q * 1.3)]; }), [70, 90], [-70, 90]], 4));
    const dollop = mound(v.s * 4, -84, 92, 26, 2);
    const on = (x: number, y: number, out = 6): P2 => { const z = 48 * Math.sqrt(Math.max(0.04, 1 - (x / 51) ** 2 - ((y + 4) / 70) ** 2)) + out; return v.at([x, y, z]); };
    const strand = (x0: number, y0: number, bend: number, y1: number, c: string, w: number) => line(curve([on(x0, y0), on(x0 + bend * 0.6, (y0 + y1) / 2, 8), on(x0 + bend, y1, 8)]), c, w);
    const lock = (x0: number, y0: number, b: number, y1: number, w: number) => { const a = on(x0 - w, y0, 7), c = on(x0 + w, y0, 7), m1 = on(x0 + b * 0.5 + w * 0.7, (y0 + y1) / 2, 8), m0 = on(x0 + b * 0.5 - w * 0.7, (y0 + y1) / 2, 8), e = on(x0 + b, y1, 8); return curve([a, m0, e, m1, c], true); };
    const beard = [[-26, 40, 5, 64, 7], [-6, 46, 2, 74, 7], [16, 44, -4, 70, 6.5]].map(([x, y, b, y1, w]) => fill(lock(x, y, b, y1, w), '#4A3022', ' fill-opacity=".85"')).join('')
      + [[-26, 50, 5, 60, 2.4], [16, 52, -4, 64, 2.2]].map(([x, y, b, y1, w]) => fill(lock(x, y, b, y1, w), '#6E4A36', ' fill-opacity=".7"')).join('');
    const tuft = (q: number) => { const P = soften([on(q * 2, 34, 9), on(q * 12, 33, 10), on(q * 22, 38, 9), on(q * 25, 45, 8), on(q * 16, 41, 9), on(q * 4, 39, 9)], 4); return poly(P); };
    const tache = mass([tuft(-1), tuft(1)], { c: '#2A1A12', sh: '#0E0604', op: 0.4, hi: '#5A3A2A', ink: '#0E0604', inkW: 1.4 } as Tone, { dx: 0, dy: 2 });
    const beardSnow = [[-34, 52, 7], [-24, 64, 6], [30, 50, 6.5], [20, 62, 5]].map(([x, y, r]) => { const c = on(x, y, 9); return `<circle cx="${n(c[0])}" cy="${n(c[1])}" r="${r}" fill="#FFFFFF" stroke="${SNOW.ink}" stroke-width="1.2"/>`; }).join('');
    return [
      { name: 'face', svg: (q) => bareFace(f, v, q, under), deep: bareDeep(v), on: 'head', cell: 9 },
      // { name: 'veil', svg: mass([veil], SNOW, { dx: -6, dy: -4 }), deep: () => v.z([0, 0, 0]) + 30, on: 'head', cell: 12, when: { by: 'cover', is: 1 } } as Piece,
      { name: 'beard', svg: beard + tache, deep: () => v.z([0, 0, 0]) + 10, on: 'head', cell: 12 },
      { name: 'bsnow', svg: beardSnow, deep: () => v.z([0, 0, 0]) + 12, on: 'head', cell: 12, when: { by: 'cover', is: 1 } } as Piece,
      { name: 'cap', svg: K.svg, deep: () => v.z([0, 0, 0]) + 20, on: 'cap', cell: 40 },
      { name: 'dollop', svg: dollop, deep: () => v.z([0, 0, 0]) + 31, on: 'cap', cell: 20, when: { by: 'cover', is: 1 } } as Piece,
    ];
  },
  play: {
    open: KO, loop: LOOP, base: { flare: 0, knee: 0, sink: 0, cr: 0, cdrop: 0, cover: 0, hs: 1, farF: 0, lg0: 0, lg1: 0 }, beats,
    faces: {
      settled: { xp: 'calm', gaze: [0, 0], mb: [[2, 0, 0.8], [2, 0, 0.8]], act: { mouth: 'smile', low: [0.4, 0.4], lids: { l: [1, 1], r: [1, 1], arch: 1, shut: true }, smooth: true } } as Face,
      horror: { xp: 'wow', gaze: [-1, 1], eye: [-14, 14], mb: [[8, 4, 1], [8, 4, 1]], act: { mouth: 'gasp', low: [0, 0], smooth: true } } as Face,
      heaped: { xp: 'think', gaze: [-1, 0.7], eye: [-13, 9], mb: [[2, 0, 0.6], [10, 6, 1]], act: { mouth: 'flat', low: [0, 0], lids: { l: [0.05, 0.05], r: [0.05, 0.05], arch: 0.3 }, smooth: true } } as Face,
      hum: { xp: 'calm', gaze: [0, 0], mb: [[3, 1, 0.8], [3, 1, 0.8]], act: { mouth: 'oh', low: [0.3, 0.3], lids: { l: [1, 1], r: [1, 1], arch: 1, shut: true }, smooth: true } } as Face,
      rescue: { xp: 'think', gaze: [-1, 1], eye: [-14, 12], mb: [[8, 5, 1], [8, 5, 1]], act: { mouth: 'worry', low: [0, 0], smooth: true } } as Face,
    },
    mood: [[0, 'settled'], [1.5, 'hum'], [2.5, 'horror'], [3.5, 'rescue'], [4.5, 'heaped'], [5.6, 'settled'], [LOOP, 'settled']].map(([a, f]) => [(a as number) + KO, f]) as never,
    hands: [[[0, 'open'], [3.5, 'flat'], [4.5, 'open'], [LOOP, 'open']], [[0, 'open'], [3.5, 'flat'], [4.5, 'open'], [LOOP, 'open']]].map((h) => h.map(([a, f]) => [(a as number) + KO, f])) as never,
    own(q: Now) {
      const { C, p, P } = q, t = Math.max(0, q.t - KO) % LOOP;
      const py = C.py ?? 0; p.cr = py > CR * 0.5 ? 1 : 0; p.flare = C.flare ?? 0; p.knee = C.knee ?? 0; p.sink = p.cr ? 0 : Math.max(0, py); p.cdrop = p.cr ? Math.max(0, CR - py) : 0;
      const st = stageAt(t);
      p.lg0 = (C.knee ?? 0) > 0.3 ? 1 : 0; p.lg1 = 0;
      // (tucked: sitting, the hands are inside the opposite sleeves)
      if (st === 1 || st === 2 || st === 5) { p.hand0 = -1; p.hand1 = -1; }
      p.cover = st === 5 ? 1 : 0; p.hs = st; p.farF = st === 4 ? 1 : 0;
      const fall = (key: string, times: number, drift: number) => { const u = ((t / LOOP) * times) % 1; P[key] = mat(turned(0), [Math.sin(u * 2 * Math.PI) * drift, u * 480, 0]); };
      fall('snowB', 3, 6); fall('snowF', 6, 10);
    },
  },
};
