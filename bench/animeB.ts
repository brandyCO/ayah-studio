// Concept B (owner 2026-12-23, "do examples in both"): the character redrawn in anime proportions, about four and a half
// heads tall, with brows, shaped hair and beard, five-fingered hands and cel shading from one light at the top left.
// Concept art only: not wired to the builder or the stage.
export type BFace = 'smile' | 'wow' | 'think' | 'laugh' | 'calm';
export type BArm = 'rest' | 'chin' | 'up' | 'open' | 'hip';
export interface BCell { face?: BFace; l?: BArm; r?: BArm; woman?: boolean }

const n = (v: number) => Math.round(v * 10) / 10;
const SK = '#F5B092', SKD = '#E2896A', SKL = '#FBC7AC', HR = '#3A2A22', HRD = '#24180F', HRL = '#5E4535';
const CL = '#FFFFFF', CLD = '#D8DEEE', CLDD = '#BFC7DE', INK = '#22160F', IR = ['#3B2416', '#6E4529', '#B98250'];
const SHOE = '#6B4A33', MOUTH = '#8E2E2E', TONGUE = '#E8606A';
let id = 0;
const uid = () => `b${++id}`;
/** A hard cel shadow: shape `d` less itself moved towards the light (top left). */
function cel(d: string, c: string, dx = -8, dy = -6): string {
  const k = uid();
  return `<clipPath id="${k}"><path d="${d}"/></clipPath><g clip-path="url(#${k})"><path fill-rule="evenodd" fill="${c}" transform="translate(${dx} ${dy})" d="M-999,-999H999V999H-999Z${d}"/></g>`;
}
const clip = (d: string, inner: string) => { const k = uid(); return `<clipPath id="${k}"><path d="${d}"/></clipPath><g clip-path="url(#${k})">${inner}</g>`; };
const P = (d: string, c: string, extra = '') => `<path d="${d}" fill="${c}"${extra}/>`;
const line = (d: string, c: string, w: number) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

// ---- the head (a 200 × 400 box; the head about 92 tall)
const HEAD = 'M63,64 C63,38 80,25 100,25 C120,25 137,38 137,64 L136,80 C134,98 124,110 112,117 C107,120 103,121 100,121 C97,121 93,120 88,117 C76,110 66,98 64,80 Z';
const BEARD = 'M63,72 L64,82 C66,99 76,111 88,118 C93,121 97,124 100,126 C103,124 107,121 112,118 C124,111 134,99 136,82 L137,72 L131,74 C130,90 124,98 116,99 C111,95 106,94 100,94 C94,94 89,95 84,99 C76,98 70,90 69,74 Z';
const BEARD_TIPS = 'M86,117 Q90,125 93,123 Q96,129 100,130 Q104,129 107,123 Q110,125 114,117 Z';

function eye(cx: number, side: number, f: BFace, woman: boolean): string {
  const cy = 78, w = 19, h = f === 'wow' ? 24 : 21;
  if (f === 'laugh') return line(`M${cx - 9},${cy + 3} Q${cx},${cy - 8} ${cx + 9},${cy + 3}`, INK, 4.2);
  if (f === 'calm') return line(`M${cx - 9},${cy} Q${cx},${cy + 6} ${cx + 9},${cy}`, INK, 3.8) + (woman ? line(`M${cx + side * 9},${cy} l${side * 4},-3`, INK, 2.6) : '');
  const top = cy - h / 2;
  // the eye's opening: flatter at the top for a man's calmer look, the outer corner a touch lower
  const o = `M${cx - side * w / 2},${cy - 1} C${cx - side * w / 2},${top - 2} ${cx + side * w / 2},${top - 3} ${cx + side * w / 2},${cy + 1} C${cx + side * w / 2},${cy + h / 2 + 1} ${cx - side * w / 2},${cy + h / 2 + 1} ${cx - side * w / 2},${cy - 1} Z`;
  const lx = f === 'think' ? -4 : 0, ly = f === 'think' ? -4 : 0, s = f === 'wow' ? .72 : 1;
  const ix = cx + lx, iy = cy + 1.5 + ly, iw = 13 * s, ih = 17 * s;
  let g = P(o, '#FFFFFF') + clip(o, P(`M${cx - 14},${top - 4} H${cx + 14} V${top + 6} Q${cx},${top + 10} ${cx - 14},${top + 6} Z`, '#DCE2F0')
    + `<ellipse cx="${n(ix)}" cy="${n(iy)}" rx="${n(iw / 2)}" ry="${n(ih / 2)}" fill="${IR[1]}"/>`
    + clip(`M${ix - iw / 2},${iy} a${iw / 2},${ih / 2} 0 1 0 ${iw},0 a${iw / 2},${ih / 2} 0 1 0 ${-iw},0`,
      `<ellipse cx="${n(ix)}" cy="${n(iy + ih * .32)}" rx="${n(iw * .48)}" ry="${n(ih * .3)}" fill="${IR[2]}"/><rect x="${ix - 9}" y="${iy - ih / 2 - 2}" width="18" height="${n(ih * .38 + 2)}" fill="${IR[0]}"/>`)
    + `<ellipse cx="${n(ix)}" cy="${n(iy - .5)}" rx="${n(3.4 * s)}" ry="${n(5.2 * s)}" fill="${INK}"/>`
    + `<ellipse cx="${n(ix + 3.2 * s)}" cy="${n(iy - 4 * s)}" rx="${n(2.9 * s)}" ry="${n(3.5 * s)}" fill="#fff"/><circle cx="${n(ix - 2.8 * s)}" cy="${n(iy + 4.4 * s)}" r="${n(1.4 * s)}" fill="#fff"/>`);
  // the upper lid's line, fullest towards the outer corner; a short line under the outer half
  const ux = cx + side * w / 2;
  g += P(`M${cx - side * (w / 2 + .5)},${cy - 1} C${cx - side * w / 2},${top - 3.5} ${ux},${top - 5.5} ${ux + side * 2.5},${cy + 1} C${ux - side * 1},${top - 1.2} ${cx - side * w / 2},${top - 1} ${cx - side * (w / 2 + .5)},${cy - 1} Z`, INK);
  g += line(`M${cx + side * 2},${cy + h / 2 + 1.2} Q${cx + side * 7},${cy + h / 2 + .6} ${ux},${cy + 3}`, '#9B5E45', 1.8);
  if (woman) g += line(`M${ux + side * 1.5},${cy - 1} l${side * 4.5},-4`, INK, 2.6) + line(`M${ux - side * 2},${top - 1} l${side * 3},-4.5`, INK, 2.2);
  return g;
}
function brows(f: BFace, woman: boolean): string {
  const by = f === 'wow' ? 58 : f === 'laugh' ? 61 : 64, c = woman ? '#5E4535' : HR, w = woman ? 3.2 : 5.2;
  const one = (cx: number, side: number, lift: number) => line(`M${cx - side * 9},${by + 2 - lift * .3} Q${cx},${by - 3 - lift} ${cx + side * 10},${by + 1 - lift * .2}`, c, w);
  return one(84, -1, f === 'think' ? 4 : 0) + one(116, 1, f === 'think' ? -2 : 0);
}
function mouth(f: BFace, woman: boolean): string {
  const my = woman ? 104 : 106;
  if (f === 'smile') return P(`M89,${my - 2} Q100,${my + 1} 112,${my - 4} Q110,${my + 7} 100,${my + 7} Q91,${my + 6} 89,${my - 2} Z`, MOUTH) + clip(`M89,${my - 2} Q100,${my + 1} 112,${my - 4} Q110,${my + 7} 100,${my + 7} Q91,${my + 6} 89,${my - 2} Z`, `<rect x="86" y="${my - 6}" width="28" height="6" fill="#fff"/>`);
  if (f === 'laugh') return P(`M87,${my - 4} Q100,${my - 2} 113,${my - 5} Q112,${my + 12} 100,${my + 12} Q88,${my + 11} 87,${my - 4} Z`, MOUTH) + clip(`M87,${my - 4} Q100,${my - 2} 113,${my - 5} Q112,${my + 12} 100,${my + 12} Q88,${my + 11} 87,${my - 4} Z`, `<rect x="84" y="${my - 8}" width="32" height="7" fill="#fff"/><ellipse cx="101" cy="${my + 12}" rx="8" ry="5" fill="${TONGUE}"/>`);
  if (f === 'wow') return `<ellipse cx="100" cy="${my + 2}" rx="5.5" ry="7" fill="${MOUTH}"/>` + clip(`M94.5,${my + 2} a5.5,7 0 1 0 11,0 a5.5,7 0 1 0 -11,0`, `<ellipse cx="100" cy="${my + 8}" rx="5" ry="3.5" fill="${TONGUE}"/>`);
  if (f === 'think') return line(`M93,${my + 1} Q101,${my + 3} 108,${my - 1}`, MOUTH, 3);
  return line(`M91,${my} Q100,${my + 5} 110,${my - 1}`, MOUTH, 3);
}

function headMan(f: BFace): string {
  let g = '';
  // ears
  for (const s of [-1, 1]) g += `<ellipse cx="${100 + s * 37}" cy="80" rx="6.5" ry="10" fill="${SK}"/>` + line(`M${100 + s * 38},74 q${s * 2},6 0,12`, SKD, 2.4);
  g += P(HEAD, SK) + cel(HEAD, SKD, -11, -5);
  // the cap's shadow on the forehead, and hair at the temples (sideburns into the beard)
  g += clip(HEAD, P('M50,48 H150 V58 Q134,64 118,60 Q100,66 82,60 Q66,64 50,58 Z', SKD));
  for (const s of [-1, 1]) g += P(`M${100 + s * 37},52 L${100 + s * 37.5},76 L${100 + s * 31},80 L${100 + s * 30.5},62 L${100 + s * 27},56 Z`, HR);
  g += eye(84, -1, f, false) + eye(116, 1, f, false) + brows(f, false);
  // nose: a small shade on its far side and the tip
  g += P('M101,86 L104,95 Q101,97 98,95.5 Q101,95 101,86 Z', SKD);
  // beard: the mass along the jaw with its clumped tips, the side away from the light darker, strands of light
  g += P(BEARD, HR) + P(BEARD_TIPS, HR) + cel(BEARD, HRD, -12, -6) + cel(BEARD_TIPS, HRD, -12, -4);
  g += clip(BEARD, P('M66,84 Q70,100 84,111 Q76,99 72,84 Z', HRL) + P('M90,112 Q95,119 99,125 Q97,117 94,111 Z', HRL));
  // moustache, then the mouth under it
  g += mouth(f, false) + P('M100,97 C92,95 86,99 83,104 C89,101 95,101 100,101 C105,101 111,101 117,104 C114,99 108,95 100,97 Z', HR) + cel('M100,97 C92,95 86,99 83,104 C89,101 95,101 100,101 C105,101 111,101 117,104 C114,99 108,95 100,97 Z', HRD, -6, -2);
  // the kufi, its shade and the band
  const kufi = 'M59,56 C58,11 142,11 141,56 Z';
  g += P(kufi, CL) + cel(kufi, CLD, -12, -6) + `<rect x="57" y="49" width="86" height="11" rx="5.5" fill="${CLD}"/>`;
  for (const a of [-60, -30, 0, 30, 60]) { const x = 100 + 32 * Math.sin(a * Math.PI / 180), sc = Math.cos(a * Math.PI / 180); g += `<g transform="translate(${n(x)},36) scale(${n(sc)},1) rotate(45)"><rect x="-3" y="-3" width="6" height="6" rx="1.6" fill="${CLD}"/></g>`; }
  return g;
}
function headWoman(f: BFace): string {
  const face = 'M68,66 C68,44 82,36 100,36 C118,36 132,44 132,66 L131,82 C129,98 120,110 109,116 C105,118 102,119 100,119 C98,119 95,118 91,116 C80,110 71,98 69,82 Z';
  const hood = 'M55,74 C53,30 74,16 100,16 C126,16 147,30 145,74 C148,108 156,146 162,178 Q100,200 38,178 C44,146 52,108 55,74 Z';
  let g = P(hood, CL) + cel(hood, CLD, -12, -6);
  g += P(face, SK) + cel(face, SKD, -10, -4) + clip(face, P('M60,40 H140 V54 Q120,60 100,56 Q80,60 60,54 Z', SKD));
  g += line('M70,64 C70,40 86,34 100,34 C114,34 130,40 130,64', CLD, 3);
  g += eye(84, -1, f, true) + eye(116, 1, f, true) + brows(f, true);
  g += P('M101,88 L103.5,95 Q101,96.5 98.5,95.5 Q101,95 101,88 Z', SKD);
  g += `<ellipse cx="78" cy="98" rx="6" ry="3" fill="#F28A84" opacity=".45"/><ellipse cx="122" cy="98" rx="6" ry="3" fill="#F28A84" opacity=".45"/>`;
  g += mouth(f, true);
  return g;
}

// ---- arms: shoulder → elbow → wrist, then the hand
type Arm = { E: [number, number]; W: [number, number]; hand: 'down' | 'fist' | 'chin' | 'open' | 'hip' };
function armOf(a: BArm, s: number): Arm {
  const X = (x: number) => 100 + s * x;
  switch (a) {
    case 'chin': return { E: [X(44), 218], W: [X(10), 146], hand: 'chin' };
    case 'up': return { E: [X(72), 132], W: [X(78), 72], hand: 'fist' };
    case 'open': return { E: [X(70), 206], W: [X(96), 176], hand: 'open' };
    case 'hip': return { E: [X(80), 196], W: [X(48), 232], hand: 'hip' };
    default: return { E: [X(60), 210], W: [X(58), 262], hand: 'down' };
  }
}
function hand(h: Arm['hand'], W: [number, number], ang: number, s: number): string {
  const deg = ang * 180 / Math.PI;
  const fin = (x0: number, y0: number, len: number, bend: number, w = 6.8) => line(`M${x0},${y0} q${len * .6},${bend * .4} ${len},${bend}`, SK, w);
  let g = '';
  if (h === 'fist' || h === 'chin') {
    // a loose fist: the knuckles in a row, the thumb across the front
    g += `<rect x="-4" y="-11" width="22" height="22" rx="8" fill="${SK}"/>` + clip('M-4,-3 a8,8 0 0 1 8,-8 h6 a8,8 0 0 1 8,8 v6 a8,8 0 0 1 -8,8 h-6 a8,8 0 0 1 -8,-8 Z', '')
      + line('M14,-6 L14,6', SKD, 1.6) + line('M9,-9 L9,9', SKD, 1.4)
      + line(`M2,${-s * 9} Q10,${-s * 10} 13,${-s * 3}`, SK, 7) + line(`M5,${-s * 6} Q10,${-s * 6} 11,${-s * 2}`, SKD, 1.4);
    if (h === 'chin') g = `<rect x="-4" y="-10" width="21" height="20" rx="8" fill="${SK}"/>` + fin(14, -6, 9, 4 * s, 6) + line('M8,-8 L8,8', SKD, 1.4) + line(`M0,${s * 8} Q8,${s * 11} 15,${s * 8}`, SK, 6.6);
  } else if (h === 'open') {
    g += `<path d="M-3,-10 Q10,-12 15,-8 L15,9 Q8,12 -3,10 Z" fill="${SK}"/>` + fin(14, -7.5, 12, -4, 6.6) + fin(15, -2.5, 14, -1, 6.8) + fin(15, 2.5, 13, 2, 6.6) + fin(13, 7.5, 10, 5, 6) + line(`M2,${-s * 9} q6,${-s * 7} 13,${-s * 9}`, SK, 6.8);
  } else if (h === 'hip') {
    g += `<rect x="-4" y="-10" width="20" height="20" rx="8" fill="${SK}"/>` + line(`M2,${s * 9} q6,${s * 3} 11,${s * 1}`, SK, 6.4);
  } else {
    // hanging, relaxed: the palm towards the leg, fingers together and a little curled, the thumb in front
    g += `<path d="M-4,-10 Q8,-11 14,-7 Q18,0 14,9 Q6,11 -4,10 Z" fill="${SK}"/>` + fin(13, -6, 10, s * 1, 6.2) + fin(14, -1, 11, s * 2, 6.2) + fin(14, 4, 10, s * 3, 6) + fin(12, 8, 7, s * 3, 5.4)
      + line(`M1,${-s * 9} q6,${-s * 4} 11,${-s * 2}`, SK, 6.6);
    g += line(`M13,-4 L20,-2 M14,1 L21,3 M13,6 L19,9`, SKD, 1.2);
  }
  return `<g transform="translate(${n(W[0])} ${n(W[1])}) rotate(${n(deg)}) scale(1.6)">${g}</g>`;
}
function arm(a: BArm, s: number, cloth: [string, string], over: boolean): string {
  const S: [number, number] = [100 + s * 46, 150], A = armOf(a, s);
  const ang = Math.atan2(A.W[1] - A.E[1], A.W[0] - A.E[0]);
  const pts = `${S[0]},${S[1]} ${A.E[0]},${A.E[1]} ${A.W[0]},${A.W[1]}`;
  const sleeve = `<polyline points="${pts}" fill="none" stroke="${cloth[1]}" stroke-width="27" stroke-linecap="butt" stroke-linejoin="round"/>`
    + `<g transform="translate(-2.5 -2.5)"><polyline points="${pts}" fill="none" stroke="${cloth[0]}" stroke-width="21" stroke-linecap="butt" stroke-linejoin="round"/></g>`;
  // the cuff's opening: a wider ring at the wrist, the hand coming out of it
  const cx = A.W[0] - Math.cos(ang) * 2, cy = A.W[1] - Math.sin(ang) * 2;
  const cuff = `<g transform="translate(${n(cx)} ${n(cy)}) rotate(${n(ang * 180 / Math.PI)})"><ellipse rx="6" ry="15" fill="${cloth[1]}"/><ellipse cx="1.5" rx="3.5" ry="10.5" fill="${CLDD}"/></g>`;
  void over;
  return hand(A.hand, [A.W[0] + Math.cos(ang) * 3, A.W[1] + Math.sin(ang) * 3], ang, s * (a === 'up' ? -1 : 1)) + sleeve + cuff;
}

// ---- the body
const TORSO = 'M56,142 C66,133 84,130 100,130 C116,130 134,133 144,142 C152,150 152,172 149,200 C147,222 150,250 156,290 L163,350 Q164,358 156,359 L132,361 L124,356 L114,362 L100,358 L86,362 L76,356 L68,361 L44,359 Q36,358 37,350 L44,290 C50,250 53,222 51,200 C48,172 48,150 56,142 Z';
function body(woman: boolean): string {
  let g = `<rect x="58" y="358" width="34" height="14" rx="7" fill="${SHOE}"/><rect x="108" y="358" width="34" height="14" rx="7" fill="${SHOE}"/>`;
  g += `<rect x="90" y="108" width="20" height="30" fill="${SK}"/>` + P('M90,108 H110 V128 Q100,134 90,128 Z', SKD);
  const c = woman ? '#3A3550' : CL, cd = woman ? '#2A2640' : CLD;
  g += P(TORSO, c) + cel(TORSO, cd, -14, -6);
  // folds from the waist and at the hem; the collar and the placket
  g += clip(TORSO, P('M72,214 Q70,290 62,362 L76,362 Q74,290 72,214 Z M104,236 Q106,300 108,362 L117,362 Q110,300 104,236 Z M128,206 Q134,286 142,362 L154,362 Q140,284 128,206 Z M86,280 Q88,322 86,362 L93,362 Q91,322 86,280 Z', cd));
  if (!woman) g += P('M86,132 Q100,144 114,132 L111,131 Q100,140 89,131 Z', CLD) + line('M100,140 V214', CLD, 3) + [154, 172, 190].map((y) => `<circle cx="100" cy="${y}" r="2.4" fill="${CLDD}"/>`).join('');
  return g;
}

export function bSvg(c: BCell, size: number): string {
  const f = c.face ?? 'smile', woman = !!c.woman, cloth: [string, string] = woman ? ['#3A3550', '#2A2640'] : [CL, CLD];
  const l = c.l ?? 'rest', r = c.r ?? 'rest';
  const behind = (a: BArm) => a === 'rest' || a === 'up' || a === 'open';
  let g = '';
  if (behind(l)) g += arm(l, -1, cloth, false);
  if (behind(r)) g += arm(r, 1, cloth, false);
  g += body(woman) + `<g transform="translate(100 124) scale(1.12) translate(-100 -124)">${woman ? headWoman(f) : headMan(f)}</g>`;
  if (!behind(l)) g += arm(l, -1, cloth, true);
  if (!behind(r)) g += arm(r, 1, cloth, true);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 390" width="${size}" height="${n(size * 1.95)}">${g}</svg>`;
}
