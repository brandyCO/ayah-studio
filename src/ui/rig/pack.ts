// A drawing and its film in one file, for a player that is not this one (Android, iPhone): a line of JSON that says what is
// where, then plain numbers. Little-endian: [length of the JSON, 4 bytes][JSON, padded with spaces to a multiple of 4]
// [32-bit floats][16-bit: the film][bytes: which bones]. The pictures travel beside it, in the order of `pics`.
//   floats: `rest`, `share`, `d`, `at` are places in them, counted in numbers; `bone` is a place in the bytes.
import type { Film } from './film';
import type { Part, Pic } from './mesh';

export function pack(parts: Part[], film: Film): { file: ArrayBuffer; pics: Pic[] } {
  const pics: Pic[] = [], F: Float32Array[] = [], B: Uint8Array[] = []; let nf = 0, nb = 0;
  const pic = (p: Pic) => { const i = pics.findIndex((q) => q.svg === p.svg); return i < 0 ? pics.push(p) - 1 : i; }, floats = (a: ArrayLike<number>) => { const at = nf; F.push(Float32Array.from(a)); nf += a.length; return at; }, bytes = (a: Uint8Array) => { const at = nb; B.push(a); nb += a.length; return at; };
  const list = parts.map((p) => {
    const all = { name: p.name, kind: p.kind, pic: pic(p.pic), box: p.pic.box, cols: p.cols, rows: p.rows, when: p.when, always: p.always, plain: p.plain, fade: p.fade };
    if (p.kind === 'form') return { ...all, solids: p.solids, lumps: p.lumps, joints: p.joints, tones: p.tones, part: p.part && { ...p.part, only: p.part.only && p.lumps.map((_, i) => +p.part!.only!(i)) } };
    const bent = { ...all, morph: p.morph?.map((m) => ({ by: m.by, d: floats(m.d) })) };
    return p.kind === 'skin' ? { ...bent, rest: floats(p.rest), bone: bytes(p.bone), share: floats(p.share), keys: p.keys && { by: p.keys.by, at: p.keys.at, rest: p.keys.rest.map(floats) } }
      : { ...bent, line: p.line, at: p.at, round: p.round, other: p.other && pic(p.other), wide: p.wide && floats(p.wide), band: p.band, shade: p.shade };
  });
  const text = JSON.stringify({ v: 1, parts: list, film: film.head, floats: nf, bytes: nb }), pad = text.padEnd(Math.ceil(text.length / 4) * 4), head = new TextEncoder().encode(pad), file = new ArrayBuffer(4 + head.length + nf * 4 + film.d.byteLength + nb);
  new DataView(file).setUint32(0, head.length, true); new Uint8Array(file).set(head, 4); let o = 4 + head.length;
  for (const a of F) { new Float32Array(file, o, a.length).set(a); o += a.byteLength; }
  new Int16Array(file, o, film.d.length).set(film.d); o += film.d.byteLength; for (const a of B) { new Uint8Array(file, o, a.length).set(a); o += a.length; }
  return { file, pics };
}
