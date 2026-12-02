// Companions and mounts (rare looks, phase 4; every kind from the plan 2026-12-01, owner: "did we also add the kinds?"):
// the plan's sheets — 12 cats, 10 birds, 8 horses, 8 camels — and the gazelle fawn, in the v5 style (flat colour, one
// shade step, white pill eyes with the pupil high, a soft muzzle, a small smile), each in its own units with the ground
// at y 0. A companion sits at the character's feet, in front (`.fg-pet`: an actor lifts it onto a layer of its own, so it
// stays on the ground when the character hops and answers its feelings); a mount stands behind it (`.fg-mount`). Never a
// creature of the seerah, never wings or a night sky on a horse. Each one is earned, never sold: its own badge (cats from
// Learn, birds from du'a and dhikr, horses from streaks and leagues, camels from reading), a long streak, or a season.
import type { How, Rarity } from './figure';

const n2 = (n: number) => Math.round(n * 100) / 100;
const rr = (x: number, y: number, w: number, h: number, r: number, c: string, extra = '') =>
  `<rect x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}" rx="${n2(Math.min(r, w / 2, h / 2))}" fill="${c}"${extra ? ' ' + extra : ''}/>`;
const cap = (pts: number[][], w: number, c: string) => `<polyline points="${pts.map((p) => n2(p[0]) + ',' + n2(p[1])).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ad = (x: number, y: number, r: number, c: string) => `<circle cx="${n2(x)}" cy="${n2(y)}" r="${n2(r)}" fill="${c}"/>`;
/** An animal's pill eye: white, the pupil in its upper half looking `look` (−1 left … 1 right), with a catch light; `lid`
 *  closes it from the top in the animal's colour (a camel's calm look). */
function aEye(x: number, y: number, w: number, h: number, look = .3, lid = 0, lidC = ''): string {
  const pw = w * .46, ph = h * .5, px = x + look * (w / 2 - pw / 2 - 1.5), py = y - h * .12;
  return rr(x - w / 2, y - h / 2, w, h, w / 2, '#FFFFFF') + rr(px - pw / 2, py - ph / 2, pw, ph, pw / 2, '#3C3C3C') + ad(px + pw * .2, py - ph * .22, pw * .24, '#fff')
    + (lid ? `<path d="M${n2(x - w / 2 - 2)},${n2(y - h / 2 - 2)}H${n2(x + w / 2 + 2)}V${n2(y - h / 2 + h * lid)}L${n2(x - w / 2 - 2)},${n2(y - h / 2 + h * lid + 3)}Z" fill="${lidC}"/>` : '');
}
const shadowPill = (w: number) => rr(-w / 2, -6, w, 12, 6, '#1d2440', 'opacity=".16" class="an-sh"');
/** A four-pointed star (the night-sky cat's coat). */
const star = (x: number, y: number, r: number, c: string) => {
  const q = r * .18;
  return `<path d="M${x},${y - r}Q${n2(x + q)},${n2(y - q)} ${x + r},${y}Q${n2(x + q)},${n2(y + q)} ${x},${y + r}Q${n2(x - q)},${n2(y + q)} ${x - r},${y}Q${n2(x - q)},${n2(y - q)} ${x},${y - r}Z" fill="${c}"/>`;
};

/** A part an actor moves on a layer of its own (animalActor.ts `animalLayer()`): the tail, the head, a wing, a leg (`g`;
 *  the pawing one also `f`), a camel's fringe of tassels (`q`). `o` is its pivot in the animal's own units (ground at y 0), whatever group it sits in. Drawn as
 *  it is everywhere else; only an actor takes it apart. */
const part = (k: string, o: number[], s: string) => `<g class="an-${k}" data-o="${n2(o[0])} ${n2(o[1])}">${s}</g>`;
/** Closed eyes for a blink (`[x, y, w, h]` of each pill eye) in the colour round them, hidden until an actor shows them. */
const lids = (eyes: number[][], c: string) => `<g class="an-lid" opacity="0">${eyes.map(([x, y, w, h]) =>
  rr(x - w / 2 - 1.5, y - h / 2 - 1.5, w + 3, h + 3, (w + 3) / 2, c)
  + `<path d="M${n2(x - w / 2 + 1)},${n2(y + h * .06)}Q${n2(x)},${n2(y + h * .42)} ${n2(x + w / 2 - 1)},${n2(y + h * .06)}" fill="none" stroke="#3C3C3C" stroke-width="${n2(Math.max(2.4, w * .2))}" stroke-linecap="round"/>`).join('')}</g>`;

// ---------- cats: sitting, facing us, looking at their person (to the left)
interface CatO { C: string; Cd: string; L: string; ear?: string; pattern?: 'tabby' | 'tux' | 'calico' | 'points'; P1?: string; P2?: string; fluffy?: boolean; tufts?: boolean; chubby?: boolean; starsC?: string }
function cat(o: CatO, id: string): string {
  const { C, Cd, L, ear = '#FFB2C8', pattern, P1 = C, P2 = C, fluffy, tufts, chubby, starsC } = o;
  const big = fluffy || tufts;
  let t = `<path d="M24,30 Q62,30 54,-8" fill="none" stroke="${C}" stroke-width="${big ? 20 : 13}" stroke-linecap="round"/>`;
  if (pattern === 'points') t += `<path d="M44,20 Q60,10 54,-8" fill="none" stroke="${P1}" stroke-width="13" stroke-linecap="round"/>`;
  if (pattern === 'tabby') t += rr(41, 20, 14, 5, 2.5, Cd) + rr(49, 6, 14, 5, 2.5, Cd);
  const bw = big ? 64 : 54;
  let g = rr(-bw / 2, -6, bw, 46, 22, C);
  if (fluffy) g += [[-30, 6], [-32, 24], [30, 6], [32, 24]].map(([x, y]) => ad(x, y, 9, C)).join('');
  if (pattern === 'calico') g += ad(-14, 14, 12, P1) + ad(16, 26, 10, P2);
  if (pattern === 'tabby') g += rr(-26, 4, 10, 5, 2.5, Cd) + rr(16, 4, 10, 5, 2.5, Cd) + rr(-27, 16, 9, 5, 2.5, Cd) + rr(18, 16, 9, 5, 2.5, Cd);
  g += rr(-14, 4, 28, 34, 14, L);
  if (tufts) g += [[-12, -2], [0, 2], [12, -2]].map(([x, y]) => ad(x, y, 9, L)).join('');
  const paw = pattern === 'points' ? P1 : L;
  g += rr(-22, 30, 18, 12, 6, paw) + rr(4, 30, 18, 12, 6, paw);
  if (big) g += [[-36, -26], [36, -26], [-30, -8], [30, -8], [-20, 0], [20, 0], [0, 2]].map(([x, y]) => ad(x, y, 11, fluffy ? C : L)).join('');
  if (starsC) g += star(-30, 14, 5, starsC) + star(24, 22, 4, starsC) + star(4, -2, 3, starsC);
  const e1 = pattern === 'points' ? P1 : pattern === 'calico' ? P2 : C, e2 = pattern === 'calico' ? P1 : e1;
  let hd = `<path d="M-30,-40 L-28,-72 L-6,-52 Z" fill="${e1}" stroke="${e1}" stroke-width="8" stroke-linejoin="round"/><path d="M30,-40 L28,-72 L6,-52 Z" fill="${e2}" stroke="${e2}" stroke-width="8" stroke-linejoin="round"/>`;
  hd += `<path d="M-25,-59 L-25,-69 L-15,-59 Z" fill="${ear}" stroke="${ear}" stroke-width="3" stroke-linejoin="round"/><path d="M25,-59 L25,-69 L15,-59 Z" fill="${ear}" stroke="${ear}" stroke-width="3" stroke-linejoin="round"/>`;
  if (tufts) hd += `<path d="M-28,-74 L-30,-84" stroke="${C}" stroke-width="6" stroke-linecap="round"/><path d="M28,-74 L30,-84" stroke="${C}" stroke-width="6" stroke-linecap="round"/>`;
  const hw = chubby ? 80 : 68;
  hd += rr(-hw / 2, -60, hw, 56, 26, C);
  if (starsC) hd += star(-18, -50, 5, starsC) + star(20, -46, 4, starsC);
  if (pattern === 'tabby') hd += rr(-4, -60, 8, 12, 4, Cd) + rr(-14, -58, 6, 9, 3, Cd) + rr(8, -58, 6, 9, 3, Cd);
  if (pattern === 'calico') hd += `<clipPath id="an-${id}"><rect x="${-hw / 2}" y="-60" width="${hw}" height="56" rx="26"/></clipPath><g clip-path="url(#an-${id})">${ad(-30, -56, 22, P1)}${ad(32, -54, 18, P2)}</g>`;
  if (pattern === 'points') hd += rr(-22, -38, 44, 34, 17, P1);
  if (pattern === 'tux') hd += `<path d="M-10,-4 L0,-30 L10,-4 Z" fill="${L}" stroke="${L}" stroke-width="10" stroke-linejoin="round"/>`;
  const ey = fluffy ? -32 : -34, eh = fluffy ? 17 : 20, dark = pattern === 'points' ? '#3A2A22' : '';
  hd += aEye(-13, ey, 15, eh, -.45) + aEye(13, ey, 15, eh, -.45);
  hd += rr(-4, -22, 8, 6, 3, dark || '#FF86A8') + `<path d="M-7,-14 Q-3,-9 0,-14 Q3,-9 7,-14" fill="none" stroke="${dark || Cd}" stroke-width="3" stroke-linecap="round"/>`;
  hd += lids([[-13, ey, 15, eh], [13, ey, 15, eh]], pattern === 'points' ? P1 : C);
  return shadowPill(big ? 96 : 84) + `<g transform="translate(0 -42)">${part('t', [24, -12], t)}${g}${part('h', [0, -46], hd)}</g>`;
}

// ---------- birds: on a falconer's stand (a padded bar on a short post), three-quarter, facing their person
interface BirdO { body: string; belly: string; wing: string; wingTip?: string; tail: string[]; tailLen: number; beak: string; beakLow?: string; hook?: boolean; face?: string; cheek?: string; crest?: string; head?: string; size?: number; ring?: string; lines?: string }
const STAND = 104;
const stand = () => shadowPill(70) + rr(-28, -10, 56, 12, 6, '#7A5A3A') + rr(-7, -STAND + 4, 14, STAND - 10, 7, '#8A6A44')
  + rr(-46, -STAND, 92, 14, 7, '#A0703F') + `<path d="M36,${-STAND + 4} q14,-18 30,-14 q-6,18 -30,14" fill="#3CC37A"/>`;
function bird(o: BirdO): string {
  const { body, belly, wing, wingTip, tail, tailLen, beak, beakLow, hook = true, face, cheek, crest, head = body, size = 1, ring, lines } = o;
  const at = (x: number, y: number) => [x * size, -STAND + y * size];
  let t = '';
  tail.forEach((c, i) => { t += `<g transform="translate(10 -12) rotate(${10 - i * 10})">${rr(-9, 0, 18, tailLen - i * 8, 9, c)}</g>`; });
  const g = `<g transform="rotate(-10)">${rr(-30, -96, 60, 100, 30, body)}${rr(-26, -76, 34, 76, 17, belly)}</g>`;
  let w = `<path d="M0,-80 Q36,-78 36,-36 Q36,0 22,16 Q4,-6 0,-40 Z" fill="${wing}"/>`;
  if (wingTip) w += `<path d="M20,-10 Q34,-20 34,-36 Q36,0 22,16 Q14,6 12,-6 Z" fill="${wingTip}"/>`;
  let hd = crest ? [[-6, -128, 40, 44], [2, -132, 58, 40], [10, -130, 76, 34]].map(([x, y, a, L]) => `<g transform="translate(${x} ${y}) rotate(${a})">${rr(-6, -L, 12, L, 6, crest)}</g>`).join('') : '';
  hd += ad(-8, -108, 32, head);
  if (face) hd += rr(-36, -122, 34, 34, 15, face);
  if (lines) hd += [[-30, -80], [-20, -77], [-10, -80]].map(([x, y]) => ad(x, y, 3, lines)).join('');
  if (cheek) hd += ad(-28, -88, 6, cheek);
  if (ring) hd += ad(-18, -112, 11, ring);
  hd += aEye(-18, -112, 14, 18, -.5);
  hd += hook ? `<path d="M-36,-110 Q-56,-112 -58,-92 Q-56,-84 -50,-84 Q-50,-96 -36,-96 Z" fill="${beak}"/><path d="M-38,-96 Q-48,-94 -46,-86 L-36,-88 Z" fill="${beakLow ?? beak}"/>`
    : `<path d="M-36,-108 L-54,-102 L-36,-96 Z" fill="${beak}" stroke="${beak}" stroke-width="4" stroke-linejoin="round"/>`;
  hd += lids([[-18, -112, 14, 18]], ring ?? face ?? head);
  return stand() + `<g transform="translate(0 ${-STAND}) scale(${size})">${part('t', at(10, -12), t)}${g}${ad(-10, 2, 6, '#7A6A5E')}${ad(6, 2, 6, '#7A6A5E')}`
    + `${part('w', at(6, -74), w)}${part('h', at(-6, -84), hd)}</g>`;
}
/** The white dove, standing on the ground and turned to its person. */
function dove(): string {
  const B = '#FFFFFF', Bl = '#EEF1F7', W = '#DCE2EE', Wt = '#C3CBDB', P = '#F28C9C';
  let g = shadowPill(70) + cap([[-8, -14], [-9, -2]], 5, P) + cap([[6, -14], [7, -2]], 5, P) + rr(-15, -4, 12, 5, 2.5, P) + rr(2, -4, 12, 5, 2.5, P);
  g += `<g transform="translate(0 -14)">`;
  g += part('t', [16, -36], [['#E3E8F1', -62], ['#CFD6E3', -76]].map(([c, a]) => `<g transform="translate(16 -22) rotate(${a})">${rr(-9, 0, 18, 46, 9, c as string)}</g>`).join(''));
  g += `<g transform="rotate(-10)">${rr(-30, -96, 60, 100, 30, B)}${rr(-26, -76, 34, 76, 17, Bl)}</g>`;
  g += part('w', [6, -88], `<path d="M0,-80 Q36,-78 36,-36 Q36,0 22,16 Q4,-6 0,-40 Z" fill="${W}"/><path d="M20,-10 Q34,-20 34,-36 Q36,0 22,16 Q14,6 12,-6 Z" fill="${Wt}"/>`);
  return g + part('h', [-6, -98], ad(-8, -108, 32, B) + aEye(-18, -112, 14, 18, -.5) + ad(-30, -94, 5, '#FFD9E0')
    + `<path d="M-37,-107 L-50,-101 L-37,-96 Z" fill="${P}" stroke="${P}" stroke-width="4" stroke-linejoin="round"/>` + lids([[-18, -112, 14, 18]], B)) + '</g>';
}
/** The falcon on its wakir (a falconer's perch: a padded top on a short post). */
function falcon(): string {
  const C = '#7A6A5E', Cd = '#5C4E44', L = '#F5EBDD';
  const at = (x: number, y: number) => [x * 1.3, -86 + y * 1.3];
  let g = shadowPill(70) + rr(-28, -10, 56, 12, 6, '#7A5A3A') + rr(-7, -74, 14, 68, 7, '#8A6A44') + rr(-30, -86, 60, 18, 9, '#3CA86A') + rr(-30, -86, 60, 7, 3.5, '#5CC888');
  g += `<g transform="translate(0 -86) scale(1.3)">`;
  g += part('t', at(4, -26), `<path d="M10,-30 L30,22 Q32,30 24,30 L14,30 Q8,30 6,22 L-2,-20 Z" fill="${Cd}"/>`);
  g += `<g transform="rotate(-12)">${rr(-26, -78, 52, 86, 26, C)}${rr(-22, -66, 30, 70, 15, L)}</g>`;
  g += [[-14, -48], [-6, -36], [-16, -26], [-8, -14]].map(([x, y]) => rr(x - 3, y - 2, 6, 4, 2, '#B8A99A')).join('');
  g += ad(-8, 4, 6, '#FFC800') + ad(6, 4, 6, '#FFC800');
  g += part('w', at(6, -58), `<path d="M2,-64 Q34,-62 34,-26 Q34,6 22,22 Q8,4 4,-30 Z" fill="${Cd}"/>`);
  let hd = ad(-6, -92, 26, C) + `<path d="M-30,-98 Q-26,-122 0,-118 Q20,-112 18,-94 Q-4,-104 -30,-98 Z" fill="${Cd}"/>` + rr(-24, -98, 28, 30, 14, L) + rr(-14, -86, 8, 20, 4, Cd);
  hd += ad(-14, -96, 11, '#FFC800') + aEye(-14, -96, 14, 18, -.5);
  hd += `<path d="M-30,-92 Q-44,-92 -46,-80 Q-40,-84 -34,-82 Q-30,-84 -28,-86 Z" fill="#3C3C3C"/><path d="M-30,-96 Q-38,-96 -40,-90 L-28,-88 Z" fill="#FFC800"/>`;
  return g + part('h', at(-4, -70), hd + lids([[-14, -96, 14, 18]], '#FFC800')) + `</g>`;
}
/** The peacock, standing and facing us with its fan open behind. */
function peacock(): string {
  let fan = '';
  for (let i = 0; i < 11; i++) { const a = (-160 + i * 14) * Math.PI / 180; fan += cap([[0, -96], [Math.cos(a) * 120, -96 + Math.sin(a) * 120]], 26, '#1FB584'); }
  for (let i = 0; i < 11; i++) {
    const a = (-160 + i * 14) * Math.PI / 180, x = Math.cos(a) * 118, y = -96 + Math.sin(a) * 118;
    fan += ad(x, y, 17, '#3CD597') + ad(x, y, 11, '#FFC800') + ad(x, y, 7, '#2B6FD6') + ad(x + 1, y + 1, 3.5, '#1A2A5E');
  }
  let g = shadowPill(150) + part('t', [0, -96], fan);
  g += rr(-6, -40, 12, 40, 6, '#B08B5A') + rr(-18, -6, 16, 8, 4, '#B08B5A') + rr(2, -6, 16, 8, 4, '#B08B5A');
  g += rr(-30, -110, 60, 80, 30, '#2B6FD6') + rr(-26, -88, 26, 56, 13, '#1F5BB8');
  let hd = cap([[0, -104], [0, -150]], 30, '#2B6FD6') + ad(0, -162, 22, '#2B6FD6') + rr(-14, -166, 10, 6, 3, '#FFFFFF') + rr(4, -166, 10, 6, 3, '#FFFFFF');
  hd += aEye(-8, -164, 11, 15, -.4) + aEye(8, -164, 11, 15, -.4);
  hd += `<path d="M-4,-152 L0,-144 L4,-152 Z" fill="#E0B870" stroke="#E0B870" stroke-width="3" stroke-linejoin="round"/>`;
  hd += [[-10, -196], [0, -200], [10, -196]].map(([x, y]) => cap([[0, -182], [x, y]], 3, '#1F5BB8') + ad(x, y, 5, '#2B6FD6')).join('');
  return g + part('h', [0, -108], hd + lids([[-8, -164, 11, 15], [8, -164, 11, 15]], '#2B6FD6'));
}
/** The gazelle fawn, lying down with its legs folded, head up, big ears, spots along its back. */
function fawn(): string {
  const C = '#D9A066', Cd = '#BF8448', L = '#FFF1DE', I = '#FFC9B0', H = '#5A3A2A';
  const ear = (x: number, y: number, a: number) => `<g transform="translate(${x} ${y}) rotate(${a})">${rr(-9, -34, 18, 38, 9, C)}${rr(-4.5, -29, 9, 26, 4.5, I)}</g>`;
  return shadowPill(150)
    + rr(-66, -16, 44, 16, 8, Cd) + rr(-72, -14, 12, 12, 6, H)
    + ad(38, -30, 28, Cd) + part('t', [60, -50], rr(54, -60, 12, 20, 6, L))
    + rr(-60, -58, 124, 54, 27, C) + rr(-44, -26, 70, 20, 10, L)
    + [[-30, -46, 5], [-10, -50, 5.5], [10, -46, 5], [30, -50, 4.5], [46, -42, 4]].map(([x, y, r]) => ad(x, y, r, L)).join('')
    + ad(32, -28, 24, C) + rr(18, -10, 40, 12, 6, Cd) + rr(52, -10, 10, 10, 5, H)
    + part('h', [-38, -48], cap([[-36, -46], [-48, -84]], 30, C)
      + ear(-72, -108, -38) + ear(-36, -110, 32)
      + rr(-82, -120, 60, 48, 24, C) + rr(-92, -100, 30, 26, 13, L) + ad(-88, -92, 4.5, '#3A2A22')
      + `<path d="M-84,-80 Q-78,-75 -72,-80" fill="none" stroke="${Cd}" stroke-width="3" stroke-linecap="round"/>`
      + aEye(-62, -100, 15, 19, -.4) + lids([[-62, -100, 15, 19]], C));
}

// ---------- horses: side view facing right, the mane braided along the arched neck, the tail carried high, one front hoof
// lifted (pawing the ground). A mount carries a saddle blanket edged in a second colour; the foal (a companion) does not.
interface HorseO { C: string; Cd: string; M: string; Md: string; muzzle: string; hoof?: string; sock?: string; blaze?: boolean; spots?: [string, string]; dapple?: string; shine?: string; bridle?: string; saddle?: [string, string]; foal?: boolean }
function horse(o: HorseO, id: string): string {
  const { C, Cd, M, Md, muzzle, hoof = '#2B2733', sock, blaze, spots, dapple, shine, bridle = '#FFC800', saddle, foal } = o;
  const up = foal ? 34 : 0, HH = { x: 150, y: -268 - up, a: 24 }, ra = HH.a * Math.PI / 180, top = -120 - up;
  const hp = (lx: number, ly: number) => [HH.x + lx * Math.cos(ra) - ly * Math.sin(ra), HH.y + lx * Math.sin(ra) + ly * Math.cos(ra)];
  const leg = (x: number, c: string, lift = false) => {
    let s = lift ? cap([[x, top], [x + 6, -70], [x + 26, -46]], 36, c) : cap([[x, top], [x, -18]], 36, c);
    if (sock) s += lift ? cap([[x + 14, -58], [x + 26, -46]], 36, sock) : cap([[x, -50], [x, -18]], 36, sock);
    s += lift ? `<g transform="translate(${x + 30} -40) rotate(-35)">${rr(-20, -11, 40, 22, 10, hoof)}</g>` : rr(x - 20, -22, 40, 22, 10, hoof);
    // Each leg swings from its top (a rider's canter, actor.ts); the lifted front one also paws while it waits.
    return part(lift ? 'g an-f' : 'g', [x, top + 10], s);
  };
  let g = shadowPill(foal ? 260 : 320) + leg(-50, Cd) + leg(62, Cd) + `<g transform="translate(0 ${-up})">`;
  g += part('t', [-104, -194 - up], foal ? `<path d="M-104,-190 Q-136,-196 -140,-160" fill="none" stroke="${Md}" stroke-width="26" stroke-linecap="round"/>`
    : `<path d="M-100,-196 Q-146,-232 -156,-170 Q-162,-120 -144,-84" fill="none" stroke="${Md}" stroke-width="36" stroke-linecap="round"/><path d="M-104,-196 Q-136,-218 -141,-168 Q-144,-128 -131,-100" fill="none" stroke="${M}" stroke-width="22" stroke-linecap="round"/>`);
  const clip = `url(#an-${id})`;
  if (dapple || spots || shine) g += `<clipPath id="an-${id}"><rect x="-116" y="-212" width="232" height="112" rx="56"/></clipPath>`;
  g += rr(-116, -212, 232, 112, 56, C);
  if (dapple) g += `<g clip-path="${clip}">${[[-70, -180, 16], [-30, -150, 18], [10, -184, 14], [40, -140, 16], [-84, -132, 13], [76, -176, 13], [-10, -116, 11]].map(([x, y, r]) => ad(x, y, r, dapple)).join('')}</g>`;
  if (spots) g += `<g clip-path="${clip}">${ad(-92, -162, 74, spots[0])}${[[-96, -186, 9], [-64, -164, 11], [-90, -132, 8], [-50, -196, 7], [-40, -130, 9], [-110, -156, 7]].map(([x, y, r]) => ad(x, y, r, spots[1])).join('')}</g>`;
  if (shine) g += `<g clip-path="${clip}"><path d="M-80,-196 Q0,-214 70,-196" fill="none" stroke="${shine}" stroke-width="14" stroke-linecap="round"/><path d="M-60,-172 Q-10,-182 30,-174" fill="none" stroke="${shine}" stroke-width="8" stroke-linecap="round" opacity=".7"/></g>`;
  if (saddle) g += `<path d="M-62,-210 Q-6,-222 50,-210 L56,-132 Q-4,-120 -68,-132 Z" fill="${saddle[0]}"/>` + rr(-68, -148, 124, 12, 6, saddle[1]) + rr(-54, -222, 98, 22, 11, '#8A4B24');
  g += '</g>' + leg(-80, C) + leg(84, C, !foal);
  let hd = `<g transform="translate(0 ${-up})"><path d="M60,-170 Q70,-236 116,-262" fill="none" stroke="${C}" stroke-width="${foal ? 66 : 78}" stroke-linecap="round"/>`;
  if (foal) hd += [[30, -214, 12], [44, -240, 13], [66, -258, 12], [88, -270, 11]].map(([x, y, r]) => ad(x, y, r, M)).join('');
  else for (let i = 0; i <= 5; i++) { const t = i / 5, x = (1 - t) ** 2 * 22 + 2 * (1 - t) * t * 30 + t * t * 84, y = (1 - t) ** 2 * -184 + 2 * (1 - t) * t * -262 + t * t * -292; hd += ad(x, y, 20 - i, i % 2 ? Md : M); }
  if (shine) hd += `<path d="M84,-238 Q96,-252 112,-258" fill="none" stroke="${shine}" stroke-width="10" stroke-linecap="round"/>`;
  hd += `</g><g transform="translate(${HH.x} ${HH.y}) rotate(${HH.a})">`;
  hd += `<path d="M-42,-34 Q-50,-66 -34,-64 Q-22,-52 -20,-34 Z" fill="${C}"/><path d="M-37,-40 Q-42,-58 -33,-57 Q-26,-50 -25,-40 Z" fill="${muzzle}"/>`;
  hd += rr(-66, -42, 132, 84, 42, C) + rr(18, -40, 50, 80, 38, muzzle);
  if (blaze) hd += rr(-30, -40, 76, 14, 7, '#FFFFFF');
  hd += rr(44, -14, 10, 8, 4, '#2B2733') + `<path d="M30,22 Q44,30 56,22" fill="none" stroke="#2B2733" stroke-width="5" stroke-linecap="round"/>`;
  hd += foal ? ad(-50, -42, 11, M) + ad(-36, -48, 9, M) : rr(-58, -50, 40, 20, 10, M) + ad(-48, -46, 12, Md);
  if (bridle && !foal) hd += `<path d="M14,-41 L14,41 M14,0 L66,0" fill="none" stroke="${bridle}" stroke-width="6" stroke-linecap="round"/>`;
  hd += '</g>';
  const [ex, ey] = hp(-20, -8), ew = foal ? 28 : 24, eh = foal ? 38 : 34;
  return g + part('h', [66, -168 - up], hd + aEye(ex, ey, ew, eh, .55) + lids([[ex, ey, ew, eh]], C));
}

// ---------- camels: kneeling, as a camel does before its rider steps down (the calf too, small and wide-eyed); standing
// on long legs with knobbly knees when it is ridden (`stand`), a riding saddle on its hump.
interface CamelO { C: string; Cd: string; Ml: string; humps?: 2; shaggy?: string; decor?: 'tassels' | 'gold' | 'racing'; calf?: boolean }
/** How high a standing camel's body is lifted on its legs. */
export const CAMEL_LIFT = 128;
function camel(o: CamelO, stand = false): string {
  const { C, Cd, Ml, humps, shaggy, decor, calf } = o;
  const lift = stand ? CAMEL_LIFT : 0;
  // A standing camel's leg: a long capsule from inside the body, a round knee, a wide soft foot.
  const leg = (x: number, c: string) => part('g', [x, -168], cap([[x, -172], [x + 3, -84], [x - 1, -16]], 28, c) + ad(x + 3, -84, 14, c) + rr(x - 18, -17, 36, 17, 8, c));
  let g = shadowPill(330);
  if (stand) g += leg(-74, Cd) + leg(70, Cd);
  g += `<g transform="translate(0 ${-lift})">`;
  g += part('t', [-106, -92 - lift], `<path d="M-106,-92 Q-138,-80 -132,-48" fill="none" stroke="${Cd}" stroke-width="14" stroke-linecap="round"/>` + ad(-132, -46, 9, Cd));
  if (!stand) g += rr(-116, -40, 84, 38, 19, Cd) + rr(40, -40, 88, 38, 19, Cd);
  g += rr(-118, -128, 236, 100, 50, C);
  g += humps === 2 ? `<path d="M-96,-118 Q-92,-208 -48,-210 Q-6,-208 -4,-118 Z" fill="${C}"/><path d="M-2,-118 Q2,-208 44,-210 Q86,-208 86,-118 Z" fill="${C}"/>`
    : `<path d="M-92,-116 Q-86,-222 -8,-224 Q70,-222 76,-116 Z" fill="${C}"/>`;
  if (shaggy) g += (humps === 2 ? [[-48, -210], [44, -210]] : [[-8, -224]]).map(([x, y]) => ad(x - 18, y + 6, 14, shaggy) + ad(x, y, 16, shaggy) + ad(x + 18, y + 6, 14, shaggy)).join('');
  if (decor === 'tassels' || decor === 'gold') {
    const gold = decor === 'gold', cloth = gold ? '#FFC800' : '#E8434F', band = gold ? '#FFFFFF' : '#FFC800';
    g += `<path d="M-78,-150 Q-70,-214 -8,-216 Q54,-214 62,-150 L56,-104 L-72,-104 Z" fill="${cloth}"/>` + rr(-74, -122, 132, 14, 7, band) + rr(-70, -160, 124, 8, 4, gold ? '#4EA8F5' : '#3CC37A');
    // The fringe of tassels swings from the blanket's edge (a layer of its own in an actor, `q`).
    g += part('q', [-16, -108 - lift], [-64, -40, -16, 8, 32].map((x, i) => rr(x - 2, -108, 4, 14, 2, band) + ad(x, -88, 7, ['#FF86A8', '#4EA8F5', gold ? '#3CC37A' : '#FFC800', '#4EA8F5', '#FF86A8'][i])).join(''));
    if (gold) g += [[-44, -184], [-8, -198], [28, -184]].map(([x, y]) => ad(x, y, 7, '#4EA8F5') + ad(x, y, 3, '#FFFFFF')).join('');
  }
  if (decor === 'racing') g += rr(-62, -132, 100, 66, 14, '#4EA8F5') + rr(-62, -132, 100, 13, 6.5, '#FFFFFF')
    + `<path d="M-26,-108 H2 L-16,-76" fill="none" stroke="#FFFFFF" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (stand) {
    // The riding saddle: a cushioned seat on the hump (between the humps on a Bactrian), a blanket over it.
    const sy = humps === 2 ? -122 : -218, sx = humps === 2 ? -2 : -8;
    const cl = decor === 'gold' ? '#4EA8F5' : decor === 'racing' ? '#FFFFFF' : '#E8434F', bd = decor === 'gold' ? '#FFFFFF' : '#FFC800';
    g += `<path d="M${sx - 52},${sy + 4} Q${sx},${sy - 10} ${sx + 52},${sy + 4} L${sx + 46},${sy + 58} Q${sx},${sy + 66} ${sx - 46},${sy + 58} Z" fill="${cl}"/>`
      + rr(sx - 48, sy + 44, 96, 10, 5, bd) + rr(sx - 40, sy - 8, 80, 20, 10, '#8A4B24');
  } else g += rr(-112, -46, 40, 14, 7, Cd) + rr(52, -46, 44, 14, 7, Cd);
  g += '</g>';
  if (stand) g += leg(-92, C) + leg(54, C);
  let hd = `<g transform="translate(0 ${-lift})"><path d="M84,-92 Q160,-84 158,-156 Q156,-206 176,-232" fill="none" stroke="${C}" stroke-width="50" stroke-linecap="round"/>`;
  if (decor === 'tassels' || decor === 'gold') hd += `<path d="M140,-128 Q168,-122 176,-140" fill="none" stroke="${decor === 'gold' ? '#FFC800' : '#E8434F'}" stroke-width="12" stroke-linecap="round"/>` + ad(160, -114, 7, '#FFC800');
  hd += `<g transform="translate(196 -240) rotate(12)">${rr(-54, -32, 108, 64, 32, C)}${rr(12, -30, 50, 60, 28, Ml)}`
    + `<path d="M-38,-22 Q-48,-40 -34,-40 Q-28,-32 -28,-22 Z" fill="${Cd}"/>` + (shaggy ? ad(-30, -34, 12, shaggy) + ad(-14, -38, 12, shaggy) : '')
    + `<path d="M22,14 Q34,22 46,14" fill="none" stroke="${Cd}" stroke-width="5" stroke-linecap="round"/>${rr(38, -8, 8, 5, 2.5, Cd)}`
    + (decor ? `<path d="M-6,-26 L-6,26 M-6,0 L50,0" fill="none" stroke="${decor === 'racing' ? '#4EA8F5' : decor === 'gold' ? '#FFC800' : '#E8434F'}" stroke-width="5" stroke-linecap="round"/>` : '') + '</g>';
  const ew = calf ? 26 : 22, eh = calf ? 34 : 30;
  hd += aEye(184, -256, ew, eh, .5, calf ? .2 : .5, C) + lids([[184, -256, ew, eh]], C) + '</g>';
  return g + part('h', [88, -96 - lift], hd);
}
/** Where a rider sits on a mount (its own units): the horse's saddle, the camel's hump (between the humps). */
export function seatOf(art: 'horse' | 'camel', humps2 = false): [number, number] {
  return art === 'horse' ? [-6, -216] : humps2 ? [-2, -124 - CAMEL_LIFT] : [-8, -220 - CAMEL_LIFT];
}

/** One animal: how it is drawn (its own units, ground at y 0), where it stands in the character's box (x of its own 0,
 *  `kx` beside a child, its scale; `flip` turns it to face its person), whether it is a mount (behind), and how rare it is
 *  and how it is earned. */
/** How an animal lives beside its person (actor.ts): its idle loop and its answers to the character's feelings. */
export type AnimalKind = 'cat' | 'bird' | 'dove' | 'falcon' | 'peacock' | 'fawn' | 'foal' | 'calf' | 'horse' | 'camel';
export interface Animal { art: (ride?: boolean) => string; kind: AnimalKind; x: number; kx?: number; s: number; flip?: boolean; back?: 'camel' | 'horse'; seat?: [number, number]; r: Rarity; how: How }
const CAT = (o: CatO, id: number, r: Rarity, how: How): Animal => ({ art: () => cat(o, `c${id}`), kind: 'cat', x: 166, kx: 158, s: .46, r, how });
const BIRD = (o: BirdO, r: Rarity, how: How): Animal => ({ art: () => bird(o), kind: 'bird', x: 172, kx: 164, s: .4, r, how });
const HORSE = (o: HorseO, id: number, r: Rarity, how: How): Animal => ({ art: () => horse(o, `h${id}`), kind: 'horse', x: 88, s: .5, back: 'horse', seat: seatOf('horse'), r, how });
const CAMEL = (o: CamelO, r: Rarity, how: How): Animal => ({ art: (ride) => camel(o, !!ride), kind: 'camel', x: 72, s: .5, back: 'camel', seat: seatOf('camel', o.humps === 2), r, how });
const RED: [string, string] = ['#E8434F', '#FFC800'];
/** Every animal by its number (the `pet` slot). Numbers 1–6 came first (phase 4) and keep their meaning. */
export const ANIMALS: Record<number, Animal> = {
  // Cats, from Learn: lessons, ayat memorised, pages held strong; the colour cats only in their season.
  1: CAT({ C: '#F5A25B', Cd: '#E0874A', L: '#FFE9D2', pattern: 'tabby' }, 1, 'rare', 'lessons25'),
  7: CAT({ C: '#3C3A48', Cd: '#2A2833', L: '#4A4858', ear: '#7A6E8C' }, 7, 'rare', 'b:memo-1'),
  8: CAT({ C: '#3C3A48', Cd: '#2A2833', L: '#FFFFFF', ear: '#7A6E8C', pattern: 'tux' }, 8, 'rare', 'b:strong-1'),
  9: CAT({ C: '#9AA4B5', Cd: '#7E8899', L: '#B8C0CD', ear: '#C9A3B5', chubby: true }, 9, 'epic', 'b:lessons-2'),
  10: CAT({ C: '#FFFFFF', Cd: '#E6E2DC', L: '#FFFFFF', pattern: 'calico', P1: '#F5A25B', P2: '#3C3A48' }, 10, 'epic', 'b:memo-2'),
  11: CAT({ C: '#FFFFFF', Cd: '#E8E6EE', L: '#FFFFFF', fluffy: true }, 11, 'epic', 'b:strong-2'),
  12: CAT({ C: '#EADBC4', Cd: '#D6C3A6', L: '#FFF6EA', pattern: 'points', P1: '#6E5440' }, 12, 'legendary', 'b:lessons-3'),
  13: CAT({ C: '#A9744A', Cd: '#82552F', L: '#F4E6D2', pattern: 'tabby', tufts: true }, 13, 'legendary', 'b:memo-3'),
  14: CAT({ C: '#FF9EC0', Cd: '#F07AA3', L: '#FFE0EC', ear: '#FFFFFF' }, 14, 'mythic', 'fitr'),
  15: CAT({ C: '#7FE0C0', Cd: '#4CC9A0', L: '#D6FAEE', ear: '#FFFFFF' }, 15, 'mythic', 'ramadan'),
  16: CAT({ C: '#B9A6FF', Cd: '#9580F0', L: '#ECE6FF', ear: '#FFFFFF', pattern: 'tabby' }, 16, 'mythic', 'adha'),
  17: CAT({ C: '#2B3270', Cd: '#1E2350', L: '#3A4290', ear: '#5B6BD6', starsC: '#FFE58A' }, 17, 'mythic', 'ten'),
  // Birds, from du'a and dhikr: adhkar sessions, du'a lanterns, peaceful nights, days full of light, the tasbih.
  18: BIRD({ body: '#7ED957', belly: '#B9F08E', wing: '#4CAF50', wingTip: '#2E7D32', head: '#FFE066', tail: ['#2B6FD6', '#3E8BEA'], tailLen: 56, beak: '#F2C98A', cheek: '#6A5ACD', lines: '#3C3C3C', size: .85 }, 'rare', 'b:adhkar-1'),
  19: BIRD({ body: '#6FB8FF', belly: '#A9D8FF', wing: '#3E8BEA', wingTip: '#2459A8', head: '#FFFFFF', tail: ['#2B4FA8', '#3E6FD6'], tailLen: 56, beak: '#F2C98A', cheek: '#2B4FA8', lines: '#3C3C3C', size: .85 }, 'rare', 'b:lanterns-1'),
  2: { art: dove, kind: 'dove', x: 164, kx: 158, s: .48, r: 'epic', how: 'nights30' },
  20: BIRD({ body: '#FFFFFF', belly: '#F4F4F4', wing: '#EDEDF2', tail: ['#EDEDF2'], tailLen: 44, beak: '#4A4458', crest: '#FFD84A', ring: '#DDE6F6' }, 'epic', 'b:dhikr-1'),
  21: BIRD({ body: '#9EA5B2', belly: '#C4C9D2', wing: '#7D8593', wingTip: '#646B78', tail: ['#E8434F', '#F2626C'], tailLen: 50, beak: '#3C3C3C', face: '#E6E9EF' }, 'epic', 'b:fullday-1'),
  22: BIRD({ body: '#E8434F', belly: '#F2626C', wing: '#FFC800', wingTip: '#2B6FD6', tail: ['#2B6FD6', '#E8434F'], tailLen: 96, beak: '#E3DACB', beakLow: '#3C3C3C', face: '#FFFFFF' }, 'legendary', 'b:adhkar-2'),
  23: BIRD({ body: '#2B8FE6', belly: '#FFC800', wing: '#2B8FE6', wingTip: '#1F5BB8', tail: ['#1F5BB8', '#2B8FE6'], tailLen: 96, beak: '#3C3C3C', face: '#FFFFFF' }, 'legendary', 'b:lanterns-2'),
  24: BIRD({ body: '#3CC37A', belly: '#FF8A3D', wing: '#2BA663', wingTip: '#1F8A50', head: '#3E6FD6', tail: ['#3CC37A', '#FFC800'], tailLen: 70, beak: '#E8434F', size: .92 }, 'legendary', 'b:dhikr-2'),
  4: { art: falcon, kind: 'falcon', x: 174, kx: 166, s: .4, r: 'legendary', how: 's100' },
  25: { art: peacock, kind: 'peacock', x: 170, kx: 164, s: .3, r: 'mythic', how: 'b:dhikr-3' },
  // The young ones: the gazelle fawn (juz read), the foal (a long flame), the camel calf (surahs finished).
  3: { art: fawn, kind: 'fawn', x: 160, kx: 152, s: .38, r: 'epic', how: 'juz5' },
  32: { art: () => horse({ C: '#CBC6D6', Cd: '#B0AAC0', M: '#6E6787', Md: '#58516F', muzzle: '#EEEBF4', hoof: '#58516F', foal: true }, 'h32'), kind: 'foal', x: 172, kx: 166, s: .19, flip: true, r: 'epic', how: 'b:streak-1' },
  39: { art: () => camel({ C: '#EBC796', Cd: '#D4AC76', Ml: '#F8E2C2', calf: true }), kind: 'calf', x: 172, kx: 166, s: .18, flip: true, r: 'epic', how: 'b:surahs-1' },
  // Horses, from streaks and Ranks.
  26: HORSE({ C: '#8A5A33', Cd: '#6E4527', M: '#3A2A22', Md: '#2A1D17', muzzle: '#6E4527', sock: '#3A2A22', saddle: ['#2FB27A', '#FFC800'] }, 26, 'legendary', 'b:league-2'),
  27: HORSE({ C: '#C9763F', Cd: '#B0612F', M: '#B0612F', Md: '#94502A', muzzle: '#E3A06E', sock: '#FFFFFF', blaze: true, saddle: ['#3E8BEA', '#FFFFFF'] }, 27, 'legendary', 'b:top3-1'),
  28: HORSE({ C: '#C9CED8', Cd: '#AEB4C1', M: '#F4F6FA', Md: '#DCE1EA', muzzle: '#8E95A3', dapple: '#E6E9EF', hoof: '#5E6472', saddle: ['#7E63E0', '#FFC800'] }, 28, 'legendary', 'b:streak-3'),
  29: HORSE({ C: '#E9E2D6', Cd: '#D3CABA', M: '#6E6A72', Md: '#55515A', muzzle: '#C4B8A6', spots: ['#FFFFFF', '#55515A'], hoof: '#55515A', saddle: RED }, 29, 'legendary', 'b:weeks-3'),
  30: HORSE({ C: '#E8B35A', Cd: '#D19A42', M: '#FFF4E0', Md: '#F0DCB6', muzzle: '#C98E4F', sock: '#FFF4E0', saddle: ['#33407A', '#FFC800'] }, 30, 'mythic', 'b:wins-2'),
  31: HORSE({ C: '#E0A23A', Cd: '#C4862A', M: '#B0702A', Md: '#94592A', muzzle: '#C4862A', shine: '#FFD98A', bridle: '#FFFFFF', saddle: ['#1F5BB8', '#FFFFFF'] }, 31, 'mythic', 'b:league-4'),
  6: HORSE({ C: '#433F52', Cd: '#34303F', M: '#F2C14E', Md: '#D9A43A', muzzle: '#5A556B', saddle: RED }, 6, 'mythic', 's365'),
  // Camels, from reading: juz, Al-Kahf Fridays, hours of recitation, surahs, pages.
  33: CAMEL({ C: '#E3B577', Cd: '#C9965A', Ml: '#F0CD98' }, 'legendary', 'b:juz-2'),
  34: CAMEL({ C: '#FFFDF8', Cd: '#E2D6C4', Ml: '#F3EADC' }, 'legendary', 'b:kahf-2'),
  35: CAMEL({ C: '#5C4033', Cd: '#47302A', Ml: '#7A5A48' }, 'legendary', 'b:listen-2'),
  36: CAMEL({ C: '#B98654', Cd: '#9E6E40', Ml: '#D9B07E', humps: 2, shaggy: '#A0703F' }, 'legendary', 'b:surahs-3'),
  37: CAMEL({ C: '#E3B577', Cd: '#C9965A', Ml: '#F0CD98', decor: 'racing' }, 'legendary', 'b:pages-3'),
  5: CAMEL({ C: '#E3B577', Cd: '#C9965A', Ml: '#F0CD98', decor: 'tassels' }, 'mythic', 'juz30'),
  38: CAMEL({ C: '#F0D9A8', Cd: '#DABF88', Ml: '#FFF0D0', decor: 'gold' }, 'mythic', 'b:pages-4'),
};
/** The order the builder shows them in: companions (cats, birds, the young ones), then mounts. */
export const ANIMAL_ORDER = [1, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 2, 20, 21, 22, 23, 24, 4, 25, 3, 32, 39,
  26, 27, 28, 29, 30, 31, 6, 33, 34, 35, 36, 37, 5, 38];
/** Whether an animal is a mount (camel or horse, behind its rider), and which. */
export const mountKind = (pet: number) => ANIMALS[pet]?.back ?? null;
