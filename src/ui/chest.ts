// Reward chests (Me → today's goals, the adhkar session): each goal shows the chest it opens, sized by the
// Light inside. Five treasure chests (owner-approved round 3, 2026-12-01), all drawn here in SVG:
//   0 wood      ≤ 10 Light   warm planks, iron straps and brackets
//   1 brass     ≤ 20         copper wood, brass metal, two coins on the ground
//   2 cedar     ≤ 45         dark cedar, gold, the khatam star on the lid, three coins
//   3 emerald   ≤ 99         emerald, gold, the khatam and gems
//   4 light     100+         pearl and gold, a white khatam, light breathing out of the seam
// States: locked (resting, softly breathing, a little muted), ready (shakes now and then and the lid
// lifts a crack with light behind it, heavier chests shake harder and more slowly), open (claimed:
// lid up, quiet). The amount inside is always shown: never a random prize.
import { h } from './dom';
import { rewardPalette } from './theme';
import { hijriDate } from '../data/hijri';
import './chest.css';

export type ChestTier = 0 | 1 | 2 | 3 | 4;
export type ChestState = 'locked' | 'ready' | 'open';

export const chestTier = (light: number): ChestTier => (light >= 100 ? 4 : light >= 50 ? 3 : light >= 25 ? 2 : light >= 15 ? 1 : 0);

// Each material (owner-approved treasure chests, 2026-12-01): body / shade, plank lines, metal / shade, the gem in
// the khatam, how many coins lie on the ground.
interface Mat { body: string; shade: string; line: string; metal: string; mshade: string; gem: string; coins: number; star?: boolean; gems?: boolean; glow?: boolean }
const MATS: Mat[] = [
  { body: '#cf8f55', shade: '#a2663a', line: '#86512b', metal: '#b9c2cc', mshade: '#7d8794', gem: '#7cc7ff', coins: 0 },
  { body: '#c9743f', shade: '#9a4f25', line: '#7a3c1a', metal: '#ffd36e', mshade: '#d0952e', gem: '#5fd0ff', coins: 2 },
  { body: '#8a4e2e', shade: '#62331b', line: '#4a2412', metal: '#ffdf80', mshade: '#d39a2e', gem: '#ff5c8a', coins: 3, star: true },
  { body: '#1db37f', shade: '#0e7a55', line: '#0a6446', metal: '#ffe08a', mshade: '#d6a033', gem: '#ff4f7a', coins: 3, star: true, gems: true },
  { body: '#fff3da', shade: '#e8cf9e', line: '#d9b878', metal: '#ffc93b', mshade: '#e0921c', gem: '#7de3ff', coins: 4, star: true, gems: true, glow: true },
];

// The Ramadan skin (seasons phase 4, owner go 2026-12-01): through the month the wood, brass and cedar chests turn the
// blues and violet of a Ramadan night, and every lid carries a gold crescent and star instead of the khatam. Emerald and
// pearl keep their own cloth. The Light inside never changes.
const RAMADAN: Partial<Mat>[] = [
  { body: '#5c62c4', shade: '#3f4396', line: '#2e3178' },
  { body: '#3d55c0', shade: '#283b91', line: '#1d2b72' },
  { body: '#56399e', shade: '#3a2575', line: '#2a1a5a' },
  {}, {},
];
const crescent = (x: number, y: number, r: number, c: string, c2: string) => {
  const d = (dx: number, dy: number) => { const px = x + dx + r * .5, t = y + dy - r * .866, b = y + dy + r * .866; return `M${px} ${t}A${r} ${r} 0 1 0 ${px} ${b}A${r * .78} ${r * .78} 0 0 1 ${px} ${t}Z`; };
  const st = (sx: number, sy: number, k: number) => `M${sx} ${sy - k}L${sx + k * .3} ${sy - k * .3}L${sx + k} ${sy}L${sx + k * .3} ${sy + k * .3}L${sx} ${sy + k}L${sx - k * .3} ${sy + k * .3}L${sx - k} ${sy}L${sx - k * .3} ${sy - k * .3}Z`;
  return `<path d="${d(1, 2)}" fill="${c2}"/><path d="${d(0, 0)}" fill="${c}"/><path d="${st(x + r * .95, y - r * .35, r * .42)}" fill="${c}"/>`;
};

let uid = 0;
const dk = (c: string, k = 0.25) => tint(c, '#24123a', k);
const lt = (c: string, k = 0.4) => tint(c, '#ffffff', k);
function tint(a: string, b: string, k: number) {
  const x = (c: string, i: number) => parseInt(c.slice(i, i + 2), 16);
  return '#' + [1, 3, 5].map((i) => Math.round(x(a, i) + (x(b, i) - x(a, i)) * k).toString(16).padStart(2, '0')).join('');
}
/** A flat shape in two tones: the shade, and the base shifted up-left inside it (no outline, one shine). */
function shaded(tag: string, attrs: string, base: string, shade: string, dx: number, dy: number, extra = '') {
  const id = `ck${++uid}`;
  return `<clipPath id="${id}"><${tag} ${attrs}/></clipPath><${tag} ${attrs} fill="${shade}"/><g clip-path="url(#${id})"><${tag} ${attrs} fill="${base}" transform="translate(${dx},${dy})"/>${extra}</g>`;
}
const coin = (x: number, y: number, r = 9) =>
  `<circle cx="${x}" cy="${y + 2}" r="${r}" fill="#e0a000"/><circle cx="${x}" cy="${y}" r="${r}" fill="#ffd23f"/><circle cx="${x}" cy="${y}" r="${r * 0.55}" fill="none" stroke="#e0a000" stroke-width="2"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.22}" fill="#fff8d0"/>`;
const gem = (x: number, y: number, k: number, c: string) =>
  `<g transform="translate(${x},${y}) scale(${k})"><path d="M-10,-4L-5,-10L5,-10L10,-4L0,10Z" fill="${dk(c)}"/><path d="M-10,-4L-5,-10L5,-10L10,-4L0,4Z" fill="${c}"/><path d="M-5,-8L-1,-8L-4,-4Z" fill="#fff"/></g>`;
const khatam = (x: number, y: number, c: string, c2: string) =>
  `<g transform="translate(${x},${y})"><rect x="-10" y="-10" width="20" height="20" rx="2" fill="${c}"/><rect x="-10" y="-10" width="20" height="20" rx="2" fill="${c}" transform="rotate(45)"/><circle r="5" fill="${c2}"/></g>`;

/** The chest picture (viewBox 80 × 76): a treasure chest with planks, a barrel lid, metal straps, rim and corner
 *  brackets, a keyhole plate, coins on the ground from Brass up, the khatam star from Cedar up, gems from Emerald.
 *  Drawn in the approved sheet's own units and scaled in (`ART`), so it keeps the old frame: the lid's seam lies
 *  at y 38.2 and the cracks and moments line up.
 *  Speed (owner 2026-11-10, "60fps, every animation"): the picture is a stack of SVGs with the same view-box —
 *  aura, shadow, the light in the seam, box, the heap of treasure inside, lid (outside + its dark inside), the
 *  lock plate, four glints — and every moving part is an HTML layer (`span.ck-aura`, `.ck-mouth`, `.ck-heap`,
 *  `.ck-lid`, `.ck-in`, `.ck-lock`, `.ck-gl`) the compositor moves or fades without repainting anything. */
const ART = 'translate(1.842 .026) scale(.3816)';
export function chestArt(tier: ChestTier): HTMLElement {
  const ram = hijriDate(new Date())?.month === 9;
  const m = ram ? { ...MATS[tier], ...RAMADAN[tier] } : MATS[tier];
  const P = rewardPalette();
  const id = `ck${++uid}`;
  const B = m.body, Bd = m.shade, M = m.metal, Md = m.mshade;
  const grad = `<radialGradient id="${id}g" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${P.core}"/><stop offset=".45" stop-color="${P.hi}" stop-opacity=".8"/><stop offset="1" stop-color="${P.n3}" stop-opacity="0"/></radialGradient>`;
  const sv = (inner: string, vb = '0 0 80 76') => `<svg viewBox="${vb}" aria-hidden="true">${inner}</svg>`;
  const art = (inner: string) => sv(`<g transform="${ART}">${inner}</g>`);
  // The box: planks, corner brackets, straps and the coins on the ground.
  const strap = (x: number) => `<rect x="${x}" y="94" width="20" height="70" rx="5" fill="${Md}"/><rect x="${x}" y="94" width="16" height="66" rx="5" fill="${M}"/><circle cx="${x + 8}" cy="106" r="3" fill="${lt(M, 0.55)}"/><circle cx="${x + 8}" cy="150" r="3" fill="${lt(M, 0.55)}"/>`;
  const ground = [[182, 166], [16, 168], [194, 160], [6, 160]].slice(0, m.coins)
    .map(([x, y]) => `<ellipse cx="${x}" cy="${y + 2}" rx="9" ry="4" fill="#e0a000"/><ellipse cx="${x}" cy="${y}" rx="9" ry="4" fill="#ffd23f"/>`).join('')
    + (m.coins >= 3 ? coin(188, 152, 8) : '');
  const box = `<rect x="24" y="100" width="152" height="70" rx="16" fill="${dk(Bd)}"/>`
    + shaded('rect', 'x="24" y="94" width="152" height="70" rx="16"', B, Bd, -6, -4,
      `<path d="M34,122H86M110,122H166M34,144H70M94,144H166" stroke="${m.line}" stroke-width="3.5" stroke-linecap="round" opacity=".7"/><path d="M72,108q6,4 12,0M128,154q6,4 12,0" stroke="${m.line}" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".45"/>`)
    + [[24, 1], [176, -1]].map(([x, d]) => `<path d="M${x},138L${x + d * 10},138L${x + d * 10},154L${x + d * 26},154L${x + d * 26},164L${x + d * 10},164Q${x},164 ${x},154Z" fill="${M}"/>`).join('')
    + strap(46) + strap(134) + ground
    + (m.glow ? '<path d="M150,102q4,14 -6,24" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="0.1 7"/>' : '')
    ;
  // The lock plate sits across the seam; it fades away when the lid opens.
  const lock = `<g transform="translate(100,100)"><rect x="-19" y="-18" width="38" height="44" rx="12" fill="${Md}"/><rect x="-19" y="-20" width="38" height="42" rx="12" fill="${M}"/><rect x="-13" y="-15" width="14" height="5" rx="2.5" fill="${lt(M, 0.6)}"/><circle cx="0" cy="-1" r="6.5" fill="${dk(Md, 0.55)}"/><path d="M-4,2L4,2L2.5,13L-2.5,13Z" fill="${dk(Md, 0.55)}"/></g>`;
  // The heap inside, seen once the lid is up; cut at the box's rim so it sits inside.
  const heapCoins: [number, number, number][] = [[50, 86, 10], [70, 74, 11], [92, 66, 11], [116, 64, 11], [138, 72, 10], [156, 86, 9], [80, 90, 10], [104, 84, 11], [128, 90, 10], [60, 98, 9], [146, 98, 9]];
  const heap = `<clipPath id="${id}h"><rect x="0" y="0" width="200" height="97"/></clipPath><g clip-path="url(#${id}h)">`
    + `<path d="M30,100Q40,64 70,70Q86,50 104,62Q124,48 140,66Q166,62 170,100Z" fill="${dk('#ffc21a', 0.1)}"/>`
    + heapCoins.map(([x, y, r]) => coin(x, y, r)).join('')
    + gem(98, 52, 1.3, m.gem) + gem(140, 56, 1, '#ff5c8a') + gem(64, 62, 0.9, '#3fd17f')
    + '<path d="M120,96q8,-30 30,-26" stroke="#fff8e6" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="0.1 9"/></g>';
  // The barrel lid with its rim, straps over the dome, the khatam and gems; its dark inside shows when it opens.
  const lidD = 'd="M18,96L18,78Q18,34 100,34Q182,34 182,78L182,96Q182,100 178,100L22,100Q18,100 18,96Z"';
  const lid = `<path ${lidD} fill="${dk(Bd)}" transform="translate(0,6)"/>`
    + shaded('path', lidD, B, Bd, -6, -5, `<path d="M24,58Q100,40 176,58M20,80Q100,64 180,80" stroke="${m.line}" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".7"/>`)
    + `<path d="M34,70Q38,48 74,44" stroke="${lt(B, 0.55)}" stroke-width="9" fill="none" stroke-linecap="round"/>`
    + `<rect x="14" y="88" width="172" height="14" rx="7" fill="${Md}"/><rect x="14" y="86" width="172" height="12" rx="6" fill="${M}"/><rect x="24" y="88" width="60" height="4" rx="2" fill="${lt(M, 0.55)}"/>`
    + `<path d="M46,98L46,46Q55,40 66,39L66,98Z" fill="${M}"/><path d="M134,98L134,39Q145,40 154,46L154,98Z" fill="${M}"/>`
    + `<circle cx="56" cy="56" r="3" fill="${lt(M, 0.55)}"/><circle cx="144" cy="56" r="3" fill="${lt(M, 0.55)}"/>`
    + (ram ? crescent(98, 64, 14, M, Md) : m.star ? khatam(100, 62, M, m.glow ? '#fff' : m.gem) : '')
    + (m.gems ? gem(28, 62, 0.6, '#ff5c8a') + gem(172, 62, 0.6, '#3fd17f') : '');
  const inside = `<path d="M26,96L26,80Q26,46 100,46Q174,46 174,80L174,96Z" fill="${dk(Bd, 0.45)}"/>`;
  const el = h('span', { class: 'ck-art', 'aria-hidden': 'true' });
  el.innerHTML = `
    <span class="ck-aura">${sv(`<defs>${grad}</defs>${m.glow ? Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30} 40 40)" d="M40 40L37.5 2H42.5Z" fill="${P.hi}" opacity="${i % 2 ? .18 : .32}"/>`).join('') : ''}<circle cx="40" cy="40" r="34" fill="url(#${id}g)" opacity=".5"/>`)}</span>
    ${sv('<ellipse class="ck-shadow" cx="40" cy="65.9" rx="30.5" ry="3.1" fill="#000" fill-opacity=".14"/>')}
    <span class="ck-mouth">${sv(`<ellipse cx="40" cy="37.5" rx="28" ry="7" fill="url(#${id}g)"/>`)}</span>
    ${art(box)}
    <span class="ck-heap">${art(heap)}</span>
    <span class="ck-lid">${art(lid)}<span class="ck-in">${art(inside)}</span></span>
    <span class="ck-lock">${art(lock)}</span>
    ${m.glow || tier >= 2 ? `<span class="ck-glints">${[[16, 12], [66, 16], [70, 44], [9, 50]].map(([x, y], i) =>
      `<span class="ck-gl" style="--i:${i};left:${((x - 3) / 0.8).toFixed(2)}%;top:${((y - 3) / 0.76).toFixed(2)}%">${sv('<path fill="#fff" d="M0 -3L.8 -.8L3 0L.8 .8L0 3L-.8 .8L-3 0L-.8 -.8Z"/>', '-3 -3 6 6')}</span>`).join('')}</span>` : ''}`;
  return el;
}

// A ready chest shakes for ever: pause it while it is off screen, so a long Me page stays smooth.
let seen: IntersectionObserver | null = null;
// A ready chest on screen will likely be tapped: load the opening moment and its sounds while the phone is idle.
let preloaded = false;
function preload() {
  if (preloaded) return;
  preloaded = true;
  const go = () => { void import('./celebrate'); void import('./sfx').then((m) => m.warmSounds()); };
  if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 2500 }); else setTimeout(go, 800);
}
function watch(el: HTMLElement) {
  if (typeof IntersectionObserver === 'undefined') return;
  seen ??= new IntersectionObserver((es) => {
    for (const e of es) {
      e.target.classList.toggle('off', !e.isIntersecting);
      if (e.isIntersecting) preload();
    }
  });
  seen.observe(el);
}

let warmedTiers = '';
function warm(light: number) {
  const t = String(chestTier(light));
  if (warmedTiers.includes(t)) return;
  warmedTiers += t;
  const go = () => {
    void import('./celebrate');
    void import('../native/moment').then((m) => { if (m.momentsNative()) void import('../native/moments/chestScene').then((c) => c.warmChest(light)); });
  };
  if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 1500 }); else setTimeout(go, 600);
}
/** A goal's chest: the picture, its state and the Light it holds. `onOpen` runs when a ready chest is tapped. */
export function chest(light: number, state: ChestState, label: string, onOpen?: (el: HTMLElement) => void): HTMLElement {
  const tier = chestTier(light);
  const art = chestArt(tier);
  const amount = h('span', { class: 'ck-amt' }, `✦ ${light}`);
  if (state === 'ready' && onOpen) {
    // Instant like Duolingo (owner 2026-12-07): it reacts on touch-down, and the moment's code and pictures are made
    // ahead while the chest waits on screen, so the tap never waits for them.
    const b: HTMLButtonElement = h('button', { class: `chest t${tier} ready`, type: 'button', 'aria-label': label, onclick: () => onOpen(b),
      onpointerdown: () => b.animate([{ scale: '1' }, { scale: '.9 .86' }], { duration: 70, easing: 'ease-out', fill: 'forwards' }),
      onpointerup: () => b.animate([{ scale: '.9 .86' }, { scale: '1.08 1.1' }, { scale: '1' }], { duration: 260, easing: 'ease-out' }),
      onpointercancel: () => b.getAnimations().forEach((x) => x.cancel()) }, art, amount);
    watch(b);
    warm(light);
    return b;
  }
  return h('span', { class: `chest t${tier} ${state}`, role: 'img', 'aria-label': label }, art, amount);
}
