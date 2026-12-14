// An-Nawawi's Forty as units (spec "How a unit is built"): his order, two hadiths a unit, a long one alone. Two
// neighbours share a unit only when their Arabic together is at most PAIR words; units go 5 to a level.
export const PAIR = 130, PER_LEVEL = 5;
const words = (s) => String(s || '').trim().split(/\s+/).filter(Boolean).length;
/** ids in order + Arabic text of each → [{ id, level, n: [first, last] Nawawi number, ids }] */
export function arbainSplit(list, arText) {
  const out = [];
  for (let i = 0; i < list.length;) {
    const [n, id] = list[i], next = list[i + 1];
    const pair = next && words(arText(id)) + words(arText(next[1])) <= PAIR;
    const ids = pair ? [id, next[1]] : [id];
    out.push({ id: `h${out.length + 1}`, level: Math.floor(out.length / PER_LEVEL), n: [n, pair ? next[0] : n], ids });
    i += ids.length;
  }
  return out;
}
