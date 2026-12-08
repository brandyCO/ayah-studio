// The courses' action pictures (choose the picture): what a hadith teaches us to do, shown by our own characters in
// small flat scenes. Never a prophet, a Companion or anyone named: everyday people of every age. A character faces us,
// so its RIGHT hand is on the picture's LEFT (screen-left arm). Each action has several scenes (who, where, how) so a
// lesson rarely shows the same one twice, and near-misses for the wrong options (the left hand, drinking standing).
import { DEFAULT, SWATCH, figureArms, type ArmS, type Fig } from './figure';

type Who = Partial<Fig>;
const MAN = 0, WOMAN = 1, BOY = 2, GIRL = 3;
const CAST: Who[] = [
  { body: MAN, skin: 2, hair: 1, hairC: 0, beard: 1, head: 1, headC: 0, outfit: 0, outC: 0 },        // a man in a white thobe and kufi
  { body: WOMAN, skin: 3, head: 4, headC: 3, outfit: 3, outC: 5 },                                  // a woman in hijab
  { body: BOY, skin: 1, hair: 1, hairC: 1, head: 1, headC: 0, outfit: 0, outC: 7 },                   // a boy
  { body: GIRL, skin: 2, head: 4, headC: 6, outfit: 3, outC: 9 },                                   // a girl in hijab
  { body: MAN, skin: 0, hair: 1, hairC: 4, beard: 3, head: 2, headC: 0, outfit: 1, outC: 3, age: 1 },  // a grandfather
];
const fig = (k: number, sit: boolean): Fig => ({ ...DEFAULT, eyes: 0, brows: 0, mouth: 0, cheeks: 0, age: 0, wrap: 0, pattern: 0, acc: 0, pet: 0, glasses: 0, bg: 0, hold: 0, ...CAST[k], pose: sit ? 1 : 0 }) as Fig;

// ---------- settings (200 × 200)
const BG: Record<string, string> = {
  home: '<rect width="200" height="200" fill="#F3D3A6"/><rect y="150" width="200" height="50" fill="#D9A86E"/><rect x="128" y="28" width="46" height="56" rx="23" fill="#CDE8F6"/><path d="M128 51h46M151 28v56" stroke="#fff" stroke-width="3"/>',
  garden: '<rect width="200" height="200" fill="#A9DBF7"/><circle cx="164" cy="36" r="16" fill="#FFE07A"/><path d="M0 150Q50 128 100 146T200 140V200H0Z" fill="#A6DC7A"/><path d="M0 168Q60 152 120 166T200 160V200H0Z" fill="#8BCB5C"/>',
  masjid: '<rect width="200" height="200" fill="#B9CBEB"/><path d="M30 150V70a30 30 0 0 1 60 0v80ZM110 150V70a30 30 0 0 1 60 0v80Z" fill="#A3B8E0"/><rect y="150" width="200" height="50" fill="#8EA6D4"/>',
  kitchen: '<rect width="200" height="200" fill="#BFDCCB"/><rect y="0" width="200" height="22" fill="#A7CDB7"/><rect y="150" width="200" height="50" fill="#93BFA5"/><rect x="14" y="40" width="40" height="30" rx="5" fill="#fff"/><rect x="146" y="40" width="40" height="30" rx="5" fill="#fff"/>',
  night: '<rect width="200" height="200" fill="#2C3A66"/><circle cx="160" cy="38" r="13" fill="#FFF1B8"/><circle cx="166" cy="34" r="12" fill="#2C3A66"/><g fill="#FFF1B8"><circle cx="40" cy="30" r="1.8"/><circle cx="74" cy="52" r="1.4"/><circle cx="118" cy="24" r="1.6"/></g><rect y="150" width="200" height="50" fill="#3B4A7E"/>',
};

/** The character in its box, placed in the 200 scene: s scale, (x, y) its box's top left. */
function place(svg: string, x: number, y: number, s: number): string {
  return `<g transform="translate(${x} ${y}) scale(${s})">${svg.replace(/^<svg[^>]*>/, '<g>').replace(/<\/svg>$/, '</g>')}</g>`;
}
const at = (p: [number, number] | null, x: number, y: number, s: number): [number, number] => (p ? [x + p[0] * s, y + p[1] * s] : [0, 0]);

// ---------- props (drawn at a point, scene units)
const date = (x: number, y: number, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse rx="4.6" ry="7.2" fill="#7A3E1D"/><ellipse cx="-1.4" cy="-2.6" rx="1.4" ry="2.6" fill="#A85A2C"/></g>`;
const plate = (x: number, y: number) => `<ellipse cx="${x}" cy="${y}" rx="26" ry="7" fill="#fff"/><ellipse cx="${x}" cy="${y - 1}" rx="20" ry="4.6" fill="#EDEFF5"/>${date(x - 9, y - 5, -70)}${date(x + 1, y - 6, -95)}${date(x + 10, y - 4, -110)}`;
const bowl = (x: number, y: number) => `<path d="M${x - 22} ${y - 6}h44a22 14 0 0 1 -44 0Z" fill="#E86A4A"/><path d="M${x - 22} ${y - 6}h44" stroke="#C4502F" stroke-width="3" stroke-linecap="round"/><ellipse cx="${x}" cy="${y - 7}" rx="19" ry="3" fill="#F6C36B"/>`;
const sufra = (y: number, c = '#E25B45', c2 = '#C24331') => `<path d="M10 ${y}h180l6 24H4Z" fill="${c}"/><path d="M4 ${y + 24}h192" stroke="${c2}" stroke-width="4"/><g fill="#fff" opacity=".45">${[30, 70, 110, 150, 190].map((x) => `<circle cx="${x - 10}" cy="${y + 12}" r="2.4"/>`).join('')}</g>`;
const table = (y: number) => `<rect x="6" y="${y}" width="188" height="10" rx="4" fill="#B97A4B"/><rect x="18" y="${y + 10}" width="8" height="40" fill="#9A6038"/><rect x="174" y="${y + 10}" width="8" height="40" fill="#9A6038"/>`;
const cup = (x: number, y: number, c = '#4CA7E8') => `<g transform="translate(${x} ${y})"><path d="M-7 -10h14l-2 18h-10Z" fill="${c}"/><path d="M-7 -10h14" stroke="#fff" stroke-width="2" opacity=".7"/><path d="M-5 -7h10" stroke="#BFE6FF" stroke-width="2.4"/></g>`;
const glass = (x: number, y: number, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-7 -11h14l-2 20h-10Z" fill="#E8F6FF" stroke="#9CCBEA" stroke-width="1.6"/><path d="M-6 -3h12l-1.4 11h-9.2Z" fill="#6EC1F2"/></g>`;
const mat = (cx: number, y: number, c = '#2F8F6A', c2 = '#F2C14E') => `<path d="M${cx - 50} ${y}h100l8 34H${cx - 58}Z" fill="${c}"/><path d="M${cx - 30} ${y + 30}v-14a14 14 0 0 1 28 0v14Z" transform="translate(16 0)" fill="none" stroke="${c2}" stroke-width="3"/><path d="M${cx - 58} ${y + 34}h116" stroke="${c2}" stroke-width="3"/>`;
const tap = (x: number, y: number) => `<rect x="${x - 4}" y="0" width="8" height="${y - 14}" fill="#B8C3CF"/><path d="M${x - 4} ${y - 18}h22a6 6 0 0 1 6 6v6h-10v-2h-18Z" fill="#9AA7B5"/>`;
const water = (x: number, y0: number, y1: number) => `<path d="M${x - 3} ${y0}C${x - 4} ${(y0 + y1) / 2} ${x + 4} ${(y0 + y1) / 2} ${x + 3} ${y1}" stroke="#5DB8F5" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"/><g fill="#5DB8F5">${[[-14, 6], [12, 3], [-8, 14], [16, 12]].map(([dx, dy]) => `<path d="M${x + dx} ${y1 + dy - 4}q3 4 0 6q-3-2 0-6Z"/>`).join('')}</g>`;
const basin = (x: number, y: number) => `<path d="M${x - 34} ${y}h68a34 18 0 0 1 -68 0Z" fill="#E6EDF4"/><ellipse cx="${x}" cy="${y}" rx="34" ry="5" fill="#CBD7E3"/><rect x="${x - 6}" y="${y + 16}" width="12" height="40" fill="#D4DEE8"/>`;
const jug = (x: number, y: number) => `<g transform="translate(${x} ${y}) rotate(-50)"><path d="M-10 -14h20l4 22a14 10 0 0 1 -28 0Z" fill="#C98B4E"/><path d="M10 -10q12 2 8 14" stroke="#A86C35" stroke-width="3.4" fill="none"/><path d="M-10 -14l-7 -5" stroke="#C98B4E" stroke-width="5" stroke-linecap="round"/></g>`;

// ---------- arms (u units; [screen-left = the RIGHT arm, screen-right = the left arm])
const R2MOUTH: ArmS = { x: -34, y: 56, elbow: [-84, 122], front: true, hand: 'fist' };
const L2MOUTH: ArmS = { x: 34, y: 56, elbow: [84, 122], front: true, hand: 'fist' };
const ON_KNEE_L: ArmS = { x: 58, y: 160, elbow: [86, 118], front: true, hand: 'palm' };
const ON_KNEE_R: ArmS = { x: -58, y: 160, elbow: [-86, 118], front: true, hand: 'palm' };
const WASH: [ArmS, ArmS] = [{ x: -12, y: 128, elbow: [-74, 140], front: true, hand: 'cup' }, { x: 12, y: 128, elbow: [74, 140], front: true, hand: 'cup' }];
const DUA: [ArmS, ArmS] = [{ x: -25, y: 116, hand: 'cup', elbow: [-88, 150], front: true }, { x: 25, y: 116, hand: 'cup', elbow: [88, 150], front: true }];
const TAKBIR: [ArmS, ArmS] = [{ x: -84, y: 10, hand: 'raise', elbow: [-102, 128] }, { x: 84, y: 10, hand: 'raise', elbow: [102, 128] }];

/** One character in a scene; returns its drawing and its hands' points in scene units. */
function who(k: number, sit: boolean, arms: [ArmS | null, ArmS | null], x: number, y: number, s: number, xp = 'happy') {
  const r = figureArms(fig(k, sit), arms, xp as never);
  return { g: place(r.svg, x, y, s), R: at(r.hands[0], x, y, s), L: at(r.hands[1], x, y, s) };
}
const svg = (inner: string) => `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;

type Scene = (v: number) => string;
const eat = (right: boolean): Scene => (v) => {
  const k = [0, 1, 2, 3, 4][v % 5], bg = ['home', 'garden', 'home', 'kitchen', 'home'][v % 5];
  const c = who(k, true, right ? [R2MOUTH, ON_KNEE_L] : [ON_KNEE_R, L2MOUTH], 30, 6, .72);
  const h = right ? c.R : c.L;
  const front = v % 2 ? table(156) + bowl(100, 156) : sufra(158) + plate(100, 160);
  return svg(BG[bg] + c.g + front + date(h[0] + (right ? 8 : -8), h[1] - 10, right ? -35 : 35));
};
const drink = (sit: boolean): Scene => (v) => {
  const k = [1, 0, 3, 2, 4][v % 5], bg = ['kitchen', 'home', 'garden', 'home', 'garden'][v % 5];
  const c = who(k, sit, [R2MOUTH, sit ? ON_KNEE_L : null], 30, sit ? 6 : -14, .72);
  return svg(BG[bg] + c.g + (sit ? sufra(158, '#3C8DD9', '#2A6FB3') : '') + (v % 2 ? cup(c.R[0] + 6, c.R[1] - 8) : glass(c.R[0] + 6, c.R[1] - 8, -18)));
};
const POUR: [ArmS, ArmS] = [{ x: -16, y: 132, elbow: [-74, 146], front: true, hand: 'cup' }, { x: 40, y: 96, elbow: [86, 132], front: true, hand: 'fist' }];
const wudu: Scene = (v) => {
  const k = [0, 2, 1, 4, 3][v % 5];
  if (v % 2) {
    // the left hand pours from a jug over the right hand, over a basin
    const c = who(k, false, POUR, 30, -6, .72, 'calm');
    return svg(BG.masjid + c.g + jug(c.L[0] + 4, c.L[1] - 4) + water(c.R[0] + 4, c.L[1] + 2, c.R[1] - 4) + basin(c.R[0] + 8, c.R[1] + 26));
  }
  const c = who(k, false, WASH, 30, -6, .72, 'calm');
  const mx = (c.R[0] + c.L[0]) / 2, my = c.R[1];
  // a wall tap at the side, its spout over the hands, the basin under them
  return svg(BG.masjid + c.g + `<rect x="0" y="${my - 40}" width="${mx - 6}" height="7" rx="3" fill="#9AA7B5"/><path d="M${mx - 10} ${my - 40}h10a4 4 0 0 1 4 4v8h-8v-5h-6Z" fill="#8795A4"/>` + water(mx, my - 28, my - 4) + basin(mx, my + 26));
};
// Hands in qiyam, seen from the front (drawn large enough to read): the RIGHT hand (screen-left sleeve) lies over the
// LEFT hand and wrist (screen-right sleeve). `wrong`: the left over the right (the near-miss). s: scale, at (x, y).
function qiyamHands(x: number, y: number, s: number, k: number, wrong = false): string {
  const f = fig(k, false), [sk, skd] = SWATCH.skin[f.skin], [cl, cld] = SWATCH.outC[f.outC];
  const ln = `stroke="#2B1A10" stroke-opacity=".7" stroke-width="${2 / s}" stroke-linejoin="round" stroke-linecap="round"`;
  const groove = (x0: number, y0: number) => `<path d="M${x0} ${y0}h-11" stroke="#2B1A10" stroke-opacity=".35" stroke-width="${1.5 / s}" stroke-linecap="round"/>`;
  // the person's LEFT arm comes from the picture's right and lies underneath (its hand a shade darker)
  const left = `<path d="M60 4H18v20h42Z" fill="${cl}" ${ln}/><path d="M18 4v20" stroke="${cld}" stroke-width="${4 / s}"/>` +
    `<path d="M18 6H-22a9 9 0 0 0 0 16H18Z" fill="${skd}" ${ln}/>${groove(-14, 11)}${groove(-14, 16)}`;
  // the RIGHT arm comes from the picture's left and its hand rests on the left hand and wrist
  const right = `<path d="M-60 -14h44v22h-44Z" fill="${cl}" ${ln}/><path d="M-16 -14v22" stroke="${cld}" stroke-width="${4 / s}"/>` +
    `<path d="M-16 -12H24a10 10 0 0 1 0 20H-16Z" fill="${sk}" ${ln}/>${groove(30, -3)}${groove(30, 3)}` +
    `<path d="M-6 -12q4 -9 14 -7q4 2 -2 7" fill="${sk}" ${ln}/>`;
  return `<g transform="translate(${x} ${y}) scale(${wrong ? -s : s} ${s})">${left}${right}</g>`;
}
/** A round close-up of a detail in the corner, joined to where it is on the character. */
const closeUp = (inner: string, x: number, y: number, tx: number, ty: number, r = 34, id = 'cu') =>
  `<path d="M${tx} ${ty}L${x} ${y}" stroke="#1F2A44" stroke-width="2" stroke-dasharray="3 3"/><circle cx="${tx}" cy="${ty}" r="5" fill="none" stroke="#1F2A44" stroke-width="2"/>` +
  `<clipPath id="${id}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><circle cx="${x}" cy="${y}" r="${r + 3}" fill="#1F2A44"/><circle cx="${x}" cy="${y}" r="${r}" fill="#FFFDF7"/><g clip-path="url(#${id})">${inner}</g>`;
const QIYAM_IN: [ArmS, ArmS] = [{ x: -6, y: 124, elbow: [-66, 160], front: true }, { x: 10, y: 130, elbow: [66, 160], front: true }];
const prayer = (wrong: boolean): Scene => (v) => {
  const k = wrong ? [2, 0, 4][v % 3] : [0, 1, 2, 3, 4][v % 5], bg = ['masjid', 'home', 'masjid', 'home', 'night'][v % 5];
  const c = who(k, false, QIYAM_IN, -4, 10, .66, 'calm');
  const cx = (c.R[0] + c.L[0]) / 2, cy = (c.R[1] + c.L[1]) / 2;
  return svg(BG[bg] + mat(66, 152, ['#2F8F6A', '#8B3A62', '#2F5E9E'][v % 3]) + c.g +
    closeUp(qiyamHands(158, 114, .74, k, wrong), 158, 112, cx, cy, 38, `cu${wrong ? 'w' : 'r'}${v}`));
};
const dua = (v: number) => {
  const k = [1, 0, 3, 4, 2][v % 5], bg = ['night', 'masjid', 'garden', 'home', 'night'][v % 5];
  const c = who(k, v % 2 === 1, DUA, 30, v % 2 ? 6 : -6, .72, 'calm');
  return svg(BG[bg] + (v % 2 ? '' : mat(100, 152)) + c.g);
};
// Salam: two people of the same kind shake right hands (men with men, women with women). Facing us, the left one
// reaches across with its right hand, the right one reaches in with its own right hand.
const PAIRS: [number, number][] = [[0, 4], [1, 3], [2, 0], [3, 1], [4, 2]];
const handshake = (x: number, y: number, a: number, b: number) => {
  const [sa] = SWATCH.skin[fig(a, false).skin], [sb, sbd] = SWATCH.skin[fig(b, false).skin];
  const ln = 'stroke="#2B1A10" stroke-opacity=".6" stroke-width="1.3" stroke-linejoin="round"';
  // the other's hand underneath (from the right), this one's hand over it, thumb on top, fingers wrapped round
  return `<g transform="translate(${x} ${y})"><path d="M18 -5H-2a7 7 0 0 0 0 14H18Z" fill="${sb}" ${ln}/><path d="M-6 9h-5" stroke="${sbd}" stroke-width="3" stroke-linecap="round"/>` +
    `<path d="M-18 -9H4a7 7 0 0 1 0 14H-18Z" fill="${sa}" ${ln}/><path d="M-8 -9q2 -6 9 -4q3 2 -1 5" fill="${sa}" ${ln}/><path d="M6 -4v8M2 -4v8" stroke="#2B1A10" stroke-opacity=".3" stroke-width="1.1"/></g>`;
};
const salam: Scene = (v) => {
  const [a, b] = PAIRS[v % 5], bg = ['garden', 'home', 'masjid', 'garden', 'home'][v % 5];
  const p = who(a, false, [{ x: 74, y: 110, elbow: [10, 150], front: true }, null], -4, 0, .62);
  const q = who(b, false, [{ x: -74, y: 110, elbow: [-10, 150], front: true }, null], 80, 0, .62);
  const mx = (p.R[0] + q.R[0]) / 2, my = (p.R[1] + q.R[1]) / 2;
  return svg(BG[bg] + p.g + q.g + handshake(mx, my, a, b));
};

// Siwak: the tooth-stick held in the right hand at the mouth (a brown twig, its tip frayed pale).
const stick = (x: number, y: number) => `<g transform="translate(${x} ${y}) rotate(-8)"><rect x="-4" y="-3" width="30" height="6" rx="3" fill="#8A5A33" stroke="#4A2E18" stroke-width="1"/><path d="M-4 -3h-6v6h6" fill="#E9D6B0" stroke="#4A2E18" stroke-width="1"/><path d="M-10 -1.5h-3M-10 1.5h-3" stroke="#E9D6B0" stroke-width="1.4"/></g>`;
const SIWAK: ArmS = { x: -30, y: 58, elbow: [-84, 124], front: true, hand: 'fist' };
const siwak: Scene = (v) => {
  const k = [0, 2, 1, 4, 3][v % 5], bg = ['home', 'masjid', 'kitchen', 'masjid', 'home'][v % 5];
  const c = who(k, false, [SIWAK, null], 30, -6, .72, 'calm');
  return svg(BG[bg] + (v % 2 ? mat(100, 152, ['#2F8F6A', '#8B3A62'][v % 4 >> 1]) : '') + c.g + stick(c.R[0] + 4, c.R[1] - 12));
};
// Removing harm from the road: a path across the scene and someone carrying the thing off it with both hands.
const path = '<path d="M0 158Q100 146 200 156V184Q100 174 0 186Z" fill="#E8D3A8"/><path d="M0 158Q100 146 200 156" stroke="#CDB283" stroke-width="2" fill="none"/>';
const branch = (x: number, y: number) => `<g transform="translate(${x} ${y}) rotate(-20)"><path d="M-30 0H30" stroke="#7A4A26" stroke-width="6" stroke-linecap="round"/><path d="M-8 0l-10 -12M10 0l8 -12M18 0l12 8" stroke="#7A4A26" stroke-width="4" stroke-linecap="round"/><g fill="#5DAA3A"><ellipse cx="-18" cy="-14" rx="6" ry="4"/><ellipse cx="18" cy="-14" rx="6" ry="4"/><ellipse cx="32" cy="9" rx="6" ry="4"/></g></g>`;
const rock = (x: number, y: number, r = 13) => `<g transform="translate(${x} ${y})"><path d="M${-r} 4Q${-r} ${-r} 0 ${-r}Q${r} ${-r + 2} ${r} 4Q${r * .2} ${r * .7} ${-r} 4Z" fill="#9AA0AA" stroke="#5E646E" stroke-width="1.5"/><path d="M${-r * .4} ${-r * .5}q4 -2 8 0" stroke="#C9CDD4" stroke-width="2" fill="none"/></g>`;
const CARRY: [ArmS, ArmS] = [{ x: -26, y: 132, elbow: [-74, 142], front: true, hand: 'fist' }, { x: 26, y: 132, elbow: [74, 142], front: true, hand: 'fist' }];
const road: Scene = (v) => {
  const k = [0, 2, 1, 4, 3][v % 5];
  const c = who(k, false, CARRY, 54, -26, .7, 'happy');
  const mx = (c.R[0] + c.L[0]) / 2, my = c.R[1];
  const thing = v % 2 ? rock(mx, my - 4) : branch(mx, my - 2);
  // the path clear behind them, a little heap of what was moved at the roadside
  return svg(BG.garden + path + `${rock(24, 140, 7)}${rock(36, 144, 5)}` + c.g + thing);
};
// Visiting the sick: one in bed under a blanket, a visitor (of the same kind) standing beside with hands raised in du'a.
const bed = '<rect x="92" y="78" width="14" height="110" rx="6" fill="#A87442"/><rect x="96" y="150" width="104" height="28" rx="6" fill="#C9935F"/><rect x="100" y="176" width="8" height="16" fill="#8A5A33"/><rect x="186" y="176" width="8" height="16" fill="#8A5A33"/>';
const SICK_PAIRS: [number, number][] = [[0, 4], [1, 3], [4, 2], [3, 1], [2, 0]];
const sick: Scene = (v) => {
  const [a, b] = SICK_PAIRS[v % 5], bg = ['home', 'home', 'kitchen', 'home', 'night'][v % 5];
  const ill = who(b, true, [ON_KNEE_R, ON_KNEE_L], 100, 26, .6, 'calm');
  const vis = who(a, false, DUA, -6, 0, .66, 'calm');
 const blanket = `<path d="M104 128H200V172H104Z" fill="${['#6E8FD8', '#D86E8F', '#5DB38A', '#E0A04A', '#8A6ED8'][v % 5]}"/><path d="M104 128H200" stroke="#fff" stroke-width="4" opacity=".7"/>`;
  const pillow = '<rect x="108" y="64" width="60" height="22" rx="10" fill="#fff"/>';
  return svg(BG[bg] + bed + pillow + ill.g + blanket + vis.g);
};

export const ACTS: { id: string; n: number; draw: Scene }[] = [
  { id: 'eat-right', n: 5, draw: eat(true) },
  { id: 'eat-left', n: 3, draw: eat(false) },
  { id: 'drink-sit', n: 5, draw: drink(true) },
  { id: 'drink-stand', n: 3, draw: drink(false) },
  { id: 'wudu', n: 4, draw: wudu },
  { id: 'pray', n: 5, draw: prayer(false) },
  { id: 'pray-left', n: 3, draw: prayer(true) },
  { id: 'dua', n: 4, draw: dua },
  { id: 'salam', n: 5, draw: salam },
  { id: 'siwak', n: 5, draw: siwak },
  { id: 'road', n: 5, draw: road },
  { id: 'sick', n: 5, draw: sick },
];
export function scene(id: string, v: number): string { return ACTS.find((a) => a.id === id)?.draw(v) ?? ''; }
