// A solid body part, drawn flat (owner 2026-12-25: "bones wrists and knees and foot human mechanics"): eggs, balls and discs
// that sit on the bones in space, with a skin stretched over each few of them. Its outline is worked out from where they
// are now, so a forearm that points at us, a fist, a foot on its toes are right from every side, and a joint is a joint:
// two solid parts that meet, never a bent hose. Each part is painted in four coats: its ink, its shade, its lit edge, itself.
import type { Base, Laid, Pic, Seen } from './mesh';
import type { V3 } from './skeleton';

/** An egg on its bones: where its middle is as made, its three half axes (the columns of a 3 x 3), and the joint it belongs to. */
export interface Solid { on: [bone: number, share: number][]; at: V3; L: number[]; joint?: number }
/** A skin over some of the solids, in one of the form's colours. `mark`: only a stroke of ink, seen from the side it is on
 *  (`out`: which way that looks, on the first solid's bone), as strong as its param says. */
export interface Hull { of: number[]; tone: number; /** How many points round it (a small one needs fewer than its lump). */ n?: number; mark?: { out: V3; by?: string; /** It comes by growing thicker (a fold in cloth), not by fading in. */ grows?: boolean }; /** No part of its lump's outline, only its colours, as strong as this param says: it opens the line towards the part it grows out of (a knee that points at us, or away: else a ball with a ring round it); 'always': at every angle, and only its plain colour. */ bridge?: string; /** Only there while this way of its first solid's bone looks at us (a length of a rope round him: from above or below nothing of it lies across him). */ side?: V3; /** ... from how far round (-0.12: a little past the edge). */ from?: number; /** ... told by this solid's bone (what hangs from a knot is seen when the knot is). */ tell?: number }
/** What is painted together, as one piece: `z` how much nearer it counts than it is; `a` how broad its shade is (0..1 of its size), `n` how many points round it. */
export interface Lump { hulls: Hull[]; z?: number; a?: number; n?: number; ink?: number; /** Its line only parts it from its neighbours: in its shade's colour. */ soft?: boolean; /** Two lumps with this one between them do not run into one another: a knee that comes up before the shirt has its whole line. */ wall?: boolean; /** Only its line is drawn: what goes round several lumps as one, behind them. */ line?: boolean; /** The lump that says whether it is before or behind a bone (`Form.part`), so that a hand stays together. */ like?: number; /** It lies against lump `of` (a sole under its shoe): before it while its side `out` looks at us, else behind it. */ against?: { of: number; out: V3; by?: number; /** It counts as turned to us from here on (0 seen from its side, below 0 a little from behind). */ from?: number }; /** It goes round these (a tunic's skirt round both thighs, a belt round what it ties): always just before the nearest of them. */ round?: number[]; /** Just behind the farthest of these (the half of a belt that is behind him). */ behind?: number[] }
export interface Coat { c: string; shade: string; hi: string; ink: string }
export interface Form extends Base {
  kind: 'form'; solids: Solid[]; lumps: Lump[]; /** Which two lumps meet in each joint. */ joints: [number, number][]; tones: number;
  /** Only what is nearer to us than this bone by `from`, and by less than `to`; `only`: which lumps this is asked of (the others are drawn where there is a `to`). */ part?: { bone: number; /** Counted from this place on that bone (else from where it starts). */ at?: V3; from?: number; to?: number; only?: (lump: number) => boolean };
}
const COATS = 4, LIGHT = [-0.53, -0.85], INK = 1.5, FEATHER = 0.42;
const round = (l: Lump, h: Hull) => h.n ?? (h.mark ? Math.min(16, l.n ?? 30) : l.n ?? 30), /** (what lies inside the outline, light on colour, needs fewer) */ skin = (l: Lump, h: Hull, coat: number) => (coat > 1 && !h.mark ? Math.max(8, Math.ceil(round(l, h) * 0.7)) : round(l, h)), hullCols = (l: Lump, h: Hull) => (h.mark || l.line ? round(l, h) + 5 : [0, 1, 2, 3].reduce((q, c) => q + skin(l, h, c) + 5, 0));
/** The most points one picture's grid may have: phones number them in 16 bits. */
const MOST = 65535;

/** As many points as its size asks for, never more than it was given: a straight step between two of them leaves the curve by no more
 *  than SLIP (an eighth of a pixel in a picture 1080 across). A flat one turns quickest at its ends and slowest on its face. */
const SLIP = 0.07, enough = (S: Solid[], h: Hull) => Math.max(8, Math.ceil(Math.PI * Math.sqrt(Math.max(...h.of.map((i) => { const L = S[i].L, r = [0, 1, 2].map((k) => Math.hypot(L[k], L[3 + k], L[6 + k])); return Math.max(...r) ** 2 / Math.min(...r); })) / (2 * SLIP))));
/** `coats`: the colours its hulls speak of by number. */
export function form(name: string, coats: Coat[], o: Pick<Form, 'solids' | 'lumps' | 'joints' | 'part'> & { when?: Base['when'] }): Form {
  const cell = (c: string, i: number, j: number) => `<rect x="${i * 4}" y="${j * 4}" width="4" height="4" fill="${c}"/>`, pic: Pic = { svg: coats.map((t, j) => cell(t.ink, 0, j) + cell(t.shade, 1, j) + cell(t.hi, 2, j) + cell(t.c, 3, j)).join(''), box: [0, 0, COATS * 4, coats.length * 4] };
  o = { ...o, lumps: o.lumps.map((l) => ({ ...l, hulls: l.hulls.map((h) => ({ ...h, n: Math.min(round(l, h), enough(o.solids, h)) })) })) };
  // (only what this one may ever show needs room)
  const cols = o.lumps.reduce((s, l, i) => s + (o.part?.only && o.part.to === undefined && !o.part.only(i) ? 0 : l.hulls.reduce((q, h) => q + hullCols(l, h), 0)), 0); if (cols * 3 > MOST) throw new Error(`${name}: ${cols * 3} points, more than ${MOST}`);
  return { kind: 'form', name, pic, rows: 2, cols: cols - 1, tones: coats.length, ...o };
}

/** One moment's solids: middle (x, y, z), its outline's matrix (xx, xy, yy). */
let S = new Float64Array(6 * 512);
const WAY: Record<number, Float64Array> = {}, order: { l: number; z: number }[] = [], none: number[] = [];
const ways = (n: number) => (WAY[n] ??= Float64Array.from({ length: n * 2 }, (_, i) => (i % 2 ? Math.sin : Math.cos)((((i >> 1) + 0.5) / n) * 2 * Math.PI)));
const flatOf = (f: Form, M: Seen) => {
  const Z = M.lines.z; if (!Z) throw new Error(`${f.name}: this scene keeps no depths`); if (S.length < f.solids.length * 6) S = new Float64Array(f.solids.length * 6);
  f.solids.forEach((s, i) => {
    const o = i * 6; let x = 0, y = 0, z = 0; const R = [0, 0, 0, 0, 0, 0];
    for (const [b, w] of s.on) { const t = b * 8, q = b * 4; for (let j = 0; j < 3; j++) { R[j] += M.T[t + j] * w; R[3 + j] += M.T[t + 4 + j] * w; x += M.T[t + j] * s.at[j] * w; y += M.T[t + 4 + j] * s.at[j] * w; z += (Z[q + j] / 64) * s.at[j] * w; } x += M.T[t + 3] * w; y += M.T[t + 7] * w; z += Z[q + 3] * w; }
    let xx = 0, xy = 0, yy = 0; for (let k = 0; k < 3; k++) { const a = R[0] * s.L[k] + R[1] * s.L[3 + k] + R[2] * s.L[6 + k], b = R[3] * s.L[k] + R[4] * s.L[3 + k] + R[5] * s.L[6 + k]; xx += a * a; xy += a * b; yy += b * b; }
    S[o] = x; S[o + 1] = y; S[o + 2] = z; S[o + 3] = xx + 1e-4; S[o + 4] = xy; S[o + 5] = yy + 1e-4;
  });
};
const open1 = (M: Seen, by: string) => (by === 'always' ? 1 : M.p[by] ?? 0);
/** How much of solid `s` lies over lump `w` (0 beside it .. 1 well inside its outline). */
const over = (f: Form, w: number, s: number) => { const x = S[s * 6], y = S[s * 6 + 1], D = ways(16); let most = 0; for (const h of f.lumps[w].hulls) if (!h.mark && !h.bridge) { let q = Infinity; for (let i = 0; i < 16; i++) { const ux = D[i * 2], uy = D[i * 2 + 1]; let far = -Infinity; for (const k of h.of) { const o = k * 6; far = Math.max(far, (S[o] - x) * ux + (S[o + 1] - y) * uy + Math.sqrt(S[o + 3] * ux * ux + 2 * S[o + 4] * ux * uy + S[o + 5] * uy * uy)); } q = Math.min(q, far); } most = Math.max(most, (q + 9) / 10); } return Math.min(1, most); };
export function layForm(f: Form, M: Seen, out: Laid) {
  flatOf(f, M); const W = f.cols + 1, xy = out.xy, A = out.a, uv = out.uv!; let col = 0;
  const q = f.part, Zb = M.lines.z, near = q ? Zb[q.bone * 4 + 3] + (q.at ? (Zb[q.bone * 4] * q.at[0] + Zb[q.bone * 4 + 1] * q.at[1] + Zb[q.bone * 4 + 2] * q.at[2]) / 64 : 0) : 0;
  order.length = 0; f.lumps.forEach((l, i) => { let z = 0, n = 0; for (const h of l.hulls) if (!h.mark && !h.bridge) for (const s of h.of) { z += S[s * 6 + 2]; n++; } order.push({ l: i, z: z / (n || 1) + (l.z ?? 0) }); });
  for (const q of order) { const l = f.lumps[q.l], g = l.against, Z = M.lines.z!; if (g) { const b = f.solids[l.hulls[0].of[0]].on[0][0] * 4; q.z = order.find((x) => x.l === g.of)!.z + ((Z[b] * g.out[0] + Z[b + 1] * g.out[1] + Z[b + 2] * g.out[2]) / 64 > (g.from ?? 0.12) ? 1 : -1) * (g.by ?? 0.01) + q.z * 1e-6; /* (several against one: as they lie among themselves) */ } }
  for (const q of order) { const r = f.lumps[q.l].round; if (r) q.z = Math.max(...r.map((w) => order.find((x) => x.l === w)!.z)) + 0.02 + (f.lumps[q.l].z ?? 0); const B = f.lumps[q.l].behind; if (B) q.z = Math.min(...B.map((w) => order.find((x) => x.l === w)!.z)) - 0.02; }
  order.sort((a, b) => a.z - b.z);
  const deep = (l: number) => order.find((q) => q.l === l)!.z, rank: Record<number, number> = {}; order.forEach((q, i) => { rank[q.l] = i; }); const walls = f.lumps.flatMap((l, i) => (l.wall ? [i] : none));
  const put = (x0: number, y0: number, a0: number, x1: number, y1: number, x2: number, y2: number, u: number, v: number, a: number) => { for (let r = 0; r < 3; r++) { const i = r * W + col; xy[i * 2] = r ? (r > 1 ? x2 : x1) : x0; xy[i * 2 + 1] = r ? (r > 1 ? y2 : y1) : y0; A[i] = r ? a : a0; uv[i * 2] = u; uv[i * 2 + 1] = v; } col++; };
  let lx = 0, ly = 0;
  for (const { l, z: z0 } of order) {
    const z = q && f.lumps[l].like !== undefined ? deep(f.lumps[l].like!) : z0;
    if (q && (q.only && !q.only(l) ? q.to === undefined : z - near < (q.from ?? -Infinity) || z - near >= (q.to ?? Infinity))) continue;
    const L = f.lumps[l], a = L.a ?? 0.17, b = 0.055, ink = L.ink ?? INK, body = L.hulls.filter((h) => !h.mark && !h.bridge), bridges = L.hulls.filter((h) => h.bridge && open1(M, h.bridge) > 0.01);
    // (at a joint the part in front leaves its ink open, so the two run into one another; where they overlap its line shows)
    const me = L.line && L.like !== undefined ? L.like : l, open = f.joints.flatMap(([p, q], j) => { const o = p === me ? q : q === me ? p : -1; return o >= 0 && rank[o] < rank[me] && !(L.line && f.lumps[o].like === me) ? [j] : none; }), apart = open.map((j) => { const x = walls.find((x) => rank[x] < rank[me] && f.joints[j].some((o) => o !== me && rank[o] < rank[x])); return x === undefined ? 0 : over(f, x, f.solids.findIndex((s, i) => s.joint === j && body.some((h) => h.of.includes(i)))); }); // (a line round several lumps opens only where they meet another)
    const paint = (h: Hull, coat: number, op = 1, thick = 1) => {
      const n = skin(L, h, coat), D = ways(n);
      const k = thick * (coat === 2 ? 1 - a : coat === 3 ? (1 - a) * (1 - b) : 1), move = coat === 2 ? a : coat === 3 ? a - b * (1 - a) : 0, u = ((coat || !L.soft ? coat : 1) + 0.5) / COATS, v = (h.tone + 0.5) / f.tones, m = h.of.length, C: number[] = [];
      let mx = 0, my = 0; for (const s of h.of) { mx += S[s * 6] / m; my += S[s * 6 + 1] / m; }
      for (const s of h.of) {
        const o = s * 6, xx = S[o + 3], xz = S[o + 4], yy = S[o + 5], q = Math.sqrt(LIGHT[0] * LIGHT[0] * xx + 2 * LIGHT[0] * LIGHT[1] * xz + LIGHT[1] * LIGHT[1] * yy); let x = S[o] + (move * (xx * LIGHT[0] + xz * LIGHT[1])) / q, y = S[o + 1] + (move * (xz * LIGHT[0] + yy * LIGHT[1])) / q;
        const j = f.solids[s].joint, J = j === undefined ? -1 : open.indexOf(j); if (coat < 3 && J >= 0) { const gx = mx - S[o], gy = my - S[o + 1], g = Math.hypot(gx, gy) || 1, e = Math.min(g, 0.5 * Math.sqrt((xx + yy) / 2) + (coat ? 0 : ink + 0.8)) * (1 - apart[J]); x += (gx / g) * e; y += (gy / g) * e; }
        C.push(x, y, xx * k * k, xz * k * k, yy * k * k);
      }
      let cx = 0, cy = 0; for (let i = 0; i < m; i++) { cx += C[i * 5] / m; cy += C[i * 5 + 1] / m; }
      const at = (i: number): [number, number, number, number] => { const ux = D[i * 2], uy = D[i * 2 + 1]; let X = 0, Y = 0, far = -Infinity; for (let j = 0; j < m; j++) { const o = j * 5, vx = C[o + 2] * ux + C[o + 3] * uy, vy = C[o + 3] * ux + C[o + 4] * uy, r = Math.sqrt(vx * ux + vy * uy), h = C[o] * ux + C[o + 1] * uy + r; if (h > far) { far = h; X = C[o] + vx / r; Y = C[o + 1] + vy / r; } } const w = coat ? 0 : ink * (1 + 0.4 * Math.max(-0.4, -(ux * LIGHT[0] + uy * LIGHT[1]))); return [X + ux * w, Y + uy * w, ux, uy]; };
      // (from the last skin to this one without a hair between them: all three points of a step on one line)
      const [x0, y0] = at(0), shut = () => put(x0, y0, 0, x0, y0, cx, cy, u, v, op); put(lx, ly, 0, lx, ly, lx, ly, u, v, 0); put(cx, cy, 0, cx, cy, cx, cy, u, v, op); shut();
      for (let i = 0; i <= n; i++) { const [x, y, ux, uy] = at(i % n); put(x + ux * FEATHER, y + uy * FEATHER, 0, x, y, cx, cy, u, v, op); }
      shut();
      lx = cx; ly = cy;
    };
    const turned = (h: Hull) => { if (!h.side) return 1; const b = f.solids[h.tell ?? h.of[0]].on[0][0] * 4, Z = M.lines.z!; return Math.max(0, Math.min(1, ((Z[b] * h.side[0] + Z[b + 1] * h.side[1] + Z[b + 2] * h.side[2]) / 64 - (h.from ?? -0.12)) / 0.1)); }, seen = body.map(turned);
    for (let c = 0; c < (L.line ? 1 : COATS); c++) { body.forEach((h, j) => { if (seen[j] > 0.01) paint(h, c, Math.min(1, seen[j] * 4), h.side ? 0.4 + 0.6 * seen[j] : 1); }); if (c && !L.line) for (const h of bridges) if (c === 3 || h.bridge !== 'always') paint(h, c, Math.min(1, open1(M, h.bridge!))); }
    for (const h of L.hulls) if (h.mark) { const s = f.solids[h.of[0]], b = s.on[0][0] * 4, Z = M.lines.z, o = h.mark.out, face = (Z[b] * o[0] + Z[b + 1] * o[1] + Z[b + 2] * o[2]) / 64, k = Math.max(0, Math.min(1, (face - 0.05) / 0.3)) * (h.mark.by ? Math.max(0, Math.min(1, M.p[h.mark.by] ?? 0)) : 1) * turned(h); if (h.mark.grows) paint(h, 3, Math.min(1, k * 5), Math.max(0.2, k)); else paint(h, 3, k); }
  }
  // (what is not shown lies folded in one place)
  while (col < W) put(lx, ly, 0, lx, ly, lx, ly, 0, 0, 0);
}
