// The everyday person's two moments (Day 7 and Lesson complete) as a phone file, `.suit` v2 (../dayRig/suit, docs/costume-file.md on
// the costume branch), made on the phone for the user's own look: the pictures drawn here as WebP, the moment taken down once as a
// film. The phone (Suit.java) then only reads the film and lays the points; it never acts the moment itself.
// The film is the moment once (its opening, `open`), then its last pose held (`loop`: two moments alike, so going round shows the
// same pose); `still` is that last pose.
// Day 7's gold rim is in it as `rim` (head + the pieces it falls on): a lighter form of the bench's `rimBehind`, two passes instead
// of four, which old players leave out.
// What it runs on is kept apart for these moments: ../dayRig, ./dayKit, ./dayCommon, ./daySuitFace, ../dayCostume3d, ../dayFigure,
// ../dayTurnWarp are the character thread's copies (older than the costume branch's src/ui/rig and costumes/kit, and the app's own
// figure.ts is not touched), so the costumes and these moments never change each other.
import { DEFAULT, normalize, parse, setAnime, setClean, type Fig } from '../dayFigure';
import { dayDrawing, dayRig, keepPictures, setInk, webp } from './everydayRig';
import { DayMover, planOf } from './everydayAct';
import { completeFilm, day7Film } from './everydayMoments';
import { see, shows, type Part, type Seen } from '../dayRig/mesh';
import { keep, weigh, type Rows } from '../dayRig/film';
import { pictures, write, type SuitHead } from '../dayRig/suit';
import { drawOn, drawing } from './dayDraw';
import { rest, stopWith } from './dayRest';

export type MomentKey = 'day7orig' | 'complete4';
export interface MomentSuitOptions {
  /** The interface reads right to left (Arabic): Day 7's tiles count from the right. */ rtl?: boolean;
  /** Pixels a unit the pictures are drawn at (2: as sharp as the screen for a box of about 340 CSS px a 470-unit view on a 2.75x phone;
   *  more for a bigger box). */ px?: number;
  /** The colour behind it, six hex digits. */ paper?: string;
  /** Where it is seen, figure units [left, top, width, height] (default: the moment's own frame, `VIEW`). */ view?: [number, number, number, number];
  /** Called with how far it is (0..1), between the steps. */ progress?: (done: number) => void;
  /** Stops it (at its next rest, with this signal's reason). */ signal?: AbortSignal;
}

/** Ticks a second; the longest from one kept moment to the next; how far a point may be from its place before one more moment is
 *  kept, and how much of its way in a tick when it is fast (as the costume branch's kit/take.ts). */
const FPS = 60, LONG = 8, FAR = 3, FAST = 0.4;
/** A lantern's pieces are drawn at its `fade{i}` (the bench does it by hand; in the file it is the part's own `fade`). */
const LAMP = /^(?:lamp|halo|bloom)(\d+)(?:day)?$/;
/** The two moments (only these are taken from ./everydayMoments, so the rest of its moments stay out of the chunk). */
const MADE = { day7orig: day7Film, complete4: completeFilm };
/** Where each moment is seen (figure units [left, top, width, height]) by a person facing right; the same for every look, so a child
 *  shows smaller than a grown-up, as in the app. Day 7: the passed film's frame (its 7 drops in from above it, the ring under him runs
 *  a little past its foot); Lesson complete: what any of the four looks reaches, + 8. The woman and the girl face left: the same frame
 *  mirrored (they are drawn mirrored about x = 0), so the box on the phone is never mirrored. */
/** Day 7's gold rim (Moment.rim: the burst, ~0.6 s): his own pieces drawn again in gold just behind him, nudged up towards the two
 *  lights, so a warm edge shows on his top and sides. The bench (`rimBehind`) draws four passes, a soft wide one and a bright narrow
 *  one towards each light; here one pass a light, between the two in width and strength, which reads the same at the peak (mean
 *  difference to the film 3.9 against 3.5 with four passes and 5.4 without a rim) for half the extra drawing. What is not him
 *  (lanterns, glows, the floor, his soles on it) never takes it, nor the neck and collar, which the face and robe cover. */
const NOT_HIM = /^(?:lamp|halo|bloom|floor|sole|gloom|neck|collar)/;
const RIM: NonNullable<SuitHead['rim']> = { colour: 'FFD66B', by: 'rim', steps: [[-3.4, -3, 0.8], [3.6, -2.7, 0.8]] };
const VIEW: Record<MomentKey, [number, number, number, number]> = { day7orig: [-255, -300, 670, 560], complete4: [-150, -219, 475, 464] };

/** The moment `key` acted by the person `fig` (a figure code, or its slots), as the bytes of a `.suit` v2 file. */
export async function momentSuit(key: MomentKey, fig: string | Partial<Fig>, o: MomentSuitOptions = {}): Promise<Uint8Array> {
  const px = o.px ?? 2, tell = o.progress ?? (() => {});
  stopWith(o.signal); o.signal?.throwIfAborted();
  const look = typeof fig === 'string' ? parse(fig) ?? {} : fig;
  setAnime(true); setClean(false); setInk(true);
  const f = normalize({ ...DEFAULT, hold: 0, ...look } as Fig), make = MADE[key];
  if (!make) throw new Error(`no moment ${key}`);
  const rig = dayRig(f); await rest(true);
  const m = make({ ...rig, rtl: !!o.rtl }); await rest(true);
  const plan = planOf(m); await rest(true);
  // (each drawing's picture is cut from the sheet its box is found on, and made while the next is drawn)
  const shots = keepPictures(px); let D: Awaited<ReturnType<typeof dayDrawing>>;
  try { D = await dayDrawing(f, plan.faces, plan.hands, m.lamps ?? []); } finally { shots.stop(); }
  const lit = !!m.rim, parts: Part[] = D.parts.map((p) => { const n = LAMP.exec(p.name)?.[1], q = n === undefined || p.fade ? p : { ...p, fade: `fade${n}` }; return lit && !NOT_HIM.test(p.name) ? { ...q, rim: true } : q; });
  tell(0.15);

  // ---- the moment acted once, tick by tick (the mover is a simulation: one way, from the start), and what shows at each tick
  const N = Math.round(m.len * FPS), mover = new DayMover(D.rig, m);
  const ticks: { T: Float32Array; lines: Record<string, Float32Array>; p: Record<string, number> }[] = [], on: boolean[][] = [];
  let seen: Seen | undefined;
  // (it settles for 1.5 s before the start: a little at a time)
  for (let w = -1.5; w < 0; w += 0.25) { mover.to(w, 0); await rest(); }
  for (let i = 0; i <= N; i++) {
    const S = (seen = see(mover.to(i / FPS), D.rests, 1, 0, seen)), lines: Record<string, Float32Array> = {};
    for (const k in S.lines) lines[k] = S.lines[k].slice();
    ticks.push({ T: S.T.slice(), lines, p: lit ? { ...S.p, rim: Math.max(0, Math.min(1, m.rim!(i / FPS))) } : { ...S.p } });
    on.push(parts.map((p) => shows(p, S.p)));
    if (!(i % 30)) tell(0.15 + (0.45 * i) / N);
    await rest();
  }
  // (every line and param any tick has, in one order; a param a tick lacks is 0 there)
  const lineN = new Map<string, number>(), names = new Set<string>();
  for (const q of ticks) { for (const k in q.lines) lineN.set(k, Math.max(lineN.get(k) ?? 0, q.lines[k].length / 2)); for (const k in q.p) names.add(k); }
  const L = [...lineN].map(([k, n]): [string, number] => [k, n]), P = [...names], bones = ticks[0].T.length / 8;
  const row = (q: (typeof ticks)[number]) => { const r = new Float32Array(bones * 8 + L.reduce((a, [, n]) => a + n * 2, 0) + P.length); r.set(q.T); let w = bones * 8; for (const [k, n] of L) { const l = q.lines[k]; if (l) r.set(l.subarray(0, n * 2), w); w += n * 2; } P.forEach((k, j) => { r[w + j] = q.p[k] ?? 0; }); return r; };
  // (then its last pose held: two moments alike, `back` on the first, so going round never moves)
  const rows = ticks.map(row), end = N + 2 * LONG; while (rows.length < end) { rows.push(rows[N].slice()); on.push(on[N]); }
  const R: Rows = { bones, lines: L, params: P, rows }, shown = (part: number, i: number) => on[i][part];
  tell(0.65); await rest(true);

  const spans = parts.map((_, j) => { const s: number[] = []; for (let i = 0, was = false; i <= end; i++) { const is = i < end && shown(j, i); if (is !== was) s.push(i); was = is; } return s; });
  await rest(true); const middles = about(parts, bones); await rest(true);
  const rides = (k: (p: Part) => boolean) => parts.flatMap((p, i) => (k(p) ? [i] : [])); let lo = bones * 8;
  const things: Thing[] = [...Array.from({ length: bones }, (_, k) => ({ o: k * 8, n: 8, mine: rides((p) => p.kind === 'skin' && p.bone.some((b, j) => b === k && p.share[j] > 0)) })), ...L.map(([k, n]) => { lo += n * 2; return { o: lo - n * 2, n: n * 2, mine: rides((p) => p.kind === 'strip' && p.line === k) }; })];
  still(rows, things, shown); await rest(true); const at = moments(rows, N, things, middles, shown); await rest(true);
  const film = keep(R, at, { fps: FPS, back: N, jumps: leaps(R, parts, at, N, shown), about: middles }, spans);
  tell(0.75); await rest(true);

  // ---- the pictures, each once, as WebP (where the browser can make it; else PNG, which the phone reads too): most were made with
  //      their boxes; the rest (pieces whose box is set by hand) are drawn here, a few at a time
  const all = pictures(parts), art: Uint8Array[] = new Array(all.length); let next = 0, done = 0;
  const one = async () => { while (next < all.length) { const i = next++, q = all[i].pic; const made = shots.pictures.get(q.svg); art[i] = await (made && made.box.every((v, j) => v === q.box[j]) ? made.art : picture(q.svg, q.box, px)); tell(0.75 + (0.23 * ++done) / all.length); } };
  await Promise.all([one(), one(), one(), one()]);

  const [l, t, w, h] = o.view ?? VIEW[key], view: [number, number, number, number] = f.body % 2 ? [-(l + w), t, w, h] : [l, t, w, h];
  const bytes = await write({ id: `${key}-${f.body}`, paper: o.paper ?? 'd3efe6', view, open: N / FPS, loop: (end - N) / FPS, still: N / FPS, ...(lit ? { rim: RIM } : {}) }, parts, film, art);
  tell(1);
  return bytes;
}

/** A picture of `svg` filling `box` (figure units) at `px` pixels a unit. */
async function picture(svg: string, [x, y, a, b]: [number, number, number, number], px: number): Promise<Uint8Array> {
  const w = Math.max(1, Math.ceil(a * px)), h = Math.max(1, Math.ceil(b * px)), sx = w / a, sy = h / b;
  const c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h });
  drawOn(c.getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D, drawing(svg), [sx, 0, 0, sy, -x * sx, -y * sy], w, h);
  return webp(c);
}

// ---- taking the film down: the costume branch's kit/take.ts (07b43976f), for a moment played once and then held
/** A thing that moves: where its numbers are in a row, and the parts that ride on it. */
interface Thing { o: number; n: number; mine: number[] }

/** The params that leap somewhere (a drawing gone at once and another there, a shape changed on a blink) where the way between two moments
 *  would show it half gone for a picture or two: they are kept tick by tick. */
function leaps({ params, rows }: Rows, parts: Part[], at: number[], back: number, on: (part: number, i: number) => boolean) {
  const first = rows[0].length - params.length, end = rows.length, m = at.length, r = at.indexOf(back), w = [0, 0, 0, 0], o: Record<string, number[]> = {};
  // (how far a whole step of it carries a point, in units; how solid a part is counts 20, so it is never 15 hundredths off)
  const far = new Map<string, [number, number][]>(), ask = (k: string, i: number, u: number) => far.set(k, [...(far.get(k) ?? []), [i, u]]), most = (a: ArrayLike<number>, b?: ArrayLike<number>) => { let v = 0; for (let j = 0; j < a.length; j++) v = Math.max(v, Math.abs(a[j] - (b ? b[j] : 0))); return v; };
  parts.forEach((p, i) => {
    if (p.fade) ask(p.fade, i, 20); for (const q of p.morph ?? []) ask(q.by, i, most(q.d));
    if (p.kind === 'skin' && p.keys) { const { by, at: t, rest: k } = p.keys; ask(by, i, Math.max(...k.map((q, j) => (j ? most(q, k[j - 1]) / Math.abs(t[j] - t[j - 1]) : 0)))); }
  });
  const of = (k: number) => (k < 0 ? (r ? 0 : m - 1) : k < m ? k : k - m + r), gap = (k: number) => (at[k + 1] ?? end) - at[k];
  for (const [name, asked] of far) {
    const c = first + params.indexOf(name); if (c < first) continue; const off = new Float32Array(end);
    for (let i = 0; i < m; i++) { const z = of(i - 1), y = of(i + 1), e = of(i + 2); for (let t = 1; t < gap(i); t++) { weigh(t, gap(i), i || !r ? gap(z) : 0, gap(y), w); off[at[i] + t] = Math.abs(rows[at[z]][c] * w[0] + rows[at[i]][c] * w[1] + rows[at[y]][c] * w[2] + rows[at[e]][c] * w[3] - rows[at[i] + t][c]); } }
    if (!asked.some(([i, u]) => off.some((v, t) => v * u > FAR && on(i, t)))) continue;
    const J: number[] = []; for (let t = 0; t < end; t++) { const v = Math.round(rows[t][c] * 128) / 128; if (J[J.length - 1] !== v) J.push(t, v); } o[name] = J;
  }
  return o;
}
/** What nobody sees waits where it was last seen, or where it is seen next: out of sight it may be far away, and the way between
 *  two moments would carry it across the picture. `on`: whether a part shows at a tick. */
function still(rows: Rows['rows'], things: Thing[], on: (part: number, i: number) => boolean) {
  for (const { o, n, mine } of things) {
    const seen = rows.flatMap((_, i) => (mine.some((k) => on(k, i)) ? [i] : [])); if (seen.length === rows.length) continue; if (!seen.length) { for (const r of rows) r.fill(0, o, o + n); continue; }
    const kept = seen.map((i) => rows[i].slice(o, o + n)); let s = 0;
    rows.forEach((r, i) => {
      while (s + 1 < seen.length && Math.abs(seen[s + 1] - i) < Math.abs(seen[s] - i)) s++; const far = Math.abs(seen[s] - i); if (!far) return;
      // (right before and after it is seen it moves on as it does, unless it leaps)
      if (far > 4 || r.slice(o, o + n).some((v, j) => Math.abs(v - kept[s][j]) > 40 * far)) r.set(kept[s], o);
    });
  }
}
/** The ticks to keep: far apart while he holds still, closer and closer (down to every one) where something that shows would be too far
 *  from its place without it. */
function moments(rows: Rows['rows'], back: number, things: Thing[], middles: number[][], on: (part: number, i: number) => boolean) {
  const end = rows.length, w = [0, 0, 0, 0], at: number[] = []; for (let i = 0; i < end; i = i < back ? Math.min(back, i + LONG) : i + LONG) at.push(i);
  const all = things.filter((q) => q.mine.length).map((q) => { const m = middles[q.o >> 3]; return { ...q, m, r: q.n === 8 && m ? 1 / (32 * m[3]) : 0, seen: rows.map((_, i) => q.mine.some((k) => on(k, i))) }; }), n = (i: number) => (i < end ? i : i - end + back);
  // (whether something is too far off at tick `t` between the moments `a` and `c`)
  const bad = (z: number, a: number, c: number, e: number, t: number) => {
    weigh(t - a, c - a, a - z, e - c, w); const A = rows[z], B = rows[a], C = rows[n(c)], E = rows[n(e)], r = rows[t], q = rows[t - 1]; let j = 0;
    const off = (k: number) => A[k] * w[0] + B[k] * w[1] + C[k] * w[2] + E[k] * w[3] - r[k], went = (k: number) => r[k] - q[k];
    return all.some(({ o, n: long, m, r: far, seen }) => {
      if (!seen[t]) return false; if (!far) { for (j = o; j < o + long; j++) if (Math.abs(off(j)) > Math.max(FAR, Math.abs(went(j)) * FAST)) return true; return false; }
      const size = (f: (k: number) => number, k: number) => Math.abs(f(k) * m[0] + f(k + 1) * m[1] + f(k + 2) * m[2] + f(k + 3)) + Math.hypot(f(k), f(k + 1), f(k + 2)) * far;
      return size(off, o) > Math.max(FAR, size(went, o) * FAST) || size(off, o + 4) > Math.max(FAR, size(went, o + 4) * FAST);
    });
  };
  for (let i = 0; i < at.length; i++) {
    const a = at[i], c = at[i + 1] ?? end, z = i ? at[i - 1] : a, e = at[i + 2] ?? end + (at[at.indexOf(back) + i + 2 - at.length] - back);
    for (let t = a + 1; t < c; t++) if (bad(z, a, c, e, t)) { at.splice(i + 1, 0, (a + c) >> 1); i = Math.max(-1, i - 3); break; }
  }
  return at;
}
/** The middle of what each bone carries, and how fine its turn is kept: a sixteenth of a unit at its furthest point. */
function about(parts: Part[], bones: number) {
  const at: number[][][] = Array.from({ length: bones }, () => []);
  for (const p of parts) if (p.kind === 'skin') p.bone.forEach((b, j) => { if (p.share[j] > 0.02) { const i = Math.floor(j / 3) * 3; for (const r of [p.rest, ...(p.keys?.rest ?? [])]) at[b].push([r[i], r[i + 1], r[i + 2]]); } });
  return at.map((L) => {
    if (!L.length) return [0, 0, 0, 1 / 4096]; const c = [0, 1, 2].map((k) => { const v = L.map((q) => q[k]); return Math.round((Math.min(...v) + Math.max(...v)) / 2); });
    return [...c, 1 / Math.ceil(Math.max(1, ...L.map((q) => Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2]))) * 16)];
  });
}
