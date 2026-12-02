// The badge moment's drawn parts (pure strings), shared by the web moment (celebrate.ts) and the phone's
// (native/moments/badgeScene.ts).
import { edge, two } from './roomHQ';

export const TIER_C = [
  ['#ffe0c2', '#e7a266', '#b8723a', '#6e3f1c'],
  ['#ffffff', '#e3eaf1', '#a9b6c3', '#55606b'],
  ['#fff1b8', '#ffd25a', '#dc9f28', '#7d5710'],
  ['#f3eeff', '#c4b0ff', '#8a6ae8', '#3a2680'],
  ['#ffffff', '#cff4ff', '#7fd0f2', '#1f5f8f'],
];
export const ring = (n: number, r: number, f: (x: number, y: number, a: number, i: number) => string) =>
  Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 - Math.PI / 2; return f(100 + r * Math.cos(a), 100 + r * Math.sin(a), a, i); }).join('');
export const petals = (n: number, len: number, w: number, c: string[], phase = 0) => {
  const d = `M100 100C${100 + w} ${100 - len * .3} ${100 + w} ${100 - len * .7} 100 ${100 - len}C${100 - w} ${100 - len * .7} ${100 - w} ${100 - len * .3} 100 100Z`;
  return Array.from({ length: n }, (_, i) => `<g transform="rotate(${(i * 360) / n + phase} 100 100)">${two(d, c[0], c[1], -1.5, -1.5)}</g>`).join('');
};
export function branch(sx: number, c: string[]) {
  let out = '';
  for (let i = 0; i < 7; i++) {
    const t = Math.PI / 2 + sx * (0.42 + i * 0.25);
    const x = 100 + 84 * Math.cos(t), y = 100 + 84 * Math.sin(t);
    const tang = t + sx * Math.PI / 2;
    for (const side of [-1, 1]) {
      const dir = tang + side * 0.6 * sx, len = 22 - i * 1.3, wid = 7.5 - i * .45;
      const tx = x + Math.cos(dir) * len, ty = y + Math.sin(dir) * len;
      const nx = -Math.sin(dir) * wid, ny = Math.cos(dir) * wid, mx = (x + tx) / 2, my = (y + ty) / 2;
      const d = `M${x.toFixed(1)} ${y.toFixed(1)}Q${(mx + nx).toFixed(1)} ${(my + ny).toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}Q${(mx - nx).toFixed(1)} ${(my - ny).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}Z`;
      out += edge(d, c[3], 2) + two(d, c[1], c[2], -1.2, -1.2);
    }
  }
  return out;
}

const P = (r: number, t: number) => `${(100 + r * Math.cos(t)).toFixed(1)} ${(100 + r * Math.sin(t)).toFixed(1)}`;
/** Each tier's backdrop drawings (view box 0 0 200 200), by name. */
export const BM = {
  halo: (c: string[]) => `<circle cx="100" cy="100" r="99" fill="none" stroke="${c[1]}" stroke-width="5" opacity=".45"/><circle cx="100" cy="100" r="108" fill="none" stroke="${c[0]}" stroke-width="1.6" opacity=".5"/>`,
  outer: (c: string[]) => petals(24, 128, 9, [c[1], c[2]], 7.5).replace(/<g /g, '<g opacity=".38" '),
  glow: (c: string[]) => `<circle cx="100" cy="100" r="74" fill="${c[1]}" opacity=".16"/><circle cx="100" cy="100" r="54" fill="${c[1]}" opacity=".2"/>`,
  dust: (c: string[]) => `<ellipse cx="100" cy="164" rx="62" ry="12" fill="none" stroke="${c[0]}" stroke-width="3" opacity=".6"/>`,
  sq: (rot: number, c: string[]) => { const d = `M${100 - 56} ${100 - 56}H${100 + 56}V${100 + 56}H${100 - 56}Z`; return `<g transform="rotate(${rot} 100 100)" opacity=".38">${edge(d, c[3], 3)}${two(d, c[1], c[2], -2.5, -2.5)}</g>`; },
  sun: (c: string[]) => ring(24, 0, (_x, _y, a, i) => {
    const w = Math.PI / 24;
    return `<path d="M${P(26, a - w * .5)}L${P(104, a - w * .9)}L${P(104, a + w * .9)}L${P(26, a + w * .5)}Z" fill="${i % 2 ? c[2] : c[0]}" opacity="${i % 2 ? .3 : .42}"/>`;
  }),
  laurel: (sx: number) => branch(sx, ['#bff5d8', '#4fd19b', '#1f9a6a', '#0b5a3c']),
  pa: (c: string[]) => petals(12, 100, 15, [c[1], c[2]]),
  pb: (c: string[]) => petals(12, 76, 12, [c[0], c[1]], 15),
  pillar: () => `<rect x="72" y="-120" width="56" height="230" rx="28" fill="#fff" opacity=".18"/><rect x="88" y="-120" width="24" height="230" rx="12" fill="#fff" opacity=".32"/>`,
  beams: (c: string[]) => ring(8, 0, (_x, _y, a, i) => `<path d="M${P(10, a - .12)}L${P(150, a - .05)}L${P(150, a + .05)}L${P(10, a + .12)}Z" fill="${i % 2 ? c[1] : '#fff'}" opacity="${i % 2 ? .28 : .4}"/>`),
  gems: (c: string[]) => ring(12, 90, (x, y, a) => {
    const d = `M${x.toFixed(1)} ${(y - 7).toFixed(1)}L${(x + 4.5).toFixed(1)} ${y.toFixed(1)}L${x.toFixed(1)} ${(y + 7).toFixed(1)}L${(x - 4.5).toFixed(1)} ${y.toFixed(1)}Z`;
    return `<g transform="rotate(${((a * 180) / Math.PI + 90).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})">${edge(d, c[3], 1.5)}${two(d, c[0], c[2], -1.2, -1.2)}</g>`;
  }),
};
/** The cracks that run through the old badge at a tier-up (view box 0 0 200 200). */
export const CRACK_PATHS = ['M100 46l-9 26 14 12-11 22 8 18', 'M64 92l22 6 8 18-12 20', 'M138 82l-18 14 4 20 16 14', 'M78 140l20-10 22 6'];
/** Twelve shards of the old badge: where each sits (% of the badge), its size, its corners and where it flies. */
export function shardPlan(step: number) {
  let seed = step * 97 + 13;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  return Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2 + rnd() * 0.4, r = 8 + rnd() * 18;
    const x = 50 + r * Math.cos(a), y = 50 + r * Math.sin(a);
    const pts = [0, 1, 2].map((k) => [Math.round(50 + 50 * Math.cos(a + k * 2.1 + rnd())), Math.round(50 + 50 * Math.sin(a + k * 2.1 + rnd()))] as [number, number]);
    const w = 9 + rnd() * 8, ang = Math.round(rnd() * 360);
    return { x, y, w, pts, ang, dx: Math.cos(a) * (90 + rnd() * 80), dy: Math.sin(a) * (90 + rnd() * 80) + 30, rot: (rnd() - 0.5) * 540 };
  });
}
/** The Diamond moment's glints over the badge: x %, y %, delay s. */
export const BM_GLINTS = [[22, 24, 0], [80, 30, .7], [70, 76, 1.4], [26, 70, 2.1], [52, 8, 1.1], [90, 58, 1.8]];
