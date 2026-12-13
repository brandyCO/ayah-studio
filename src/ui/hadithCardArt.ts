// Hadith card art (data/hadithCards.ts): the scene of each card, our cast acting its action, as one SVG (300×312) that
// the web shows and the phone draws as a picture; the words around it are laid out by the screen. A card without its
// own scene yet takes the quiet lantern scene.
import { figureSvg, normalize, DEFAULT, type Fig, type PoseName } from './figure';

const fig = (p: Partial<Fig>): Fig => normalize({ ...DEFAULT, hold: 0, ...p } as Fig);
const who = (f: Fig, pose: PoseName, x: number, flip = false) => {
  const s = figureSvg(f, { pose, still: true }).replace('<svg ', '<svg x="0" y="0" width="170" height="223" ');
  return `<g transform="translate(${flip ? x + 170 : x} 97)${flip ? ' scale(-1 1)' : ''}">${s}</g>`;
};

const MASJID = `
<defs><linearGradient id="hcw1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe3b3"/><stop offset="1" stop-color="#f7c98a"/></linearGradient></defs>
<rect width="300" height="312" fill="url(#hcw1)"/><rect y="232" width="300" height="80" fill="#d9a46a"/><rect y="232" width="300" height="6" fill="#c08850"/>
<path d="M30 60 q40-46 80 0 v110 h-80z" fill="#fff6e2"/><path d="M30 60 q40-46 80 0 v110 h-80z" fill="none" stroke="#c98a4b" stroke-width="5"/>
<path d="M70 32 v128 M30 100 h80" stroke="#e9c48f" stroke-width="3"/>
<g transform="translate(176 150)"><rect x="0" y="0" width="70" height="84" rx="8" fill="#2f6b55"/><rect x="0" y="0" width="70" height="14" rx="6" fill="#3f8a6f"/>
<rect x="22" y="4" width="26" height="5" rx="2.5" fill="#173a2e"/><rect x="14" y="30" width="42" height="34" rx="5" fill="#fff6e2" opacity=".9"/>
<path d="M35 39 l3 6 6 1 -4.5 4.4 1 6.3 -5.5-3 -5.5 3 1-6.3 -4.5-4.4 6-1z" fill="#c98a4b"/></g>
<g><circle cx="211" cy="132" r="9" fill="#ffd34d" stroke="#d89a12" stroke-width="3"/><path d="M211 112 v6 M211 104 v3" stroke="#d89a12" stroke-width="3" stroke-linecap="round" opacity=".7"/></g>
<g fill="#fff" opacity=".85"><circle cx="150" cy="40" r="2"/><circle cx="182" cy="70" r="1.6"/><circle cx="132" cy="84" r="1.4"/></g>`;
const PRAYER = `
<defs><radialGradient id="hcl2" cx=".5" cy=".28" r=".7"><stop offset="0" stop-color="#fff1c9"/><stop offset=".55" stop-color="#c9d7f2"/><stop offset="1" stop-color="#8ea6d8"/></radialGradient></defs>
<rect width="300" height="312" fill="url(#hcl2)"/>
<path d="M110 150 q40-90 80 0 v20 h-80z" fill="#fff8e6" opacity=".9"/><path d="M110 150 q40-90 80 0" fill="none" stroke="#e7c37a" stroke-width="5"/>
<g opacity=".55" stroke="#fff4cf" stroke-width="3" stroke-linecap="round"><path d="M150 28 v-14"/><path d="M196 44 l9-11"/><path d="M104 44 l-9-11"/><path d="M226 80 l13-5"/><path d="M74 80 l-13-5"/></g>
<rect y="236" width="300" height="76" fill="#6f86c2"/>
<g transform="translate(70 228)"><path d="M0 18 L20 0 h120 l20 18 z" fill="#b8434e"/><rect x="0" y="18" width="160" height="14" rx="3" fill="#8f2f3a"/>
<path d="M60 4 q20-14 40 0 v6 h-40z" fill="#e7c37a"/><g fill="#e7c37a"><circle cx="30" cy="12" r="2.4"/><circle cx="130" cy="12" r="2.4"/></g></g>`;
const YARD = `
<defs><linearGradient id="hcs3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd3f4"/><stop offset="1" stop-color="#d9f1e3"/></linearGradient></defs>
<rect width="300" height="312" fill="url(#hcs3)"/><circle cx="250" cy="52" r="22" fill="#ffe27a"/>
<path d="M0 236 q80-30 160-8 t140-10 v94 h-300z" fill="#8fcf7a"/><path d="M0 252 q90-20 300-6 v66 h-300z" fill="#6db85c"/>
<g transform="translate(150 70)"><path d="M-56 54 q0-58 56-62 q56 4 56 62z" fill="#f2a65a" stroke="#c97830" stroke-width="5" stroke-linejoin="round"/><path d="M0 -8 v-14" stroke="#c97830" stroke-width="4"/><circle cx="0" cy="-26" r="5" fill="#ffd34d"/>
<rect x="-74" y="54" width="148" height="10" rx="3" fill="#f6e6c9"/>
${[0, 1, 2, 3, 4].map((i) => `<g transform="translate(${-62 + i * 31} 64)"><rect x="-7" y="0" width="14" height="96" rx="3" fill="#fff7e8"/><rect x="-7" y="0" width="5" height="96" rx="2" fill="#f0dcbc"/><circle cx="0" cy="-10" r="6" fill="#ffd34d" opacity=".95"/></g>`).join('')}
<rect x="-80" y="160" width="160" height="12" rx="3" fill="#e9d2a8"/></g>`;
const LANTERN = `<defs><linearGradient id="hcl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2a5c"/><stop offset="1" stop-color="#4a3f86"/></linearGradient></defs>
<rect width="300" height="312" fill="url(#hcl)"/><g fill="#fff" opacity=".7"><circle cx="40" cy="40" r="1.6"/><circle cx="250" cy="60" r="1.4"/><circle cx="210" cy="24" r="1.2"/><circle cx="80" cy="90" r="1.2"/></g>
<path d="M150 0 v70" stroke="#e7c37a" stroke-width="3"/><g transform="translate(150 70)"><path d="M-22 10 h44 l-6 60 h-32z" fill="#ffd36b" opacity=".95"/><path d="M-26 6 h52 v8 h-52z M-14 70 h28 v8 h-28z" fill="#c98a4b"/>
<circle cx="0" cy="40" r="48" fill="#ffd36b" opacity=".12"/></g><rect y="240" width="300" height="72" fill="#3a3270"/>`;

interface Scene { bg: string; f: Fig; pose: PoseName; x: number; flip?: boolean }
const SCENES: Record<number, Scene> = {
  1: { bg: MASJID, f: fig({ body: 2, skin: 3, hair: 1, head: 1, headC: 0, outfit: 0, outC: 0 }), pose: 'heart', x: 22 },
  2: { bg: PRAYER, f: fig({ body: 0, skin: 1, hair: 1, beard: 2, head: 1, headC: 0, outfit: 0, outC: 0 }), pose: 'qiyam', x: 65 },
  3: { bg: YARD, f: fig({ body: 3, skin: 4, hair: 4, head: 4, headC: 3, outfit: 16, outC: 5 }), pose: 'point', x: 150, flip: true },
};
/** Cards with a scene of their own (and an action line, c.card.N). */
export const hasScene = (no: number) => !!SCENES[no];
export function cardScene(no: number, w = 300): string {
  const s = SCENES[no];
  const inner = s ? s.bg + who(s.f, s.pose, s.x, s.flip) : LANTERN;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 312" width="${w}" height="${Math.round(w * 312 / 300)}" preserveAspectRatio="xMidYMid slice">${inner}</svg>`;
}
/** The rim of each tier: bronze, silver, gold (and their darker edge). */
export const TIER_RIM: [string, string][] = [['#c98a4b', '#8a5426'], ['#aab6c4', '#6d7a8a'], ['#e6b422', '#a87b0c']];
/** The scene in two parts for the win moment, which brings it to life (native/moments/cardScene.ts): its ground and
 *  its cast alone (null for the lantern scene), as the insides of a 300 × 312 SVG, and the x its cast stands at. */
export function cardSceneParts(no: number): { bg: string; fig: string | null; foot: number } {
  const s = SCENES[no];
  return s ? { bg: s.bg, fig: who(s.f, s.pose, s.x, s.flip), foot: s.x + 85 } : { bg: LANTERN, fig: null, foot: 150 };
}
