// The hadith card win moment (Marwan 13 Dec 2026), the phone's own scene built from its data (docs/native.md): after a
// passed unit review the screen goes calm and the card rises from the light, face down; a tap turns it with a soft
// shine, its scene comes alive (the cast breathes, motes of light rise) and its action is written in; its key line
// appears word for word (it only fades in, nothing moves on it), then "Place it in your collection" flies the card into
// its album slot, where it settles and its neighbours lean in to welcome it. Every step can be tapped past; back closes
// it (the card is kept either way). Feelings are the phone's own (haptics.ts). Soft sounds (Marwan 13 Dec: short, no
// chimes or music, only on wins) through the shared engine (ui/sfx.ts, which keeps them off during a recitation and
// when Sounds is off): a paper swish as it turns, a whoosh as it flies, a short "right" as it lands. The hadith line is
// silent.
import '../../ui/cel.css';
import { dir } from '../../i18n';
import { feel } from '../../haptics';
import { sfx, warmSounds } from '../../ui/sfx';
import { holdPage, momentLight, popIn } from '../../ui/juice';
import { TIER_RIM } from '../../ui/hadithCardArt';
import { Scene, drawCanvas, forget, play, ready, want, type MomentEvent, type Played } from '../moment';
import { FONT, celOk, load, round, svgCanvas, text, type Txt } from './draw';

export interface CardFace { tier: number; title: string; left: string; right: string }
export interface CardWin {
  /** its number in the Forty */
  no: number;
  face: CardFace;
  /** hadithCardArt.cardSceneParts: the ground, the cast alone (insides of a 300 × 312 SVG) and the x its cast stands at */
  scene: { bg: string; fig: string | null; foot: number };
  /** The album rows shown (3 a row, in order): a won card's face and scene, or null for an empty slot (this card's own
   *  is empty, waiting for it). */
  slots: { no: number; face: CardFace | null; scene: string }[];
  /** Which of `slots` is this card's. */
  at: number;
  key: { ar: string; tr: string } | null;
  source: string;
  words: { kicker: string; flip: string; place: string; before: string; after: string };
}

const BODY = '#fffaf2', INK = '#2b2140', MUTED = '#8a7f9f', NIGHT = '#1d1840';
/** A card's height (scene 312 + words 104) and the 3D edge under it, for a card `w` wide. */
const K = 416 / 300;
const edge = (w: number) => Math.max(2, (w * 4) / 300);
const tall = (w: number) => w * K + edge(w);
const svgUrl = (inner: string, w: number, h: number) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 312" width="${Math.round(w)}" height="${Math.round(h)}" preserveAspectRatio="xMidYMid slice">${inner}</svg>`)}`;

/** The action on the card's face: as large as fits its two-line place (smaller for a long hadith title, never cut). */
function fitTitle(s: string, w: number, rtl: boolean): Txt {
  const u = w / 300;
  let t: Txt | null = null;
  for (const z of [22, 19, 16, 14, 12]) {
    t = text(s, `900 ${(z * u).toFixed(2)}px ${FONT}`, INK, w - 28 * u, 0, rtl, 1.22);
    if (t.h <= 66 * u) break;
  }
  return t!;
}
/** A card's face as the album draws it (native/screens/hadithAlbum.ts): its rim and edge in its tier, the scene (or the
 *  body's colour where the moment lays the living scene), the action and the row under it. */
async function face(f: CardFace, w: number, sc: number, rtl: boolean, scene: string | null): Promise<HTMLCanvasElement> {
  const u = w / 300, b = Math.max(1.5, 4 * u), h = w * K, e = edge(w);
  const [rim, rim2] = TIER_RIM[f.tier] ?? TIER_RIM[0];
  const ti = fitTitle(f.title, w, rtl);
  const rf = `800 ${(12 * u).toFixed(2)}px ${FONT}`;
  const L = text(f.left, rf, MUTED, (w - 28 * u) / 2, 0, rtl), R = text(f.right, rf, MUTED, (w - 28 * u) / 2, 0, rtl);
  const sw = w - 2 * b, sh = 312 * u - 2 * b;
  const [tim, lim, rim0, im] = await Promise.all([ti.draw(sc), L.draw(sc), R.draw(sc), scene ? load(svgUrl(scene, sw * sc, sh * sc)) : null]);
  return drawCanvas(w, h + e, sc, (g) => {
    g.fillStyle = rim2; round(g, 0, e, w, h, 20 * u); g.fill();
    g.fillStyle = rim; round(g, 0, 0, w, h, 20 * u); g.fill();
    g.fillStyle = BODY; round(g, b, b, w - 2 * b, h - 2 * b, Math.max(1, 20 * u - b)); g.fill();
    if (im) { g.save(); round(g, b, b, sw, sh, 16 * u); g.clip(); g.drawImage(im, b, b, sw, sh); g.restore(); }
    g.drawImage(tim, (w - ti.w) / 2, 322 * u + (66 * u - ti.h) / 2, ti.w, ti.h);
    const ry = 394 * u - L.h / 2;
    const [a, z] = rtl ? [R, L] : [L, R], [ai, zi] = rtl ? [rim0, lim] : [lim, rim0];
    g.drawImage(ai, 14 * u, ry, a.w, a.h);
    g.drawImage(zi, w - 14 * u - z.w, ry, z.w, z.h);
  });
}
/** The card face down: its rim over a night-blue back with a gold khatam star and a quiet lattice. */
function backSvg(tier: number) {
  const [rim, rim2] = TIER_RIM[tier] ?? TIER_RIM[0];
  const star = (r: number, fill: string) => `<rect x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" fill="${fill}"/><rect x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" fill="${fill}" transform="rotate(45)"/>`;
  const corner = (x: number, y: number) => `<g transform="translate(${x} ${y})">${star(7, '#e6b42299')}</g>`;
  return `<defs><pattern id="hcb" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M15 0 L30 15 L15 30 L0 15Z" fill="none" stroke="#ffffff" stroke-opacity=".07" stroke-width="1.5"/></pattern>
<radialGradient id="hcbg" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#3a2f86"/><stop offset="1" stop-color="${NIGHT}"/></radialGradient></defs>
<rect y="4" width="300" height="416" rx="20" fill="${rim2}"/><rect width="300" height="416" rx="20" fill="${rim}"/>
<rect x="4" y="4" width="292" height="408" rx="16" fill="url(#hcbg)"/><rect x="4" y="4" width="292" height="408" rx="16" fill="url(#hcb)"/>
<rect x="16" y="16" width="268" height="384" rx="12" fill="none" stroke="#e6b422" stroke-opacity=".45" stroke-width="2"/>
${corner(36, 36)}${corner(264, 36)}${corner(36, 380)}${corner(264, 380)}
<g transform="translate(150 208)"><circle r="78" fill="#e6b422" opacity=".1"/>${star(44, '#e6b422')}<circle r="33" fill="#2c2370"/><circle r="25" fill="none" stroke="#f6d77a" stroke-width="3"/>${star(11, '#f6d77a')}</g>`;
}

/** Plays it; false when the phone could not (nothing is shown then: the album shows the card as new). */
export interface CardPrep { go(): Promise<boolean>; drop(): void }
/** Builds the moment and resolves once it can start (the card face down is drawn); its face, the words and the album
 *  go on being drawn while it rises. `after`: its pictures wait for it (what plays now first). */
export async function prepCardWin(c: CardWin, after?: Promise<unknown>): Promise<CardPrep | null> {
  try { return await build(c, after); } catch (e) { console.warn('[w] card moment', e); return null; }
}
export async function playCardWin(c: CardWin): Promise<boolean> {
  const p = await prepCardWin(c);
  return p ? p.go() : false;
}

async function build(c: CardWin, after?: Promise<unknown>): Promise<CardPrep> {
  const SC = Math.min(3, window.devicePixelRatio || 1), SA = Math.min(2, SC);
  const W = innerWidth, H = innerHeight, rtl = dir() === 'rtl';
  const lite = momentLight(), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pics: number[] = [];
  // pri: 2 what shows the moment it starts, 1 what shows once the card is turned, 0 the album (after "Place it")
  // Keys carry the card's number: a scene ending drops its pictures, never another card's waiting to play.
  const pic = (key: string, make: () => HTMLCanvasElement | Promise<HTMLCanvasElement | null> | null, pri = 0) => { const i = want(`${key}|hc${c.no}`, make, { pri, after }); pics.push(i); return i; };
  const AR = "'AmiriQuran', 'ArabicUI', serif";
  await Promise.all([document.fonts.load(`900 16px Nunito`), c.key ? document.fonts.load(`400 22px ${AR}`, c.key.ar) : null].map((p) => p?.catch(() => {})));

  // ---- the words around the card: the kicker, the hint, the key line (Arabic, the reader's language), its source
  const TW = Math.min(W - 40, 460);
  const kick = text(c.words.kicker.toLocaleUpperCase(), `900 13px ${FONT}`, '#f0c27a', W - 40, 0.08, rtl);
  const hint = text(c.words.flip, `800 14px ${FONT}`, '#cfc8f0', TW, 0, rtl);
  const az = W < 360 ? 20 : 22;
  const arT = c.key ? text(`«${c.key.ar}»`, `400 ${az}px ${AR}`, '#fff3d6', TW, 0, true, 1.8) : null;
  const trT = c.key?.tr ? text(`“${c.key.tr}”`, `700 15px ${FONT}`, '#e9e4ff', TW, 0, rtl, 1.35) : null;
  const srT = c.source ? text(c.source, `800 12px ${FONT}`, '#b9b3d8', TW, 0, rtl) : null;
  const lines = [arT, trT, srT].filter((x): x is Txt => !!x);
  const textH = lines.reduce((a, t) => a + t.h, 0) + Math.max(0, lines.length - 1) * 8;
  const ok = celOk(c.words.place, ['cel go'], W - 36, rtl);
  const okY = H - 22 - ok.h, okX = (W - ok.w) / 2;

  // ---- the card: as large as fits over its words (at most 300 wide)
  const top = Math.max(22, H * 0.045) + kick.h + 14;
  const room = okY - 18 - top - (lines.length ? textH + 22 : hint.h + 22);
  const CW = Math.round(Math.max(140, Math.min(W - 64, 300, room / (K + 4 / 300))));
  const u = CW / 300, CH = CW * K, CE = tall(CW), b = Math.max(1.5, 4 * u);
  const cx0 = (W - CW) / 2, cy0 = top + Math.max(0, (room - CE) / 2);
  const textY = cy0 + CE + 22;
  const ssw = CW - 2 * b, ssh = 312 * u - 2 * b;

  // ---- the album page the card goes into: the rows around its slot
  const PW = Math.min(W, 480), pad = 16, gap = 10, rows = Math.ceil(c.slots.length / 3), rg = 12;
  const head = text(c.words.before, `900 16px ${FONT}`, '#ffffff', PW - 2 * pad, 0, rtl), head2 = text(c.words.after, `900 16px ${FONT}`, '#ffffff', PW - 2 * pad, 0, rtl);
  const hdrH = Math.max(head.h, head2.h) + 14;
  let sw = (PW - 2 * pad - 2 * gap) / 3;
  const fixedH = 2 * pad + hdrH + (rows - 1) * rg + 10;
  if (fixedH + rows * tall(sw) > H * 0.8) sw = Math.max(60, (H * 0.8 - fixedH) / rows / (K + 4 / 300));
  sw = Math.floor(sw);
  const PH = Math.round(fixedH + rows * tall(sw)), px0 = (W - PW) / 2, py0 = H - PH;
  const gx0 = (PW - (3 * sw + 2 * gap)) / 2;
  const slotAt = (i: number) => {
    const r = Math.floor(i / 3), col = i % 3, vc = rtl ? 2 - col : col;
    return { r, vc, x: gx0 + vc * (sw + gap), y: pad + hdrH + r * (tall(sw) + rg) };
  };

  // ---- pictures
  const tag = `${c.face.title}|${c.face.tier}|${rtl ? 1 : 0}`;
  const txtP = (t: Txt, pri = 0) => pic(t.key + `|${SC}`, () => t.draw(SC), pri);
  const backP = pic(`hcw|back|${c.face.tier}|${CW}|${SA}`, () => svgCanvas(CW, CE, '0 0 300 420', backSvg(c.face.tier), SA), 2);
  const kickP = txtP(kick, 2);
  const frontP = pic(`hcw|front|${tag}|${CW}|${SC}`, () => face(c.face, CW, SC, rtl, null), 1);
  const groundP = pic(`hcw|bg|${c.scene.bg.length}|${tag}|${CW}|${SA}`, async () => {
    const im = await load(svgUrl(c.scene.bg, ssw * SA, ssh * SA));
    return drawCanvas(ssw, ssh, SA, (g) => { round(g, 0, 0, ssw, ssh, 16 * u); g.clip(); g.drawImage(im, 0, 0, ssw, ssh); });
  }, 1);
  const figP = c.scene.fig ? pic(`hcw|fig|${tag}|${CW}|${SA}`, async () => {
    const im = await load(svgUrl(c.scene.fig!, ssw * SA, ssh * SA));
    return drawCanvas(ssw, ssh, SA, (g) => { round(g, 0, 0, ssw, ssh, 16 * u); g.clip(); g.drawImage(im, 0, 0, ssw, ssh); });
  }, 1) : -1;
  const hintP = txtP(hint, 1);
  const panelP = pic(`hcw|panel|${PW}|${PH}`, () => drawCanvas(PW, PH + 40, 1, (g) => {
    g.fillStyle = '#2b2552'; round(g, 0, 0, PW, PH + 40, [28, 28, 0, 0] as unknown as number); g.fill();
    g.fillStyle = '#ffffff22'; round(g, PW / 2 - 22, 8, 44, 5, 2.5); g.fill();
  }));
  const emptyP = (no: number, mine: boolean) => pic(`hcw|slot|${no}|${mine ? 1 : 0}|${sw}|${SC}`, () => {
    const t = text(String(no), `900 ${Math.round(sw * 0.2)}px ${FONT}`, mine ? '#f0c27acc' : '#ffffff66', sw, 0, false);
    return Promise.resolve(t.draw(SC)).then((im) => drawCanvas(sw, tall(sw), SC, (g) => {
      const h = sw * K, r = 20 * (sw / 300);
      g.lineWidth = 2; g.strokeStyle = mine ? '#f0c27a' : '#ffffff2e';
      if (mine) { g.fillStyle = '#f0c27a14'; round(g, 1, 1, sw - 2, h - 2, r); g.fill(); g.setLineDash([6, 5]); }
      round(g, 1, 1, sw - 2, h - 2, r); g.stroke();
      g.drawImage(im, (sw - t.w) / 2, (h - t.h) / 2, t.w, t.h);
    }));
  });
  const miniP = c.slots.map((sl, i) => (i === c.at || !sl.face ? emptyP(sl.no, i === c.at) : pic(`hcw|mini|${sl.no}|${sl.face.tier}|${sl.face.title}|${sw}|${SC}|${rtl ? 1 : 0}`, () => face(sl.face!, sw, SC, rtl, sl.scene))));

  // ---- the scene (the album first, so the card flies over it)
  const s = new Scene(W, H);
  const R = s.rec.bind(s);
  const sky = s.layer({ k: 4, an: 180, st: [[0, '#f0120e30'], [0.55, '#f01d1840'], [1, '#f02d2160']], x: 0, y: 0, w: W, h: H, op: 0 });
  const ccx = cx0 + CW / 2, ccy = cy0 + CE / 2, GW = CW * 2.3;
  const glow = s.layer({ k: 3, st: [[0, '#d9ffe6a8'], [0.32, '#66ffd27a'], [1, '#00ffd27a']], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5, x: ccx - GW / 2, y: ccy - GW / 2, w: GW, h: GW, op: 0 });
  const motes = still ? [] : Array.from({ length: lite ? 4 : 8 }, (_, i) => {
    const z = 4 + (i % 3) * 2, mx = W * (0.12 + ((i * 37) % 76) / 100);
    return s.layer({ k: 3, st: [[0, '#ffffffff'], [0.5, '#aaffe6b0'], [1, '#00ffe6b0']], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5, x: mx, y: H * (0.62 + (i % 4) * 0.08), w: z, h: z, op: 0 });
  });
  const panel = s.layer({ i: panelP, x: px0, y: py0, w: PW, h: PH + 40, op: 0 });
  const headL = s.layer({ i: txtP(head), x: (PW - head.w) / 2, y: pad + 2, w: head.w, h: head.h, p: panel });
  const head2L = s.layer({ i: txtP(head2), x: (PW - head2.w) / 2, y: pad + 2, w: head2.w, h: head2.h, p: panel, op: 0 });
  const mine = slotAt(c.at);
  const ring = s.layer({ k: 3, st: [[0, '#00f0c27a'], [0.55, '#99f0c27a'], [1, '#00f0c27a']], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5,
    x: mine.x - sw * 0.35, y: mine.y - sw * 0.35, w: sw * 1.7, h: sw * K + sw * 0.7, p: panel, op: 0 });
  const slotL = c.slots.map((_, i) => { const a = slotAt(i); return s.layer({ i: miniP[i], x: a.x, y: a.y, w: sw, h: tall(sw), ox: 0.5, oy: 1, p: panel }); });

  const lineL = lines.map((t) => s.layer({ i: txtP(t, 1), x: (W - t.w) / 2, y: 0, w: t.w, h: t.h, op: 0 }));
  { let y = textY; lines.forEach((t, i) => { s.box(lineL[i]).y = y; y += t.h + 8; }); }
  const kickL = s.layer({ i: kickP, x: (W - kick.w) / 2, y: top - 14 - kick.h, w: kick.w, h: kick.h, op: 0 });
  const hintL = s.layer({ i: hintP, x: (W - hint.w) / 2, y: cy0 + CE + 22, w: hint.w, h: hint.h, op: 0 });
  const okL = s.layer({ i: pic(`${ok.key}|${SC}`, () => ok.draw(SC), 1), x: okX - 20, y: okY - 20, w: ok.w + 40, h: ok.h + 40, op: 0 });
  s.layer({ i: pic(`${ok.T.key}|${SC}`, () => ok.T.draw(SC), 1), x: 20 + (ok.w - ok.T.w) / 2, y: 20 + (ok.h - ok.T.h) / 2, w: ok.T.w, h: ok.T.h, p: okL });

  // the card: a floating holder, the card in it (lifted, flown), its back and its face (turned about their middle)
  const holder = s.layer({ k: 1, c: '#00000000', x: cx0, y: cy0, w: CW, h: CE });
  const card = s.layer({ k: 1, c: '#00000000', x: 0, y: 0, w: CW, h: CE, p: holder, op: 0 });
  const front = s.layer({ k: 1, c: '#00000000', x: 0, y: 0, w: CW, h: CE, p: card });
  const frontPic = s.layer({ i: frontP, x: 0, y: 0, w: CW, h: CE, p: front });
  s.layer({ i: groundP, x: b, y: b, w: ssw, h: ssh, p: front });
  const fig = figP >= 0 ? s.layer({ i: figP, x: b, y: b, w: ssw, h: ssh, ox: c.scene.foot / 300, oy: 1, p: front }) : -1;
  const inMotes = still ? [] : Array.from({ length: lite ? 3 : 6 }, (_, i) => {
    const z = (5 + (i % 3) * 2.5) * u * 1.4;
    return s.layer({ k: 3, st: [[0, '#ffffffff'], [0.45, '#ccfff3c4'], [1, '#00fff3c4']], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5,
      x: b + ssw * (0.1 + ((i * 29) % 80) / 100), y: b + ssh * (0.66 + (i % 3) * 0.1), w: z, h: z, p: front, op: 0 });
  });
  // the action is written in: a cover in the card's colour slides off it the way the words are read
  const wipe = s.layer({ k: 1, c: '#fffffaf2', x: 10 * u, y: 318 * u, w: CW - 20 * u, h: 72 * u, ox: rtl ? 0 : 1, p: front });
  const shine = still ? -1 : s.layer({ k: 4, an: 90, st: [[0, '#00ffffff'], [0.5, '#73ffffff'], [1, '#00ffffff']],
    x: -0.5 * CW, y: -0.2 * CE, w: 0.34 * CW, h: 1.4 * CE, p: front, mk: frontPic });
  const back = s.layer({ i: backP, x: 0, y: 0, w: CW, h: CE, p: card });

  // ---- taps: past the rise; the card; past the turn; the button; past the flight; closing
  const rRise = s.region(null, ['restNow'], 'skip', true);
  const rCard = s.region([cx0 - 8, cy0 - 8, CW + 16, CE + 16], ['flip'], 'tapcard', false);
  const rTurn = s.region(null, ['lineNow'], 'skip', false);
  const rOk = s.region([okX - 6, okY - 6, ok.w + 12, ok.h + 12], ['place'], 'place', false);
  const rFly = s.region(null, ['placedNow'], 'skip', false);
  const rBye = s.region(null, [], 'close', false);

  // the card's way into its slot (screen px): from its middle to the slot's, at the slot's size
  const k = sw / CW;
  const dx = px0 + mine.x + sw / 2 - ccx, dy = py0 + mine.y + tall(sw) / 2 - ccy;
  const at = (sx: number, sy = sx, x = dx, y = dy, r = 0) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${r}deg) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;

  const alive = () => {
    if (still) return;
    if (fig >= 0 && !lite) {
      s.anim(fig, [{ transform: 'rotate(0deg) scale(1, 1)' }, { transform: 'rotate(.8deg) scale(.996, 1.018)', offset: 0.5 }, { transform: 'rotate(0deg) scale(1, 1)' }], { d: 2600, it: 0, easing: 'ease-in-out' });
    } else if (fig >= 0) s.anim(fig, [{ transform: 'scale(1, 1)' }, { transform: 'scale(.996, 1.016)', offset: 0.5 }, { transform: 'scale(1, 1)' }], { d: 2600, it: 0, easing: 'ease-in-out' });
    inMotes.forEach((l, i) => s.anim(l, [{ opacity: 0, transform: 'translate(0px, 0px) scale(.6)' }, { opacity: 0.95, offset: 0.25 },
      { opacity: 0, transform: `translate(${(((i % 2) ? 1 : -1) * 6 * u).toFixed(1)}px, ${(-ssh * 0.5).toFixed(1)}px) scale(1.1)` }],
    { d: 2600 + (i % 3) * 500, dl: i * 380, it: 0, easing: 'ease-out', fill: 'backwards' }));
  };
  const floatOn = () => { if (!still) s.anim(holder, [{ translate: '0px 0px' }, { translate: '0px -6px', offset: 0.5 }, { translate: '0px 0px' }], { d: 2800, it: 0, easing: 'ease-in-out' }); };
  const glowBreath = () => s.anim(glow, [{ opacity: 0.75 }, { opacity: 1, offset: 0.5 }, { opacity: 0.75 }], { d: 4200, it: 0, easing: 'ease-in-out' });
  const buttonOn = (dl: number) => { popIn(R(okL), { stiffness: 190, damping: 17, delay: dl }); s.tap(dl, rTurn, false); s.tap(dl, rOk, true); };

  // 1. calm: the sky dims the lesson, the light comes up, the card rises out of it face down
  s.cue('in', () => {
    s.set(front, { sx: 0 });
    s.anim(sky, [{ opacity: 0 }, { opacity: 1 }], { d: 450, easing: 'ease' });
    s.anim(glow, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1)' }], { d: 900, dl: 150, easing: 'cubic-bezier(.2, .8, .3, 1)', fill: 'backwards' });
    s.anim(kickL, [{ opacity: 0 }, { opacity: 1 }], { d: 500, dl: 500, fill: 'backwards' });
    s.anim(card, still ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'translate(0px, 150px) scale(.5)' }, { opacity: 1, offset: 0.35 }, { opacity: 1, transform: 'translate(0px, 0px) scale(1)' }],
      { d: 1150, dl: 250, easing: 'cubic-bezier(.16, .84, .3, 1)', fill: 'backwards' });
    motes.forEach((l, i) => s.anim(l, [{ opacity: 0, transform: 'translate(0px, 0px)' }, { opacity: 0.8, offset: 0.3 }, { opacity: 0, transform: `translate(${(i % 2 ? 10 : -10)}px, ${-(H * 0.45).toFixed(0)}px)` }],
      { d: 6000 + (i % 4) * 900, dl: 300 + i * 700, it: 0, easing: 'ease-out', fill: 'backwards' }));
    s.go(1400, 'rest', 0, 'tl');
  });
  const rest = () => {
    s.tap(0, rRise, false);
    floatOn(); glowBreath();
    s.ev(0, 'rest');
  };
  s.cue('rest', rest);
  // the page sends it once the card is resting and its face is drawn (a slow phone may still be drawing it): only then
  // can it be turned
  s.cue('arm', () => {
    s.tap(0, rCard, true);
    s.anim(hintL, [{ opacity: 0 }, { opacity: 1 }], { d: 450, easing: 'ease' });
  });
  s.cue('restNow', () => {
    s.set(sky, { op: 1 }); s.set(glow, { op: 1, sx: 1, sy: 1 }); s.set(kickL, { op: 1 });
    s.set(card, { op: 1, x: 0, y: 0, sx: 1, sy: 1 });
    rest();
  }, { cancel: ['tl'], fin: true });

  // 2. a tap turns it: the back closes, the face opens with a lift, a soft bloom and a shine; the scene comes alive and
  //    the action is written in
  s.cue('flip', () => {
    s.tap(0, rCard, false); s.tap(0, rTurn, true);
    s.anim(hintL, [{ opacity: 1 }, { opacity: 0 }], { d: 200 });
    s.anim(card, [{ scale: '1' }, { scale: '1.07', offset: 0.4 }, { scale: '1' }], { d: 650, easing: 'cubic-bezier(.3, .7, .4, 1)' });
    s.anim(back, [{ scale: '1 1' }, { scale: '0 1' }], { d: 210, easing: 'ease-in' });
    s.anim(front, [{ scale: '0 1' }, { scale: '1 1' }], { d: 380, dl: 200, easing: 'cubic-bezier(.2, 1.35, .4, 1)', fill: 'backwards' });
    s.anim(glow, [{ opacity: 1, transform: 'scale(1)' }, { opacity: 1, transform: 'scale(1.25)', offset: 0.3 }, { opacity: 0.8, transform: 'scale(1)' }], { d: 1100, dl: 180, easing: 'ease-out', fill: 'backwards' });
    if (shine >= 0) s.anim(shine, [{ transform: 'translate(0px, 0px) rotate(20deg)' }, { transform: `translate(${(CW * 1.9).toFixed(0)}px, 0px) rotate(20deg)` }], { d: 750, dl: 480, easing: 'ease-in-out', fill: 'both' });
    s.anim(wipe, [{ scale: '1 1' }, { scale: '0 1' }], { d: 700, dl: 700, easing: 'cubic-bezier(.45, 0, .55, 1)', fill: 'backwards' });
    s.at(500, alive);
    s.ev(200, 'flip');
    s.go(1500, 'line', 0, 'tl');
  }, { cancel: ['tl'] });
  // 3. its key line, word for word (it only fades in), its source, then the button
  s.cue('line', () => {
    lineL.forEach((l, i) => s.anim(l, [{ opacity: 0 }, { opacity: 1 }], { d: 700, dl: i * 380, easing: 'ease', fill: 'backwards' }));
    buttonOn(lines.length * 380 + 500);
    s.ev(0, 'line');
  });
  s.cue('lineNow', () => {
    s.set(back, { sx: 0 }); s.set(front, { sx: 1 }); s.set(card, { sx: 1, sy: 1 }); s.set(wipe, { sx: 0 }); s.set(hintL, { op: 0 });
    for (const l of lineL) s.set(l, { op: 1 });
    alive();
    buttonOn(0);
  }, { cancel: ['tl'], fin: true });

  // 4. placed: the words go, the album page comes up, the card flies into its slot, lands, settles; the light round
  //    the slot and the neighbours leaning in welcome it; the count goes up
  const FLY = 200, LAND = FLY + 720, SETTLE = 420;
  const lean = (dl: number) => c.slots.forEach((sl, i) => {
    if (i === c.at || !sl.face) return;
    const a = slotAt(i), dr = a.r - mine.r, dc = a.vc - mine.vc;
    if (Math.abs(dr) > 1 || Math.abs(dc) > 1) return;
    const rot = dc === 0 ? 0 : -dc * (dr === 0 ? 7 : 4), ty = -dr * (dc === 0 ? 7 : 4), tx = -dc * 3;
    s.anim(slotL[i], [{ transform: 'translate(0px, 0px) rotate(0deg)' }, { transform: `translate(${tx}px, ${ty}px) rotate(${rot}deg)`, offset: 0.3 },
      { transform: `translate(${(-tx * 0.25).toFixed(1)}px, ${(-ty * 0.25).toFixed(1)}px) rotate(${(-rot * 0.3).toFixed(1)}deg)`, offset: 0.68 },
      { transform: 'translate(0px, 0px) rotate(0deg)' }], { d: 900, dl: dl + (Math.abs(dr) + Math.abs(dc)) * 50, easing: 'ease-in-out', fill: 'backwards' });
  });
  const landed = (dl: number) => {
    s.anim(slotL[c.at], [{ opacity: 0 }], { d: 200, dl });
    s.anim(ring, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1)', offset: 0.3 }, { opacity: 0, transform: 'scale(1.25)' }], { d: 900, dl, easing: 'ease-out', fill: 'backwards' });
    s.anim(headL, [{ opacity: 1 }, { opacity: 0 }], { d: 300, dl });
    s.anim(head2L, [{ opacity: 0 }, { opacity: 1 }], { d: 300, dl, fill: 'backwards' });
    lean(dl);
    s.ev(dl, 'land');
    s.tap(dl, rFly, false); s.tap(dl + 250, rBye, true);
    s.go(dl + 1700, 'bye', 0, 'tl');
  };
  s.cue('place', () => {
    s.tap(0, rOk, false); s.tap(0, rFly, true);
    for (const l of [...lineL, okL, kickL, hintL]) s.anim(l, [{ opacity: 0 }], { d: 260, easing: 'ease' });
    for (const l of inMotes) s.anim(l, [{ opacity: 0 }], { d: 300 });
    s.anim(holder, [{ translate: '0px 0px' }], { d: 220, easing: 'ease-out' });
    s.anim(glow, [{ opacity: 0 }], { d: 500, easing: 'ease' });
    s.anim(panel, [{ opacity: 1, transform: `translate(0px, ${PH + 40}px)` }, { opacity: 1, transform: 'translate(0px, 0px)' }], { d: 560, easing: 'cubic-bezier(.2, 1.1, .4, 1)', fill: 'backwards' });
    // one move (a later move on the same layer would stop this one as soon as the cue starts): up, over, down into
    // the slot, squashed by the landing, then settled
    const f = (LAND - FLY) / (LAND - FLY + SETTLE);
    s.anim(card, [{ transform: at(1, 1, 0, 0), easing: 'cubic-bezier(.25, .7, .4, 1)' },
      { transform: at(0.8, 0.8, dx * 0.25, Math.min(0, dy * 0.1) - 40, rtl ? 5 : -5), offset: 0.3 * f, easing: 'cubic-bezier(.55, 0, .75, .5)' },
      { transform: at(k * 1.08, k * 0.9), offset: f, easing: 'ease-out' }, { transform: at(k * 0.97, k * 1.04), offset: f + 0.45 * (1 - f), easing: 'ease-out' },
      { transform: at(k, k) }], { d: LAND - FLY + SETTLE, dl: FLY, fill: 'backwards' });
    landed(LAND);
  }, { cancel: ['tl'] });
  s.cue('placedNow', () => {
    s.set(panel, { op: 1, y: 0 }); s.set(card, { x: dx, y: dy, r: 0, sx: k, sy: k });
    for (const l of [...lineL, okL, kickL, hintL, glow, headL]) s.set(l, { op: 0 });
    s.set(head2L, { op: 1 });
    landed(0);
  }, { cancel: ['tl'], fin: true });
  s.cue('bye', () => s.ev(0, 'close'));
  s.data.start = 'in';
  s.own.push(...pics);

  // ---- played: the phone's own feelings answer the beats; the card is already kept, so back simply closes it
  let ended = false, played: Played | null = null;
  let done!: (v: boolean) => void;
  const finished = new Promise<boolean>((r) => { done = r; });
  const close = () => {
    if (ended) return;
    ended = true;
    window.removeEventListener('hashchange', close);
    document.removeEventListener('keydown', onKey);
    holdPage(false);
    void (played?.end(260) ?? Promise.resolve()).then(() => done(true));
  };
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); close(); } };
  // the moment starts on the card face down; its face, the words and the album are drawn while it rises
  let rested = false, faceIn = false, armed = false;
  const arm = () => { if (!armed && rested && faceIn && played && !ended) { armed = true; played.cue('arm'); } };
  const on = (e: MomentEvent) => {
    if (ended) return;
    if (e.n === 'rest') { rested = true; arm(); }
    else if (e.n === 'flip') { feel('tap'); sfx.page(); }
    else if (e.n === 'land') sfx.right(2); // with the phone's own "success" feel
    else if (e.n === 'place') { feel('press'); sfx.whoosh(); }
    else if (e.n === 'close') close();
  };
  await ready([backP, kickP], 8000);
  return {
    async go() {
      warmSounds();
      void ready([frontP, groundP, hintP, ...(figP >= 0 ? [figP] : [])], 8000).then(() => { faceIn = true; arm(); });
      try { played = await play(s, on); } catch { return false; }
      arm();
      window.addEventListener('hashchange', close);
      document.addEventListener('keydown', onKey);
      holdPage(true);
      return finished;
    },
    drop: () => forget(pics),
  };
}
