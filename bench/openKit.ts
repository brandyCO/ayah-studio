// What every opening film shares (openCamel.ts, openKurdish.ts): who wears it, the easing, the arms, the words and buttons.
import { DEFAULT, normalize, setAnime, setClean, type Fig } from '../src/ui/figure';
import type { P3 } from '../src/ui/costume3d';
import type { Limb } from '../src/ui/costumes/common';
setAnime(true); setClean(false);
export const q = new URLSearchParams(location.search), WHO: Record<string, Partial<Fig>> = {
  man: { body: 0, skin: 2, hair: 1, beard: 1, head: 0, outfit: 0, hold: 0 }, woman: { body: 1, skin: 1, head: 2, headC: 6, outfit: 3, hold: 0, beard: 0 },
  boy: { body: 2, skin: 4, hair: 2, head: 0, outfit: 0, hold: 0, beard: 0 }, girl: { body: 3, skin: 3, hair: 5, hairC: 1, head: 0, outfit: 3, hold: 0, beard: 0 },
};
export const F = normalize({ ...DEFAULT, ...WHO[q.get('who') ?? 'man'] } as Fig);
export const n = (x: number) => Math.round(x * 100) / 100, TAU = Math.PI * 2;
export const seg = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const io = (k: number) => k * k * (3 - 2 * k), out = (k: number) => 1 - (1 - k) ** 3;
/** From 0 to 1 past its mark and back (f swings a second, z how soon they die). */
export const spr = (t: number, f: number, z: number) => (t <= 0 ? 0 : 1 - Math.exp(-z * TAU * f * t) * Math.cos(TAU * f * Math.sqrt(1 - z * z) * t));
export const ring = (t: number, f: number, z: number) => (t <= 0 ? 0 : Math.exp(-z * TAU * f * t) * Math.cos(TAU * f * t));

// ---- arms
export type Arms = [Limb, Limb];
export const arm = (s: P3, e: P3, h: P3, hand?: Limb['hand'], ang?: number): Limb => ({ s, e, h, hand, ang });
export const mir = (l: Limb): Limb => ({ ...l, s: [-l.s[0], l.s[1], l.s[2]], e: [-l.e[0], l.e[1], l.e[2]], h: [-l.h[0], l.h[1], l.h[2]] });
export const pair = (l: Limb): Arms => [mir(l), l];
export const mixArms = (a: Arms, b: Arms, k: number): Arms => [0, 1].map((i) => { const A = a[i], B = b[i], m = (p: P3, r: P3) => p.map((x, j) => mix(x, r[j], k)) as P3, o = k < 0.5 ? A : B; return { s: m(A.s, B.s), e: m(A.e, B.e), h: m(A.h, B.h), hand: o.hand, ang: undefined }; }) as Arms;
export const at = <T,>(L: [number, T][], t: number) => { let v = L[0][1]; for (const [a, b] of L) if (t >= a) v = b; return v; };
export function blend(a: string, b: string, k: number) { const h = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), A = h(a), B = h(b); return `#${A.map((x, i) => Math.round(mix(x, B[i], Math.max(0, Math.min(1, k)))).toString(16).padStart(2, '0')).join('')}`; }
export const star = (x: number, y: number, r: number, c: string) => `<path d="M${x},${y - r}Q${x + r * 0.14},${y - r * 0.14} ${x + r},${y}Q${x + r * 0.14},${y + r * 0.14} ${x},${y + r}Q${x - r * 0.14},${y + r * 0.14} ${x - r},${y}Q${x - r * 0.14},${y - r * 0.14} ${x},${y - r}Z" fill="${c}"/>`;

/** From each time on the arms spring to the pose. */
export function springArms(L: [at: number, to: Arms, speed: number][], t: number): Arms {
  let a = L[0][1];
  for (let i = 1; i < L.length; i++) if (t > L[i][0]) a = mixArms(a, L[i][1], Math.min(1.12, spr(t - L[i][0], L[i][2], 0.62)));
  return a;
}
const pop = (t: number, f = 2.4, z = 0.58) => Math.max(0, spr(t, f, z));
export interface Words { tag: string; pill: [face: string, edge: string, ink: string]; name: string; line: string; soft: string; btn: string; btnEdge: string }
/** The tag, the name and the line come in one after another, then the buttons; a light passes over the tag at `shine`. */
export function words(t: number, w: Words, A: number, B: number, C: number, D: number, shine: number[] = []): string {
  let s = '';
  const W2 = 34 + w.tag.length * 18.5;
  if (t > A) s += `<g transform="translate(540 184) scale(${n(pop(t - A))})"><rect x="${-W2}" y="-38" width="${2 * W2}" height="82" rx="41" fill="${w.pill[1]}"/><rect x="${-W2}" y="-44" width="${2 * W2}" height="80" rx="40" fill="${w.pill[0]}"/><text x="2" y="12" font-size="44" font-weight="900" fill="${w.pill[2]}" letter-spacing="4">${w.tag}</text>${shine.map((a) => { const k = seg(t, a, a + 0.55); return k > 0 && k < 1 ? `<clipPath id="pl"><rect x="${-W2}" y="-44" width="${2 * W2}" height="80" rx="40"/></clipPath><g clip-path="url(#pl)"><path d="M${n(-W2 - 86 + (2 * W2 + 122) * k)},40l34,-90h34l-34,90Zm50,0l34,-90h12l-34,90Z" fill="#fff" opacity=".75"/></g>` : ''; }).join('')}</g>`;
  if (t > B) s += `<g transform="translate(540 342) scale(${n(pop(t - B))})"><text font-size="112" font-weight="900" fill="#fff">${w.name}</text></g>`;
  if (t > C) s += `<text x="540" y="${n(414 + 14 * (1 - out(seg(t, C, C + 0.3))))}" font-size="46" font-weight="800" fill="${w.soft}" opacity="${n(seg(t, C, C + 0.22))}">${w.line}</text>`;
  if (t > D) { const u = 420 * (1 - Math.min(1.03, spr(t - D, 2, 0.62))); s += `<g transform="translate(0 ${n(u)})"><rect x="90" y="1572" width="900" height="132" rx="38" fill="${w.btnEdge}"/><rect x="90" y="1558" width="900" height="132" rx="38" fill="#fff"/><text x="540" y="1642" font-size="52" font-weight="900" fill="${w.btn}">Wear it</text><text x="540" y="1786" font-size="48" font-weight="900" fill="#fff">Share</text></g>`; }
  return s;
}
/** The finger: its touch, then the ring it sends out. */
export function press(t: number, TAP: number, x: number, y: number): string {
  if (t < TAP - 0.14 || t > TAP + 0.42) return '';
  const dn = io(seg(t, TAP - 0.14, TAP)), up = seg(t, TAP + 0.05, TAP + 0.2), k = out(seg(t, TAP, TAP + 0.42));
  return (up < 1 ? `<circle cx="${x}" cy="${y}" r="${n(78 - 22 * dn + 14 * up)}" fill="#fff" opacity="${n(0.62 * dn * (1 - up))}"/>` : '')
    + (t > TAP ? `<circle cx="${x}" cy="${y}" r="${n(56 + 200 * k)}" fill="none" stroke="#fff" stroke-width="${n(34 * (1 - k))}" opacity="${n(0.9 * (1 - k * k))}"/>` : '');
}
/** Dust puffs out from under the cloth as he lands on it. */
export function dust(t: number, LAND: number, cx: number, gy: number, reach: number, c: [string, string]): string {
  if (t <= LAND || t >= LAND + 0.62) return '';
  let s = '';
  for (const d of [-1, 1]) {
    const k = seg(t, LAND, LAND + 0.62), e = out(k), r0 = Math.sin(Math.PI * Math.min(1, 0.22 + k * 0.78)), X = cx + d * (reach + 96 * e), Y = gy + 2 - 34 * e, B = [[0, 0, 50], [d * 52, 16, 36], [-d * 46, 20, 38], [d * 20, -30, 34]];
    for (const [f, oy] of [[c[1], 8], [c[0], 0]] as [string, number][]) s += `<g fill="${f}">${B.map(([x, yy, rr]) => `<circle cx="${n(X + x * (0.7 + 0.5 * e))}" cy="${n(Y + yy + oy)}" r="${n(rr * r0)}"/>`).join('')}</g>`;
  }
  return s;
}
