// The everyday still as one SVG text (the same framing as bench/everyday.ts), for the speed proof (daycost.html).
import { DEFAULT, normalize, type Fig } from '../src/ui/figure';
import { DAY_REST, DAY_STANCE, everyday } from '../src/ui/costumes/everyday';
const BASE: Record<string, Partial<Fig>> = {
  man: { body: 0, skin: 2, beard: 1, head: 1, headC: 0, outfit: 0, outC: 0 },
  woman: { body: 1, skin: 2, head: 4, headC: 1, outfit: 3, outC: 8 },
  boy: { body: 2, skin: 1, hair: 1, head: 1, headC: 0, outfit: 0, outC: 0 },
  girl: { body: 3, skin: 4, head: 4, headC: 3, glasses: 1, outfit: 3, outC: 5 },
};
export const WHOS = ['man', 'woman', 'boy', 'girl'] as const;
/** The i-th person of a made-up league: the four bases with other skins and colours, so no two are the same picture. */
export function person(i: number): { who: (typeof WHOS)[number]; f: Fig } {
  const who = WHOS[i % 4], f = normalize({ ...DEFAULT, hold: 0, ...BASE[who] } as Fig);
  if (i >= 4) { f.skin = (f.skin + i) % 8; if (f.body % 2) { f.headC = (f.headC + i) % 8; f.outC = (f.outC + i * 3) % 10; } else f.beard = f.body ? 0 : i % 3; }
  return { who, f };
}
export function daySvg(i: number, rest = true): string {
  const { who, f } = person(i), kid = f.body > 1, st = (rest ? DAY_REST : DAY_STANCE)[who];
  return `<svg viewBox="0 0 200 262"><g transform="translate(100 ${kid ? 110.2 : 88}) scale(.74)">${everyday(f, st.deg, st.pose)}</g></svg>`;
}
