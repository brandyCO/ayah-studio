// (From the costume branch claude/project-thread-u2dha8 07b43976f; the everyday drawings have no forms, so their checks are left out.)
// A costume as one small file, `{id}.suit`: what a phone plays (Android, iPhone, the web). docs/costume-file.md says how it is
// laid out, for players that are not this one. `write` makes it from a costume's drawing and film, `read` gives both back.
//   [16 bytes: 'SUIT', version, how long the packed block is, how long it is unpacked][how many pictures, then each one's length]
//   [the block, zlib: JSON head | 16-bit numbers, low bytes then high bytes | which bones and how much of each][the pictures, WebP]
import type { Film, FilmHead } from './film';
import type { Part, Pic, Strip } from './mesh';

const MAGIC = 0x54495553, VERSION = 2;
/** Numbers kept in 16 bits: where they begin among the shorts, how many, and how much one step is. Kept as the change from the
 *  number `step` places before (the same coordinate of the point before). */
export interface Run { at: number; n: number; q: number; step: number }
export interface SuitHead {
  id: string; /** The colour behind it (six hex digits, no #), and its frame: left, top, width, height in the figure's units. */ paper: string; view: [number, number, number, number];
  /** Seconds: how long its opening is, how long it goes round after that, and its best moment for a still picture. */ open: number; loop: number; still: number;
  /** Colours of a figure in one flat colour (./flat). */ flat?: string[];
  /** A light from behind him: the parts marked `rim` drawn again in `colour` (six hex digits) just before the first of them, each
   *  `step` moved [dx, dy] units at an opacity of op × the param `by` (0..1; none while it is 0), so only a warm edge shows round him
   *  on the sides it comes from. */ rim?: { colour: string; by: string; steps: [number, number, number][] };
}
type Said = Record<string, unknown> & { name: string; kind: 'skin' | 'strip'; pic: number; cols: number; rows: number };
export interface SuitFile { head: SuitHead; parts: Part[]; film: Film; /** The pictures, in the order the parts name them: `pic.svg` is `#` and its number. */ pics: Uint8Array[] }

/** Only the bones, lines and params that something in the drawing asks for. */
function trim(parts: Part[], film: Film, rimBy?: string) {
  const h = film.head, bones = new Set<number>(), lines = new Set<string>(), params = new Set<string>(['spin', 'cut', 'flat', 'dye', ...[...h.params, ...Object.keys(h.jumps ?? {})].filter((k) => /^echo\d$/.test(k))]);
  if (rimBy) params.add(rimBy);
  for (const p of parts) {
    for (const m of p.morph ?? []) params.add(m.by); if (p.fade) params.add(p.fade);
    if (p.kind === 'skin') { if (p.keys) params.add(p.keys.by); p.bone.forEach((b, i) => { if (p.share[i]) bones.add(b); }); } else { lines.add(p.line); if (p.shade?.on) params.add(p.shade.on); }
  }
  const B = [...bones].sort((a, b) => a - b), keep: number[] = []; for (const b of B) for (let j = 0; j < 8; j++) keep.push(b * 8 + j);
  let o = h.bones * 8; const L: FilmHead['lines'] = []; for (const [k, n] of h.lines) { if (lines.has(k)) { L.push([k, n]); for (let j = 0; j < n * 2; j++) keep.push(o + j); } o += n * 2; }
  const P: string[] = [], fine: number[] = []; h.params.forEach((k, j) => { if (params.has(k)) { P.push(k); fine.push(h.fine[j]); keep.push(o + j); } });
  const n = h.gaps.length, d = new Int16Array(keep.length * n); keep.forEach((c, i) => d.set(film.d.subarray(c * n, (c + 1) * n), i * n));
  return { bone: new Map(B.map((b, i) => [b, i])), film: { head: { ...h, jumps: Object.fromEntries(Object.entries(h.jumps).filter(([k]) => params.has(k))), bones: B.length, about: B.map((b) => h.about[b]), lines: L, params: P, fine }, d, on: film.on } as Film };
}

/** Every drawing of a costume once, in the order a file keeps them, with the part it is first seen on. */
export function pictures(parts: Part[]): { pic: Pic; of: Part }[] {
  const o: { pic: Pic; of: Part }[] = []; for (const of of parts) for (const pic of [of.pic, of.kind === 'strip' ? of.other : undefined]) if (pic && !o.some((q) => q.pic.svg === pic.svg)) o.push({ pic, of }); return o;
}
/** `art`: the pictures, as WebP, in the order of `pictures`. */
export async function write(head: SuitHead, all: Part[], whole: Film, art: Uint8Array[]): Promise<Uint8Array> {
  const { bone, film } = trim(all, whole, head.rim?.by), pics = pictures(all), shorts: number[] = [], bytes: number[] = [], pic = (p: Pic) => pics.findIndex((q) => q.pic.svg === p.svg);
  const run = (a: ArrayLike<number>, step: number): Run => { let most = 1e-6; for (let i = 0; i < a.length; i++) most = Math.max(most, Math.abs(a[i])); const q = most / 16000, at = shorts.length, v = Array.from(a, (x) => Math.round(x / q)); v.forEach((x, i) => shorts.push(x - (i < step ? 0 : v[i - step]))); return { at, n: v.length, q, step }; };
  // (what nobody ever sets moves nothing: such a shape stays out; anything else that asks for it is a mistake in the costume)
  const known = new Set([...film.head.params, ...Object.keys(film.head.jumps)]), ask = (part: string, by?: string) => { if (by && !known.has(by)) throw new Error(`${part}: nobody sets ${by}`); };
  const parts = all.map((p, i): Said => {
    ask(p.name, p.fade); if (p.kind === 'skin') ask(p.name, p.keys?.by); else ask(p.name, p.shade?.on);
    const said = { name: p.name, kind: p.kind, pic: pic(p.pic), box: p.pic.box, cols: p.cols, rows: p.rows, on: film.on[i], plain: p.plain || undefined, rim: p.rim || undefined, fade: p.fade, morph: p.morph?.filter((m) => known.has(m.by)).map((m) => ({ by: m.by, d: run(m.d, p.kind === 'skin' ? 3 : 2) })) };
    if (p.kind === 'strip') return { ...said, line: p.line, at: p.at, round: p.round, other: p.other && pic(p.other), wide: p.wide && run(p.wide, 1), band: p.band, shade: p.shade };
    // (three bones a point and how much of each, in 255ths: they add up to a whole)
    const at = bytes.length, n = p.bone.length; for (let i = 0; i < n; i++) bytes.push(p.share[i] ? bone.get(p.bone[i])! : 0);
    for (let i = 0; i < n; i += 3) { const s = [1, 2].map((k) => Math.round(p.share[i + k] * 255)); bytes.push(255 - s[0] - s[1], ...s); }
    return { ...said, rest: run(p.rest, 3), hold: at, keys: p.keys && { by: p.keys.by, at: p.keys.at, rest: p.keys.rest.map((r) => run(r, 3)) } };
  });
  const filmAt = shorts.length, F = film.head; for (const x of film.d) shorts.push(x);
  const text = new TextEncoder().encode(JSON.stringify({ ...head, film: { ...F, at: filmAt }, shorts: shorts.length, bytes: bytes.length, parts })), S = Int16Array.from(shorts), ns = S.length, raw = new Uint8Array(4 + text.length + ns * 2 + bytes.length);
  new DataView(raw.buffer).setUint32(0, text.length, true); raw.set(text, 4); const o = 4 + text.length; for (let i = 0; i < ns; i++) { raw[o + i] = S[i] & 255; raw[o + ns + i] = (S[i] >> 8) & 255; } raw.set(bytes, o + ns * 2);
  const block = await through(raw, new CompressionStream('deflate'));
  const out = new Uint8Array(20 + art.length * 4 + block.length + art.reduce((a, b) => a + b.length, 0)), v = new DataView(out.buffer);
  [MAGIC, VERSION, block.length, raw.length, art.length, ...art.map((a) => a.length)].forEach((n, i) => v.setUint32(i * 4, n, true)); let w = 20 + art.length * 4; for (const a of [block, ...art]) { out.set(a, w); w += a.length; }
  return out;
}

export async function read(file: ArrayBuffer): Promise<SuitFile> {
  const v = new DataView(file), u = (i: number) => v.getUint32(i * 4, true); if (u(0) !== MAGIC || u(1) !== VERSION) throw new Error('not a costume this app can play');
  const n = u(4); let w = 20 + n * 4; const raw = await through(new Uint8Array(file, w, u(2)), new DecompressionStream('deflate')); w += u(2);
  const pics = Array.from({ length: n }, (_, i) => { const b = new Uint8Array(file, w, u(5 + i)); w += b.length; return b; });
  const long = new DataView(raw.buffer, raw.byteOffset).getUint32(0, true), { film: f, shorts: ns, parts: said, bytes: _, ...head } = JSON.parse(new TextDecoder().decode(raw.subarray(4, 4 + long)));
  const S = new Int16Array(ns), o = 4 + long, B = raw.subarray(o + ns * 2); for (let i = 0; i < ns; i++) S[i] = raw[o + i] | (raw[o + ns + i] << 8);
  const run = (r: Run) => { const a = new Float32Array(r.n), k = new Int32Array(r.n); for (let i = 0; i < r.n; i++) { k[i] = S[r.at + i] + (i < r.step ? 0 : k[i - r.step]); a[i] = k[i] * r.q; } return a; };
  const morph = (m?: { by: string; d: Run }[]) => m?.map((q) => ({ by: q.by, d: run(q.d) }));
  const parts = (said as (Said & Record<string, never>)[]).map((p): Part => {
    const base = { name: p.name, pic: { svg: `#${p.pic}`, box: p.box as Pic['box'] }, cols: p.cols, rows: p.rows, plain: p.plain, rim: p.rim, fade: p.fade, morph: morph(p.morph) };
    if (p.kind === 'strip') return { ...base, kind: 'strip', line: p.line, at: p.at, round: p.round, other: p.other === undefined ? undefined : { svg: `#${p.other}`, box: p.box }, wide: p.wide && run(p.wide), band: p.band, shade: p.shade } as Strip;
    const m = (p.cols + 1) * (p.rows + 1) * 3, at = p.hold as number, keys = p.keys as { by: string; at: number[]; rest: Run[] } | undefined;
    return { ...base, kind: 'skin', rest: run(p.rest), bone: B.slice(at, at + m), share: Float32Array.from(B.subarray(at + m, at + m * 2), (s) => s / 255), keys: keys && { by: keys.by, at: keys.at, rest: keys.rest.map(run) } };
  });
  const { at: filmAt, ...F } = f as FilmHead & { at: number }, d = S.subarray(filmAt); return { head, parts, film: { head: F, d, on: (said as Said[]).map((p) => p.on as number[]) }, pics };
}
const through = async (b: Uint8Array, s: CompressionStream | DecompressionStream) => new Uint8Array(await new Response(new Blob([b as BlobPart]).stream().pipeThrough(s)).arrayBuffer());
