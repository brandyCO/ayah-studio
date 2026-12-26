// (A copy of the character thread's figure.ts as the everyday moments draw it (its `turn`, COSTUME_KIT); the app's own figure.ts is not changed.)
// Characters for Ranks (owner request 2026-11-10): a person built from parts, drawn in code in the reward
// art style (flat shapes in two tones, light from the top left, a soft ground shadow). Faces are the user's
// choice and off by default (owner decision 2026-11-10). No photos, no real people.
// A character is 14 base-36 digits, one per slot (SLOTS); the server checks only the format and the prize
// outfit (rank_set_figure), the rest is ours to draw. Round 5 (owner request 2026-11-11, "optimise faces and hair…
// the expressions are basic"): 8 more slots (face details, age, hijab style, cloth pattern, accessory), written only
// when one is set, so a code is 14 digits as before or 22.

import { ANIMALS, ANIMAL_ORDER } from './animals';
import { FIST_CREASES, gripSpec, handSvg, openHandSpec, pointSpec, thumbSpec } from './hands';
import { restFace } from '../data/persona';
import { bounds, Profile, shadeFor, turnRigid, turnSvg, warpStep, type PartRule } from './dayTurnWarp';

export const SLOTS = ['face', 'skin', 'body', 'hair', 'hairC', 'beard', 'head', 'headC', 'outfit', 'outC', 'glasses', 'hold', 'pose', 'bg',
  'eyes', 'brows', 'mouth', 'cheeks', 'age', 'wrap', 'pattern', 'acc', 'pet'] as const;
/** The slots added in round 5 (digits 15–22). */
const EXTRA = 14;
/** The slots with a digit of their own. The animal (rare looks) rides in two digits that use only 0 and 1: the pose's
 *  (pose + 2 × (animal mod 18)) and the age's (age + 2 × ⌊animal / 18⌋), so a code keeps its 14 or 22 digits, the
 *  server's check is unchanged, and an older app reads the character without it. */
const DIGITS = SLOTS.filter((s) => s !== 'pet');
export type Slot = (typeof SLOTS)[number];
export type Fig = Record<Slot, number>;

type Pair = [string, string];
// v5 colours (owner approval 2026-12-01): flat and bright, one shade step each; the skin also has a third tone for the
// nose and the closed eyes and mouth (FEAT). Same order as before, so every character keeps its choices.
const SKIN: Pair[] = [['#FFE2CC', '#F7CBAE'], ['#FFCBA3', '#F5B585'], ['#F5B092', '#E8946F'], ['#E3A06E', '#CF8655'],
  ['#C78450', '#B06C3C'], ['#A6693D', '#8D552E'], ['#85502D', '#6D3F21'], ['#663D22', '#53311B']];
const FEAT = ['#E8A27E', '#E28F5B', '#CF6E4C', '#AE6236', '#8A4B24', '#683A1B', '#4C2912', '#371F0E'];
const HAIR: Pair[] = [['#3A2A22', '#2A1D17'], ['#5E3B24', '#472B19'], ['#8A5A33', '#6E4527'], ['#C98E4F', '#A9733A'],
  ['#F2C86F', '#D9AC50'], ['#D7DCE6', '#B9C0CE'], ['#F4F1EA', '#DAD5CA']];
const CLOTH: Pair[] = [['#FFFFFF', '#DCE6F3'], ['#F7EBD3', '#E6D3AE'], ['#E2C08E', '#CCA46C'], ['#A9B4C4', '#8E9AAD'],
  ['#33407A', '#26305F'], ['#3A3D4A', '#2A2C36'], ['#3CC37A', '#2BA663'], ['#4EA8F5', '#3189DA'], ['#D1435A', '#B12F46'], ['#7E63E0', '#6549C4']];
const HEADC: Pair[] = [['#FFFFFF', '#DCE6F3'], ['#33343F', '#22232B'], ['#33407A', '#26305F'], ['#2FB27A', '#22935F'],
  ['#D1435A', '#B12F46'], ['#7E63E0', '#6549C4'], ['#FF8FB1', '#EE7298'], ['#EBD3AC', '#D6BA8C']];
/** Disc colours behind the character (light, dark): 6 free, 2 bought. */
export const BG: Pair[] = [['#5b8cf0', '#2f5fc4'], ['#3fd0b4', '#13836f'], ['#a98af0', '#6142c4'], ['#ffc55a', '#d98a10'],
  ['#ff9aa8', '#d2566c'], ['#79d46a', '#3a9a2c'], ['#3b4a7a', '#121a36'], ['#ffe08a', '#c47f10'],
  // 8 aurora and 9 sun rays: weekly prize pieces (PIECES)
  ['#3dd1ad', '#5b3fc4'], ['#ffd25e', '#e0761f'],
  // 10 night garden (a 30-day streak), 11 Eid lights (Eid al-Adha), 12 Night of Qadr (the last ten nights of Ramadan)
  ['#33459a', '#0d1433'], ['#ff9a6b', '#b23a6e'], ['#4b3a9e', '#0c0a2c'],
  // 13 Andalusian dusk (legendary), 14 celestial garden (mythic): bought with Light (item-art pass 2026-11-24)
  ['#ffab76', '#7a2e6e'], ['#6a4fd8', '#0b0a2e'],
  // 15 a Lamu door by the sea (Rajab), 16 moon over mud-brick towers (Sha'ban), 17 old city rooftops under lanterns
  // (Ramadan): the Devoted monthly looks (DEVOTED_SETS), claimed while Devoted is on, kept for good.
  ['#5fd0cf', '#1b6c8c'], ['#f0a368', '#5a2c6e'], ['#43307e', '#140c32'],
  // 18–26: Shawwal courtyard lights, Sana'a, mountain pass at dawn, still sea at first light, caravan route under stars,
  // blossoming orchard, rice terraces, snow on blue tiles, the Atlas at dusk (Devoted, DEVOTED_SETS).
  ['#ffb38a', '#8a3d5c'], ['#f4c27a', '#b0603a'], ['#ffcf9a', '#6b5aa6'], ['#ffd9b0', '#5f9fc4'], ['#2e3a7a', '#0c1030'],
  ['#ffe1ea', '#e99ab4'], ['#c9f0a8', '#4fa35a'], ['#cfe8ff', '#3a6fb8'], ['#ff9f7a', '#5a2e6a']];
export const SWATCH: Record<'skin' | 'hairC' | 'headC' | 'outC' | 'bg', Pair[]> = { skin: SKIN, hairC: HAIR, headC: HEADC, outC: CLOTH, bg: BG };

const MAN = 0, WOMAN = 1, BOY = 2, GIRL = 3;
const female = (b: number) => b === WOMAN || b === GIRL;
/** The choices each slot offers for a body (man, woman, boy, girl). */
export function options(slot: Slot, f: Fig): number[] {
  const b = f.body;
  const n = (k: number) => Array.from({ length: k }, (_, i) => i);
  switch (slot) {
    // 0 shows the v5 face ("face for everyone", owner decision 2026-12-01); 2 = no face. An old 1 (face on) becomes 0.
    case 'face': return [0, 2];
    case 'skin': return n(SKIN.length);
    case 'body': return [MAN, WOMAN, BOY, GIRL];
    case 'hair': return b === WOMAN ? [] : b === GIRL ? [4, 5, 10, 11, 2, 9] : b === BOY ? [1, 6, 7, 8, 2, 3, 9] : [1, 6, 7, 8, 2, 3, 9, 0];
    case 'hairC': return n(HAIR.length);
    case 'beard': return b === MAN ? [0, 1, 2, 3] : [];
    case 'head': return b === MAN ? [0, 1, 7, 2, 3, 6, 8, 9] : b === BOY ? [0, 1, 7, 2, 6, 8, 9] : b === WOMAN ? [4, 5, 10, 11] : [0, 4, 6, 10, 11];
    case 'headC': return n(HEADC.length);
    case 'outfit': return [...(b === MAN ? [0, 1, 2, 12, 13, 14, 15, 19, 20, 6] : b === BOY ? [0, 1, 2, 12, 13, 14, 19, 20] : b === WOMAN ? [3, 4, 12, 13, 15, 16, 17, 18, 21, 22, 6] : [3, 2, 12, 13, 16, 17, 18, 22]), 7, 8, 9, 10, 11, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39];
    case 'outC': return n(CLOTH.length);
    case 'glasses': return [0, 1, 2, 3, 4, 5];
    case 'hold': return [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32];
    case 'pose': return [0, 1];
    case 'bg': return n(BG.length);
    // Round 5. The face slots keep their value while the face is off (the builder hides them then).
    case 'eyes': return [0, 1, 2, 3, 4];
    case 'brows': return [0, 1, 2, 3];
    case 'mouth': return [0, 1, 2, 3];
    case 'cheeks': return [0, 1, 2, 3, 4];
    case 'age': return [0, 1];
    case 'wrap': return covers(f) ? [0, 1, 2, 3] : [];
    case 'pattern': return PATTERNED.has(f.outfit) ? [0, 1, 2, 3, 4] : [];
    case 'acc': return [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    // Rare looks (animals.ts): companions at the feet, then mounts.
    case 'pet': return [0, ...ANIMAL_ORDER];
  }
}
/** Outfits a pattern can go on (the earned robes and the champion's keep their own look). */
const PATTERNED = new Set([0, 1, 2, 3, 4, 12, 13, 14, 15, 16]);
/** Whether the head is covered so no hair shows (shemagh, turban, hijab, niqab). */
export const hairHidden = (f: Fig) => (f.head >= 2 && f.head <= 5) || f.head >= 8;
/** A hijab or niqab (4, 5 and the legendary / mythic hijabs 10, 11). */
const covers = (f: Fig) => f.head === 4 || f.head === 5 || f.head === 10 || f.head === 11;
/** Whether the hair shows (not covered, not bald). */
export const hairShows = (f: Fig) => !hairHidden(f) && f.hair > 0 && options('hair', f).length > 0;

/** Parts bought with Light (`fg:{slot}:{value}` in the shop), and the one only a week at #1 gives. */
export const PRICE: Record<string, number> = { 'head:3': 150, 'outfit:1': 120, 'outfit:4': 120, 'hold:5': 100, 'bg:6': 80, 'bg:7': 120,
  'outfit:15': 120, 'pattern:4': 80, 'acc:1': 60,
  // Couture and new things to hold (2026-11-14).
  'outfit:17': 220, 'outfit:18': 200, 'outfit:19': 220, 'outfit:20': 160, 'outfit:21': 200, 'outfit:22': 240,
  'acc:5': 140, 'acc:6': 160, 'acc:7': 150, 'acc:8': 110, 'acc:9': 170, 'acc:10': 90,
  'hold:12': 140, 'hold:13': 120, 'hold:14': 120, 'hold:15': 90, 'hold:16': 80, 'hold:17': 110,
  // Legendary (1800) and mythic (3500) pieces for every part (item-art pass 2026-11-24).
  'outfit:23': 1800, 'outfit:24': 3500, 'hold:18': 1800, 'hold:19': 3500, 'head:8': 1800, 'head:9': 3500, 'head:10': 1800, 'head:11': 3500,
  'glasses:4': 1800, 'glasses:5': 3500, 'bg:13': 1800, 'bg:14': 3500 };
export const PRIZE = 'outfit:6';
/** Weekly prize pieces (owner request 2026-11-10): a league's top 3 win the week's piece, in turn, back after
 *  6 weeks (server: rank_prize_piece); never sold. Kept as `fg:{slot}:{value}` once claimed. */
export const PIECES = ['outfit:7', 'hold:6', 'glasses:3', 'bg:8', 'hold:7', 'bg:9'];
export const isPiece = (slot: string, v: number) => PIECES.includes(`${slot}:${v}`) || !!WARDROBE[`${slot}:${v}`];
/** The wardrobe (owner request 2026-11-10, "amazing, beautiful, premium and cute depending on the rarity"): pieces
 *  that are earned, never sold. How: a week in a league's top 3, a streak reached, or a season of the year (kept for
 *  good once earned; seasons come back every year). */
export type Rarity = 'cute' | 'rare' | 'epic' | 'legendary' | 'mythic';
export type How = 'week' | 's7' | 's30' | 's100' | 's365' | 'jumuah' | 'ramadan' | 'ten' | 'qadr' | 'fitr' | 'hajj' | 'adha'
  | 'lessons25' | 'nights30' | 'juz5' | 'juz30' | 'devoted' | `b:${string}`;
export const WARDROBE: Record<string, { r: Rarity; how: How }> = {
  'glasses:3': { r: 'cute', how: 'week' }, 'hold:7': { r: 'cute', how: 'week' }, 'hold:6': { r: 'rare', how: 'week' },
  'bg:8': { r: 'rare', how: 'week' }, 'bg:9': { r: 'epic', how: 'week' }, 'outfit:7': { r: 'epic', how: 'week' },
  'hold:8': { r: 'cute', how: 's7' }, 'bg:10': { r: 'rare', how: 's30' }, 'outfit:8': { r: 'epic', how: 's100' },
  'outfit:9': { r: 'legendary', how: 's365' },
  'hold:9': { r: 'rare', how: 'ramadan' }, 'outfit:10': { r: 'epic', how: 'fitr' }, 'outfit:11': { r: 'rare', how: 'hajj' },
  'bg:11': { r: 'epic', how: 'adha' },
  // The Ramadan season (2026-11-11): the Musaharati's suhoor drum, the iftar dates, the Night of Qadr sky.
  'hold:10': { r: 'epic', how: 'ramadan' }, 'hold:11': { r: 'cute', how: 'ramadan' }, 'bg:12': { r: 'legendary', how: 'qadr' },
  // Seasons phase 4 (owner go 2026-12-01): the Ramadan robe and the suhoor water through the month, the robe of the last
  // ten nights from the 21st.
  'outfit:25': { r: 'epic', how: 'ramadan' }, 'hold:20': { r: 'cute', how: 'ramadan' }, 'outfit:26': { r: 'epic', how: 'ten' },
  'outfit:27': { r: 'rare', how: 'jumuah' },
  // Devoted monthly looks (DEVOTED_SETS): claimed in their Hijri month while Devoted is on, kept for good after.
  'outfit:28': { r: 'legendary', how: 'devoted' }, 'hold:21': { r: 'epic', how: 'devoted' }, 'bg:15': { r: 'epic', how: 'devoted' },
  'outfit:29': { r: 'legendary', how: 'devoted' }, 'hold:22': { r: 'epic', how: 'devoted' }, 'bg:16': { r: 'epic', how: 'devoted' },
  'outfit:30': { r: 'legendary', how: 'devoted' }, 'hold:23': { r: 'epic', how: 'devoted' }, 'bg:17': { r: 'epic', how: 'devoted' },
  ...Object.fromEntries([31, 32, 33, 34, 35, 36, 37, 38, 39].flatMap((o, i) => [[`outfit:${o}`, { r: 'legendary', how: 'devoted' }],
    [`hold:${24 + i}`, { r: 'epic', how: 'devoted' }], [`bg:${18 + i}`, { r: 'epic', how: 'devoted' }]])),
  // Rare looks: companions and mounts (animals.ts), earned by long goals only, never sold.
  ...Object.fromEntries(ANIMAL_ORDER.map((n) => [`pet:${n}`, { r: ANIMALS[n].r, how: ANIMALS[n].how }])),
  'outfit:6': { r: 'legendary', how: 'week' },
};
/** The Devoted monthly sets by Hijri month (7 Rajab, 8 Sha'ban, 9 Ramadan; the other nine months come next). */
export const DEVOTED_SETS: Record<number, string[]> = {
  7: ['outfit:28', 'hold:21', 'bg:15'], 8: ['outfit:29', 'hold:22', 'bg:16'], 9: ['outfit:30', 'hold:23', 'bg:17'],
  10: ['outfit:31', 'hold:24', 'bg:18'], 11: ['outfit:32', 'hold:25', 'bg:19'], 12: ['outfit:33', 'hold:26', 'bg:20'],
  1: ['outfit:34', 'hold:27', 'bg:21'], 2: ['outfit:35', 'hold:28', 'bg:22'], 3: ['outfit:36', 'hold:29', 'bg:23'],
  4: ['outfit:37', 'hold:30', 'bg:24'], 5: ['outfit:38', 'hold:31', 'bg:25'], 6: ['outfit:39', 'hold:32', 'bg:26'],
};
/** The Hijri month a Devoted piece belongs to, or 0. */
export const devotedMonth = (id: string): number => Number(Object.keys(DEVOTED_SETS).find((m) => DEVOTED_SETS[+m].includes(id)) ?? 0);
/** The week's piece (week 0 = 2026-11-09), as the server gives it. */
export function weekPiece(week: string): string {
  const k = Math.round((Date.parse(`${week}T12:00Z`) - Date.parse('2026-11-09T12:00Z')) / 6048e5);
  return PIECES[((k % 6) + 6) % 6];
}
/** A character wearing a piece: the given one (or the default) with it on. */
export function wearing(f: Fig | null, piece: string): Fig {
  const [slot, v] = piece.split(':');
  const g = { ...(f ?? DEFAULT), [slot]: Number(v) } as Fig;
  if (slot === 'hold' && g.pose === 1 && g.hold !== 3) g.pose = 0;
  return normalize(g);
}

/** Keeps every slot to what the body offers; a book stand needs sitting. */
export function normalize(f: Fig): Fig {
  const g = { ...f };
  for (const s of SLOTS) {
    const o = options(s, g);
    if (!o.length) g[s] = 0;
    else if (!o.includes(g[s])) g[s] = o[0];
  }
  if (g.hold === 3) g.pose = 1;
  return g;
}
/** Whether the character shows a face (every character does, unless its owner picked No face). */
export const faced = (f: Fig) => f.face !== 2;
export const DEFAULT: Fig = normalize({ face: 0, skin: 2, body: MAN, hair: 1, hairC: 0, beard: 1, head: 1, headC: 0, outfit: 0, outC: 0, glasses: 0, hold: 1, pose: 0, bg: 0,
  eyes: 0, brows: 0, mouth: 0, cheeks: 0, age: 0, wrap: 0, pattern: 0, acc: 0, pet: 0 });
/** 14 digits, or 22 when a round-5 slot is set (so a character made before stays the same code). */
export function encode(f: Fig): string {
  const pet = f.pet ?? 0;
  // Outfits from 36 on (Devoted monthly looks) ride in the face's digit too: face + 3 × ⌊outfit / 36⌋ (the face uses
  // only 0–2), the outfit's digit keeps outfit mod 36. An older app reads such a code as a plain outfit.
  const out = f.outfit ?? 0, hi = Math.floor(out / 36);
  const all = DIGITS.map((s) => (s === 'pose' ? (f.pose ?? 0) % 2 + 2 * (pet % 18) : s === 'age' ? (f.age ?? 0) % 2 + 2 * Math.floor(pet / 18)
    : s === 'face' ? (f.face ?? 0) % 3 + 3 * hi : s === 'outfit' ? out % 36 : f[s] ?? 0).toString(36)).join('');
  return /^0+$/.test(all.slice(EXTRA)) ? all.slice(0, EXTRA) : all;
}
/** Who a character is, apart from how it stands, what it holds, its companion and its background. */
const idOf = (f: Fig) => encode({ ...f, pose: 0, hold: 0, pet: 0, bg: 0 });
let myRaw: string | null | undefined, myId = '';
/** Whether `f` is the user's own character (kept as `rankFigure`) in any pose, holding anything: the room seats it, the
 *  day puts a mushaf or a lantern in its hands, and it is still theirs, with their personality (Marwan 2026-12-07: "it
 *  did not even change in the room"). */
export function isMyFigure(f: Fig | null | undefined): boolean {
  if (!f) return false;
  let raw: string | null = null;
  try { raw = localStorage.getItem('rankFigure'); } catch { /* private mode */ }
  if (raw !== myRaw) { myRaw = raw; const g = parse(raw); myId = g ? idOf(g) : ''; }
  return !!myId && idOf(f) === myId;
}
/** isMyFigure for a character code. */
export const isMyCode = (code: string | null | undefined) => !!code && isMyFigure(parse(code));
/** A well-formed character code (14 or 22 base-36 digits). */
export const FIG_CODE = /^[0-9a-z]{14}(?:[0-9a-z]{8})?$/;
export function parse(code: string | null | undefined): Fig | null {
  if (!code || !FIG_CODE.test(code)) return null;
  const f = {} as Fig;
  DIGITS.forEach((s, i) => { f[s] = i < code.length ? parseInt(code[i], 36) : 0; });
  f.pet = (f.pose >> 1) + 18 * (f.age >> 1);
  f.outfit += 36 * Math.floor(f.face / 3);
  f.face %= 3;
  f.pose %= 2;
  f.age %= 2;
  return normalize(f);
}
export function random(keepFace: number): Fig {
  const f = { ...DEFAULT, body: Math.floor(Math.random() * 4) } as Fig;
  for (const s of SLOTS) {
    if (s === 'body') continue;
    const o = options(s, f).filter((v) => !PRICE[`${s}:${v}`] && `${s}:${v}` !== PRIZE && !isPiece(s, v) && !(s === 'hold' && v === 3));
    if (o.length) f[s] = o[Math.floor(Math.random() * o.length)];
  }
  f.face = keepFace;
  if (Math.random() < 0.8) f.age = 0;
  if (Math.random() < 0.5) f.pattern = 0;
  if (Math.random() < 0.6) f.acc = 0;
  return normalize(f);
}

// --- drawing (viewBox 0 0 200 262; the ground at y 250) ---
let uid = 0;
/** The anime finish (owner 2026-12-23, "anime quality for the whole character"): hard-edged cel shadows from one light at
 *  the top left, anime eyes (the white shaded under the lid, a lit iris, two catch lights, the lid's line), hands with a
 *  thumb and fingers, the robe's folds. On (owner pick "A", 2026-12-23; everywhere 2026-12-24); false = the flat look. */
export const FINISH = true;
/** THE switch for the finish across the whole app (owner 2026-12-24 "Yes critically": the finish everywhere). It is a
 *  constant on purpose: every copy of this module (the page, the worker that draws the bendy players' pictures, the one
 *  that draws the phone's native characters) reads the same value, so stills, moving characters and the phone's own
 *  arms (bendyRig `cel`) always match. Threads that held the flat look off with their own line drop it at the merge. */
let ANIME = FINISH;
/** Benches only: flips the finish in this copy of the module (the page), never a worker's. */
export const setAnime = (on: boolean) => { ANIME = on; };
/** The gold standard finish (rulebook sec 14 + 17; Marwan "ok" 2026-12-24, on the bench until he approves it): every
 *  shade a hard step that leans 14 degrees towards violet (warm skin goes rosy, white cloth lavender), a third deep tone
 *  only where two shades meet, brows that act with each feeling, oval eyes under a heavier lid, sleeves outlined where
 *  they cross cloth of their own colour, the robe's folds and the beard's shadow on the chest. */
let GS = false;
/** Today's look, cleaned (2026-12-24: resting hands smaller at the hips, the arms hanging in front of the robe with a
 *  deep line round the sleeve). REJECTED by the owner the same day ("the arm is like hanging, sticking from the body";
 *  "I want to keep the today"): off, kept only for the bench. The character is Today's look as it is. */
let CLEAN = false;
export const setClean = (on: boolean) => { CLEAN = on; };
const tidy = () => GS || CLEAN;
/** White and near-white cloth, which needs its edge kept on a light ground. */
const lightCloth = (c: string) => hsl(c)[2] > .9;
const GOLD_ORIG = new Map<Pair, Pair>();
function hsl(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return [0, 0, l];
  const s2 = d / (1 - Math.abs(2 * l - 1));
  const h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s2, l];
}
function hex(h: number, s2: number, l: number): string {
  h = ((h % 360) + 360) % 360; s2 = Math.max(0, Math.min(1, s2)); l = Math.max(0, Math.min(1, l));
  const c = (1 - Math.abs(2 * l - 1)) * s2, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  const v = (q: number) => Math.round((q + m) * 255);
  return `#${((1 << 24) | (v(r) << 16) | (v(g) << 8) | v(b)).toString(16).slice(1)}`;
}
/** A shade step of `base`: `dl` darker, its hue turned `dh` degrees towards violet (265°) the short way round. A
 *  white or grey shades to lavender. */
export function goldShade(base: string, dl = .1, dh = 14, ds = .04): string {
  const [h, s2, l] = hsl(base);
  if (s2 < .08) return hex(250, .45, l - dl * .85);
  const to = 265, diff = ((to - h + 540) % 360) - 180;
  // (a saturated colour keeps its saturation, never louder than .8: a vivid blue's shade must not turn electric)
  return hex(h + Math.sign(diff) * Math.min(Math.abs(diff), dh), Math.min(s2 + ds, Math.max(s2 - .1, .8)), l - dl);
}
/** The deep tone: where two shades meet (under the beard, a sleeve crossing the robe, the neck). */
const deepOf = (shadeHex: string) => goldShade(shadeHex, .09, 8, -.1);
export function setGold(on: boolean) {
  GS = on;
  for (const list of [SKIN, CLOTH, HAIR, HEADC]) for (const pr of list) {
    if (!GOLD_ORIG.has(pr)) GOLD_ORIG.set(pr, [pr[0], pr[1]]);
    const o = GOLD_ORIG.get(pr)!;
    pr[1] = on ? (list === SKIN ? goldShade(o[0], .065, 8, -.2) : goldShade(o[0], .1)) : o[1];
  }
}
// ---------- gold standard costume sample (rulebook 14.2 + 18): the brass fanous, worn by the user's own character.
// Bench only (`setSuit`): nothing in the app sets it until Marwan approves. The suit rides on the covered-head parts (its
// dome is the cape, its window the face opening) and the robe (its glass), so it turns at every angle like they do.
let SUIT = '';
/** The flame on the dome copies the face (the costume's joke): a calm flame, a dancing one when he laughs, tall on a wow,
 *  a tiny dim one with a curl of smoke when he is sleepy. `SUIT_FLAME` scales it for the moments (0 = out). */
let SUIT_XP: Xp | null = null, SUIT_FLAME = 1, SUIT_NOTOP = false;
/** A still's attitude (attitudes.ts): where the eyes look (−1..1 each way) and the arms of a turned body (pose units,
 *  [screen-left = the character's right, screen-right]), set only while one figure is drawn. */
/** An attitude's touch on its face: the lids lifted (a soft open look instead of half-closed), a closed smile. */
let LOOK: { lid?: number; smile?: boolean } | null = null;
let GAZE: [number, number] | null = null, ATT_ARMS: [ArmS | null, ArmS | null] | null = null;
/** A turned body's forearms that lie over a hijab's cape (drawn after the head, as poseArms' `front`). */
let TURN_FORE = '';
export function setSuit(name: string, flame = 1) { SUIT = name; SUIT_FLAME = flame; }
export const suitOn = () => !!SUIT;
/** The flame alone (u units, its base at the dome's tip), for a moment that lifts it off the dome. */
export function suitFlameSvg(xp: Xp | null, k = 1): string { const a = SUIT_XP, b = SUIT_FLAME; SUIT_XP = xp; SUIT_FLAME = k; try { return suitFlame(); } finally { SUIT_XP = a; SUIT_FLAME = b; } }
const BR = { b: '#F2B33A', sh: '#C77A2A', dp: '#8E4A1C', lt: '#FFD979', hole: '#7A3A12' };
const TEAL_G = { b: '#3CCFBC', sh: '#22A3A0', lt: '#8AEADB' }, SLEEVE_G: Pair = ['#1E8C88', '#156070'], RUBY_G = { b: '#E8475F', sh: '#A82852', lt: '#FF8C9A' };
const LAMP = { b: '#FFE7A0', core: '#FFF8DC' };
const LANTERN_DOME = 'M0,-100 C12,-86 28,-78 48,-66 C78,-46 90,-8 86,30 C84,56 80,76 76,90 L78,98 Q79,108 68,108 L-68,108 Q-79,108 -78,98 L-76,90 C-80,76 -84,56 -86,30 C-90,-8 -78,-46 -48,-66 C-28,-78 -12,-86 0,-100 Z';
/** A star-shaped piercing in the brass with the lamp's light coming through. */
const pierce = (x: number, y: number, r = 5) => `<path d="${star4(x, y, r * 1.5)}" fill="${BR.hole}"/><path d="${star4(x, y - .6, r * .9)}" fill="${LAMP.core}"/>`;

// The two ideas set aside (gold 2 sheet): a paper lantern that squeezes like an accordion, and a storm lantern whose glass
// fogs up when he breathes (he wipes a peephole with his sleeve).
const PAPER_DOME = 'M0,-96 C56,-96 92,-50 92,6 C92,62 56,108 0,108 C-56,108 -92,62 -92,6 C-92,-50 -56,-96 0,-96 Z';
const STORM_DOME = 'M0,-92 C50,-92 80,-42 80,8 C80,58 58,94 52,108 L-52,108 C-58,94 -80,58 -80,8 C-80,-42 -50,-92 0,-92 Z';
const PAPER = { b: '#FFE9C2', sh: '#F2B880', rib: '#E39A5C', red: '#D9443F', redSh: '#A82A3A' };
const IRON = { b: '#4A5563', sh: '#2E3742', lt: '#7D8A9A' };
function paperDome(opening: boolean, flat: number): string {
  const d = PAPER_DOME;
  let s = `<path d="${d}" fill="${PAPER.b}"/>`;
  if (celOn() && !flat) s += cel(d, PAPER.sh, -18, -8);
  s += clipped(d, Array.from({ length: 11 }, (_, i) => { const y = -86 + i * 19; return `<path d="M-100,${y} Q0,${y + 10} 100,${y}" fill="none" stroke="${PAPER.rib}" stroke-width="2.6" opacity=".8"/>`; }).join(''));
  s += rr(-34, -104, 68, 14, 5, PAPER.redSh) + rr(-34, -106, 68, 11, 5, PAPER.red) + rr(-40, 100, 80, 14, 5, PAPER.redSh) + rr(-40, 98, 80, 11, 5, PAPER.red);
  if (opening) s += `<ellipse cx="0" cy="8" rx="50" ry="56" fill="#7A3A12"/>`;
  if (!SUIT_NOTOP) s += `<path d="M0,-106 V-122" stroke="${PAPER.redSh}" stroke-width="3"/><circle cx="0" cy="-128" r="7" fill="none" stroke="${PAPER.red}" stroke-width="3.4"/>`;
  return s;
}
function stormDome(opening: boolean, flat: number): string {
  const d = STORM_DOME;
  let s = `<path d="${d}" fill="#CDEFF5" opacity="${opening ? .0 : .55}"/>`;
  s += clipped(d, [-56, -26, 26, 56].map((x) => `<path d="M${x * .3},-96 Q${x * 1.15},10 ${x * .9},112" fill="none" stroke="${IRON.sh}" stroke-width="4"/>`).join(''));
  s += `<path d="${d}" fill="none" stroke="${IRON.sh}" stroke-width="4"/>` + rr(-58, 98, 116, 14, 5, IRON.sh) + rr(-58, 96, 116, 11, 5, IRON.b);
  if (!SUIT_NOTOP) s += rr(-26, -102, 52, 12, 5, IRON.b) + `<path d="M-30,-100 Q0,-140 30,-100" fill="none" stroke="${IRON.sh}" stroke-width="4"/>`;
  return s;
}
/** The glass over his face: a sheen, a fog patch from his breath and the peephole he wiped in it. */
function stormGlass(): string {
  const d = STORM_DOME;
  return `<path d="${d}" fill="#CDEFF5" opacity=".22"/>` + clipped(d, `<path fill-rule="evenodd" d="M-80,10 C-60,-10 -20,0 0,20 C30,40 70,20 80,30 L80,110 L-80,110 Z M-30,30 a26,16 0 1 0 52,0 a26,16 0 1 0 -52,0 Z" fill="#FFFFFF" opacity=".55"/>`)
    + `<path d="M-50,-60 C-62,-36 -66,-10 -62,14" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>`;
}
function otherBody(P: Plan, back: boolean): string {
  const y1 = 116, y2 = P.hem - 22, W = 120;
  if (SUIT === 'paper') return rr(-W, y1 - 12, 2 * W, y2 - y1 + 40, 0, PAPER.b) + Array.from({ length: 5 }, (_, i) => `<path d="M-120,${y1 + i * 16} Q0,${y1 + i * 16 + 8} 120,${y1 + i * 16}" fill="none" stroke="${PAPER.rib}" stroke-width="2.6"/>`).join('') + rr(-W, y2 + 4, 2 * W, 26, 0, PAPER.red);
  void back;
  return rr(-W, y1 - 12, 2 * W, y2 - y1 + 40, 0, '#C9473B') + rr(-W, y1 - 12, 2 * W, 10, 0, '#F2B33A') + rr(-W, y2, 2 * W, 8, 0, '#F2B33A') + `<circle cx="0" cy="${(y1 + y2) / 2}" r="9" fill="#F2B33A"/>`;
}
/** The finial (a brass knob on the dome's tip) and the flame over it. */
const suitTop = () => `<path d="M-7,-96 L7,-96 L4,-106 L-4,-106 Z" fill="${BR.sh}"/><circle cx="0" cy="-110" r="6.5" fill="${BR.b}"/><circle cx="-2" cy="-112" r="2.2" fill="${BR.lt}"/>` + suitFlame();
function suitFlame(): string {
  if (SUIT_FLAME <= 0) return '';
  const xp = SUIT_XP, k = SUIT_FLAME;
  const h = (xp === 'wow' ? 46 : xp === 'laugh' ? 34 : xp === 'happy' ? 31 : xp === 'sleepy' ? 13 : xp === 'set' ? 29 : 27) * k;
  const w = (xp === 'wow' ? 11 : xp === 'sleepy' ? 7 : 12) * Math.min(1.2, .6 + .4 * k), y0 = -118, lean = xp === 'happy' ? 3 : xp === 'kind' ? -2 : 0;
  const tear = (hh: number, ww: number, dx: number) => `M0,${y0} C${-ww},${y0} ${-ww},${n2(y0 - hh * .45)} ${n2(dx)},${n2(y0 - hh)} C${ww},${n2(y0 - hh * .45)} ${ww},${y0} 0,${y0} Z`;
  const go = xp === 'sleepy' ? .5 : 1;
  let s = [[1.1, .07], [.82, .12], [.56, .2]].map(([r, op]) => `<circle cx="0" cy="${n2(y0 - h * .4)}" r="${n2(h * r)}" fill="#FFD27A" opacity="${n2(op * go)}"/>`).join('');
  s += `<path d="${tear(h, w, lean)}" fill="#FF8A2B"/><path d="${tear(h * .66, w * .62, lean * .6)}" fill="#FFC53D"/><path d="${tear(h * .34, w * .34, 0)}" fill="#FFF6C8"/>`;
  // laughing: a second little tip dances beside the first
  if (xp === 'laugh') s += `<path d="M5,${y0 - 6} C11,${y0 - 10} 12,${y0 - 20} 10,${n2(y0 - h * .8)} C6,${y0 - 18} 2,${y0 - 12} 5,${y0 - 6} Z" fill="#FFB238"/>`;
  if (xp === 'wow') s += `<path d="${star4(14, y0 - h * .8, 5)}" fill="#FFF3B0"/>`;
  if (xp === 'sleepy') s += `<path d="M1,${y0 - 16} q-6,-6 0,-12 q6,-6 0,-12" fill="none" stroke="#B9B2D6" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>`;
  return s;
}
/** The dome: brass with its cel shade, pierced stars, a teal band set with ruby glass, the finial and the flame. `opening`:
 *  the front (the face's window cut through it); the back has more piercings where the window was. */
function suitDome(opening: boolean, flat: number): string {
  const d = LANTERN_DOME;
  let s = `<path d="${d}" fill="${BR.b}"/>`;
  if (celOn() && !flat) s += cel(d, BR.sh, -16, -7);
  // ridges down the dome (the panels of the beaten brass), a step deeper
  s += clipped(d, [-58, -30, 30, 58].map((x) => `<path d="M${x * .2},-100 Q${x * 1.05},-30 ${x},126" fill="none" stroke="${BR.sh}" stroke-width="3" opacity=".55"/>`).join(''));
  const holes: [number, number][] = [[-20, -74], [0, -82], [20, -74], [-42, -58], [42, -58], [-64, -28], [64, -28], [-70, 4], [70, 4], [-72, 40], [72, 40]];
  if (!opening) holes.push([0, -50], [-26, -30], [26, -30], [0, -8], [-36, 10], [36, 10], [-18, 36], [18, 36], [0, 60]);
  s += holes.map(([x, y]) => pierce(x, y)).join('');
  // the teal band at the base with its ruby glass, then the brass skirt with rivets
  const band = 'M-90,76 H90 V92 H-90 Z';
  s += clipped(d, `<path d="${band}" fill="${TEAL_G.sh}"/><path d="${band}" fill="${TEAL_G.b}" transform="translate(0 -3)"/>`
    + (opening ? [-64, -32, 32, 64] : [-64, -32, 0, 32, 64]).map((x) => `<ellipse cx="${x}" cy="84" rx="7" ry="6" fill="${RUBY_G.sh}"/><ellipse cx="${x - 1}" cy="83" rx="5" ry="4.4" fill="${RUBY_G.b}"/><circle cx="${x - 2.6}" cy="81.4" r="1.6" fill="#fff"/>`).join('')
    + [-60, -30, 0, 30, 60].map((x) => `<circle cx="${x}" cy="100" r="2.6" fill="${BR.dp}"/>`).join(''));
  // the dark inside behind the face (seen round its edges)
  if (opening) s += `<path d="${capsuleD(0, 49, -44, 58)}" fill="#5A2A10"/>`;
  // (turned, the finial and the flame stand flat on the tip: carried round the dome's profile they thinned to a line)
  if (!SUIT_NOTOP) s += suitTop();
  // one warm highlight streak on the lit side of the dome
  if (celOn() && !flat) s += `<path d="M-62,-18 C-60,-42 -48,-58 -30,-70" fill="none" stroke="${BR.lt}" stroke-width="6" stroke-linecap="round"/>`;
  return s;
}
/** The window's frame round the face: a pointed brass arch with a sill under the chin (never over the eyes or brows). */
function suitFrame(): string {
  const inner = 'M-44,62 L-44,-8 Q-42,-34 0,-50 Q42,-34 44,-8 L44,62 Z';
  const outer = 'M-54,70 L-54,-10 Q-52,-42 0,-62 Q52,-42 54,-10 L54,70 Z';
  let s = `<path fill-rule="evenodd" d="${outer} ${inner}" fill="${BR.sh}"/><path fill-rule="evenodd" d="${outer} ${inner}" fill="${BR.b}" transform="translate(-2 -2)"/>`;
  s += `<path d="${inner}" fill="none" stroke="${BR.dp}" stroke-width="2.4"/>`;
  s += rr(-58, 60, 116, 12, 4, BR.sh) + rr(-58, 58, 116, 9, 4, BR.b) + `<circle cx="0" cy="-56" r="3.4" fill="${RUBY_G.b}"/>`;
  return s;
}
/** The lantern's body over the torso (u units): a brass collar under the dome, a warm glass middle with its eight-point
 *  star (the light belly), teal glass either side, brass mullions and a stepped brass base. */
function suitBody(P: Plan, back = false): string {
  const y1 = (P.kid ? 104 : 108) + 8, y2 = P.hem - 22, W = 120;
  let s = rr(-W, y1, 2 * W, y2 - y1, 0, TEAL_G.b);
  // side glass: lighter towards the middle where the lamp is
  s += rr(-W, y1, W - 22, y2 - y1, 0, TEAL_G.sh) + rr(-60, y1, 38, y2 - y1, 0, TEAL_G.b) + rr(22, y1, 38, y2 - y1, 0, TEAL_G.b) + rr(22, y1, W - 22, y2 - y1, 0, TEAL_G.sh) + rr(40, y1, 20, y2 - y1, 0, TEAL_G.b);
  // the warm middle pane and its star
  s += rr(-22, y1, 44, y2 - y1, 0, LAMP.b);
  const cy = (y1 + y2) / 2;
  s += `<g transform="translate(0 ${n2(cy)})"><g fill="${BR.sh}"><rect x="-11" y="-11" width="22" height="22"/><rect x="-11" y="-11" width="22" height="22" transform="rotate(45)"/></g><g fill="${LAMP.core}"><rect x="-7" y="-7" width="14" height="14"/><rect x="-7" y="-7" width="14" height="14" transform="rotate(45)"/></g></g>`;
  if (!back) s += `<path d="M-14,${y1 + 8} L-15,${y1 + 22}" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".8"/>`;
  // brass: mullions, the collar under the dome, the stepped base
  s += [-22, 22, -60, 60].map((x) => rr(x - 3.5, y1, 7, y2 - y1, 2, BR.b) + rr(x + 1, y1, 2.5, y2 - y1, 1, BR.sh)).join('');
  s += rr(-W, y1 - 12, 2 * W, 14, 0, BR.b) + rr(-W, y1 - 2, 2 * W, 4, 0, BR.sh);
  s += rr(-W, y2, 2 * W, 30, 0, BR.b) + rr(-W, y2 + 12, 2 * W, 5, 0, BR.sh) + [-48, -16, 16, 48].map((x) => `<circle cx="${x}" cy="${y2 + 6}" r="2.6" fill="${BR.dp}"/>`).join('');
  return s;
}
/** The fanous's flared brass base (wider than the robe, like the tray a lantern stands on) with its ruby glass:
 *  the lantern's silhouette at the hem, drawn outside the robe's clip. */
function suitFlare(P: Plan, back = false): string {
  const hw = P.hemW, yb = P.hem - 9, w1 = hw + 11, w2 = hw + 2, h = 13;
  const tray = `M${-w1},${yb} L${w1},${yb} L${w2},${yb + h} L${-w2},${yb + h} Z`;
  let s = `<path d="${tray}" fill="${BR.sh}" transform="translate(0 3)"/><path d="${tray}" fill="${BR.b}"/>`
    + `<path d="M${-w1},${yb} L${w1},${yb} L${w1 - 1.5},${yb + 4} L${-w1 + 1.5},${yb + 4} Z" fill="${BR.lt}"/>`
    + `<path d="M${-w2 - 2},${yb + h - 5} L${w2 + 2},${yb + h - 5} L${w2},${yb + h} L${-w2},${yb + h} Z" fill="${BR.dp}" opacity=".55"/>`;
  s += [-.62, -.21, .21, .62].map((u) => { const x = n2(u * hw); return `<ellipse cx="${x}" cy="${yb + 8}" rx="5" ry="3.8" fill="${RUBY_G.sh}"/><ellipse cx="${x}" cy="${yb + 7.4}" rx="3.6" ry="2.6" fill="${RUBY_G.b}"/>`; }).join('');
  void back;
  return s;
}
/** The cel shapes (not the eyes) are left out of the turned drawings, which carry their own core shade (TSH) that stays
 *  with the light while the body turns under it. */
let CEL = true;
const celOn = () => ANIME && CEL;
function noCel<T>(fn: () => T): T { const was = CEL; CEL = false; try { return fn(); } finally { CEL = was; } }
function withCel<T>(fn: () => T): T { const was = CEL; CEL = true; try { return fn(); } finally { CEL = was; } }
/** Drawing a turned still (an attitude): its arms keep today's sleeves and hands (the cel step, the hand with its thumb
 *  and creases), which the turnaround leaves flat because its body's shade cannot follow a turn. */
let STILL_TURN = false;
/** The part of shape `d` that the light at the top left does not reach (a hard-edged cel shadow): `d` less itself moved
 *  `(dx, dy)` towards the light. `tf`: a transform the shape is drawn with. */
function cel(d: string, c: string, dx = -10, dy = -7, tf = ''): string {
  const id = `fg${++uid}`, t = tf ? ` transform="${tf}"` : '';
  return `<clipPath id="${id}"><path d="${d}"${t}/></clipPath><g clip-path="url(#${id})"><g${t}><path fill-rule="evenodd" fill="${c}" transform="translate(${dx} ${dy})" d="M-999,-999H999V999H-999Z${d}"/></g></g>`;
}
/** A shape in two tones: the shade underneath, the base shifted up-left and clipped to the shape. v5: flat colour
 *  only, no outline and no gradient. While a robe is drawn onto the v5 body (ROBE5), the robe's own outline is the v5
 *  torso, so it is one flat fill, and the old lap is left to the v5 body. */
function S(d: string, base: string, shade: string, dx = -6, dy = -5) {
  if (ROBE5) {
    if (d === ROBE5) return `<path d="${d}" fill="${base}"/>`;
    if (/^M(40|30) 224Q100 19[26] /.test(d)) return '';
  }
  const id = `fg${++uid}`;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${shade}"/><g clip-path="url(#${id})"><path d="${d}" fill="${base}" transform="translate(${dx} ${dy})"/></g>`;
}
/** Set while holds() draws only the thing held (the v5 arms and hands are drawn by holdParts). */
let ITEM_ONLY = false;
/** The v5 torso in the old box units, while robeBody draws onto it (body5). */
let ROBE5 = '';
const circ = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
const ell = (x: number, y: number, rx: number, ry: number) => `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0z`;
/** A sleeve (premium pass 2026-11-14): a soft tapered shape from the shoulder in two tones, with a cuff at the wrist. */
function arm(x1: number, y1: number, x2: number, y2: number, [base, shadeC]: Pair, w = 20): string {
  if (ITEM_ONLY) return '';
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, ux = dx / L, uy = dy / L;
  const a = w * .56, b = w * .47, f = (n: number) => n.toFixed(2);
  const P = (t: number, k: number) => `${f(x1 + dx * t + nx * k)} ${f(y1 + dy * t + ny * k)}`;
  const d = `M${P(0, a)}L${P(1, b)}A${f(b)} ${f(b)} 0 0 1 ${P(1, -b)}L${P(0, -a)}A${f(a)} ${f(a)} 0 0 0 ${P(0, a)}Z`;
  const cuff = `M${P(.78, b * 1.04)}L${P(.95, b * 1.02)}L${P(.95, -b * 1.02)}L${P(.78, -b * 1.04)}Z`;
  void ux; void uy;
  // The seam on the side facing the body, so the sleeve stands clear of the robe behind it.
  const inn = Math.sign((x1 + nx) - x1) === Math.sign(100 - x1) ? 1 : -1;
  const ka = a * inn, kb = b * inn;
  return S(d, shade(base, .06), shadeC, -3, -2.5) + `<path d="${cuff}" fill="${shadeC}" opacity=".5"/>`
    + `<path d="M${P(.18, ka * .98)}L${P(1, kb * .98)}" stroke="${shade(shadeC, -.22)}" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>`;
}
/** A hand: a soft mitten with the thumb turned towards the body's middle (`up` for a raised hand). */
function mitten(x: number, y: number, sk: Pair, up = false): string {
  if (ITEM_ONLY) return '';
  const o = x < 100 ? 1 : -1, d = up ? -1 : 1;
  return S(ell(x + o * 5.4, y - 1 * d, 3.6, 5) + ell(x, y + 1.5 * d, 8.6, 10), sk[0], sk[1], -2.5, -2.5);
}
// Premium pass 2026-11-14: no white streaks (they read as plastic); light comes from the two-tone shapes alone.
const shine = (_d: string, _w = 4, _o = 0.2) => '';

function robeBody(f: Fig): string {
  const c = CLOTH[f.outC];
  const sit = f.pose === 1;
  const hem = sit ? 214 : 240;
  let s = '';
  // Premium pass 2026-11-14: rounded shoulders, a soft waist, a gentle flare and a hem that curves with the body.
  const robe = ROBE5 || `M68 149Q100 140 132 149Q150 154 152 174Q153 188 150 198Q153 ${hem - 22} 157 ${hem - 6}Q159 ${hem + 2} 149 ${hem + 2}Q100 ${hem + 8} 51 ${hem + 2}Q41 ${hem + 2} 43 ${hem - 6}Q47 ${hem - 22} 50 198Q47 188 48 174Q50 154 68 149Z`;
  // Shoes peeking out under the hem, so the character stands on the ground.
  if (!sit && !ROBE5) s += [82, 118].map((x) => { const o = x < 100 ? -1 : 1; return S(`M${x - 12 + o * 3} ${hem + 9}Q${x - 11 + o * 3} ${hem} ${x + o * 3} ${hem}Q${x + 12 + o * 3} ${hem} ${x + 13 + o * 3} ${hem + 9}Q${x + o * 3} ${hem + 13} ${x - 12 + o * 3} ${hem + 9}Z`, '#4a3428', '#2a1c14', -2, -2); }).join('');
  if (f.outfit === 6 && female(f.body)) {
    // The champion's abaya: black with wide gold bands.
    if (sit) s += S('M40 224Q100 196 160 224Q166 240 150 242H50Q34 240 40 224Z', '#2a2d38', '#15171e');
    s += S(robe, '#2a2d38', '#15171e', -8, -4) + folds(robe, '#15171e', hem);
    s += `<path d="M100 156V${hem}M58 ${hem - 6}Q100 ${hem - 14} 142 ${hem - 6}" stroke="#f2c14e" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M100 156V${hem}" stroke="#fff2b8" stroke-width="1.6" opacity=".7"/>`;
    return s + shine('M58 168Q60 156 72 152', 4, 0.15);
  }
  if (f.outfit >= 8 && f.outfit <= 11) return s + robeOf(f, robe, hem, sit);
  if (f.outfit === 7) {
    // The robe of light (a weekly prize): deep emerald with gold borders, a row of small gold stars, a glow at the hem.
    const g: Pair = ['#16a37a', '#0a5a43'];
    if (sit) s += S('M40 224Q100 196 160 224Q166 240 150 242H50Q34 240 40 224Z', g[0], g[1]);
    s += S(robe, g[0], g[1], -8, -4) + folds(robe, g[1], hem);
    s += `<path d="M82 151L100 176L118 151M100 176V${hem}M52 ${hem - 6}Q100 ${hem - 15} 148 ${hem - 6}" stroke="#a8740f" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(1 2)"/>`
      + `<path d="M82 151L100 176L118 151M100 176V${hem}M52 ${hem - 6}Q100 ${hem - 15} 148 ${hem - 6}" stroke="#f2c14e" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
      + `<path d="M84 152L100 174M100 178V${hem - 4}" stroke="#fff2b8" stroke-width="1.6" opacity=".75" fill="none"/>`;
    for (const [x, y] of [[70, 196], [130, 196], [64, 216], [136, 216]]) {
      if (y > hem - 14) continue;
      const st = `M${x} ${y - 6}L${x + 1.8} ${y - 1.8}L${x + 6} ${y}L${x + 1.8} ${y + 1.8}L${x} ${y + 6}L${x - 1.8} ${y + 1.8}L${x - 6} ${y}L${x - 1.8} ${y - 1.8}Z`;
      s += `<path d="${st}" fill="#a8740f" transform="translate(.6 1)"/><path d="${st}" fill="#f2c14e"/>`;
    }
    return s + shine('M58 168Q60 156 72 152', 4, 0.22) + `<ellipse cx="100" cy="${hem}" rx="54" ry="5" fill="#ffe7a3" opacity=".25" class="fg-glow"/>`;
  }
  if (f.outfit === 23) return s + andalus(robe, hem, sit);
  if (f.outfit === 24) return s + nightRobe(robe, hem, sit);
  if (f.outfit === 25) return s + ramadanRobe(f, robe, hem, sit);
  if (f.outfit === 26) return s + tenRobe(robe, hem, sit);
  if (f.outfit === 27) return s + jumuahWhite(f, robe, hem, sit);
  if (f.outfit === 28) return s + rajabKanzu(f, robe, hem, sit);
  if (f.outfit === 29) return s + shabanIndigo(f, robe, hem, sit);
  if (f.outfit === 30) return s + ramadanDamask(robe, hem, sit);
  if (f.outfit >= 31 && f.outfit <= 39) return s + devotedRobe(f, robe, hem, sit);
  if (f.outfit >= 17) return s + couture(f, robe, hem, sit);
  if (f.outfit >= 12) return s + ummah(f, robe, hem, sit);
  const outfit = f.outfit === 6 ? 0 : f.outfit;
  if (sit) s += S('M40 224Q100 196 160 224Q166 240 150 242H50Q34 240 40 224Z', outfit === 2 ? ['#33415c', '#212b3f'][0] : c[0], outfit === 2 ? '#212b3f' : c[1]);
  s += S(robe, c[0], c[1], -8, -4) + folds(robe, c[1], hem) + pattern(f, robe, c, hem);
  if (outfit === 3 || outfit === 4) s += `<path d="${robe}" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="2.5"/>`;
  s += shine('M58 168Q60 156 72 152', 4, 0.18);
  // A thobe's stand collar.
  if (outfit === 0) s += S('M82 147Q100 153 118 147L119 156Q100 162 81 156Z', c[0], c[1], -1.5, -2);
  if (outfit === 0) s += `<path d="M100 150v42" stroke="${c[1]}" stroke-width="3" stroke-linecap="round"/>${[160, 172, 184].map((y) => `<circle cx="100" cy="${y}" r="2.6" fill="${c[1]}"/>`).join('')}`;
  if (outfit === 1) {
    // Kurta with a vest over it (a Light part, 2026-11-13 richer): a placket of small buttons, the vest edged in gold
    // embroidery with a paisley on each side and a little pocket square.
    const v: Pair = f.outC === 5 ? ['#efe2c6', '#c8b48c'] : ['#2a2d38', '#15171e'];
    const gold = '#f2c14e', goldD = '#a8740f';
    s += `<path d="M100 152V${hem - 36}" stroke="${c[1]}" stroke-width="5" stroke-linecap="round"/>` + [162, 172, 182].map((y) => `<circle cx="100" cy="${y + .8}" r="2.4" fill="${goldD}"/><circle cx="100" cy="${y}" r="2" fill="${gold}"/>`).join('');
    const L = `M66 151Q52 160 52 182L50 ${hem - 30}H90L94 154Z`, R = `M134 151Q148 160 148 182L150 ${hem - 30}H110L106 154Z`;
    s += S(L, v[0], v[1], -3, -3) + S(R, v[0], v[1], -3, -3);
    s += `<path d="M94 154L90 ${hem - 30}H50M106 154L110 ${hem - 30}H150" stroke="${goldD}" stroke-width="4" fill="none" stroke-linejoin="round" transform="translate(.5 1)"/>`
      + `<path d="M94 154L90 ${hem - 30}H50M106 154L110 ${hem - 30}H150" stroke="${gold}" stroke-width="3" fill="none" stroke-linejoin="round"/>`
      + `<path d="M93 158L89.6 ${hem - 33}M107 158L110.4 ${hem - 33}" stroke="#fff2b8" stroke-width="1" stroke-dasharray="2 2.4" opacity=".85"/>`;
    // A paisley (boteh) on each side of the vest.
    const boteh = (x: number, y: number, m: number) => `<path d="M${x} ${y + 8}c${-6 * m} 0 ${-8 * m} -8 ${-3 * m} -13c${3 * m} -3 ${6 * m} -2 ${7 * m} 1c${1 * m} 5 ${-1 * m} 10 ${-4 * m} 12z" fill="none" stroke="${gold}" stroke-width="1.8"/><circle cx="${x - 1.2 * m}" cy="${y - 1}" r="1.6" fill="${gold}"/>`;
    s += boteh(72, 194, 1) + boteh(128, 194, -1);
    s += S('M118 166h10l-1 6h-8z', '#d94a6a', '#a8304e', -1, -1);
  }
  if (outfit === 2) s += S('M76 186h48v16q0 8 -8 8h-32q-8 0 -8 -8z', c[1], c[1]) + `<path d="M90 152v20M110 152v20" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"/><circle cx="90" cy="174" r="2.5" fill="#fff"/><circle cx="110" cy="174" r="2.5" fill="#fff"/>`;
  if (outfit === 3) s += `<path d="M100 156v${hem - 160}" stroke="${c[1]}" stroke-width="3" opacity=".9"/>`;
  if (outfit === 4) {
    // Embroidered abaya (a Light part, 2026-11-13 richer): a front panel of gold vines with small flowers, a jewelled
    // collar and a woven band of diamonds round the hem.
    const gold = '#f2c14e', goldD = '#a8740f';
    s += `<path d="M90 154L88 ${hem - 2}M110 154L112 ${hem - 2}" stroke="${goldD}" stroke-width="3.4" transform="translate(.5 1)"/><path d="M90 154L88 ${hem - 2}M110 154L112 ${hem - 2}" stroke="${gold}" stroke-width="2.6"/>`;
    for (let y = 166, k = 0; y < hem - 22; y += 14, k++) {
      const m = k % 2 ? 1 : -1;
      s += `<path d="M100 ${y - 7}Q${100 + 7 * m} ${y - 3} 100 ${y + 7}" stroke="${gold}" stroke-width="1.6" fill="none"/>`
        + `<path d="M${100 + 4 * m} ${y - 2}q${3 * m} -3 ${5 * m} -1q${-1 * m} 3 ${-5 * m} 1z" fill="#7fc79a"/>`
        + [0, 1, 2, 3, 4].map((i) => { const a = (i / 5) * Math.PI * 2; return `<circle cx="${(100 - 4 * m + Math.cos(a) * 2.2).toFixed(1)}" cy="${(y + 1 + Math.sin(a) * 2.2).toFixed(1)}" r="1.5" fill="#fff4f7"/>`; }).join('')
        + `<circle cx="${100 - 4 * m}" cy="${y + 1}" r="1.2" fill="${gold}"/>`;
    }
    s += `<path d="M82 151Q100 164 118 151" stroke="${goldD}" stroke-width="5" fill="none" stroke-linecap="round" transform="translate(0 1)"/><path d="M82 151Q100 164 118 151" stroke="${gold}" stroke-width="4" fill="none" stroke-linecap="round"/>`
      + [[88, 156], [100, 159.5], [112, 156]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i === 1 ? 2.6 : 1.8}" fill="${i === 1 ? '#3dbfa0' : '#d94a6a'}"/><circle cx="${x - .6}" cy="${y - .6}" r=".7" fill="#fff"/>`).join('');
    const band = `M44 ${hem - 16}Q100 ${hem - 28} 156 ${hem - 16}L158 ${hem - 4}Q100 ${hem - 16} 42 ${hem - 4}Z`;
    s += clipped(robe, `<path d="${band}" fill="${goldD}" transform="translate(0 1)"/><path d="${band}" fill="${gold}"/>`
      + Array.from({ length: 13 }, (_, i) => { const x = 48 + i * 8.6, y = hem - 10 - Math.sin(((x - 44) / 112) * Math.PI) * 6; return `<path d="M${x.toFixed(1)} ${(y - 3).toFixed(1)}l3 3l-3 3l-3 -3z" fill="${i % 2 ? '#3dbfa0' : '#d94a6a'}"/>`; }).join(''));
  }
  if (f.outfit === 6) {
    // The champion's bisht: a dark cloak with gold edges over the thobe.
    s += S(`M64 151Q46 158 44 184L36 ${hem - 6}Q36 ${hem + 2} 46 ${hem + 2}H70L82 152Z`, '#3e2a1a', '#1f140b') + S(`M136 151Q154 158 156 184L164 ${hem - 6}Q164 ${hem + 2} 154 ${hem + 2}H130L118 152Z`, '#3e2a1a', '#1f140b');
    s += `<path d="M72 152L66 ${hem}M128 152L134 ${hem}" stroke="#f2c14e" stroke-width="4" stroke-linecap="round"/><path d="M76 152L72 ${hem}M124 152L128 ${hem}" stroke="#fff2b8" stroke-width="1.5" opacity=".7"/>`;
  }
  return s;
}

/** The whole body: what is carried on the back, the clothes, then what sits on the front (straps, a pocket). */
function body(f: Fig): string {
  return back(f) + robeBody(f) + front(f);
}

/** Clothes from around the Ummah (round 5): 12 Moroccan djellaba, 13 shalwar kameez, 14 baju koko with a sarong,
 *  15 West African boubou, 16 Malay baju kurung. Colours from the outfit colour, a pattern where it fits. */
function ummah(f: Fig, robe: string, hem: number, sit: boolean): string {
  const c = CLOTH[f.outC];
  const lap = 'M40 224Q100 196 160 224Q166 240 150 242H50Q34 240 40 224Z';
  const gold = '#d9b35a', goldD = '#a27a24';
  let s = '';
  switch (f.outfit) {
    case 12: {
      // Djellaba: a long hooded robe, the hood lying round the neck, a braided front with small knotted buttons.
      if (sit) s += S(lap, c[0], c[1]);
      s += S(robe, c[0], c[1], -8, -4) + folds(robe, c[1], hem) + pattern(f, robe, c, hem);
      s += `<path d="M100 160V${hem - 6}" stroke="${c[1]}" stroke-width="7" stroke-linecap="round"/><path d="M100 160V${hem - 6}" stroke="${gold}" stroke-width="2.4" stroke-dasharray="3 3"/>`;
      for (let y = 164; y < Math.min(214, hem - 20); y += 7) s += `<circle cx="100" cy="${y}" r="2.6" fill="${goldD}"/><circle cx="99.4" cy="${y - .6}" r="1.6" fill="${gold}"/>`;
      s += S(`M62 154Q100 186 138 154Q136 140 120 140Q100 152 80 140Q64 140 62 154Z`, c[0], c[1], -3, -4)
        + `<path d="M70 150Q100 174 130 150" stroke="${c[1]}" stroke-width="2" fill="none" opacity=".7"/>`;
      return s + shine('M58 172Q60 160 70 156', 4, 0.2);
    }
    case 13: {
      // Shalwar kameez: a long shirt split at the sides over gathered trousers; women add a dupatta over the shoulders.
      const pants: Pair = ['#f3efe4', '#cfc8b4'];
      if (sit) s += S(lap, pants[0], pants[1]);
      else s += S(`M56 ${hem - 34}H98L96 ${hem}H54Z`, pants[0], pants[1], -3, -2) + S(`M102 ${hem - 34}H144L146 ${hem}H104Z`, pants[0], pants[1], -3, -2)
        + `<path d="M56 ${hem - 4}H96M104 ${hem - 4}H146" stroke="${pants[1]}" stroke-width="2.4"/>`;
      const k = sit ? robe : `M66 150Q100 140 134 150Q150 158 152 180L158 ${hem - 26}Q130 ${hem - 18} 116 ${hem - 22}L100 ${hem - 30}L84 ${hem - 22}Q70 ${hem - 18} 42 ${hem - 26}L48 180Q50 158 66 150Z`;
      s += S(k, c[0], c[1], -8, -4) + pattern(f, k, c, sit ? hem : hem - 24);
      s += `<path d="M88 150Q100 158 112 150" stroke="${c[1]}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M100 154V188" stroke="${c[1]}" stroke-width="2.6"/>`
        + [164, 174, 184].map((y) => `<circle cx="100" cy="${y}" r="1.9" fill="${c[1]}"/>`).join('');
      if (female(f.body)) {
        const w = HEADC[f.headC];
        s += S('M58 150Q100 192 142 150L150 172Q100 214 50 172Z', w[0], w[1], -3, -3) + `<path d="M56 166Q100 204 144 166" stroke="${w[1]}" stroke-width="2" fill="none" opacity=".6"/>`;
      }
      return s + shine('M58 168Q60 156 72 152', 4, 0.18);
    }
    case 14: {
      // Baju koko: a collarless shirt with an embroidered placket over a checked sarong.
      const sar: Pair = c === CLOTH[4] ? ['#5b2a3a', '#3a1624'] : ['#2f3f6b', '#1b2645'];
      const top = sit ? hem - 18 : hem - 46;
      const sr = `M46 ${top - 6}H154L160 ${hem - 8}Q161 ${hem + 2} 150 ${hem + 2}H50Q39 ${hem + 2} 40 ${hem - 8}Z`;
      s += S(sr, sar[0], sar[1], -4, -3) + clipped(sr, Array.from({ length: 12 }, (_, i) => `<path d="M${40 + i * 11} ${top - 6}V${hem + 2}" stroke="#fff" stroke-width="${i % 3 ? 1.4 : 3.4}" opacity="${i % 3 ? .18 : .26}"/>`).join('')
        + Array.from({ length: 6 }, (_, i) => `<path d="M40 ${top + i * 10}H160" stroke="#fff" stroke-width="${i % 2 ? 1.4 : 3.4}" opacity="${i % 2 ? .15 : .24}"/>`).join(''));
      const shirt = `M66 150Q100 140 134 150Q150 158 152 180L156 ${top + 4}Q100 ${top + 12} 44 ${top + 4}L48 180Q50 158 66 150Z`;
      s += S(shirt, c[0], c[1], -8, -4) + pattern(f, shirt, c, top);
      s += S(`M94 150H106V${top + 2}H94Z`, gold, goldD, -1, -1) + `<path d="M100 154V${top}" stroke="#fff3c4" stroke-width="1.4" stroke-dasharray="2 3"/>`
        + [160, 170, 180].map((y) => `<path d="M95 ${y}l5 3l5 -3" stroke="${goldD}" stroke-width="1.4" fill="none"/>`).join('');
      return s + shine('M58 168Q60 156 72 152', 4, 0.18);
    }
    case 15: {
      // Boubou: a wide flowing robe, a large embroidered panel at the neck.
      const wide = `M62 150Q100 140 138 150Q170 160 176 190L170 ${hem - 6}Q168 ${hem + 2} 156 ${hem + 2}H44Q32 ${hem + 2} 30 ${hem - 6}L24 190Q30 160 62 150Z`;
      if (sit) s += S('M30 224Q100 192 170 224Q176 240 158 242H42Q24 240 30 224Z', c[0], c[1]);
      s += S(wide, c[0], c[1], -9, -4) + pattern(f, wide, c, hem);
      s += `<path d="M44 ${hem - 4}Q100 ${hem - 14} 156 ${hem - 4}" stroke="${c[1]}" stroke-width="2.4" fill="none" opacity=".7"/>`;
      const panel = 'M80 150Q100 166 120 150L122 198Q100 214 78 198Z';
      s += S(panel, c[1], c[1]) + `<path d="${panel}" fill="none" stroke="${gold}" stroke-width="2.6" stroke-linejoin="round"/>`
        + `<path d="M86 160Q100 172 114 160M88 172Q100 182 112 172" stroke="${gold}" stroke-width="1.8" fill="none"/>`
        + [[100, 190, 6], [90, 182, 3], [110, 182, 3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${gold}" stroke-width="1.8"/><circle cx="${x}" cy="${y}" r="${r * .35}" fill="${gold}"/>`).join('');
      return s + shine('M46 176Q50 160 64 154', 4, 0.2);
    }
    default: {
      // Baju kurung: a knee-length tunic with a round neck and a brooch, over a long skirt with a woven gold band.
      const sk2: Pair = [shade(c[0], -.12), shade(c[1], -.12)];
      if (sit) s += S(lap, sk2[0], sk2[1]);
      s += S(robe, sk2[0], sk2[1], -8, -4) + folds(robe, sk2[1], hem);
      s += clipped(robe, `<path d="M36 ${hem - 18}H164" stroke="${gold}" stroke-width="8" opacity=".9"/>`
        + Array.from({ length: 14 }, (_, i) => `<path d="M${40 + i * 9} ${hem - 22}l4.5 4l-4.5 4l-4.5 -4z" fill="${goldD}"/>`).join(''));
      const tunic = `M66 150Q100 140 134 150Q150 158 152 180L156 ${sit ? hem - 14 : hem - 40}Q100 ${sit ? hem - 4 : hem - 30} 44 ${sit ? hem - 14 : hem - 40}L48 180Q50 158 66 150Z`;
      s += S(tunic, c[0], c[1], -8, -4) + pattern(f, tunic, c, hem - 36);
      s += `<path d="M86 151Q100 162 114 151" stroke="${c[1]}" stroke-width="3" fill="none"/>`
        + [162, 172, 182].map((y) => `<circle cx="100" cy="${y}" r="2.6" fill="${goldD}"/><circle cx="99.5" cy="${y - .5}" r="1.6" fill="#fff0b8"/>`).join('');
      return s + shine('M58 168Q60 156 72 152', 4, 0.18);
    }
  }
}

/** Soft folds on a robe (cute pass 2026-11-14): two drapes from the chest to the hem, a fold at each elbow,
 *  a light rim down the lit side and a shadow under the chin, all clipped to the cloth. */
function folds(_robe: string, _dark: string, _hem: number): string {
  // v5: no folds or gradients; the flat cloth reads by its colour alone.
  return '';
}
/** A colour made lighter (k > 0) or darker (k < 0). */
function shade(hex: string, k: number): string {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
  const r = ch(n >> 16), g = ch((n >> 8) & 255), b = ch(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}
/** Markup clipped to a shape. */
function clipped(d: string, inner: string): string {
  const id = `fg${++uid}`;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
}
/** A pattern woven or stitched on the cloth (round 5): 1 embroidered trim, 2 stripes, 3 ikat, 4 zellige stars. */
function pattern(f: Fig, d: string, c: Pair, hem: number): string {
  if (!f.pattern || !PATTERNED.has(f.outfit)) return '';
  const ink = c[1], light = shade(c[0], .45);
  let g = '';
  if (f.pattern === 1) {
    g += `<path d="M30 ${hem - 12}H170" stroke="#d9b35a" stroke-width="7"/><path d="M30 ${hem - 12}H170" stroke="#fff0b8" stroke-width="1.6" stroke-dasharray="4 4"/>`;
    for (let x = 34; x < 170; x += 10) g += `<path d="M${x} ${hem - 22}l4 -4l4 4l-4 4z" fill="#d9b35a"/>`;
    g += '<path d="M78 148Q100 166 122 148" stroke="#d9b35a" stroke-width="5" fill="none"/>';
  } else if (f.pattern === 2) {
    for (let x = 30; x < 172; x += 10) g += `<path d="M${x} 140V${hem + 4}" stroke="${x % 20 ? light : ink}" stroke-width="${x % 20 ? 1.6 : 3.4}" opacity=".45"/>`;
  } else if (f.pattern === 3) {
    // Ikat: rows of diamonds with feathered edges, in two colours.
    for (let y = 168, r = 0; y < hem + 10; y += 20, r++) for (let x = 28 + (r % 2) * 14; x < 176; x += 28) {
      const dm = (k: number) => `M${x} ${y - 9 * k}L${x + 7 * k} ${y}L${x} ${y + 9 * k}L${x - 7 * k} ${y}Z`;
      g += `<path d="${dm(1.25)}" fill="${ink}" opacity=".28"/><path d="${dm(1)}" fill="${ink}" opacity=".5"/><path d="${dm(.45)}" fill="${light}" opacity=".7"/>`;
    }
  } else {
    // Zellige: eight-pointed stars in a grid.
    for (let y = 166, r = 0; y < hem + 10; y += 22, r++) for (let x = 30 + (r % 2) * 11; x < 176; x += 22) {
      g += `<path d="M${x - 5} ${y - 5}h10v10h-10z" fill="${light}" opacity=".5" transform="rotate(45 ${x} ${y})"/><path d="M${x - 5} ${y - 5}h10v10h-10z" fill="${light}" opacity=".5"/><circle cx="${x}" cy="${y}" r="2.2" fill="${ink}" opacity=".7"/>`;
    }
  }
  return clipped(d, g);
}

/** What is carried on the back (round 5): a rolled prayer mat over the shoulder, a backpack. */
function back(f: Fig): string {
  if (f.acc === 2) {
    const roll = '<path d="M34 120L150 236" stroke="#6a1622" stroke-width="20" stroke-linecap="round"/><path d="M32 117L148 233" stroke="#b8323f" stroke-width="14" stroke-linecap="round"/>'
      + '<path d="M44 124l-6 6M52 132l-6 6" stroke="#f2c14e" stroke-width="2.6" stroke-linecap="round"/>';
    return roll + '<ellipse cx="33" cy="119" rx="10" ry="8" transform="rotate(45 33 119)" fill="#d65a62"/><path d="M33 119m-5 0a5 4 45 1 0 6 -3" stroke="#7a1c27" stroke-width="1.6" fill="none"/>';
  }
  if (f.acc === 4) return S('M54 148Q54 130 70 130H130Q146 130 146 148V214H54Z', '#f0864a', '#b8501f', -4, -4) + '<path d="M66 136H134" stroke="#ffd2a8" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>';
  return '';
}
/** What sits on the front (round 5): backpack straps, a siwak in a chest pocket. */
function front(f: Fig): string {
  // Worn decorations (owner request 2026-11-14, "decos ... both"): 5 pearls, 6 khatam brooch, 7 sash, 8 scarf,
  // 9 crescent medallion, 10 jasmine corsage. All sit on the chest, clear of the arms.
  const gold = '#f2c14e', goldD = '#a8740f', goldL = '#fff2b8';
  const pearl = (x: number, y: number, r: number) => `<circle cx="${x.toFixed(1)}" cy="${(y + .5).toFixed(1)}" r="${r}" fill="#b9b2c8"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="#fbf7ff"/><circle cx="${(x - r * .35).toFixed(1)}" cy="${(y - r * .35).toFixed(1)}" r="${(r * .35).toFixed(2)}" fill="#fff"/>`;
  const qp = (t: number, a: number[], b: number[], c: number[]) => [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * b[0] + t * t * c[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * b[1] + t * t * c[1]];
  const star8 = (x: number, y: number, R: number, r: number) => 'M' + Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2 - Math.PI / 2, k = i % 2 ? r : R; return `${(x + Math.cos(a) * k).toFixed(2)} ${(y + Math.sin(a) * k).toFixed(2)}`; }).join('L') + 'Z';
  const worn = (): string => {
    switch (f.acc) {
      case 5: {
        let s = '';
        for (const [a, b, c, n, r] of [[[80, 150], [100, 170], [120, 150], 11, 2.1], [[76, 152], [100, 182], [124, 152], 13, 2.4]] as [number[], number[], number[], number, number][])
          for (let i = 0; i <= n; i++) { const [x, y] = qp(i / n, a, b, c); s += pearl(x, y, r); }
        return s + `<path d="M100 167l4 6l-4 9l-4 -9z" fill="${goldD}" transform="translate(.5 1)"/><path d="M100 167l4 6l-4 9l-4 -9z" fill="${gold}"/>` + pearl(100, 185, 3);
      }
      case 6: {
        const x = 84, y = 170;
        return `<path d="${star8(x, y + 1, 9, 6.6)}" fill="${goldD}"/><path d="${star8(x, y, 9, 6.6)}" fill="${gold}"/><path d="${star8(x, y, 6.6, 4.8)}" fill="none" stroke="${goldL}" stroke-width=".9"/>`
          + `<circle cx="${x}" cy="${y}" r="3.8" fill="#127a5a"/><circle cx="${x}" cy="${y}" r="3" fill="#2fb38c"/><circle cx="${x - 1}" cy="${y - 1}" r="1" fill="#fff"/>`
          + [0, 1, 2, 3].map((i) => { const a = (i / 4) * Math.PI * 2 + Math.PI / 4; return `<circle cx="${(x + Math.cos(a) * 8.6).toFixed(1)}" cy="${(y + Math.sin(a) * 8.6).toFixed(1)}" r="1.4" fill="#fbf7ff"/>`; }).join('');
      }
      case 7: {
        const band = 'M62 154L72 148L142 206L136 216Z';
        return `<path d="${band}" fill="#5e1424" transform="translate(1 1.5)"/><path d="${band}" fill="#a3203a"/><path d="M66 151L139 211" stroke="#c43a54" stroke-width="3" opacity=".7"/>`
          + `<path d="M62 154L136 216M72 148L142 206" stroke="${gold}" stroke-width="1.8"/>`
          + `<circle cx="104" cy="182" r="8.4" fill="${goldD}"/><circle cx="104" cy="181" r="8" fill="${gold}"/><path d="${star8(104, 181, 6, 4)}" fill="#a3203a"/><circle cx="104" cy="181" r="2.4" fill="${goldL}"/>`
          + Array.from({ length: 5 }, (_, i) => `<path d="M${136 + i * 1.4} ${214 - i * 1.6}l-2 7" stroke="${gold}" stroke-width="1.2" stroke-linecap="round"/>`).join('');
      }
      case 8: {
        // A woven pashmina round the neck, two ends hanging down the front with a paisley border and a fringe.
        const c1 = '#c8743a', c2 = '#8e4a20';
        const ring = 'M70 148Q100 136 130 148L128 160Q100 152 72 160Z';
        const endL = 'M82 154L96 156L92 204H78Z', endR = 'M118 154L104 156L108 204H122Z';
        const fr = (x0: number) => Array.from({ length: 6 }, (_, i) => `<path d="M${x0 + i * 2.6} 204v6" stroke="${c1}" stroke-width="1.2" stroke-linecap="round"/>`).join('');
        const pat = (d: string) => clipped(d, Array.from({ length: 6 }, (_, i) => `<path d="M60 ${150 + i * 9}H140" stroke="${goldL}" stroke-width="1" opacity=".55"/><path d="M60 ${154 + i * 9}H140" stroke="${c2}" stroke-width="2" opacity=".5"/>`).join(''));
        return S(endL, c1, c2, -1.5, -1.5) + pat(endL) + S(endR, c1, c2, -1.5, -1.5) + pat(endR) + fr(78.6) + fr(108.6)
          + `<path d="M79 196H93M107 196H121" stroke="${gold}" stroke-width="2.4"/>` + S(ring, c1, c2, -1, -2) + pat(ring);
      }
      case 9: {
        // A gold crescent and star medallion on a fine chain.
        const m = 'M106 170a10 10 0 1 0 2 16a8 8 0 1 1 -2 -16z';
        return `<path d="M80 150Q90 166 99 172M120 150Q112 164 104 170" stroke="${goldD}" stroke-width="1.6" fill="none" stroke-dasharray="1.6 1.2"/>`
          + `<path d="${m}" fill="${goldD}" transform="translate(.6 1)"/><path d="${m}" fill="${gold}"/><path d="${star4(104, 179, 3.4)}" fill="${goldL}"/>`
          + `<circle cx="101" cy="172" r="1.8" fill="${gold}"/>`;
      }
      case 10: {
        // A jasmine corsage with two leaves and a pearl.
        const x = 116, y = 168;
        let s = `<path d="M${x - 2} ${y + 2}q-10 4 -12 12q9 -1 12 -12z" fill="#2f9a4a"/><path d="M${x + 2} ${y + 2}q10 2 13 10q-9 1 -13 -10z" fill="#3fae5a"/>`;
        for (const [dx, dy, r] of [[0, -2, 5], [-6, 3, 4], [6, 3, 4], [0, 6, 3.6]]) s += [0, 1, 2, 3, 4].map((i) => { const a = (i / 5) * Math.PI * 2 - Math.PI / 2; return `<ellipse cx="${(x + dx + Math.cos(a) * r * .55).toFixed(1)}" cy="${(y + dy + Math.sin(a) * r * .55).toFixed(1)}" rx="${(r * .42).toFixed(1)}" ry="${(r * .3).toFixed(1)}" transform="rotate(${(i * 72).toFixed(0)} ${(x + dx + Math.cos(a) * r * .55).toFixed(1)} ${(y + dy + Math.sin(a) * r * .55).toFixed(1)})" fill="#fffdf6" stroke="#e8dfcc" stroke-width=".5"/>`; }).join('') + `<circle cx="${x + dx}" cy="${y + dy}" r="${(r * .2).toFixed(1)}" fill="#f2c14e"/>`;
        return s + pearl(x + 9, y - 6, 1.8);
      }
    }
    return '';
  };
  const w = worn();
  // Under a hijab the chest pieces sit a little lower, below the cloth's drape.
  if (w) return (f.head === 4 || f.head === 5) && f.acc !== 7 && f.acc !== 8 ? `<g transform="translate(0 16)">${w}</g>` : w;
  if (f.acc === 4) return [84, 116].map((x) => `<path d="M${x} 148V194" stroke="#b8501f" stroke-width="8" stroke-linecap="round"/><path d="M${x - 1} 148V192" stroke="#f0864a" stroke-width="4" stroke-linecap="round"/><rect x="${x - 5}" y="176" width="10" height="7" rx="2" fill="#ffd2a8"/>`).join('');
  if (f.acc === 3) {
    const c = sleeve(f);
    return '<path d="M84.5 168L87.5 146" stroke="#8a6232" stroke-width="5" stroke-linecap="round"/><path d="M84 168L87 147" stroke="#c99a5c" stroke-width="3" stroke-linecap="round"/>'
      + '<path d="M86 147l-1 -4M87.5 147l.4 -4.4M89 147.5l1.6 -3.6" stroke="#f3e2be" stroke-width="1.4" stroke-linecap="round"/>'
      + S('M78 160H93V172Q93 176 89 176H82Q78 176 78 172Z', shade(c[0], -.06), c[1], -1, -2) + `<path d="M78 162H93" stroke="${c[1]}" stroke-width="1.6"/>`;
  }
  return '';
}

/** Couture (owner request 2026-11-14, "unique, extremely beautiful, gorgeous outfit designs"): 17 Moroccan kaftan with
 *  a jewelled belt, 18 Palestinian thobe with tatreez, 19 sherwani, 20 Omani dishdasha with its tassel, 21 kebaya over a
 *  batik sarong, 22 anarkali with a dupatta. Each in the outfit colour, with gold and hand-work drawn in. */
function couture(f: Fig, robe: string, hem: number, sit: boolean): string {
  const c = CLOTH[f.outC];
  const lap = 'M40 224Q100 196 160 224Q166 240 150 242H50Q34 240 40 224Z';
  const gold = '#f2c14e', goldD = '#a8740f', goldL = '#fff2b8';
  const g = (d: string, w: number) => `<path d="${d}" stroke="${goldD}" stroke-width="${w + 1}" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(.5 1)"/><path d="${d}" stroke="${gold}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const gem = (x: number, y: number, r: number, col: string) => `<circle cx="${x}" cy="${y + .8}" r="${r + 1}" fill="${goldD}"/><circle cx="${x}" cy="${y}" r="${r + 1}" fill="${gold}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/><circle cx="${x - r * .35}" cy="${y - r * .35}" r="${r * .35}" fill="#fff" opacity=".85"/>`;
  let s = '';
  switch (f.outfit) {
    case 17: {
      // Kaftan: a sfifa braid down the front with knotted buttons, a gold neckline, a wide mdamma belt with a jewelled
      // buckle, and a scalloped gold hem.
      if (sit) s += S(lap, c[0], c[1]);
      s += S(robe, c[0], c[1], -8, -4) + folds(robe, c[1], hem);
      s += g(`M100 160V${hem - 4}`, 4) + `<path d="M100 160V${hem - 4}" stroke="${goldL}" stroke-width="1.2" stroke-dasharray="2 2.4" opacity=".9"/>`;
      for (let y = 164; y < 194; y += 6) s += `<circle cx="100" cy="${y}" r="2.2" fill="${goldD}"/><circle cx="99.5" cy="${y - .5}" r="1.4" fill="${goldL}"/>`;
      s += g('M80 148Q100 170 120 148', 4.5);
      s += [[86, 156], [114, 156]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="${goldL}"/>`).join('');
      const belt = 'M46 196Q100 188 154 196L154 210Q100 202 46 210Z';
      s += clipped(robe, `<path d="${belt}" fill="${goldD}" transform="translate(0 1.2)"/><path d="${belt}" fill="${gold}"/>`
        + Array.from({ length: 12 }, (_, i) => { const x = 50 + i * 9; return `<path d="M${x} ${199 - Math.sin(((x - 46) / 108) * Math.PI) * 4}l3 3.6l-3 3.6l-3 -3.6z" fill="${goldD}" opacity=".7"/>`; }).join('')
        + `<path d="M46 197Q100 189 154 197" stroke="${goldL}" stroke-width="1" fill="none" opacity=".8"/>`);
      s += `<ellipse cx="100" cy="196" rx="11" ry="9" fill="${goldD}"/><ellipse cx="100" cy="195" rx="10" ry="8" fill="${gold}"/>` + gem(100, 195, 4.2, '#2fb38c')
        + [[-7, -4], [7, -4], [-7, 5], [7, 5]].map(([dx, dy]) => `<circle cx="${100 + dx}" cy="${195 + dy}" r="1.3" fill="#d94a6a"/>`).join('');
      const band = `M44 ${hem - 12}Q100 ${hem - 4} 156 ${hem - 12}L158 ${hem + 4}Q100 ${hem + 12} 42 ${hem + 4}Z`;
      s += clipped(robe, `<path d="${band}" fill="${goldD}"/><path d="${band}" fill="${gold}" transform="translate(0 -1)"/>`
        + Array.from({ length: 14 }, (_, i) => { const x = 46 + i * 8.4, y = hem - 9 + Math.sin(((x - 44) / 112) * Math.PI) * 4; return `<path d="M${x.toFixed(1)} ${y.toFixed(1)}a4 4 0 0 0 8 0" stroke="${goldD}" stroke-width="1.4" fill="none"/>`; }).join(''));
      return s;
    }
    case 18: {
      // Palestinian thobe: black (or cream on a light colour) with a cross-stitched chest panel (qabbeh), stitched
      // side panels and a stitched hem, in red with touches of green and gold.
      const light = f.outC <= 2;
      const base: Pair = light ? ['#f6efe0', '#d6c9ad'] : ['#26262e', '#121218'];
      const red = '#d0283e', red2 = '#8e1426', green = '#2f9a64';
      if (sit) s += S(lap, base[0], base[1]);
      s += S(robe, base[0], base[1], -8, -4) + folds(robe, base[1], hem);
      const x = (cx: number, cy: number, col: string, k = 1.9) => `<path d="M${cx - k} ${cy - k}L${cx + k} ${cy + k}M${cx + k} ${cy - k}L${cx - k} ${cy + k}" stroke="${col}" stroke-width="1.3" stroke-linecap="round"/>`;
      // Chest panel: a framed square of diamonds with an eight-pointed star in the middle.
      s += `<rect x="79" y="156" width="42" height="38" rx="2" fill="${red2}" opacity=".35"/><rect x="79" y="156" width="42" height="38" rx="2" fill="none" stroke="${red}" stroke-width="2"/>`;
      for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) {
        const cx = 84 + i * 8, cy = 161 + j * 9.3, d = Math.abs(i - 2) + Math.abs(j - 1.5);
        s += x(cx, cy, d < 1.2 ? gold : d < 2.6 ? red : green, d < 1.2 ? 2.2 : 1.8);
      }
      s += `<path d="${star4(100, 175, 6)}" fill="${gold}" opacity=".9"/>`;
      // Side panels (two stitched columns) and the hem.
      for (const sx of [60, 140]) for (let y = 204; y < hem - 12; y += 7) s += x(sx, y, (y / 7) % 2 ? red : green, 2.1) + x(sx, y + 3.5, red, 1.2);
      for (let i = 0; i < 15; i++) { const cx = 48 + i * 7.4; s += x(cx, hem - 6 + Math.sin(((cx - 44) / 112) * Math.PI) * 4, i % 3 ? red : gold, 2.2); }
      s += `<path d="M84 150Q100 160 116 150" stroke="${red}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
      return s;
    }
    case 19: {
      // Sherwani: a fitted long coat with a gold mandarin collar, gold buttons, a woven brocade and gold edges down the
      // front opening and round the hem, over light churidar.
      if (sit) s += S(lap, c[0], c[1]);
      else s += S(`M86 ${hem - 6}H114V${hem + 4}H86Z`, '#f3ece0', '#d3c6ae', -2, -2);
      const coat = sit ? robe : `M68 149Q100 140 132 149Q150 154 152 174Q153 188 150 198Q153 ${hem - 22} 157 ${hem - 6}Q159 ${hem + 2} 149 ${hem + 2}L104 ${hem - 2}L100 206L96 ${hem - 2}L51 ${hem + 2}Q41 ${hem + 2} 43 ${hem - 6}Q47 ${hem - 22} 50 198Q47 188 48 174Q50 154 68 149Z`;
      s += S(coat, c[0], c[1], -8, -4) + folds(coat, c[1], hem);
      s += clipped(coat, `<g opacity=".28">` + Array.from({ length: 30 }, (_, i) => {
        const cx = 54 + (i % 6) * 18 + (Math.floor(i / 6) % 2) * 9, cy = 166 + Math.floor(i / 6) * 16;
        return `<path d="M${cx} ${cy - 4}q3 2 0 4q-3 2 0 4M${cx - 4} ${cy + 2}h8" stroke="${gold}" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;
      }).join('') + '</g>');
      s += g(`M100 152V206${sit ? '' : `M100 206L96 ${hem - 2}M100 206L104 ${hem - 2}`}`, 2.6);
      s += g(`M50 ${hem}Q100 ${hem + 6} 150 ${hem}`, 3);
      s += S('M82 145Q100 151 118 145L119 155Q100 161 81 155Z', gold, goldD, -1, -1.5) + `<path d="M84 150Q100 155 116 150" stroke="${goldD}" stroke-width="1" fill="none" stroke-dasharray="2 2"/>`;
      for (let y = 162; y < 204; y += 8) s += gem(100, y, 1.6, '#fff8e6');
      s += S('M118 166h10l-1 6h-8z', gold, goldD, -1, -1);
      return s;
    }
    case 20: {
      // Omani dishdasha: collarless, a round neck edged in embroidery, a stitched placket and the furakha, a perfumed
      // tassel hanging from the neck.
      const w: Pair = f.outC === 5 ? ['#f7f5ef', '#cfc6b4'] : c;
      const thread = f.outC === 0 || f.outC === 1 ? '#b8862a' : '#fff4d6';
      if (sit) s += S(lap, w[0], w[1]);
      s += S(robe, w[0], w[1], -8, -4) + folds(robe, w[1], hem);
      s += `<path d="M84 148Q100 160 116 148" stroke="${thread}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M86 152Q100 163 114 152" stroke="${thread}" stroke-width="1.2" fill="none" stroke-dasharray="1.6 2"/>`
        + `<path d="M100 156V188" stroke="${thread}" stroke-width="1.6" stroke-dasharray="2.4 2"/>`
        + Array.from({ length: 6 }, (_, i) => `<path d="M${96} ${160 + i * 5}l4 2.4l4 -2.4" stroke="${thread}" stroke-width="1.2" fill="none"/>`).join('');
      // The tassel: a cord from the neck to a crown of knots and a soft fringe.
      s += `<path d="M104 152Q107 168 105 186" stroke="${w[1]}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M104 152Q107 168 105 186" stroke="${thread}" stroke-width="1.2" fill="none" stroke-linecap="round"/>`
        + `<ellipse cx="105" cy="188" rx="3.6" ry="3" fill="${thread}"/><path d="M101.6 190Q100 200 101.4 206M103.6 191Q103 201 104 207M106 191Q106.6 201 106 207M108.4 190Q110 200 108.6 206" stroke="${thread}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
      return s;
    }
    case 21: {
      // Kebaya: a fitted lace blouse to the hip with a scalloped edge, three gold kerongsang brooches, over a batik
      // sarong in deep brown with a parang pattern.
      const sar: Pair = ['#5a3a22', '#3a2414'];
      const top = sit ? 196 : 206;
      const sr = `M46 ${top - 6}H154L157 ${hem - 6}Q159 ${hem + 2} 149 ${hem + 2}Q100 ${hem + 8} 51 ${hem + 2}Q41 ${hem + 2} 43 ${hem - 6}Z`;
      if (sit) s += S(lap, sar[0], sar[1]);
      s += S(sr, sar[0], sar[1], -4, -3) + clipped(sr, Array.from({ length: 14 }, (_, i) => {
        const x0 = 30 + i * 10;
        return `<path d="M${x0} ${hem + 6}L${x0 + 26} ${top - 8}" stroke="#d9a35a" stroke-width="3" opacity=".75"/><path d="M${x0 + 4} ${hem + 6}L${x0 + 30} ${top - 8}" stroke="#f3dcae" stroke-width="1.2" stroke-dasharray="3 3" opacity=".7"/>`;
      }).join(''));
      const blouse = `M68 149Q100 140 132 149Q150 154 152 174Q153 190 152 ${top}Q140 ${top + 8} 126 ${top + 2}Q112 ${top + 10} 100 ${top + 4}Q88 ${top + 10} 74 ${top + 2}Q60 ${top + 8} 48 ${top}Q47 190 48 174Q50 154 68 149Z`;
      s += S(blouse, c[0], c[1], -8, -4) + folds(blouse, c[1], top);
      s += clipped(blouse, `<g fill="none" stroke="#fff" stroke-width="1.2" opacity=".55">` + Array.from({ length: 14 }, (_, i) => {
        const cx = 58 + (i % 5) * 21 + (Math.floor(i / 5) % 2) * 10, cy = 166 + Math.floor(i / 5) * 14;
        return `<circle cx="${cx}" cy="${cy}" r="3.4"/>` + [0, 1, 2, 3, 4].map((k) => { const a = (k / 5) * Math.PI * 2; return `<circle cx="${(cx + Math.cos(a) * 5.4).toFixed(1)}" cy="${(cy + Math.sin(a) * 5.4).toFixed(1)}" r="1.6"/>`; }).join('');
      }).join('') + '</g>');
      s += `<path d="M48 ${top}Q60 ${top + 8} 74 ${top + 2}Q88 ${top + 10} 100 ${top + 4}Q112 ${top + 10} 126 ${top + 2}Q140 ${top + 8} 152 ${top}" stroke="#fff" stroke-width="1.6" fill="none" stroke-dasharray="1 2.4" opacity=".8"/>`;
      s += `<path d="M86 150L100 168L114 150" stroke="${c[1]}" stroke-width="3" fill="none" stroke-linejoin="round"/>`;
      s += [170, 182, 194].map((y, i) => gem(100, y, i === 0 ? 3.6 : 2.8, i === 1 ? '#d94a6a' : '#2fb38c')).join('');
      return s;
    }
    case 22: {
      // Anarkali: a fitted bodice and a full skirt in radiating pleats, a broad gold border with mirror-work, and a
      // sheer dupatta across one shoulder with a gold edge.
      if (sit) s += S(lap, c[0], c[1]);
      s += S(robe, c[0], c[1], -8, -4) + folds(robe, c[1], hem);
      s += clipped(robe, Array.from({ length: 11 }, (_, i) => { const x = 54 + i * 9.2; return `<path d="M100 192L${(x + (x - 100) * .35).toFixed(1)} ${hem + 6}" stroke="${c[1]}" stroke-width="1.6" opacity=".55"/>`; }).join(''));
      s += g('M50 190Q100 178 150 190', 3) + `<path d="M82 149Q100 166 118 149" stroke="${gold}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      s += Array.from({ length: 7 }, (_, i) => `<circle cx="${82 + i * 6}" cy="${186 - Math.sin((i / 6) * Math.PI) * 2.6}" r="1.4" fill="${goldL}"/>`).join('');
      const band = `M42 ${hem - 14}Q100 ${hem - 6} 158 ${hem - 14}L160 ${hem + 4}Q100 ${hem + 12} 40 ${hem + 4}Z`;
      s += clipped(robe, `<path d="${band}" fill="${goldD}"/><path d="${band}" fill="${gold}" transform="translate(0 -1)"/>`
        + Array.from({ length: 12 }, (_, i) => { const x = 50 + i * 9.2, y = hem - 6 + Math.sin(((x - 44) / 112) * Math.PI) * 4; return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" fill="#e9f3ff"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" fill="none" stroke="${goldD}" stroke-width="1"/>`; }).join(''));
      const dup: Pair = [f.outC === 8 ? '#f7d58a' : '#ffc2d2', '#000'];
      const dd = 'M58 152Q80 150 98 172Q120 200 152 206L156 222Q118 214 92 186Q74 166 54 164Z';
      s += `<path d="${dd}" fill="${dup[0]}" opacity=".72"/><path d="M156 222Q118 214 92 186Q74 166 54 164" stroke="${gold}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
        + Array.from({ length: 6 }, (_, i) => `<circle cx="${100 + i * 10}" cy="${190 + i * 4.4}" r="1.2" fill="${goldL}"/>`).join('');
      return s;
    }
  }
  return s;
}
/** The wardrobe's robes (8 midnight, 9 dawn, 10 Eid best, 11 white of Dhul Hijjah), for every body. */
const ROBE: Record<number, Pair> = { 8: ['#34448f', '#1b2556'], 9: ['#fffaf0', '#ead9b6'], 11: ['#ffffff', '#dcdfe6'] };
const eidCloth = (f: Fig): Pair => female(f.body) ? ['#f6a8bf', '#d0708e'] : ['#f4ead2', '#d4c39b'];
const star4 = (x: number, y: number, r: number) => `M${x} ${y - r}L${x + r * .3} ${y - r * .3}L${x + r} ${y}L${x + r * .3} ${y + r * .3}L${x} ${y + r}L${x - r * .3} ${y + r * .3}L${x - r} ${y}L${x - r * .3} ${y - r * .3}Z`;
function robeOf(f: Fig, robe: string, hem: number, sit: boolean): string {
  const c = f.outfit === 10 ? eidCloth(f) : ROBE[f.outfit];
  const lap = 'M40 224Q100 196 160 224Q166 240 150 242H50Q34 240 40 224Z';
  let s = '';
  if (f.outfit === 9) {
    // The robe of dawn (365 days, legendary): a soft sunrise behind, pearl cloth, a rose-gold sunrise at the hem.
    const gid = `fg${++uid}`;
    s += `<defs><radialGradient id="${gid}"><stop offset="0" stop-color="#fff6d6" stop-opacity=".95"/><stop offset=".45" stop-color="#ffd98a" stop-opacity=".45"/><stop offset="1" stop-color="#ffb28a" stop-opacity="0"/></radialGradient></defs>`
      + `<circle class="fg-glow" cx="100" cy="176" r="98" fill="url(#${gid})"/>`
      + [[34, 150, 5], [168, 140, 6], [24, 214, 4], [178, 206, 4.5], [52, 108, 3.5], [150, 100, 3.5]].map(([x, y, r]) => `<path class="fg-twinkle" d="${star4(x, y, r)}" fill="#fff3c4"/>`).join('');
  }
  if (sit) s += S(lap, c[0], c[1]);
  s += S(robe, c[0], c[1], -8, -4) + folds(robe, c[1], hem);
  if (f.outfit === 8) {
    // The midnight robe (100 days, epic): navy scattered with silver stars, a crescent on the chest, silver edges.
    s += `<path d="M84 151L100 172L116 151" stroke="#c9d4ff" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    for (const [x, y, r] of [[66, 190, 4], [134, 186, 3.4], [78, 214, 3], [124, 220, 4.2], [96, 200, 2.4], [112, 236, 2.6], [60, 230, 2.4], [142, 232, 2.8]]) {
      if (y > hem - 8) continue;
      s += `<path d="${star4(x, y, r)}" fill="#e8eeff"/><circle cx="${x}" cy="${y}" r="${r * 1.8}" fill="#c9d4ff" opacity=".18"/>`;
    }
    s += `<path d="M112 166a8 8 0 1 0 0 14a6.4 6.4 0 1 1 0 -14z" fill="#f2d98a"/>`;
    s += `<path d="M52 ${hem - 6}Q100 ${hem - 15} 148 ${hem - 6}" stroke="#c9d4ff" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  }
  if (f.outfit === 9) {
    const band = `M44 ${hem - 22}Q100 ${hem - 36} 156 ${hem - 22}L158 ${hem - 6}Q100 ${hem - 18} 42 ${hem - 6}Z`;
    s += S(band, '#ffb28a', '#e9806a', -2, -2) + `<path d="M46 ${hem - 12}Q100 ${hem - 25} 154 ${hem - 12}" stroke="#ffe0a8" stroke-width="3" fill="none" opacity=".9"/>`;
    s += `<path d="M82 151L100 176L118 151" stroke="#e8b24a" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
      + `<path d="M100 176V${hem - 30}" stroke="#e8b24a" stroke-width="4" stroke-linecap="round"/>`
      + `<circle cx="100" cy="186" r="7" fill="#ffd25e"/><circle cx="100" cy="186" r="3.4" fill="#fff6d0"/>`
      + Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return `<path d="M${100 + Math.cos(a) * 9} ${186 + Math.sin(a) * 9}L${100 + Math.cos(a) * 13} ${186 + Math.sin(a) * 13}" stroke="#ffd25e" stroke-width="2" stroke-linecap="round"/>`; }).join('');
    for (const [x, y] of [[64, 172], [138, 178], [128, 206], [70, 212]]) s += `<path d="${star4(x, y, 3.2)}" fill="#ffd25e" class="fg-twinkle"/>`;
  }
  if (f.outfit === 10) {
    if (female(f.body)) {
      // Eid best (epic): a rose abaya with a vine of small flowers down the front and gold at the hem.
      s += `<path d="M100 156V${hem}" stroke="#b85a78" stroke-width="2.4"/>`;
      for (let y = 166; y < hem - 10; y += 15) {
        for (const x of [91, 109]) s += [0, 1, 2, 3, 4].map((k) => { const a = (k / 5) * Math.PI * 2; return `<circle cx="${x + Math.cos(a) * 3.2}" cy="${y + Math.sin(a) * 3.2}" r="2.4" fill="#fff4f7"/>`; }).join('') + `<circle cx="${x}" cy="${y}" r="1.8" fill="#f2c14e"/>`;
      }
      s += `<path d="M52 ${hem - 6}Q100 ${hem - 15} 148 ${hem - 6}" stroke="#f2c14e" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    } else {
      // Eid best (epic): a cream thobe with a gold-embroidered collar, placket and cuffs, a small flower at the chest.
      s += `<path d="M84 150Q100 160 116 150" stroke="#c9a24a" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M100 156V196" stroke="#c9a24a" stroke-width="5" stroke-linecap="round"/>`;
      for (let y = 162; y < 196; y += 8) s += `<path d="M96 ${y}l4 3l4 -3" stroke="#fff3c4" stroke-width="1.4" fill="none"/>`;
      s += [0, 1, 2, 3, 4].map((k) => { const a = (k / 5) * Math.PI * 2; return `<circle cx="${124 + Math.cos(a) * 3.4}" cy="${170 + Math.sin(a) * 3.4}" r="2.6" fill="#f08aa8"/>`; }).join('') + '<circle cx="124" cy="170" r="2" fill="#ffe08a"/>';
    }
  }
  if (f.outfit === 11) {
    // The white of Dhul Hijjah (rare): plain white with soft folds, light gathering at the hem.
    s += `<path d="M78 160Q74 200 70 ${hem - 6}M122 160Q126 200 130 ${hem - 6}M100 156V${hem - 4}" stroke="#e3e6ee" stroke-width="3" fill="none" stroke-linecap="round"/>`
      + `<ellipse cx="100" cy="${hem}" rx="60" ry="6" fill="#fff8de" opacity=".45" class="fg-glow"/>`;
  }
  return s + shine('M58 168Q60 156 72 152', 4, f.outfit === 9 || f.outfit === 11 ? 0.5 : 0.22);
}

/** The sleeve colour: the outfit's, the champion's (white thobe / black abaya) or the robe of light's emerald. */
function sleeve(f: Fig): Pair {
  if (SUIT) return SUIT === 'paper' ? [PAPER.red, PAPER.redSh] : SUIT === 'storm' ? [IRON.b, IRON.sh] : SLEEVE_G;
  if (f.outfit === 7) return ['#16a37a', '#0a5a43'];
  if (f.outfit === 23) return ['#c02d44', '#6e1424'];
  if (f.outfit === 24) return ['#3b2b96', '#170f4a'];
  if (f.outfit === 25) return ['#2b3a8f', '#18225c'];
  if (f.outfit === 26) return ['#22205a', '#100e30'];
  if (f.outfit === 27) return female(f.body) ? ['#fbf7ee', '#e3d9c4'] : ['#ffffff', '#dfe4ec'];
  if (f.outfit === 28) return ['#fffdf7', '#e6ddca'];
  if (f.outfit === 29) return ['#2c3f8a', '#18234f'];
  if (f.outfit === 30) return ['#5b2350', '#33102d'];
  if (DV_CLOTH[f.outfit]) return DV_CLOTH[f.outfit];
  if (f.outfit === 18) return f.outC <= 2 ? ['#f6efe0', '#d6c9ad'] : ['#26262e', '#121218'];
  if (f.outfit === 20 && f.outC === 5) return CLOTH[0];
  if (f.outfit === 10) return eidCloth(f);
  if (ROBE[f.outfit]) return ROBE[f.outfit];
  return f.outfit === 6 && !female(f.body) ? CLOTH[0] : f.outfit === 6 ? ['#2a2d38', '#15171e'] : CLOTH[f.outC];
}

/** Draws a watch on the first hand drawn (the left one), at the wrist: above the hand, or below it for a raised arm. */
function withWatch(f: Fig, hand: (x: number, y: number) => string, dir = -1) {
  let first = f.acc === 1;
  return (x: number, y: number) => {
    if (ITEM_ONLY) return '';
    const s = hand(x, y);
    if (!first) return s;
    first = false;
    const wy = y + dir * 11;
    return s + `<rect x="${x - 8}" y="${wy - 3.4}" width="16" height="6.8" rx="3.4" fill="#2a2d38"/><circle cx="${x}" cy="${wy}" r="4.6" fill="#c4860f"/><circle cx="${x}" cy="${wy}" r="3.2" fill="#fff8e6"/><path d="M${x} ${wy}v-2.2M${x} ${wy}h1.8" stroke="#2a2d38" stroke-width=".9" stroke-linecap="round"/>`;
  };
}

function holds(f: Fig): string {
  const k = sleeve(f);
  const sk = SKIN[f.skin];
  const hand = withWatch(f, (x: number, y: number) => mitten(x, y, sk));
  const sit = f.pose === 1;
  let s = '';
  switch (f.hold) {
    case 0:
      return sit ? arm(68, 160, 64, 204, k) + arm(132, 160, 136, 204, k) + hand(62, 208) + hand(138, 208)
        : arm(66, 160, 58, 210, k) + arm(134, 160, 142, 210, k) + hand(57, 214) + hand(143, 214);
    case 1:
      s += arm(70, 160, 76, 204, k) + arm(130, 160, 126, 196, k);
      for (let i = 0; i < 15; i++) {
        const a = -Math.PI / 2 + (i / 15) * Math.PI * 2;
        const x = 126 + Math.cos(a) * 12, y = 220 + Math.sin(a) * 18;
        s += `<circle cx="${x + 1}" cy="${y + 1}" r="4" fill="#3b1f6e"/><circle cx="${x}" cy="${y}" r="4" fill="#8e57e0"/><circle cx="${x - 1.2}" cy="${y - 1.2}" r="1.4" fill="#e3d2ff"/>`;
      }
      return s + '<path d="M126 238v12M122 250h8" stroke="#e0a526" stroke-width="4" stroke-linecap="round"/>' + hand(76, 206) + hand(126, 200);
    case 2:
      s += arm(70, 160, 72, 196, k) + arm(130, 160, 128, 196, k);
      s += S('M62 184L100 194L138 184V214L100 224L62 214Z', '#17845c', '#0e5a3e', -2, -3) + '<path d="M67 186L100 195L133 186V210L100 219L67 210Z" fill="#fbf4df"/><path d="M100 195V219" stroke="#d8c79c" stroke-width="2.5"/>'
        + [0, 1, 2, 3].map((i) => `<path d="M72 ${192 + i * 6}L95 ${198 + i * 6}M105 ${198 + i * 6}L128 ${192 + i * 6}" stroke="#c4b285" stroke-width="2" stroke-linecap="round"/>`).join('') + '<path d="M96 186l4 -6l4 6" fill="#e0a526"/>';
      return s + hand(66, 206) + hand(134, 206);
    case 3:
      s += arm(70, 160, 76, 198, k) + arm(130, 160, 124, 198, k);
      s += '<path d="M76 236L124 204M124 236L76 204" stroke="#7a4a22" stroke-width="7" stroke-linecap="round"/><path d="M77 235L123 205M123 235L77 205" stroke="#b9773d" stroke-width="3" stroke-linecap="round"/>';
      s += S('M64 196L100 206L136 196V214L100 222L64 214Z', '#17845c', '#0e5a3e', -2, -3) + '<path d="M68 196L100 205L132 196V211L100 218L68 211Z" fill="#fbf4df"/><path d="M100 205V218" stroke="#d8c79c" stroke-width="2"/>';
      return s + hand(76, 202) + hand(124, 202);
    case 4: {
      s += arm(68, 160, 78, 184, k) + arm(132, 160, 122, 184, k);
      const palm = (x: number, m: number) => S(`M${x - 12 * m} 178Q${x - 14 * m} 194 ${x} 196Q${x + 8 * m} 194 ${x + 8 * m} 186L${x + 10 * m} 170Q${x + 2 * m} 168 ${x - 2 * m} 176Z`, sk[0], sk[1], -2 * m, -3);
      return s + palm(84, 1) + palm(116, -1) + '<path d="M88 172q12 -14 24 0" stroke="#ffe7a3" stroke-width="2" fill="none" opacity=".6" class="fg-glow"/>';
    }
    case 6: {
      // The golden lantern (a weekly prize): pierced gold with a star, a bright flame, a wide glow.
      s += arm(70, 160, 74, 204, k) + arm(130, 160, 140, 192, k);
      s += '<circle cx="142" cy="222" r="38" fill="#ffd36b" opacity=".22" class="fg-glow"/><circle cx="142" cy="222" r="22" fill="#fff0b0" opacity=".25" class="fg-glow"/>';
      s += '<path d="M142 192v12" stroke="#8a5a1c" stroke-width="3"/><circle cx="142" cy="190" r="4" fill="none" stroke="#c48a1c" stroke-width="2.6"/>';
      s += S('M128 204h28l-5 8h-18z', '#ffd25e', '#c4860f', -1, -1) + S('M130 212Q142 206 154 212L152 240H132Z', '#ffcf55', '#c98a12', -2, -2)
        + '<path d="M135 216Q142 212 149 216L147.5 236H136.5Z" fill="#fff6d0"/><path d="M142 219q6 7 0 14q-6 -7 0 -14z" fill="#ff9d2e"/><path d="M142 224q3 4 0 8q-3 -4 0 -8z" fill="#fff3c4"/>'
        + '<path d="M142 213l1.4 3 3 .4-2.2 2 .6 3-2.8-1.5-2.8 1.5.6-3-2.2-2 3-.4z" fill="#fff3c4" opacity=".9"/>'
        + S('M128 240h28l-4 7h-20z', '#ffd25e', '#c4860f', -1, -1);
      return s + hand(74, 206) + hand(142, 196);
    }
    case 7: {
      // A jar of light (a weekly prize): a glass jar held in both hands, small lights drifting inside.
      s += arm(70, 160, 80, 200, k) + arm(130, 160, 120, 200, k);
      s += '<circle cx="100" cy="214" r="34" fill="#bdf7e6" opacity=".2" class="fg-glow"/>';
      s += S('M84 196Q84 188 92 188H108Q116 188 116 196V232Q116 240 108 240H92Q84 240 84 232Z', '#dff8f2', '#a9dccf', -2, -2)
        + '<path d="M86 198Q86 191 93 191H107Q114 191 114 198V231Q114 238 107 238H93Q86 238 86 231Z" fill="#163a35" opacity=".85"/>'
        + S('M88 180H112V190H88Z', '#c98b5b', '#8a5a2c', -1, -1);
      for (const [x, y, r] of [[95, 205, 3], [106, 214, 3.6], [97, 226, 2.6], [108, 230, 2.2], [102, 199, 2]]) {
        s += `<circle cx="${x}" cy="${y}" r="${r * 2.2}" fill="#ffe7a3" opacity=".25"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff3c4" class="fg-glow"/>`;
      }
      return s + shine('M89 200V228', 3, .45) + hand(80, 204) + hand(120, 204);
    }
    case 8: {
      // A crescent balloon (7 days, cute): a puffy golden moon with a little star, on a string from a raised hand.
      s += arm(70, 160, 74, 204, k) + arm(130, 160, 150, 128, k);
      s += '<path d="M152 122Q160 96 166 70" stroke="#e8e2d0" stroke-width="1.6" fill="none"/>';
      const moon = 'M176 26a26 26 0 1 0 6 46a20 20 0 1 1 -6 -46z';
      s += `<path d="${moon}" fill="#c98a12" transform="translate(1.5 2.5)"/>` + S(moon, '#ffd25e', '#e9a51e', -3, -3)
        + shine('M152 44Q154 34 162 30', 3.4, .6) + `<path d="${star4(184, 44, 6)}" fill="#fff3c4"/>`
        + '<ellipse cx="160" cy="58" rx="4" ry="2.6" fill="#ff9aa8" opacity=".5"/>';
      return s + hand(74, 206) + hand(152, 122);
    }
    case 9: {
      // A Ramadan fanous (rare): a pierced brass lantern with red, green, blue and gold glass, a warm light inside.
      s += arm(70, 160, 74, 204, k) + arm(130, 160, 140, 192, k);
      s += '<circle cx="142" cy="224" r="36" fill="#ffcf7a" opacity=".22" class="fg-glow"/><path d="M142 190v12" stroke="#7a4a1c" stroke-width="3"/><circle cx="142" cy="188" r="3.6" fill="none" stroke="#b9862c" stroke-width="2.4"/>';
      s += S('M132 202h20l6 9h-32z', '#e0a33a', '#9c6a1a', -1, -1);
      const panes: [string, string][] = [['#ff5d6c', '#c22a3e'], ['#3cc98a', '#1d8a5a'], ['#4aa8ff', '#2366c4'], ['#ffd25e', '#d39a26']];
      panes.forEach(([a, b], i) => { const x = 128 + i * 7.2; s += S(`M${x} 212h7.2v22h-7.2z`, a, b, -1, -1); });
      s += '<rect x="134" y="216" width="16" height="15" rx="3" fill="#fff3c4" opacity=".8"/><path d="M142 218q4 5 0 10q-4 -5 0 -10z" fill="#ff9d2e"/>';
      s += '<path d="M128 212v22M135.2 212v22M142.4 212v22M149.6 212v22M156.8 212v22M126 212h32M126 234h32" stroke="#b9862c" stroke-width="1.6"/>';
      s += S('M126 234h32l-5 8h-22z', '#e0a33a', '#9c6a1a', -1, -1) + S('M136 242h12l-2 5h-8z', '#e0a33a', '#9c6a1a', -1, -1);
      return s + hand(74, 206) + hand(142, 196);
    }
    case 10: {
      // The Musaharati's suhoor drum (epic, Ramadan): a red and gold baza on a strap at the hip, a stick raised to beat it.
      s += arm(70, 160, 66, 202, k) + arm(130, 160, 146, 176, k);
      s += '<path d="M54 202Q62 172 80 158" stroke="#6a3c1a" stroke-width="3.4" fill="none" stroke-linecap="round"/>';
      s += S('M44 206h44v20q-22 11 -44 0z', '#d0453c', '#8f2420', -2, -2)
        + '<path d="M46 214l6 6l6 -6l6 6l6 -6l6 6l6 -6l6 6" stroke="#ffd25e" stroke-width="2" fill="none" stroke-linejoin="round"/>'
        + S('M44 206a22 7 0 1 0 44 0a22 7 0 1 0 -44 0z', '#f6e7c6', '#cdb68a', -1, -1)
        + '<path d="M44 206a22 7 0 0 0 44 0" stroke="#b9862c" stroke-width="2" fill="none"/>' + shine('M50 214v8', 2.4, .35);
      s += '<path d="M146 176L96 200" stroke="#5a3214" stroke-width="5" stroke-linecap="round"/><path d="M146 176L97 199.5" stroke="#9a6a3a" stroke-width="2" stroke-linecap="round"/>'
        + S(circ(96, 200, 4.6), '#f6e7c6', '#cdb68a', -1, -1);
      return s + hand(66, 204) + hand(146, 176);
    }
    case 11: {
      // Iftar dates (cute, Ramadan): a brass plate of dates held out in both hands, a glass of water on it.
      s += arm(70, 160, 72, 200, k) + arm(130, 160, 128, 200, k);
      s += S('M64 204a36 10 0 1 0 72 0a36 10 0 1 0 -72 0z', '#e8b04a', '#a8731e', -2, -2) + '<path d="M70 203a30 7 0 0 0 60 0" stroke="#fff3c4" stroke-width="1.6" fill="none" opacity=".55"/>';
      for (const [x, y, a] of [[80, 199, -20], [90, 196, 15], [100, 200, -8], [88, 203, 30], [76, 205, 10], [98, 206, -25]] as [number, number, number][]) {
        s += `<g transform="rotate(${a} ${x} ${y})"><ellipse cx="${x}" cy="${y + 1}" rx="7" ry="4.2" fill="#3a1608"/><ellipse cx="${x}" cy="${y}" rx="7" ry="4.2" fill="#7a3414"/><ellipse cx="${x - 2}" cy="${y - 1.4}" rx="3" ry="1.2" fill="#c06a3a" opacity=".7"/></g>`;
      }
      s += S('M112 178h16l-2 24h-12z', '#dff4ff', '#a8cfe0', -1, -1) + '<path d="M114.5 186h11l-1.3 14h-8.4z" fill="#7cc6ec" opacity=".55"/>' + shine('M115 181v17', 1.8, .7);
      return s + hand(68, 206) + hand(132, 206);
    }
    case 12: {
      // A mabkhara (incense burner): carved dark wood banded in brass, a pierced dome, two soft ribbons of smoke.
      s += arm(70, 160, 74, 202, k) + arm(130, 160, 126, 202, k);
      s += '<g class="fg-glow" fill="none" stroke="#dcd6e8" stroke-linecap="round" opacity=".7"><path d="M98 182Q90 172 98 162Q106 152 98 142" stroke-width="3"/><path d="M104 180Q112 170 104 160Q98 152 106 146" stroke-width="2.2"/></g>';
      s += S('M90 184Q100 176 110 184L112 192H88Z', '#d9a63a', '#93661a', -1, -1)
        + `<path d="M93 186l2 4M100 182v6M107 186l-2 4" stroke="#6a4512" stroke-width="1.2"/><circle cx="100" cy="179" r="2.4" fill="#f2c14e"/>`;
      s += S('M84 192H116L112 214H88Z', '#5a3220', '#341a0e', -2, -2)
        + '<path d="M84 192H116M86 202H114M88 212H112" stroke="#e0aa3e" stroke-width="2.2"/>'
        + '<path d="M95 196l5 4l5 -4M95 208l5 -4l5 4" stroke="#f2c14e" stroke-width="1.2" fill="none"/><circle cx="100" cy="206" r="2" fill="#d94a6a"/>';
      s += S('M92 214H108L112 226H88Z', '#5a3220', '#341a0e', -1.5, -1.5) + '<path d="M88 226H112" stroke="#e0aa3e" stroke-width="2.4" stroke-linecap="round"/>';
      return s + hand(80, 204) + hand(120, 204);
    }
    case 13: {
      // A dallah: a brass Arabic coffee pot with its crescent spout and pointed lid, held by the handle; a small finjan
      // cup in the other hand.
      s += arm(70, 160, 72, 200, k) + arm(130, 160, 140, 188, k);
      s += S('M134 196Q128 206 130 216Q132 228 142 230Q154 228 156 216Q158 206 150 196Z', '#e8b04a', '#a8731e', -2, -2)
        + S('M136 196Q142 190 148 196Z', '#e8b04a', '#a8731e', -1, -1) + S('M138 192L142 172L146 192Z', '#f2c14e', '#a8731e', -1, -1)
        + S('M131 212Q118 206 114 196Q120 198 124 196Q126 204 132 206Z', '#e8b04a', '#a8731e', -1, -1)
        + '<path d="M156 204Q166 206 162 220" stroke="#a8731e" stroke-width="3" fill="none" stroke-linecap="round"/>'
        + '<path d="M133 216Q143 222 155 216" stroke="#fff3c4" stroke-width="1.4" fill="none" opacity=".7"/><path d="M134 206H152" stroke="#a8731e" stroke-width="1.6"/><circle cx="142" cy="171" r="2" fill="#f2c14e"/>';
      s += S('M62 204H78L76 214Q70 217 64 214Z', '#fbf4df', '#d8c79c', -1, -1) + '<path d="M62 204H78" stroke="#3dbfa0" stroke-width="2"/><ellipse cx="70" cy="205" rx="6" ry="1.4" fill="#c99a5c"/>';
      return s + hand(70, 214) + hand(160, 206);
    }
    case 14: {
      // Moroccan tea: a silver teapot with a curved spout and a pointed lid in one hand, a gilded tea glass with mint
      // in the other.
      s += arm(70, 160, 72, 200, k) + arm(130, 160, 136, 194, k);
      s += S('M126 210Q124 222 132 228H152Q160 222 158 210Q156 200 142 200Q128 200 126 210Z', '#d9dde4', '#8e96a4', -2, -2)
        + S('M132 200Q142 186 152 200Z', '#e6e9ee', '#8e96a4', -1, -1) + `<path d="${star4(142, 186, 3.6)}" fill="#e6e9ee"/>`
        + '<path d="M128 214Q114 210 112 198" stroke="#8e96a4" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M128 213Q115 209 113 199" stroke="#e6e9ee" stroke-width="2.4" fill="none" stroke-linecap="round"/>'
        + '<path d="M128 214Q140 220 156 214M130 222H154" stroke="#f2c14e" stroke-width="1.4" fill="none"/><path d="M128 230H156" stroke="#8e96a4" stroke-width="3" stroke-linecap="round"/>';
      s += S('M62 196H80L78 216H64Z', '#e9f6ff', '#a8cfe0', -1, -1) + '<path d="M63 202H79L77.6 214H64.4Z" fill="#c58a2a" opacity=".55"/>'
        + '<path d="M62 196H80M63.4 208H78.6" stroke="#f2c14e" stroke-width="1.6"/><path d="M74 196q4 -6 8 -4q-2 4 -8 4z" fill="#3fae5a"/><path d="M71 196q-1 -6 3 -8q1 4 -3 8z" fill="#2f9a4a"/>';
      return s + hand(70, 214) + hand(138, 196);
    }
    case 15: {
      // A bouquet of roses and jasmine wrapped in paper with a satin bow, held in both hands.
      s += arm(70, 160, 78, 204, k) + arm(130, 160, 122, 204, k);
      s += S('M86 196L100 236L114 196Z', '#f4e6d4', '#d4bea2', -1.5, -1.5) + '<path d="M90 196L100 230L110 196" stroke="#fff" stroke-width="1" fill="none" opacity=".6"/>';
      for (const [x, y] of [[84, 186], [116, 186], [92, 174], [108, 174], [100, 166], [76, 178], [124, 178]] as [number, number][]) s += `<path d="M${x} ${y}q-8 -6 -2 -12q6 4 2 12z" fill="#3a9a5a"/>`;
      const rose = (x: number, y: number, a: string, b: string) => S(circ(x, y, 7), a, b, -1.5, -1.5) + `<path d="M${x - 3} ${y}q3 -4 6 0q-3 4 -6 0M${x - 4.4} ${y + 2}q4.4 4 8.8 0" stroke="${b}" stroke-width="1.3" fill="none"/>`;
      s += rose(88, 190, '#e8526a', '#a82a40') + rose(112, 190, '#f08aa0', '#c2506a') + rose(100, 182, '#d93a54', '#9a1a32') + rose(94, 172, '#fff1f4', '#e0b8c2') + rose(108, 170, '#e8526a', '#a82a40');
      for (const [x, y] of [[80, 186], [120, 184], [100, 162], [86, 176], [116, 176]] as [number, number][]) s += [0, 1, 2, 3, 4].map((i) => { const t = (i / 5) * Math.PI * 2; return `<circle cx="${(x + Math.cos(t) * 2.4).toFixed(1)}" cy="${(y + Math.sin(t) * 2.4).toFixed(1)}" r="1.7" fill="#fffdf6"/>`; }).join('') + `<circle cx="${x}" cy="${y}" r="1.1" fill="#f2c14e"/>`;
      s += S('M90 212q10 6 20 0q-4 6 -10 6q-6 0 -10 -6z', '#b23a5a', '#7a1a36', -1, -1) + '<path d="M100 216l-8 12M100 216l8 12" stroke="#b23a5a" stroke-width="3" stroke-linecap="round"/>';
      return s + hand(84, 206) + hand(116, 206);
    }
    case 16: {
      // An Eid gift (Eidiya): a box in emerald with a gold ribbon and bow, a little star tag.
      s += arm(70, 160, 72, 200, k) + arm(130, 160, 128, 200, k);
      s += S('M74 190H126V226H74Z', '#1f9a74', '#126046', -2, -2) + S('M70 182H130V194H70Z', '#25b088', '#126046', -1.5, -1.5)
        + '<path d="M100 182V226M70 188H130" stroke="#f2c14e" stroke-width="6"/><path d="M100 182V226" stroke="#fff2b8" stroke-width="1.6" opacity=".8"/>'
        + S('M100 182Q86 166 82 176Q82 184 100 182Z', '#f2c14e', '#a8740f', -1, -1) + S('M100 182Q114 166 118 176Q118 184 100 182Z', '#f2c14e', '#a8740f', -1, -1)
        + `<circle cx="100" cy="182" r="3.4" fill="#a8740f"/><circle cx="99.4" cy="181.4" r="2.4" fill="#f2c14e"/>`
        + Array.from({ length: 8 }, (_, i) => `<path d="${star4(80 + (i % 4) * 13 + (i > 3 ? 6 : 0), 202 + (i > 3 ? 14 : 0), 2.6)}" fill="#fff2b8" opacity=".75"/>`).join('')
        + '<path d="M118 194L124 204" stroke="#f2c14e" stroke-width="1.2"/>' + `<path d="${star4(126, 208, 5)}" fill="#fff2b8" stroke="#a8740f" stroke-width=".8"/>`;
      return s + hand(68, 210) + hand(132, 210);
    }
    case 17: {
      // A mrash (rosewater sprinkler): a slender silver bottle with a long neck, engraved, a few drops in the air.
      s += arm(70, 160, 74, 204, k) + arm(130, 160, 136, 196, k);
      s += S('M130 206Q124 214 128 226Q132 234 140 234Q148 234 152 226Q156 214 150 206Z', '#dfe3ea', '#8e96a4', -2, -2)
        + S('M137 206L138 174H142L143 206Z', '#e6e9ee', '#8e96a4', -1, -1) + S('M136 172Q140 162 144 172Z', '#f2c14e', '#a8740f', -1, -1)
        + '<path d="M130 216Q140 222 150 216M132 224Q140 228 148 224" stroke="#a8740f" stroke-width="1.2" fill="none"/><path d="M137 186H143M137 196H143" stroke="#a8740f" stroke-width="1.2"/>'
        + `<path d="M140 210l3 4l-3 4l-3 -4z" fill="#d94a6a"/>`
        + [[146, 160], [152, 152], [138, 152], [158, 162]].map(([x, y]) => `<path d="M${x} ${y - 3}q2.4 3 0 5q-2.4 -2 0 -5z" fill="#ffd2dc"/>`).join('');
      return s + hand(74, 206) + hand(138, 200);
    }
    case 18:
      s += arm(70, 160, 74, 204, k) + arm(130, 160, 140, 182, k);
      return s + mishkat() + hand(74, 206) + hand(142, 186);
    case 20: {
      // Suhoor water (cute, Ramadan): a clear glass of cool water held up before Fajr, a drop of cold running down it.
      s += arm(70, 160, 74, 204, k) + arm(130, 160, 136, 200, k);
      s += '<ellipse cx="137" cy="203" rx="10" ry="2.4" fill="#000" opacity=".08"/>';
      s += S('M127 174h20l-2.6 29h-14.8z', '#eef8ff', '#b9d9ea', -1, -1)
        + '<path d="M129.8 183h14.4l-1.9 18.4h-10.6z" fill="#69bdf0" opacity=".62"/><path d="M129.8 183h14.4" stroke="#d8f1ff" stroke-width="1.6"/>'
        + '<path d="M131 177v22" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".8"/>'
        + '<path d="M143.6 188q1.6 2.6 0 4q-1.6 -1.4 0 -4z" fill="#fff" opacity=".9"/>';
      return s + hand(74, 206) + hand(137, 205);
    }
    case 21: {
      // Rajab (Devoted): a carved Zanzibar chest, dark wood with brass studs and corner plates, a carved rosette.
      s += arm(70, 160, 72, 200, k) + arm(130, 160, 128, 200, k);
      s += S('M72 194H128V226H72Z', '#8a5230', '#4f2a14', -2, -2) + S('M70 184Q100 172 130 184V196H70Z', '#9c6038', '#4f2a14', -1.5, -1.5)
        + '<path d="M72 196H128" stroke="#3a1c0c" stroke-width="1.6"/><path d="M78 200H122V220H78Z" fill="none" stroke="#5e3218" stroke-width="1.4"/>'
        + `<path d="${khatam(100, 210, 7, 3.6)}" fill="#6b3a1c"/><circle cx="100" cy="210" r="2.4" fill="#e2b955"/>`
        + [[72, 194], [128, 194], [72, 226], [128, 226]].map(([x, y]) => `<path d="M${x - 1} ${y - 5}h${x < 100 ? 7 : -7}M${x} ${y - 6}v${y < 210 ? 8 : -8}" stroke="#d6a640" stroke-width="3.4" transform="translate(${x < 100 ? 1 : -1} ${y < 210 ? 2 : 2})"/>`).join('')
        + [80, 88, 96, 104, 112, 120].map((x) => `<circle cx="${x}" cy="189" r="1.5" fill="#f2cf72"/>`).join('')
        + '<path d="M96 194h8v6h-8z" fill="#d6a640"/><circle cx="100" cy="197" r="1.2" fill="#4f2a14"/>';
      return s + hand(68, 210) + hand(132, 210);
    }
    case 22: {
      // Sha'ban (Devoted): a notebook of Ramadan goals held open, a crescent on one page and ticked boxes on the other.
      s += arm(70, 160, 72, 196, k) + arm(130, 160, 128, 196, k);
      s += S('M62 184L100 192L138 184V216L100 224L62 216Z', '#c06a3a', '#7a3a18', -2, -3) + '<path d="M66 186L100 193L134 186V212L100 219L66 212Z" fill="#fffaf0"/><path d="M100 193V219" stroke="#e3d6bd" stroke-width="2"/>'
        + `<path d="${crescentAt(82, 202, 7)}" fill="#e0a526"/><path d="${star4(90, 197, 2.2)}" fill="#e0a526"/>`
        + [0, 1, 2].map((i) => `<rect x="105" y="${195 + i * 7}" width="4.6" height="4.6" rx="1" fill="none" stroke="#8a7a5a" stroke-width=".9"/><path d="M112 ${197.6 + i * 7}H128" stroke="#cdbf9e" stroke-width="1.6" stroke-linecap="round"/>`
          + (i < 2 ? `<path d="M105.6 ${197 + i * 7}l1.6 1.8l3 -3.4" stroke="#2f9a5e" stroke-width="1.4" fill="none" stroke-linecap="round"/>` : '')).join('');
      return s + hand(68, 210) + hand(132, 210);
    }
    case 23: {
      // Ramadan (Devoted): prayer beads of olive wood, 33, with a green silk tassel.
      s += arm(70, 160, 76, 204, k) + arm(130, 160, 126, 196, k);
      for (let i = 0; i < 17; i++) {
        const a = -Math.PI / 2 + (i / 17) * Math.PI * 2;
        const x = 126 + Math.cos(a) * 12, y = 220 + Math.sin(a) * 18;
        s += `<circle cx="${x + 1}" cy="${y + 1}" r="3.6" fill="#5a3a1c"/><circle cx="${x}" cy="${y}" r="3.6" fill="${i % 2 ? '#b98a52' : '#a87a44'}"/><path d="M${n2(x - 2)} ${n2(y)}q2 -1.6 4 0" stroke="#7a5530" stroke-width=".6" fill="none"/><circle cx="${x - 1.2}" cy="${y - 1.2}" r="1.1" fill="#efd8a8"/>`;
      }
      return s + '<path d="M126 238v8" stroke="#b98a52" stroke-width="4" stroke-linecap="round"/><path d="M123 246q3 -2 6 0l1.6 10h-9.2z" fill="#3f7a4a"/><path d="M124.6 249v7M127.4 249v7" stroke="#2a5a34" stroke-width=".8"/>' + hand(76, 206) + hand(126, 200);
    }
    case 24: {
      // Shawwal (Devoted): a brass tray of ma'amoul, the domed Eid biscuits, dusted with sugar.
      s += arm(70, 160, 72, 200, k) + arm(130, 160, 128, 200, k);
      s += S('M62 204a38 10 0 1 0 76 0a38 10 0 1 0 -76 0z', '#e8b04a', '#a8731e', -2, -2) + '<path d="M68 203a32 7 0 0 0 64 0" stroke="#fff3c4" stroke-width="1.6" fill="none" opacity=".55"/>';
      for (const [x, y] of [[80, 198], [96, 196], [112, 198], [124, 202], [88, 204], [106, 205]] as [number, number][]) {
        s += `<path d="M${x - 7} ${y + 2}Q${x - 7} ${y - 8} ${x} ${y - 8}Q${x + 7} ${y - 8} ${x + 7} ${y + 2}Z" fill="#a8732e"/><path d="M${x - 6} ${y + 1}Q${x - 6} ${y - 7} ${x} ${y - 7}Q${x + 6} ${y - 7} ${x + 6} ${y + 1}Z" fill="#e2b77a"/>`
          + `<path d="M${x - 3} ${y - 5}l6 5M${x + 3} ${y - 5}l-6 5M${x} ${y - 7}v7" stroke="#b9853f" stroke-width=".9"/><circle cx="${x - 2}" cy="${y - 4}" r=".9" fill="#fff"/><circle cx="${x + 2.4}" cy="${y - 2}" r=".8" fill="#fff"/>`;
      }
      return s + hand(68, 206) + hand(132, 206);
    }
    case 25:
    case 27: {
      // Dhul Qa'dah (Devoted): a clay jabana coffee pot. Muharram (Devoted): a lidded clay water jug for the fast.
      s += arm(70, 160, 74, 204, k) + arm(130, 160, 140, 196, k);
      if (f.hold === 25) {
        s += S('M128 222Q124 206 136 202V194H144V202Q156 206 152 222Q148 234 140 234Q132 234 128 222Z', '#a8552e', '#6e3016', -2, -2)
          + S('M136 194L134 186H146L144 194Z', '#c06a3a', '#6e3016', -1, -1) + '<path d="M128 212Q116 206 114 196" stroke="#a8552e" stroke-width="3.4" fill="none" stroke-linecap="round"/>'
          + '<path d="M130 216Q140 220 150 216" stroke="#f2d2a0" stroke-width="1.4" fill="none"/>' + `<path d="M118 190q-3 -5 0 -9M122 188q-3 -5 0 -9" stroke="#fff" stroke-width="1.2" fill="none" opacity=".5"/>`;
      } else {
        s += S('M128 206Q124 220 130 230Q134 236 140 236Q146 236 150 230Q156 220 152 206Q148 200 140 200Q132 200 128 206Z', '#d48a4e', '#8f5428', -2, -2)
          + S('M132 200H148V196Q140 190 132 196Z', '#b06a34', '#6e3c18', -1, -1) + '<circle cx="140" cy="191" r="2.4" fill="#6e3c18"/>'
          + '<path d="M152 208Q162 212 154 224" stroke="#b06a34" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M130 214Q140 218 150 214M130 220Q140 224 150 220" stroke="#f6d6ad" stroke-width="1.2" fill="none"/>';
      }
      return s + hand(74, 206) + hand(140, 198);
    }
    case 26:
    case 28: {
      // Dhul Hijjah (Devoted): a flask of Zamzam water, silver with a gold band. Safar (Devoted): a brass compass on the palm.
      s += arm(70, 160, 74, 204, k) + arm(130, 160, 136, 200, k);
      s += '<ellipse cx="137" cy="203" rx="10" ry="2.4" fill="#000" opacity=".08"/>';
      if (f.hold === 26) {
        s += S('M128 176h18v26q0 4 -4 4h-10q-4 0 -4 -4z', '#e6ebf2', '#a9b2c2', -1, -1) + S('M130 170h14v7h-14z', '#cfd6e2', '#8e97a8', -1, -1)
          + `<rect x="128" y="186" width="18" height="5" fill="${GOLD}"/><path d="M131 180v20" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".85"/><path d="M137 196q2 3 0 5q-2 -2 0 -5z" fill="#7cc6ec"/>`;
      } else {
        s += `<circle cx="137" cy="190" r="13" fill="${GOLDD}"/><circle cx="136.4" cy="189.2" r="12.4" fill="${GOLD}"/><circle cx="136.4" cy="189.2" r="9.4" fill="#fff8e6"/>`
          + `<path d="M136.4 181.4l2 7.8l-2 7.8l-2 -7.8z" fill="#c0392b"/><path d="M136.4 189.2l2 7.8h-4z" fill="#3a3d4a"/><circle cx="136.4" cy="189.2" r="1.4" fill="${GOLDD}"/>`
          + `<circle cx="137" cy="175.4" r="2.4" fill="none" stroke="${GOLD}" stroke-width="1.8"/>` + ['N', 'E', 'S', 'W'].map((_, i) => { const a = i * Math.PI / 2 - Math.PI / 2; return `<circle cx="${n2(136.4 + Math.cos(a) * 7.4)}" cy="${n2(189.2 + Math.sin(a) * 7.4)}" r=".9" fill="${GOLDD}"/>`; }).join('');
      }
      return s + hand(74, 206) + hand(137, 205);
    }
    case 29: {
      // Rabi' al-Awwal (Devoted): an Iznik vase of tulips, white with cobalt and turquoise.
      s += arm(70, 160, 84, 206, k) + arm(130, 160, 116, 206, k);
      for (const [x, a, c] of [[92, -14, '#e84a5f'], [100, 0, '#ff7a8a'], [108, 14, '#e84a5f']] as [number, number, string][]) {
        s += `<g transform="rotate(${a} 100 200)"><path d="M100 200V176" stroke="#3f8f4a" stroke-width="2.2"/><path d="M${100 - 3} 186q-6 -4 -5 -10q4 2 5 8z" fill="#5fae5a"/>`
          + `<path d="M94 176Q94 164 97 166L100 162L103 166Q106 164 106 176Q100 180 94 176Z" fill="${c}"/><path d="M100 163V177" stroke="#c03048" stroke-width=".8" opacity=".6"/></g>`;
        void x;
      }
      s += S('M88 200Q86 194 92 192H108Q114 194 112 200Q120 214 110 226H90Q80 214 88 200Z', '#fbfcff', '#c9d3e6', -2, -2)
        + '<path d="M86 210Q100 216 114 210" stroke="#2350a8" stroke-width="2.4" fill="none"/><path d="M90 218Q100 222 110 218" stroke="#2fb3b0" stroke-width="1.6" fill="none"/>'
        + `<circle cx="100" cy="204" r="3" fill="#2350a8"/><circle cx="100" cy="204" r="1.2" fill="#e84a5f"/>`;
      return s + hand(86, 210) + hand(114, 210);
    }
    case 30: {
      // Rabi' al-Akhir (Devoted): a woven rattan basket of fruit (mangosteen, rambutan, bananas).
      s += arm(70, 160, 72, 200, k) + arm(130, 160, 128, 200, k);
      s += `<path d="M76 198Q76 176 100 176Q124 176 124 198" stroke="#8a5a2a" stroke-width="3" fill="none"/>`;
      s += S('M70 198H130L124 226H76Z', '#c99a5a', '#8a5a2a', -2, -2);
      for (let y = 204; y < 226; y += 6) s += `<path d="M73 ${y}H127" stroke="#8a5a2a" stroke-width=".9" opacity=".7"/>`;
      for (let x = 78; x < 126; x += 6) s += `<path d="M${x} 199L${x + 1} 225" stroke="#e3be82" stroke-width=".9" opacity=".7"/>`;
      s += `<path d="M84 196Q92 180 108 186" stroke="#e8c341" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M86 194Q93 182 106 187" stroke="#fbe27a" stroke-width="2" fill="none" stroke-linecap="round"/>`
        + `<circle cx="104" cy="194" r="6" fill="#5a1f4a"/><path d="M101 189l3 2l3 -2" stroke="#3f8f4a" stroke-width="1.6" fill="none"/>`
        + `<circle cx="116" cy="195" r="5.4" fill="#d83a3a"/>` + Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `<path d="M${n2(116 + Math.cos(a) * 5)} ${n2(195 + Math.sin(a) * 5)}l${n2(Math.cos(a) * 2)} ${n2(Math.sin(a) * 2)}" stroke="#3f8f4a" stroke-width="1"/>`; }).join('')
        + `<circle cx="90" cy="197" r="5" fill="#f2a33a"/>`;
      return s + hand(68, 210) + hand(132, 210);
    }
    case 31: {
      // Jumada al-Ula (Devoted): a blue-and-white Uzbek teapot and a piala cup of green tea.
      s += arm(70, 160, 70, 214, k) + arm(130, 160, 138, 196, k);
      s += S('M126 206Q124 194 140 192Q156 194 154 206Q154 218 140 218Q126 218 126 206Z', '#f6f8ff', '#b8c3dc', -2, -2)
        + S('M134 192Q140 184 146 192Z', '#2350a8', '#16357a', -1, -1) + '<circle cx="140" cy="186" r="2" fill="#2350a8"/>'
        + '<path d="M126 204Q116 200 114 192" stroke="#e8edf8" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M154 200Q162 202 158 212" stroke="#e8edf8" stroke-width="2.6" fill="none"/>'
        + '<path d="M128 204Q140 210 152 204" stroke="#2350a8" stroke-width="2" fill="none"/>' + `<path d="M136 200l4 -3l4 3l-4 3z" fill="#2350a8"/>`;
      s += S('M60 210H80Q80 220 70 222Q60 220 60 210Z', '#f6f8ff', '#b8c3dc', -1, -1) + '<ellipse cx="70" cy="210.6" rx="9" ry="2" fill="#a8b94a"/><path d="M62 214H78" stroke="#2350a8" stroke-width="1.4"/>'
        + `<path d="M67 204q-2 -4 0 -7M72 203q-2 -4 0 -7" stroke="#fff" stroke-width="1.1" fill="none" opacity=".55"/>`;
      return s + hand(70, 216) + hand(138, 198);
    }
    case 32: {
      // Jumada al-Akhirah (Devoted): a brass lantern of the Maghreb, star-pierced, with a warm flame.
      s += arm(70, 160, 74, 204, k) + arm(130, 160, 140, 192, k);
      s += glow(142, 224, 30, '#ffb34a', .45) + '<path d="M142 196v8" stroke="#8a5a1c" stroke-width="2.6"/><circle cx="142" cy="195" r="2.6" fill="none" stroke="#c4860f" stroke-width="1.8"/>';
      s += S('M134 204L142 198L150 204Z', '#d6952b', '#8f5c14', -1, -1) + S('M132 204H152L150 236H134Z', '#c4860f', '#7a4f0c', -2, -2)
        + '<rect x="136" y="208" width="12" height="24" rx="2" fill="#ffcf6b"/>' + `<path d="${khatam(142, 220, 5.4, 2.8)}" fill="#fff3c4"/>`
        + '<path d="M142 214q3.4 4 0 8q-3.4 -4 0 -8z" fill="#ff8a2a"/>' + [136, 148].map((x) => `<path d="M${x} 208V232" stroke="#8f5c14" stroke-width="1.4"/>`).join('')
        + S('M130 236H154L151 242H133Z', '#d6952b', '#8f5c14', -1, -1);
      return s + hand(74, 206) + hand(142, 194);
    }
    case 19:
      s += arm(70, 160, 82, 206, k) + arm(130, 160, 118, 206, k);
      return s + heavensOrb() + hand(86, 210) + hand(114, 210);
    default:
      s += arm(70, 160, 74, 204, k) + arm(130, 160, 140, 192, k);
      s += '<circle cx="142" cy="224" r="30" fill="#ffd36b" opacity=".18" class="fg-glow"/><path d="M142 196v10" stroke="#8a5a1c" stroke-width="3"/>';
      s += S('M130 204h24l-4 6h-16z', '#d6952b', '#8f5c14', -1, -1) + S('M132 210h20l-2 30h-16z', '#eaa93a', '#a86d1a', -2, -2)
        + '<rect x="136" y="214" width="12" height="22" rx="4" fill="#fff3c4"/><path d="M142 219q5 6 0 12q-5 -6 0 -12z" fill="#ff9d2e"/>' + S('M130 240h24l-3 5h-18z', '#d6952b', '#8f5c14', -1, -1);
      return s + hand(74, 206) + hand(142, 196);
  }
}

// --- Legendary and mythic parts (item-art pass 2026-11-24, docs/item-art.md) ---
// Glows are radial gradients, never blur filters: the character moves (bob, sway, arms), so nothing here may cost a
// re-filter per frame. Twinkles and glows use the existing fg-twinkle / fg-glow opacity loops.
const GOLD = '#f2c14e', GOLDD = '#a8740f', GOLDL = '#fff2b8';
/** A soft round glow. */
const glowIn = (...a: Parameters<typeof glow>) => glow(...a);
function glow(x: number, y: number, r: number, c: string, o = .6, cls = 'fg-glow', ry = r, attr = ''): string {
  const id = `fg${++uid}`;
  return `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset=".5" stop-color="${c}" stop-opacity="${(o * .32).toFixed(3)}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`
    + `<ellipse${cls ? ` class="${cls}"` : ''} cx="${x}" cy="${y}" rx="${r}" ry="${ry}" fill="url(#${id})"${attr}/>`;
}
const twinkle = (x: number, y: number, r: number, c = '#fff6d6', d = 0) =>
  `<path class="fg-twinkle" style="animation-delay:-${d}s" d="${star4(x, y, r)}" fill="${c}"/>`;
/** A raised gold line: its deep edge, the gold, a thread of light. */
const goldLine = (d: string, w: number) => `<path d="${d}" stroke="${GOLDD}" stroke-width="${w + 1.4}" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(.4 .9)"/>`
  + `<path d="${d}" stroke="${GOLD}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
  + `<path d="${d}" stroke="${GOLDL}" stroke-width="${(w * .3).toFixed(2)}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".75" transform="translate(-.3 -.4)"/>`;
/** A cut gem in a gold setting. */
const jewel = (x: number, y: number, r: number, c: string, cd: string) => `<circle cx="${x}" cy="${y + .9}" r="${r + 1.6}" fill="${GOLDD}"/><circle cx="${x}" cy="${y}" r="${r + 1.4}" fill="${GOLD}"/>`
  + `<circle cx="${x}" cy="${y}" r="${r}" fill="${cd}"/><circle cx="${x - r * .18}" cy="${y - r * .18}" r="${r * .74}" fill="${c}"/>`
  + `<path d="M${x - r * .55} ${y - r * .1}L${x - r * .1} ${y - r * .55}" stroke="#fff" stroke-width="${(r * .26).toFixed(2)}" stroke-linecap="round" opacity=".85"/>`;
/** An eight-pointed star (khatam). */
const khatam = (x: number, y: number, R: number, r: number) => 'M' + Array.from({ length: 16 }, (_, i) => {
  const a = (i / 16) * Math.PI * 2 - Math.PI / 2, k = i % 2 ? r : R;
  return `${(x + Math.cos(a) * k).toFixed(2)} ${(y + Math.sin(a) * k).toFixed(2)}`;
}).join('L') + 'Z';
/** A crescent opening to the right (outer circle centre x, y, radius r). */
const crescentAt = (x: number, y: number, r: number) => {
  const px = (x + r * .5).toFixed(2), t = (y - r * .866).toFixed(2), b = (y + r * .866).toFixed(2), r2 = (r * .78).toFixed(2);
  return `M${px} ${t}A${r} ${r} 0 1 0 ${px} ${b}A${r2} ${r2} 0 0 1 ${px} ${t}Z`;
};
/** Light behind the whole character for the finest pieces worn (drawn before the body, so it never tints it): a mythic
 *  piece's aura, else a legendary piece's soft gold glow. */
function backLight(f: Fig): string {
  if (f.outfit === 24 || f.hold === 19 || f.head === 9 || f.head === 11 || f.glasses === 5) return aura(f.head === 9 || f.head === 11 ? 150 : 172);
  if (f.outfit === 23 || f.hold === 18 || f.head === 8 || f.head === 10 || f.glasses === 4) return glow(100, 160, 100, '#ffe7a3', .6);
  return '';
}
/** A mythic piece's aura: violet light round the whole character with gold at its heart and motes rising in it. */
const aura = (y = 170) => `<g class="fg-spin" style="transform-origin:100px ${y}px">${Array.from({ length: 16 }, (_, i) => {
  const a = (i / 16) * Math.PI * 2, w = .09, R = 130, P = (t: number) => `${(100 + Math.cos(t) * R).toFixed(1)} ${(y + Math.sin(t) * R).toFixed(1)}`;
  return `<path d="M100 ${y}L${P(a - w)}L${P(a + w)}Z" fill="#fff6d6" opacity="${i % 2 ? .1 : .2}"/>`;
}).join('')}</g>` + glow(100, y, 112, '#d29bff', .85, '') + glow(100, y + 6, 78, '#fff2c4', .62, 'fg-glow', 96)
  + [[30, 200, 2.6, 0], [170, 180, 3, .7], [44, 120, 2.2, 1.4], [158, 236, 2.4, 2], [22, 150, 1.8, 1.1], [178, 120, 2, 1.8]]
    .map(([x, yy, r, d]) => `<circle class="fg-twinkle" style="animation-delay:-${d}s" cx="${x}" cy="${yy}" r="${r}" fill="#fff6d6"/>`).join('');
const LAP = 'M40 224Q100 196 160 224Q166 240 150 242H50Q34 240 40 224Z';

/** Robe of Andalus (legendary): emerald brocade under an open crimson over-robe edged in gold, a khatam medallion,
 *  a jewelled belt and a band of horseshoe arches at the hem. */
function andalus(robe: string, hem: number, sit: boolean): string {
  const c: Pair = ['#14916f', '#07493a'], red: Pair = ['#c02d44', '#6e1424'];
  let s = glow(100, hem - 4, 66, '#ffd98a', .38, 'fg-glow', 10);
  if (sit) s += S(LAP, c[0], c[1]);
  s += S(robe, c[0], c[1], -8, -4) + folds(robe, c[1], hem);
  s += clipped(robe, `<g fill="none" stroke="${GOLD}" stroke-width="1.2" opacity=".3">` + Array.from({ length: 24 }, (_, i) => {
    const x = 58 + (i % 6) * 17 + (Math.floor(i / 6) % 2) * 8.5, y = 170 + Math.floor(i / 6) * 17;
    return `<path d="${khatam(x, y, 5.6, 3.4)}"/>`;
  }).join('') + '</g>');
  const L = `M66 150Q48 158 46 184L40 ${hem - 4}Q40 ${hem + 2} 50 ${hem + 2}H78L88 154Z`;
  const R = `M134 150Q152 158 154 184L160 ${hem - 4}Q160 ${hem + 2} 150 ${hem + 2}H122L112 154Z`;
  s += S(L, red[0], red[1], -4, -3) + S(R, red[0], red[1], -4, -3);
  s += clipped(L + R, `<g fill="${GOLD}" opacity=".5">` + Array.from({ length: 16 }, (_, i) => `<path d="${star4(i < 8 ? 56 + (i % 2) * 10 : 134 + (i % 2) * 10, 172 + (i % 8) * 9, 2.4)}"/>`).join('') + '</g>');
  s += goldLine(`M88 154L78 ${hem + 1}`, 3) + goldLine(`M112 154L122 ${hem + 1}`, 3);
  // The hem: a band of horseshoe arches on the emerald.
  const top = hem - 20;
  s += clipped(robe, `<path d="M78 ${top}H122V${hem + 6}H78Z" fill="${c[1]}" opacity=".55"/>` + [0, 1, 2, 3].map((i) => {
    const x = 81 + i * 10;
    return `<path d="M${x} ${hem + 4}V${top + 9}a5 5.6 0 1 1 8 0V${hem + 4}" fill="#0a5a46" stroke="${GOLD}" stroke-width="1.6"/>`;
  }).join('') + `<path d="M78 ${top}H122" stroke="${GOLD}" stroke-width="2"/>`);
  s += goldLine('M82 150Q100 168 118 150', 4);
  s += goldLine('M60 198Q100 190 140 198', 5) + [72, 86, 114, 128].map((x, i) => jewel(x, 195 - (i === 1 || i === 2 ? 1.6 : .4), 1.9, i % 2 ? '#4fb3ff' : '#ff6b81', i % 2 ? '#1f5fb0' : '#a01a36')).join('');
  s += `<path d="${khatam(100, 178, 11, 8)}" fill="${GOLDD}" transform="translate(.5 1)"/><path d="${khatam(100, 178, 11, 8)}" fill="${GOLD}"/>`
    + `<path d="${khatam(100, 178, 8, 5.6)}" fill="none" stroke="${GOLDL}" stroke-width="1"/>` + jewel(100, 178, 3.4, '#3ddc9a', '#0f6e4c');
  return s + twinkle(152, 176, 3.4, GOLDL, .4) + twinkle(48, 214, 3, GOLDL, 1.3);
}

/** Robe of the night sky (mythic): a starry midnight robe with a nebula's colours moving under it, gold constellations,
 *  a glowing crescent clasp, the hem dissolving into light, an aura round the whole character. */
function nightRobe(robe: string, hem: number, sit: boolean): string {
  const c: Pair = ['#3b2b96', '#170f4a'];
  let s = glow(100, hem, 74, '#ffd98a', .5, 'fg-glow', 16);
  if (sit) s += S(LAP, c[0], c[1]);
  s += S(robe, c[0], c[1], -8, -4);
  s += clipped(robe, glow(66, 196, 44, '#ff7ac8', .5, '') + glow(136, 222, 40, '#4fe0d0', .42, '') + glow(100, hem + 4, 60, '#ffe7a3', .7, '', 22));
  s += folds(robe, c[1], hem);
  const pts: [number, number][] = [[62, 184], [76, 204], [70, 226], [92, 214], [124, 182], [138, 200], [130, 222], [110, 230]];
  s += `<path d="M62 184L76 204L70 226M76 204L92 214M124 182L138 200L130 222L110 230" stroke="${GOLDL}" stroke-width="1" fill="none" opacity=".6"/>`;
  s += pts.filter(([, y]) => y < hem - 6).map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 3.4 : 5}" fill="#fff3c4" opacity=".25"/><circle cx="${x}" cy="${y}" r="${i % 3 ? 1.3 : 2}" fill="#fff"/>`).join('');
  for (const [x, y, r] of [[84, 192, 2.2], [118, 206, 2.6], [58, 210, 1.8], [146, 186, 2], [100, 236, 2.2]] as [number, number, number][]) if (y < hem - 6) s += `<path d="${star4(x, y, r)}" fill="#e8eeff" opacity=".9"/>`;
  s += goldLine('M84 151L100 172L116 151', 2.6);
  s += goldLine(`M50 ${hem - 4}Q100 ${hem - 14} 150 ${hem - 4}`, 2.2);
  s += glow(102, 164, 16, '#fff2c4', .8) + `<path d="${crescentAt(100, 164, 7.5)}" fill="${GOLDD}" transform="translate(.5 .9)"/><path d="${crescentAt(100, 164, 7.5)}" fill="${GOLD}"/>`
    + `<path d="${star4(108, 160, 3)}" fill="#fff"/>`;
  return s + twinkle(34, 168, 4.4, '#fff6d6', 0) + twinkle(168, 150, 5, '#fff6d6', .8) + twinkle(28, 220, 3.4, '#cfe6ff', 1.6)
    + twinkle(174, 214, 3.8, '#ffe0f0', 2.1) + twinkle(52, 120, 3, '#fff6d6', 1.1) + twinkle(150, 112, 3.2, '#cfe6ff', .3);
}

/** The Ramadan robe (epic, Ramadan; seasons phase 4, owner go 2026-12-01): deep indigo with a gold collar and placket
 *  (an abaya's two open edges for women and girls), a small gold crescent at the chest, and the hem a band of lit fanous
 *  windows: little pointed arches of amber glass in gold. */
function ramadanRobe(f: Fig, robe: string, hem: number, sit: boolean): string {
  const c: Pair = ['#2b3a8f', '#18225c'];
  let s = '';
  if (sit) s += S(LAP, c[0], c[1]);
  s += S(robe, c[0], c[1], -8, -4) + folds(robe, c[1], hem);
  // The hem band: night blue, edged in gold, with eight lit windows along its curve.
  const y0 = (x: number) => hem - 24 - Math.sin(((x - 44) / 112) * Math.PI) * 9;
  const band = `M42 ${hem - 26}Q100 ${hem - 44} 158 ${hem - 26}L160 ${hem + 6}Q100 ${hem + 12} 40 ${hem + 6}Z`;
  let win = '';
  for (let i = 0; i < 8; i++) {
    const x = 54 + i * 13.1, y = y0(x) + 6;
    const d = `M${n2(x - 4.4)} ${n2(y + 11)}V${n2(y + 3)}Q${n2(x)} ${n2(y - 4)} ${n2(x + 4.4)} ${n2(y + 3)}V${n2(y + 11)}Z`;
    win += `<path d="${d}" fill="${GOLDD}" transform="translate(.4 .8)"/><path d="${d}" fill="#ffc95e"/><path d="M${n2(x - 2)} ${n2(y + 10)}V${n2(y + 4)}Q${n2(x)} ${n2(y + .6)} ${n2(x + 2)} ${n2(y + 4)}V${n2(y + 10)}Z" fill="#fff3c4"/>`;
  }
  s += clipped(robe, `<path d="${band}" fill="#141b4a"/>${win}`);
  s += goldLine(`M44 ${hem - 27}Q100 ${hem - 45} 156 ${hem - 27}`, 2.2);
  s += goldLine('M84 151L100 172L116 151', 2.6);
  if (female(f.body)) s += goldLine(`M95 158L90 ${hem - 34}`, 1.8) + goldLine(`M105 158L110 ${hem - 34}`, 1.8);
  else s += goldLine(`M100 172V${hem - 36}`, 2) + [182, 194, 206].filter((y) => y < hem - 40).map((y) => `<circle cx="100" cy="${y}" r="2.4" fill="${GOLDL}"/>`).join('');
  s += `<path d="${crescentAt(80, 174, 5.6)}" fill="${GOLDD}" transform="translate(.5 .8)"/><path d="${crescentAt(80, 174, 5.6)}" fill="${GOLD}"/><path d="${star4(86, 170, 2.2)}" fill="${GOLDL}"/>`;
  return s;
}
/** The robe of the last ten nights (epic, the last ten nights of Ramadan): the deep blue of the night with dawn rising at
 *  the hem ("peace it is, until the rise of dawn"), a gold trim and ten gold stars along it, one for each night; the odd
 *  nights' stars a little larger. Calm: two stars twinkle slowly, nothing else moves. */
function tenRobe(robe: string, hem: number, sit: boolean): string {
  const c: Pair = ['#22205a', '#100e30'];
  let s = '';
  if (sit) s += S(LAP, c[0], c[1]);
  s += S(robe, c[0], c[1], -8, -4);
  s += clipped(robe, glow(100, hem + 8, 74, '#ffcf7e', .85, '', 34) + glow(100, hem + 4, 40, '#fff1c8', .7, '', 16));
  s += folds(robe, c[1], hem);
  // Faint stars high on the robe.
  for (const [x, y, r] of [[70, 182, 1.2], [128, 176, 1.4], [86, 200, 1], [118, 204, 1.1], [62, 214, 1], [140, 210, 1.2]] as [number, number, number][]) if (y < hem - 34) s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#dfe6ff" opacity=".8"/>`;
  s += goldLine(`M48 ${hem - 18}Q100 ${hem - 31} 152 ${hem - 18}`, 2);
  // Ten stars on the trim, the 21st night first.
  for (let i = 0; i < 10; i++) {
    const t = (i + 0.5) / 10, x = 48 + t * 104, y = hem - 10 - Math.sin(t * Math.PI) * 6.4, odd = i % 2 === 0;
    const r = odd ? 3.6 : 2.6;
    s += `<path d="${star4(x, y, r)}" fill="${GOLDD}" transform="translate(.4 .7)"/><path d="${star4(x, y, r)}" fill="${odd ? '#ffe08a' : GOLD}"/>`;
  }
  s += goldLine('M84 151L100 172L116 151', 2.4);
  // An eight-pointed gold star at the chest.
  s += `<path d="${star4(100, 182, 5.4)}" fill="${GOLDD}" transform="translate(.4 .8)"/><path d="${star4(100, 182, 5.4)}" fill="${GOLD}"/><path d="${star4(100, 182, 5.4)}" fill="${GOLD}" transform="rotate(45 100 182)"/><circle cx="100" cy="182" r="1.8" fill="${GOLDL}"/>`;
  return s + twinkle(66, 168, 2.6, '#fff6d6', 0) + twinkle(136, 190, 2.2, '#fff6d6', 2.4);
}

/** Jumu'ah white (rare, any Friday): the Friday's best. A crisp white thobe with a pale-gold embroidered collar and a
 *  siwak in the chest pocket; for women and girls an ivory abaya with a fine gold vine down both edges and pearl buttons. */
function jumuahWhite(f: Fig, robe: string, hem: number, sit: boolean): string {
  const fem = female(f.body);
  const c: Pair = fem ? ['#fbf7ee', '#e3d9c4'] : ['#ffffff', '#dfe4ec'];
  let s = '';
  if (sit) s += S(LAP, c[0], c[1]);
  s += S(robe, c[0], c[1], -8, -4) + folds(robe, c[1], hem);
  if (fem) {
    for (const sd of [-1, 1]) {
      const x0 = 100 + sd * 6, x1 = 100 + sd * 11;
      s += `<path d="M${x0} 156L${x1} ${hem - 4}" stroke="#d9b45a" stroke-width="1.6"/>`;
      for (let y = 166; y < hem - 10; y += 13) {
        const x = x0 + (x1 - x0) * ((y - 156) / (hem - 160));
        s += `<path d="M${n2(x)} ${y}q${sd * 5} -3 ${sd * 6} -8" stroke="#d9b45a" stroke-width="1.2" fill="none"/><ellipse cx="${n2(x + sd * 6)}" cy="${y - 8}" rx="1.8" ry="2.8" fill="#9cc48a" transform="rotate(${sd * 30} ${n2(x + sd * 6)} ${y - 8})"/>`;
      }
    }
    s += [168, 182, 196].filter((y) => y < hem - 20).map((y) => `<circle cx="100" cy="${y}" r="2.6" fill="#fffdf6"/><circle cx="100" cy="${y}" r="2.6" fill="none" stroke="#d9c9a4" stroke-width="1"/>`).join('');
    s += `<path d="M84 151Q100 166 116 151" stroke="#d9b45a" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  } else {
    // The collar band: pale gold thread with small diamond stitches; the placket's fine line and pearl buttons.
    s += `<path d="M84 150Q100 160 116 150" stroke="#e2c37a" stroke-width="5.4" fill="none" stroke-linecap="round"/>`
      + Array.from({ length: 6 }, (_, i) => { const x = 87.5 + i * 5, y = 152.6 + Math.sin(((x - 84) / 32) * Math.PI) * 3.4; return `<path d="M${n2(x)} ${n2(y - 1.6)}l1.4 1.6l-1.4 1.6l-1.4 -1.6z" fill="#fff8e0"/>`; }).join('')
      + `<path d="M100 157V${hem - 40}" stroke="#e7ebf2" stroke-width="2.4"/>`
      + [168, 180, 192].map((y) => `<circle cx="100" cy="${y}" r="2.2" fill="#fbfcff"/><circle cx="100" cy="${y}" r="2.2" fill="none" stroke="#c9d0dc" stroke-width=".9"/>`).join('');
    // The chest pocket with a siwak.
    s += `<path d="M71 174h15v10q-7.5 3 -15 0z" fill="#f1f4f8" stroke="#d3d9e3" stroke-width="1"/>`
      + `<path d="M76 176L77.5 160" stroke="#9a6a3a" stroke-width="3.2" stroke-linecap="round"/><path d="M77.5 160L77.9 156.4" stroke="#e9dcc0" stroke-width="3.2" stroke-linecap="round"/>`;
  }
  return s;
}

// ---------- The Devoted monthly looks (owner approval 2026-12-13, plan "Devoted: monthly outfits and extra personalities").
// Each Hijri month a set from a region of the Ummah: an outfit, a thing held and a background. Things and places only.
/** Rajab: a Swahili kanzu (the dira for women and girls), white with maroon and gold darizi embroidery at the neck and
 *  down the front, and the kikuto tassel; the dira has a wide embroidered hem. */
function rajabKanzu(f: Fig, robe: string, hem: number, sit: boolean): string {
  const fem = female(f.body), c: Pair = ['#fffdf7', '#e6ddca'], red = '#9e2a2b', redD = '#6c1718', g = '#d9a441';
  let s = '';
  if (sit) s += S(LAP, c[0], c[1]);
  s += S(robe, c[0], c[1], -8, -4);
  if (fem) {
    const band = `M36 ${hem - 16}Q100 ${hem - 8} 164 ${hem - 16}L166 ${hem + 14}H34Z`;
    let dots = '';
    for (let x = 46; x <= 154; x += 9) dots += `<path d="M${x} ${hem - 5}l3 -3.4l3 3.4l-3 3.4z" fill="${g}"/>`;
    s += clipped(robe, `<path d="${band}" fill="${red}"/><path d="M36 ${hem - 12}Q100 ${hem - 4} 164 ${hem - 12}" stroke="${g}" stroke-width="1.6" fill="none"/>${dots}`);
  } else {
    s += clipped(robe, `<path d="M36 ${hem - 6}Q100 ${hem} 164 ${hem - 6}" stroke="${g}" stroke-width="2" fill="none"/>`);
  }
  // The darizi down the front: a maroon band with a gold zigzag.
  const y1 = hem - (fem ? 18 : 30);
  s += `<path d="M100 158V${y1}" stroke="${redD}" stroke-width="6.2" transform="translate(.5 .8)"/><path d="M100 158V${y1}" stroke="${red}" stroke-width="5.4"/>`;
  let zz = 'M98 162';
  for (let y = 162, i = 0; y < y1 - 2; y += 3, i++) zz += `L${i % 2 ? 98 : 102} ${y + 3}`;
  s += `<path d="${zz}" stroke="${g}" stroke-width="1.1" fill="none" stroke-linejoin="round"/>`;
  // The round neck in the same embroidery.
  s += `<path d="M84 150Q100 162 116 150" stroke="${redD}" stroke-width="6" fill="none" stroke-linecap="round" transform="translate(.4 .8)"/><path d="M84 150Q100 162 116 150" stroke="${red}" stroke-width="5.2" fill="none" stroke-linecap="round"/>`
    + `<path d="M85 150Q100 161.4 115 150" stroke="${g}" stroke-width="1.3" fill="none" stroke-dasharray="2 2.2"/>`;
  // The kikuto: a cord from the neck to a maroon tassel.
  s += `<path d="M106 156Q110 166 108 176" stroke="${red}" stroke-width="1.8" fill="none" stroke-linecap="round"/><circle cx="108" cy="177" r="2.6" fill="${g}"/>`
    + `<path d="M106.2 179Q105.6 186 106.4 190M108 179.4V191M109.8 179Q110.4 186 109.6 190" stroke="${red}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
  return s;
}
/** Sha'ban: a grand boubou of the Sahel in deep indigo, dyed by hand (soft lighter patches), with the large spiral
 *  embroidery of the chest pocket in pale thread. */
function shabanIndigo(f: Fig, robe: string, hem: number, sit: boolean): string {
  const c: Pair = ['#2c3f8a', '#18234f'], th = '#cfd8ff';
  let s = '';
  if (sit) s += S(LAP, c[0], c[1]);
  s += S(robe, c[0], c[1], -8, -4);
  s += clipped(robe, [[64, 196, 18, 10], [138, 214, 16, 9], [92, 232, 22, 8], [126, 176, 12, 8]].map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#6f86d8" opacity=".14"/>`).join(''));
  // The pocket: a long shield of stitched lines and a spiral at its heart.
  const bot = Math.min(214, hem - 18);
  s += `<path d="M78 162H122L117 ${bot - 8}Q100 ${bot + 2} 83 ${bot - 8}Z" fill="#1f2d6a" opacity=".55"/>`
    + `<path d="M78 162H122L117 ${bot - 8}Q100 ${bot + 2} 83 ${bot - 8}Z" stroke="${th}" stroke-width="1.5" fill="none" stroke-linejoin="round"/>`
    + `<path d="M81.5 166H118.5L114 ${bot - 10}Q100 ${bot - 2} 86 ${bot - 10}Z" stroke="${th}" stroke-width=".9" fill="none" stroke-dasharray="1.6 1.8"/>`;
  let sp = '';
  for (let i = 0; i <= 60; i++) { const a = i * 0.32, r = 1 + i * 0.17; sp += `${i ? 'L' : 'M'}${n2(100 + Math.cos(a) * r)} ${n2(184 + Math.sin(a) * r)}`; }
  s += `<path d="${sp}" stroke="${th}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
  for (const x of [86, 114]) s += `<path d="M${x - 4} 172l4 -5l4 5z" fill="none" stroke="${th}" stroke-width="1"/>`;
  // The neck, cut wide and edged in the same thread; for women and girls a second line along the opening.
  s += `<path d="M82 149Q100 166 118 149" stroke="${th}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  if (female(f.body)) s += `<path d="M86 152Q100 165 114 152" stroke="${th}" stroke-width=".9" fill="none" stroke-dasharray="1.6 1.8"/>`;
  return s;
}
const SILVER = '#d8dde8', SILVERD = '#7b7f93', SILVERL = '#ffffff';
const silverLine = (d: string, w: number) => `<path d="${d}" stroke="${SILVERD}" stroke-width="${w + 1.4}" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(.4 .9)"/>`
  + `<path d="${d}" stroke="${SILVER}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
  + `<path d="${d}" stroke="${SILVERL}" stroke-width="${(w * .3).toFixed(2)}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".8" transform="translate(-.3 -.4)"/>`;
/** Ramadan: a Damascene robe in deep plum woven with eight-pointed silver stars (brocade), a silver collar and
 *  placket, and a band of larger stars at the hem. */
function ramadanDamask(robe: string, hem: number, sit: boolean): string {
  const c: Pair = ['#5b2350', '#33102d'];
  let s = '';
  if (sit) s += S(LAP, c[0], c[1]);
  s += S(robe, c[0], c[1], -8, -4);
  let br = '';
  for (let row = 0; row < 8; row++) for (let col = 0; col < 8; col++) {
    const x = 40 + col * 17 + (row % 2) * 8.5, y = 160 + row * 13;
    if (y > hem - 20) continue;
    br += `<path d="${khatam(x, y, 3.6, 1.7)}" fill="#c9a7c4" opacity=".42"/>`;
  }
  const band = `M38 ${hem - 18}Q100 ${hem - 30} 162 ${hem - 18}L164 ${hem + 12}H36Z`;
  let big = '';
  for (let i = 0; i < 7; i++) { const t = (i + .5) / 7, x = 44 + t * 112, y = hem - 8 - Math.sin(t * Math.PI) * 5; big += `<path d="${khatam(x, y, 4.6, 2.2)}" fill="${SILVER}"/><circle cx="${n2(x)}" cy="${n2(y)}" r="1.1" fill="${c[1]}"/>`; }
  s += clipped(robe, br + `<path d="${band}" fill="#3c1436"/>` + big);
  s += silverLine(`M40 ${hem - 19}Q100 ${hem - 31} 160 ${hem - 19}`, 1.8);
  s += silverLine('M84 151L100 170L116 151', 2.4) + silverLine(`M100 170V${hem - 36}`, 1.6);
  s += [180, 192, 204].filter((y) => y < hem - 40).map((y) => `<circle cx="100" cy="${y}" r="2.2" fill="${SILVERL}" stroke="${SILVERD}" stroke-width=".8"/>`).join('');
  return s;
}

/** The cloth (light, shade) and cuff band of the Devoted looks for Shawwal → Jumada al-Akhirah (outfits 31–39). */
const DV_CLOTH: Record<number, Pair> = {
  31: ['#f6cdc6', '#dca39b'], 32: ['#efe6d2', '#d2c3a2'], 33: ['#ffffff', '#dfe4ec'], 34: ['#3b8f9a', '#22616a'],
  35: ['#d1ab73', '#9c7646'], 36: ['#bfe3c2', '#8cc496'], 37: ['#1f8f6a', '#126046'], 38: ['#4a3f9c', '#2c2466'], 39: ['#eee5d1', '#cdbf9f'],
};
const DV_CUFF: Record<number, string> = { 31: '#d9a07a', 32: '#b8452f', 33: GOLD, 34: '#f1e2bb', 35: '#6e4a26', 36: '#e8b84a', 37: '#e2b24a', 38: '#d63c5c', 39: '#7a5634' };
/** A small five-petal blossom. */
const blossom = (x: number, y: number, r: number, c: string, core: string) => Array.from({ length: 5 }, (_, i) => {
  const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
  return `<circle cx="${n2(x + Math.cos(a) * r)}" cy="${n2(y + Math.sin(a) * r)}" r="${n2(r * .78)}" fill="${c}"/>`;
}).join('') + `<circle cx="${n2(x)}" cy="${n2(y)}" r="${n2(r * .6)}" fill="${core}"/>`;
/** Shawwal → Jumada al-Akhirah (owner approval 2026-12-13): each a dress of a region of the Ummah, plain flat cloth with
 *  its one telling detail, drawn in the same hand as Rajab, Sha'ban and Ramadan. */
function devotedRobe(f: Fig, robe: string, hem: number, sit: boolean): string {
  const fem = female(f.body), o = f.outfit, c = DV_CLOTH[o];
  let s = '';
  if (sit) s += S(LAP, c[0], c[1]);
  s += S(robe, c[0], c[1], -8, -4);
  const yb = hem - 30; // the lowest point a front detail runs to
  switch (o) {
    case 31: {
      // Shawwal, Pakistan and India: a blush kurta (an anarkali for women) in rose-gold embroidery: the neck, a placket
      // of little paisleys, scattered buttis, and a rose-gold hem border.
      const rg = '#c98b5e', rgl = '#f3d2a8';
      let buttis = '';
      for (const [x, y] of [[66, 176], [134, 176], [74, 198], [126, 198], [62, 216], [138, 216]]) if (y < hem - 24) buttis += `<path d="${star4(x, y, 2.6)}" fill="${rg}"/><circle cx="${x}" cy="${y}" r=".9" fill="${rgl}"/>`;
      const band = `M36 ${hem - (fem ? 22 : 12)}Q100 ${hem - (fem ? 14 : 6)} 164 ${hem - (fem ? 22 : 12)}L166 ${hem + 14}H34Z`;
      let dots = '';
      for (let x = 44; x <= 156; x += 8) dots += `<circle cx="${x}" cy="${hem - (fem ? 10 : 3)}" r="1.4" fill="${rgl}"/>`;
      s += clipped(robe, buttis + `<path d="${band}" fill="${rg}"/>${dots}`);
      s += `<path d="M84 150Q100 163 116 150" stroke="${rg}" stroke-width="4.6" fill="none" stroke-linecap="round"/><path d="M86 151.4Q100 161.6 114 151.4" stroke="${rgl}" stroke-width="1" fill="none" stroke-dasharray="1.4 1.8"/>`;
      s += `<path d="M100 158V${yb + (fem ? -6 : 6)}" stroke="${rg}" stroke-width="4"/>`;
      for (let y = 164; y < yb; y += 8) s += `<path d="M100 ${y}q2.6 1.6 0 4.4q-1.8 -1.2 0 -4.4z" fill="${rgl}"/>`;
      return s;
    }
    case 32: {
      // Dhul Qa'dah, Yemen: plain undyed linen with a woven sash at the waist in red, green and black, its fringed end hanging.
      const y = sit ? 192 : 198;
      s += clipped(robe, `<rect x="30" y="${y - 7}" width="140" height="14" fill="#b8452f"/><rect x="30" y="${y - 3}" width="140" height="2.4" fill="#2f7d4a"/><rect x="30" y="${y + 1.4}" width="140" height="1.6" fill="#1d1d24"/>`
        + Array.from({ length: 14 }, (_, i) => `<path d="M${36 + i * 10} ${y - 6}l3 3l-3 3l-3 -3z" fill="#f2c14e" opacity=".85"/>`).join(''));
      s += `<path d="M108 ${y + 6}l6 18h-9z" fill="#b8452f"/><path d="M106 ${y + 24}v5M109 ${y + 24}v6M112 ${y + 24}v5" stroke="#b8452f" stroke-width="1.4" stroke-linecap="round"/>`;
      s += `<path d="M86 150Q100 160 114 150" stroke="#d2c3a2" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M100 156V${y - 8}" stroke="#d2c3a2" stroke-width="1.6"/>`;
      return s;
    }
    case 33: {
      // Dhul Hijjah, the Hijaz: pure white with a white bisht over it, its two front edges in thick gold zari.
      s += `<path d="M86 150L78 ${hem - 4}M114 150L122 ${hem - 4}" stroke="#eef1f6" stroke-width="10"/>`;
      s += goldLine(`M88 150L81 ${hem - 6}`, 3.4) + goldLine(`M112 150L119 ${hem - 6}`, 3.4);
      for (let y = 162; y < hem - 12; y += 11) for (const sd of [-1, 1]) { const x = 100 + sd * (12 + (y - 150) * .1); s += `<path d="${star4(x + sd * 4, y, 1.8)}" fill="${GOLDD}"/>`; }
      s += goldLine('M88 150Q100 158 112 150', 2.2);
      return s;
    }
    case 34: {
      // Muharram, Morocco and Andalusia: a sea-teal djellaba with the cream sfifa braid down the front and its little knot
      // buttons, and a striped hem.
      const band = `M36 ${hem - 22}Q100 ${hem - 34} 164 ${hem - 22}L166 ${hem + 14}H34Z`;
      s += clipped(robe, `<path d="${band}" fill="#f1e2bb"/>` + [0, 1, 2, 3].map((i) => `<path d="M36 ${hem - 18 + i * 6}Q100 ${hem - 30 + i * 6} 164 ${hem - 18 + i * 6}" stroke="${['#c2873a', '#22616a', '#c2873a', '#9c3b3b'][i]}" stroke-width="${i % 2 ? 2.4 : 1.4}" fill="none"/>`).join(''));
      s += `<path d="M100 154V${hem - 34}" stroke="#f1e2bb" stroke-width="3"/>`;
      for (let y = 160; y < hem - 38; y += 6) s += `<circle cx="100" cy="${y}" r="1.6" fill="#c2873a"/>`;
      s += `<path d="M84 150Q100 162 116 150" stroke="#f1e2bb" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
      return s;
    }
    case 35: {
      // Safar, Najd: a sand travel cloak, its edges a shade darker, over the robe, and a leather satchel strap across the
      // chest with a brass buckle.
      s += `<path d="M84 150L74 ${hem - 2}M116 150L126 ${hem - 2}" stroke="#9c7646" stroke-width="3.4" stroke-linecap="round"/>`;
      s += `<path d="M118 152L76 ${Math.min(214, hem - 18)}" stroke="#4e321a" stroke-width="8.4" stroke-linecap="round" transform="translate(.5 1)"/><path d="M118 152L76 ${Math.min(214, hem - 18)}" stroke="#7a4f2a" stroke-width="7" stroke-linecap="round"/>`
        + `<path d="M117 154L77 ${Math.min(212, hem - 20)}" stroke="#b07a46" stroke-width="1" stroke-dasharray="2 2"/>`
        + `<rect x="95" y="177" width="9" height="8" rx="1.6" fill="none" stroke="#e2b24a" stroke-width="2" transform="rotate(-38 99.5 181)"/>`;
      return s;
    }
    case 36: {
      // Rabi' al-Awwal, Ottoman Bursa silk: a pale green spring kaftan with pink blossom sprigs and gold frog fastenings.
      let fl = '';
      for (let row = 0; row < 6; row++) for (let col = 0; col < 6; col++) {
        const x = 46 + col * 21 + (row % 2) * 10, y = 166 + row * 15;
        if (y > hem - 16 || Math.abs(x - 100) < 9) continue;
        fl += blossom(x, y, 2.2, row % 2 ? '#f7a8bf' : '#ffd0dc', '#e8b84a') + `<path d="M${x + 3} ${y + 3}q4 1 5 5" stroke="#5f9e68" stroke-width="1" fill="none"/>`;
      }
      s += clipped(robe, fl);
      for (let y = 164; y < Math.min(206, hem - 20); y += 10) s += `<path d="M93 ${y}H107" stroke="${GOLDD}" stroke-width="3.4" stroke-linecap="round" transform="translate(.3 .7)"/><path d="M93 ${y}H107" stroke="${GOLD}" stroke-width="2.6" stroke-linecap="round"/><circle cx="100" cy="${y}" r="1.6" fill="${GOLDL}"/>`;
      s += `<path d="M84 150Q100 162 116 150" stroke="${GOLD}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
      return s;
    }
    case 37: {
      // Rabi' al-Akhir, Malaysia and Brunei: an emerald baju (baju kurung for women) with a songket sampin, maroon woven
      // with gold lozenges, at the waist (for women a songket border at the hem).
      const top = fem ? hem - 24 : (sit ? 190 : 198), bot = fem ? hem + 14 : Math.min(hem - 10, 238);
      let weave = '';
      for (let y = top + 6; y < bot - 2; y += 9) for (let x = 40 + ((y / 9) % 2) * 6; x < 162; x += 12) weave += `<path d="M${x} ${y - 3.4}l3.4 3.4l-3.4 3.4l-3.4 -3.4z" fill="#e2b24a"/>`;
      s += clipped(robe, `<rect x="30" y="${top}" width="140" height="${bot - top}" fill="#7a1f34"/>${weave}<path d="M30 ${top + 2}H170M30 ${bot - 2}H170" stroke="#e2b24a" stroke-width="1.6"/>`);
      s += `<path d="M86 150Q100 158 114 150" stroke="#126046" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="100" cy="160" r="1.8" fill="#e2b24a"/><circle cx="100" cy="168" r="1.8" fill="#e2b24a"/>`;
      return s;
    }
    case 38: {
      // Jumada al-Ula, Uzbekistan: a quilted chapan coat in ikat stripes, its front edges banded in red.
      const cols = ['#4a3f9c', '#2fa37a', '#e8b84a', '#4a3f9c', '#d63c5c'];
      let st = '';
      for (let i = 0; i < 18; i++) st += `<rect x="${32 + i * 8}" y="140" width="5" height="120" fill="${cols[i % 5]}" opacity="${i % 5 === 0 ? 0 : .85}"/>`;
      for (let y = 168; y < hem; y += 14) st += `<path d="M30 ${y}H170" stroke="#1d1846" stroke-width=".8" opacity=".35"/>`;
      s += clipped(robe, st);
      s += `<path d="M90 150L84 ${hem - 2}M110 150L116 ${hem - 2}" stroke="#d63c5c" stroke-width="5"/><path d="M90 150L84 ${hem - 2}M110 150L116 ${hem - 2}" stroke="#ffd2a8" stroke-width="1" stroke-dasharray="2 2"/>`;
      return s;
    }
    default: {
      // Jumada al-Akhirah, Algeria and Tunisia: a cream wool burnous, its hood folded on the shoulders, a brown woven trim
      // and the hood's tassel hanging in front.
      s += S('M66 156Q100 186 134 156L132 150Q100 164 68 150Z', '#e4d9c0', '#bfae8a', -2, -2);
      s += `<path d="M68 156Q100 184 132 156" stroke="#7a5634" stroke-width="2.4" fill="none"/>`;
      s += `<path d="M86 152L80 ${hem - 2}M114 152L120 ${hem - 2}" stroke="#7a5634" stroke-width="2.2"/>`;
      s += `<path d="M100 170V184" stroke="#7a5634" stroke-width="1.6"/><ellipse cx="100" cy="186" rx="3" ry="2.6" fill="#7a5634"/><path d="M98 188v8M100 188v9M102 188v8" stroke="#7a5634" stroke-width="1.3" stroke-linecap="round"/>`;
      return s;
    }
  }
}

/** The mishkat (legendary): a gilded mosque lamp of glass hung on three chains, a pearly light inside. */
function mishkat(): string {
  return `<g transform="translate(142 186) scale(1.15) translate(-142 -196)">${mishkatArt()}</g>`;
}
function mishkatArt(): string {
  let s = glow(142, 226, 52, '#ffd36b', .5) + glow(142, 226, 22, '#fff6d6', .7);
  s += `<path d="M142 194L130 208M142 194V206M142 194L154 208" stroke="${GOLDD}" stroke-width="1.6"/><circle cx="142" cy="193" r="3.4" fill="none" stroke="${GOLD}" stroke-width="2.2"/>`;
  const glass = 'M128 206H156L152 214Q160 220 158 230Q156 240 146 242H138Q128 240 126 230Q124 220 132 214Z';
  s += S(glass, '#fff4d6', '#e4b85e', -2, -2);
  s += clipped(glass, glow(142, 228, 16, '#fffbe8', 1, '') + `<path d="${star4(142, 227, 6.5)}" fill="#fff" opacity=".95"/>`);
  s += goldLine('M128 207H156', 2.4) + goldLine('M127 222Q142 226 157 222', 2.2) + goldLine('M134 243H150', 2.2);
  s += [130.5, 137, 147, 153.5].map((x, i) => `<circle cx="${x}" cy="${222.6 + (i === 0 || i === 3 ? -.6 : .8)}" r="1.5" fill="${i % 2 ? '#3d7fe0' : '#d0283e'}"/>`).join('');
  s += S('M136 243H148L150 250H134Z', GOLD, GOLDD, -1, -1);
  s += `<path d="M131 214Q127 224 131 234" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".75"/>`;
  return s + twinkle(166, 210, 3.4, GOLDL, .3) + twinkle(120, 236, 2.8, GOLDL, 1.2) + twinkle(160, 246, 2.4, '#fff', 1.9);
}

/** Orb of the heavens (mythic): a glass sphere holding a crescent and stars, a gold ring turning round it, light all
 *  about the hands. */
function heavensOrb(): string {
  const x = 100, y = 188, r = 21;
  const gid = `fg${++uid}`;
  let s = glow(x, y, 40, '#fff2c4', .6);
  s += `<path d="M${x - 30} ${y + 4}A30 9 0 0 1 ${x + 30} ${y + 4}" stroke="${GOLDD}" stroke-width="3.4" fill="none" transform="rotate(-14 ${x} ${y})"/>`
    + `<path d="M${x - 30} ${y + 4}A30 9 0 0 1 ${x + 30} ${y + 4}" stroke="${GOLD}" stroke-width="2" fill="none" transform="rotate(-14 ${x} ${y})"/>`;
  s += `<radialGradient id="${gid}" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#7f6bff"/><stop offset=".6" stop-color="#2c1f86"/><stop offset="1" stop-color="#120a46"/></radialGradient>`
    + `<circle cx="${x}" cy="${y}" r="${r + 1.6}" fill="#0b0630"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${gid})"/>`;
  s += clipped(circ(x, y, r), glow(x + 8, y + 8, 18, '#ff7ac8', .5, '') + glow(x - 8, y - 4, 14, '#4fe0d0', .4, '')
    + [[-11, 7, .9], [9, -12, 1.1], [13, 4, .8], [-4, 14, .7], [-14, -6, .8], [4, 10, .6]].map(([a, b, k]) => `<circle cx="${x + a}" cy="${y + b}" r="${k}" fill="#fff"/>`).join(''));
  s += glow(x - 2, y - 2, 12, '#fff2c4', .8, '') + `<path d="${crescentAt(x - 3, y - 2, 8.5)}" fill="${GOLD}"/><path d="${star4(x + 7, y - 7, 3.4)}" fill="#fff"/>`;
  s += `<path d="M${x - 15} ${y - 9}A17 17 0 0 1 ${x - 3} ${y - 18}" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".7"/>`
    + `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#c9c2ff" stroke-width="1.2" opacity=".8"/>`;
  s += `<path d="M${x - 30} ${y + 4}A30 9 0 0 0 ${x + 30} ${y + 4}" stroke="${GOLDD}" stroke-width="3.4" fill="none" transform="rotate(-14 ${x} ${y})"/>`
    + `<path d="M${x - 30} ${y + 4}A30 9 0 0 0 ${x + 30} ${y + 4}" stroke="${GOLD}" stroke-width="2" fill="none" transform="rotate(-14 ${x} ${y})"/>`
    + `<path d="M${x - 30} ${y + 4}A30 9 0 0 0 ${x + 30} ${y + 4}" stroke="${GOLDL}" stroke-width=".7" fill="none" transform="rotate(-14 ${x} ${y}) translate(0 -.6)"/>`;
  s += S('M86 208Q100 200 114 208L110 216H90Z', GOLD, GOLDD, -1, -1);
  return s + twinkle(66, 166, 4.6, '#fff6d6', 0) + twinkle(136, 160, 4, '#cfe6ff', .9) + twinkle(140, 208, 3.4, '#ffe0f0', 1.7)
    + twinkle(60, 206, 3, '#fff6d6', 2.3) + twinkle(100, 148, 3.2, '#fff', 1.3);
}

/** The new backdrops' art (13 Andalusian dusk, legendary; 14 celestial garden, mythic), kept inside the disc. */
function bgHQ(bg: number, x: number, y: number, r: number): string {
  const cid = `fg${++uid}`;
  const f = (n: number) => n.toFixed(2);
  const clip = `<clipPath id="${cid}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath>`;
  const glow = (gx: number, gy: number, gr: number, c: string, o: number) => glowIn(gx, gy, gr, c, o, '', gr, ` clip-path="url(#${cid})"`);
  const st = (a: number, b: number, k: number, c = '#fff') => `<path d="${star4(x + a * r, y + b * r, k * r)}" fill="${c}"/>`;
  const dot = (a: number, b: number, k: number, o = .9) => `<circle cx="${f(x + a * r)}" cy="${f(y + b * r)}" r="${f(k * r)}" fill="#fff" opacity="${o}"/>`;
  if (bg === 13) {
    // A low sun behind a row of horseshoe arches on slim columns, two lanterns hanging in them, the first stars.
    const arches = [-.62, -.2, .22, .64].map((a) => {
      const cx = x + a * r, w = r * .17, top = y + r * .12;
      return `M${f(cx - w)} ${f(y + r * 1.1)}V${f(top + w)}A${f(w)} ${f(w * 1.1)} 0 1 1 ${f(cx + w)} ${f(top + w)}V${f(y + r * 1.1)}Z`;
    }).join('');
    const lantern = (a: number, b: number) => {
      const cx = x + a * r, cy = y + b * r, w = r * .045;
      return `<path d="M${f(cx)} ${f(y + r * .08)}V${f(cy - w * 1.6)}" stroke="#5a2440" stroke-width="${f(r * .012)}"/>` + glow(cx, cy, r * .14, '#ffd36b', .7)
        + `<path d="M${f(cx - w)} ${f(cy - w * 1.4)}H${f(cx + w)}L${f(cx + w * 1.2)} ${f(cy + w)}L${f(cx)} ${f(cy + w * 2)}L${f(cx - w * 1.2)} ${f(cy + w)}Z" fill="#ffcf55" stroke="#a8740f" stroke-width="${f(r * .01)}"/>`;
    };
    return clip + glow(x, y + r * .25, r * .9, '#ffe2a3', .75) + `<circle cx="${x}" cy="${f(y + r * .3)}" r="${f(r * .3)}" fill="#fff1c8" opacity=".85"/>`
      + `<path d="M${f(x - r)} ${f(y + r * .02)}H${f(x + r)}V${f(y + r * 1.1)}H${f(x - r)}Z${arches}" fill="#5a2a52" fill-rule="evenodd" opacity=".82" clip-path="url(#${cid})"/>`
      + `<path d="M${f(x - r)} ${f(y + r * .02)}H${f(x + r)}" stroke="#f2c14e" stroke-width="${f(r * .025)}" opacity=".8" clip-path="url(#${cid})"/>`
      + lantern(-.2, .5) + lantern(.64, .42) + st(-.5, -.55, .06, '#fff6d6') + st(.42, -.68, .05, '#fff6d6') + dot(.1, -.8, .018) + dot(-.2, -.7, .014) + dot(.7, -.3, .016);
  }
  // 14: a violet sky with drifting nebula, a great crescent, a beam of light onto the domes of a garden mosque.
  const dome = (a: number, w: number, h: number) => { const cx = x + a * r; return `M${f(cx - w * r)} ${f(y + r * .7)}Q${f(cx - w * r)} ${f(y + r * (.7 - h))} ${f(cx)} ${f(y + r * (.7 - h * 1.25))}Q${f(cx + w * r)} ${f(y + r * (.7 - h))} ${f(cx + w * r)} ${f(y + r * .7)}Z`; };
  const sky = glow(x - r * .4, y - r * .1, r * .7, '#ff7ac8', .42) + glow(x + r * .45, y + r * .2, r * .6, '#4fe0d0', .32) + glow(x + r * .4, y - r * .5, r * .45, '#fff2c4', .5);
  const beam = `<path d="M${f(x + r * .3)} ${f(y - r)}L${f(x + r * .52)} ${f(y - r)}L${f(x + r * .1)} ${f(y + r)}L${f(x - r * .3)} ${f(y + r)}Z" fill="#fff6d6" opacity=".14" clip-path="url(#${cid})"/>`;
  const town = `<path d="${dome(0, .2, .3)}${dome(-.42, .13, .2)}${dome(.42, .13, .2)}M${f(x - r * .7)} ${f(y + r * .7)}V${f(y + r * .1)}H${f(x - r * .64)}V${f(y + r * .7)}ZM${f(x + r * .64)} ${f(y + r * .7)}V${f(y + r * .05)}H${f(x + r * .7)}V${f(y + r * .7)}ZM${f(x - r)} ${f(y + r * .68)}H${f(x + r)}V${f(y + r * 1.1)}H${f(x - r)}Z" fill="#120c3a" opacity=".88" clip-path="url(#${cid})"/>`;
  const lights = [[-.42, .62], [0, .6], [.42, .62], [-.15, .64], [.15, .64]].map(([a, b]) => `<circle cx="${f(x + a * r)}" cy="${f(y + b * r)}" r="${f(r * .022)}" fill="#ffd36b"/>`).join('');
  return clip + sky + beam + st(-.62, -.42, .055) + st(.08, -.72, .045, '#cfe6ff') + st(-.2, -.2, .035) + st(.72, .12, .04, '#ffe0f0')
    + [[-.4, -.7], [-.75, .05], [.2, -.4], [.6, -.75], [-.05, .05], [.78, -.25], [-.55, .32]].map(([a, b], i) => dot(a, b, i % 2 ? .012 : .018, .85)).join('')
    + glow(x + r * .42, y - r * .46, r * .32, '#fff2c4', .7) + `<path d="${crescentAt(x + r * .4, y - r * .46, r * .2)}" fill="#ffe7a3"/>`
    + town + lights;
}

/** Expressions an actor can show for a moment: classes `xp-{name}` on the character (actor.ts). The first six are
 *  round 5's; think, laugh, kind, dua, peace (salam), wink and aside (a look towards a pointing hand) came with the v5
 *  feelings and personalities (owner approval 2026-12-01). */
export const XPS = ['happy', 'wow', 'sleepy', 'calm', 'proud', 'star', 'think', 'laugh', 'kind', 'dua', 'peace', 'wink', 'aside'] as const;
/** The faces of phase 2's feelings (owner go 2026-12-01): an actor does not carry them; each is drawn into the head the
 *  first time its feeling plays (`faceGroup()`), so a character that never feels them costs nothing more. */
export const XPS2 = ['thanks', 'shy', 'set', 'excited', 'relief', 'listen', 'yawn', 'read'] as const;
export type Xp = (typeof XPS)[number] | (typeof XPS2)[number];

/** Two colours mixed (t = 0 → a, 1 → b). */
function mix(a: string, b: string, t: number): string {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return `#${A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
}

// --- v5 (owner approval 2026-12-01, "cuter, like Duolingo", our own art): every character is built from rounded
// shapes in flat colour with one shade step, no outlines and no gradients: a capsule head, white pill eyes whose lids
// and cheeks carry the feeling, a rounded nose, a mouth pulled to one side, thick capsule arms with one elbow, big
// round hands (half the head's width), a pill shadow. Inside a character the head is 100 wide with its centre at
// (0, 0), y down (`u` units); the 200 × 262 box shows them through translate(100 hy) scale(K). Cloth details, worn
// pieces and things to hold drawn before v5 keep their art, in their old box units, mapped onto the new body.
const K = .74;
type Plan = { kid: boolean; sit: boolean; top: number; W: number; hemW: number; hem: number; G: number; sh: [number, number]; rest: [number, number]; shoeW: number; hy: number; sx: number; sy: number };
function plan(f: Fig): Plan {
  const sit = f.pose === 1;
  return kid(f)
    ? { kid: true, sit, top: 60, W: 56, hemW: 62, hem: sit ? 142.8 : 174, G: 186, sh: [34, 90], rest: [66, 148], shoeW: 30, hy: 110.2, sx: 1.117, sy: 1.2 }
    : { kid: false, sit, top: 58, W: 66, hemW: 72, hem: sit ? 164 : 204, G: 216, sh: [42, 94], rest: [80, 170], shoeW: 34, hy: 88, sx: 1.2973, sy: 1.5369 };
}
const n2 = (n: number) => Math.round(n * 100) / 100;
/** u units → the box. */
const U = (P: Plan) => `translate(100 ${P.hy}) scale(${K})`;
/** The old box units (cloth details, worn pieces) → u units on the new body. */
const OLD = (P: Plan) => `translate(0 ${P.top}) scale(${P.sx} ${P.sy}) translate(-100 -145)`;
const rr = (x: number, y: number, w: number, h: number, r: number, c: string, extra = '') =>
  `<rect x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}" rx="${n2(Math.min(r, w / 2, h / 2))}" fill="${c}"${extra ? ' ' + extra : ''}/>`;
const cap = (pts: number[][], w: number, c: string) => `<polyline points="${pts.map((p) => n2(p[0]) + ',' + n2(p[1])).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
/** Takes out the group that starts with `open` (its own nested groups with it): [that group, the rest]. */
function takeGroup(svg: string, open: string): [string, string] {
  const i = svg.indexOf(open);
  if (i < 0) return ['', svg];
  let d = 0, j = i;
  const re = /<g[\s>]|<\/g>/g;
  re.lastIndex = i;
  for (let m = re.exec(svg); m; m = re.exec(svg)) { d += m[0] === '</g>' ? -1 : 1; if (!d) { j = m.index + 4; break; } }
  return j > i ? [svg.slice(i, j), svg.slice(0, i) + svg.slice(j)] : ['', svg];
}
const capsuleD = (cx: number, hw: number, y0: number, y1: number) => `M${n2(cx - hw)},${n2(y0 + hw)} A${n2(hw)},${n2(hw)} 0 0 1 ${n2(cx + hw)},${n2(y0 + hw)} L${n2(cx + hw)},${n2(y1 - hw * .8)} Q${n2(cx + hw)},${y1} ${n2(cx + hw * .2)},${y1} L${n2(cx - hw * .2)},${y1} Q${n2(cx - hw)},${y1} ${n2(cx - hw)},${n2(y1 - hw * .8)} Z`;
/** The torso: a half-circle top, straight sides that flare a little, a soft hem (u units, or the old box units). */
function torsoD(P: Plan, old = false): string {
  const X = (u: number) => n2(old ? 100 + u / P.sx : u), Y = (v: number) => n2(old ? 145 + (v - P.top) / P.sy : v);
  const W = P.W, cy = P.top + W, hw = P.hemW, hem = P.hem, rx = old ? n2(W / P.sx) : W, ry = old ? n2(W / P.sy) : W;
  return `M${X(-W)},${Y(cy)} A${rx},${ry} 0 0 1 ${X(W)},${Y(cy)} L${X(hw)},${Y(hem - 16)} Q${X(hw)},${Y(hem)} ${X(hw - 16)},${Y(hem)} L${X(-hw + 16)},${Y(hem)} Q${X(-hw)},${Y(hem)} ${X(-hw)},${Y(hem - 16)} Z`;
}
const SHOE = '#6B4530';
let HEAD_P: Profile | null = null;
/** The head's half-width at height y (its outline, as the turn carries it). */
const headHalf = (y: number) => (HEAD_P ??= new Profile([`<path d="${HEADPATH}"/>`])).at(y);
/** The robe's outline as a turn shows it: the torso narrowed by `m` (√(cos²ψ + 0.84² sin²ψ) for the robe itself, less
 *  for a line inside it). */
/** The inside of hair that hangs round the back (a rounded rect, as the standing figure draws it), turned: the back
 *  half of a round section seen from in front, so in the front view it is exactly the flat shape (its dark inside showing
 *  beside the head or the neck) and turning it slides round behind with its section. Its outside (`turnSvg` of the back,
 *  which folds away out of view) comes over it as the turn goes on. */
function insideTurn(x: number, y: number, w: number, h: number, r: number, fill: string, psi: number, prof: Profile, k: number): string {
  const cs = Math.cos(psi), sn = Math.sin(psi), pts: [number, number][] = [];
  const arc = (cx: number, cy: number, a0: number) => { for (let i = 0; i <= 8; i++) { const a = a0 + (i / 8) * (Math.PI / 2); pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } };
  const edge = (x0: number, y0: number, x1: number, y1: number) => { for (let i = 1; i < 12; i++) pts.push([x0 + ((x1 - x0) * i) / 12, y0 + ((y1 - y0) * i) / 12]); };
  arc(x + w - r, y + r, -Math.PI / 2); edge(x + w, y + r, x + w, y + h - r);
  arc(x + w - r, y + h - r, 0); edge(x + w - r, y + h, x + r, y + h);
  arc(x + r, y + h - r, Math.PI / 2); edge(x, y + h - r, x, y + r);
  arc(x + r, y + r, Math.PI); edge(x + r, y, x + w - r, y);
  const d = pts.map(([px, py], i) => { const R = prof.at(py), z = -k * Math.sqrt(Math.max(0, R * R - px * px)); return `${i ? 'L' : 'M'}${n2(px * cs + z * sn)},${n2(py)}`; }).join('');
  return `<path d="${d}Z" fill="${fill}"/>`;
}
function torsoSil(P: Plan, m: number): string {
  const W = P.W, cy = P.top + W, hw = P.hemW, hem = P.hem, X = (u: number) => n2(u * m);
  return `M${X(-W)},${cy} A${n2(Math.max(0.5, W * m))},${W} 0 0 1 ${X(W)},${cy} L${X(hw)},${hem - 16} Q${X(hw)},${hem} ${X(hw - 16)},${hem} L${X(-hw + 16)},${hem} Q${X(-hw)},${hem} ${X(-hw)},${hem - 16} Z`;
}

/** The robe's outline as a polygon (its shoulder arc sampled), narrowed by m, its side s narrowed again by q (which may go
 *  past the middle): the part of the robe that stands in front of an arm going round behind it. The near edge keeps the
 *  robe's own shape (a cut straight down showed as a hard line across the sleeve and the hair). */
function robeCover(P: Plan, m: number, s: number, q: number, qs = q): string {
  const W = P.W, cy = P.top + W, hw = P.hemW, hem = P.hem, pts: number[][] = [];
  for (let i = 0; i <= 16; i++) { const a = Math.PI * (1 - i / 16); pts.push([W * Math.cos(a), cy - W * Math.sin(a), q]); }
  // (`qs`: the side below the shoulder's arc and the hem, which may lag the arc so the side runs clear of a hand)
  pts.push([hw, hem - 16, qs], [hw - 4, hem - 4, qs], [hw - 16, hem, qs], [-hw + 16, hem, qs], [-hw + 4, hem - 4, qs], [-hw, hem - 16, qs]);
  return 'M' + pts.map(([x, y, k]) => `${n2(x * s > 0 ? x * m * k : x * m)},${n2(y)}`).join(' L') + ' Z';
}
/** The robe's half width at height y (its outline: the shoulder arc, then the sides out to the hem). */
function robeHalf(P: Plan, y: number): number {
  const W = P.W, cy = P.top + W;
  return y <= cy ? Math.sqrt(Math.max(0, W * W - (cy - y) ** 2)) : W + (P.hemW - W) * Math.min(1, (y - cy) / Math.max(1, P.hem - 16 - cy));
}

// ---------- arms and hands (u units)
type Hand = 'fist' | 'wave' | 'cup' | 'palm' | 'thumb' | 'point' | 'raise' | 'grip';
type ArmS = { x: number; y: number; hand?: Hand; bend?: number; elbow?: number[]; front?: boolean; elbowIn?: boolean; /** a turned still's hand behind the back */ back?: boolean };
/** A two-piece arm (equal capsules sharing an elbow) from the shoulder S0 to the hand H. */
function armPts(S0: number[], H: number[], bend: number, sd: number, elbowIn?: boolean, EL?: number[]) {
  const dx = H[0] - S0[0], dy = H[1] - S0[1], d = Math.hypot(dx, dy) || 1;
  let px = -dy / d, py = dx / d;
  if (((px * sd + py * .2) < 0) !== !!elbowIn) { px = -px; py = -py; }
  const E = EL || [(S0[0] + H[0]) / 2 + px * bend * d / 2, (S0[1] + H[1]) / 2 + py * bend * d / 2];
  const bent = !!EL || bend > .01;
  const from = bent ? E : S0;
  const fx = H[0] - from[0], fy = H[1] - from[1], fd = Math.hypot(fx, fy) || 1;
  const wrist = [H[0] - fx / fd * 34, H[1] - fy / fd * 34];
  return { pts: bent ? [S0, E, wrist] : [S0, wrist], ang: Math.atan2(fy, fx), E };
}
/** A hand: a big circle, fingers only for a wave, a point or a thumbs up; a cupped palm for du'a. */
function hand5(h: number[], ang: number, type: Hand, S: string, sd: number): string {
  const [x, y] = h, r = 25;
  if (type === 'wave' || type === 'point') {
    // A palm, four fingers and a thumb (hands.ts: the players draw the same shapes): open and fanned for a wave, a fist
    // with the index straight out on the side that is up for a point.
    const Sd = SKIN.find(([a]) => a === S)?.[1] ?? shade(S, -.12);
    const H = type === 'wave' ? openHandSpec(sd < 0 ? -1 : 1, 1.15) : pointSpec(sd * (Math.cos(ang) * sd < 0 ? 1 : -1) < 0 ? -1 : 1);
    return `<g transform="translate(${n2(x)} ${n2(y)}) rotate(${n2(ang * 180 / Math.PI)})">${handSvg(H, S, Sd)}</g>`;
  }
  if (type === 'grip') {
    const Sd = SKIN.find(([a]) => a === S)?.[1] ?? shade(S, -.12);
    return `<g transform="translate(${n2(x)} ${n2(y)})">${handSvg(gripSpec(sd < 0 ? 1 : -1), S, Sd)}</g>`;
  }
  if (type === 'cup') return `<g transform="translate(${n2(x)},${n2(y)}) rotate(${n2(sd * 8)})"><path d="M-23,-9 Q-23,-13 -19,-13 L19,-13 Q23,-13 23,-9 Q23,15 0,15 Q-23,15 -23,-9 Z" fill="${S}"/></g>`;
  if (type === 'raise') {
    // The takbir: the hand open, fingers together pointing up, the palm towards the qibla, the thumb by the ear.
    const ux = Math.cos(ang), uy = Math.sin(ang), tx = -sd * .94, ty = -.34;
    return cap([[x - ux * 6, y - uy * 6], [x + ux * 20, y + uy * 20]], 31, S) + cap([[x - ux * 4, y - uy * 4], [x - ux * 4 + tx * 17, y - uy * 4 + ty * 17]], 13, S);
  }
  if (type === 'palm') return `<g transform="translate(${n2(x)},${n2(y - 6)}) rotate(${n2(-sd * 10)})">${rr(-31, -10, 62, 20, 10, S)}</g>`;
  if (type === 'thumb') {
    // A thumbs up that cannot be misread: a squarer fist with two finger creases (one shade darker) and the thumb
    // rising from its inner top corner, leaning a little outward (a lone digit in the middle read as a raised finger).
    const Sd = SKIN.find(([a]) => a === S)?.[1] ?? shade(S, -.12);
    return `<g transform="translate(${n2(x)} ${n2(y)})">${handSvg(thumbSpec(sd < 0 ? 1 : -1), S, Sd)}</g>`;
  }
  // Gold: a hand hanging at rest is relaxed (fingers together, a little curled, the thumb in front towards the body),
  // smaller than a fist, so it reads as a hand at the hip, never a paddle.
  if (ANIME && tidy() && type === 'fist' && Math.sin(ang) > .55) return restHand(x, y, ang, S, sd);
  if (celOn()) return animeHand(x, y, ang, S, sd);
  return `<circle cx="${n2(x)}" cy="${n2(y)}" r="${r}" fill="${S}"/>`;
}
/** The anime hand at rest or raised: a palm with the fingers together (two creases part them), the thumb on the side
 *  towards the body (or the head, raised), and its underside a hard step darker. Drawn along the forearm's angle. */
function animeHand(x: number, y: number, ang: number, S: string, sd: number): string {
  const Sd = SKIN.find(([a]) => a === S)?.[1] ?? shade(S, -.12), sn = Math.sin(ang);
  const t = Math.abs(sn) > .3 ? Math.sign(sd * sn) || 1 : Math.sign(-Math.cos(ang)) || 1;
  // (local units: x out along the forearm, y across it; t = the side the thumb is on)
  const palm = `M-15,-15 Q-15,-19 -7,-19.5 L7,-20 Q25,-20 25,0 Q25,20 7,20 L-7,19.5 Q-15,19 -15,15 Z`;
  const thumb = `M-9,${-t * 13} Q-2,${-t * 26} 9,${-t * 24} Q15,${-t * 22.5} 12,${-t * 17} Q6,${-t * 13} 1,${-t * 9} Z`;
  const cr = (yy: number, x0: number) => `<path d="M${x0},${yy} L22,${yy}" stroke="${Sd}" stroke-width="2.6" stroke-linecap="round"/>`;
  const id = `fg${++uid}`;
  return `<g transform="translate(${n2(x)} ${n2(y)}) rotate(${n2(ang * 180 / Math.PI)})"><path d="${palm}" fill="${S}"/><clipPath id="${id}"><path d="${palm}"/></clipPath>`
    + `<g clip-path="url(#${id})"><path d="M-30,${t * 10} Q6,${t * 15} 40,${t * 7} L40,${t * 40} L-30,${t * 40} Z" fill="${Sd}"/></g>`
    + FIST_CREASES(t).map(([yy, x0]) => cr(yy, x0)).join('')
    + `<path d="${thumb}" fill="${S}"/><path d="M-1,${-t * 11} Q5,${-t * 15.5} 10,${-t * 16.5}" fill="none" stroke="${Sd}" stroke-width="2.6" stroke-linecap="round"/></g>`;
}
let HANDK = 1;
function restHand(x: number, y: number, ang: number, S: string, sd: number): string {
  const Sd = SKIN.find(([a]) => a === S)?.[1] ?? shade(S, -.12), t = sd;
  // (local units: x down the forearm to the fingertips, y across it; t = the side towards the body, where the palm faces
  // and the thumb lies in front). A soft mitten widening from the wrist, the fingers' tips curling in towards the palm,
  // two short finger lines at the tip, the thumb a lobe in front; one hard shade away from the light.
  const Y = (v: number) => n2(v * t);
  const palm = `M-12,${Y(-11)} C2,${Y(-15)} 17,${Y(-15.5)} 23.5,${Y(-7)} C28,${Y(-1)} 27,${Y(9)} 19,${Y(12.5)} C11,${Y(15.5)} 0,${Y(14)} -12,${Y(11)} Z`;
  const thumb = `M-7,${Y(8)} C-1,${Y(19)} 9,${Y(21)} 14,${Y(16.5)} C17,${Y(13)} 12,${Y(9)} 5,${Y(6.5)} Z`;
  // the light from the top left, in the hand's own units
  const c = Math.cos(ang), sn = Math.sin(ang), lx = -10 * c - 7 * sn, ly = 10 * sn - 7 * c;
  const id = `fg${++uid}`, id2 = `fg${++uid}`;
  const shadeIn = (d: string, cid: string) => `<clipPath id="${cid}"><path d="${d}"/></clipPath><g clip-path="url(#${cid})"><path fill-rule="evenodd" fill="${Sd}" transform="translate(${n2(lx * .55)} ${n2(ly * .55)})" d="M-99,-99H99V99H-99Z${d}"/></g>`;
  return `<g transform="translate(${n2(x)} ${n2(y)}) rotate(${n2(ang * 180 / Math.PI)})${HANDK !== 1 ? ` scale(${HANDK})` : ''}"><path d="${palm}" fill="${S}"/>${shadeIn(palm, id)}`
    + `<path d="M15.5,${Y(-9)} Q21.5,${Y(-7.5)} 24.5,${Y(-3)} M13,${Y(-2.5)} Q19,${Y(-1.5)} 24,${Y(2.5)}" fill="none" stroke="${Sd}" stroke-width="2.3" stroke-linecap="round"/>`
    + `<path d="${thumb}" fill="${S}"/>${shadeIn(thumb, id2)}</g>`;
}
/** A watch on the wrist (round 5's accessory): a dark band across the sleeve's end with a gold face. */
function watch5(W: number[], ang: number): string {
  const x = W[0] + Math.cos(ang) * 8, y = W[1] + Math.sin(ang) * 8;
  return `<g transform="translate(${n2(x)},${n2(y)}) rotate(${n2(ang * 180 / Math.PI)})">${rr(-6, -18, 12, 36, 6, '#2a2d38')}<circle r="8.5" fill="#E8B04A"/><circle r="6" fill="#FFF8E6"/></g>`;
}
const shoulder = (P: Plan, sd: number) => [sd * P.sh[0], P.sh[1]];
/** A forearm's shade on a cape: square at the elbow (a round end there drew a hook where the upper arm goes under). */
const foreCast = (pts: number[][], c: string) => {
  const [E, W] = [pts[0], pts[pts.length - 1]];
  return `<line x1="${n2(E[0])}" y1="${n2(E[1])}" x2="${n2(W[0])}" y2="${n2(W[1])}" stroke="${c}" stroke-width="48"/><circle cx="${n2(W[0])}" cy="${n2(W[1])}" r="24" fill="${c}"/>`;
};
/** A whole front arm's shade on the robe: none round the shoulder (it rose there as a lump by the collar), starting a
 *  little way down the upper arm, then the full rim to the wrist. */
const armCast = (pts: number[][], c: string, w = 48) => {
  const [S, N] = pts, d = Math.hypot(N[0] - S[0], N[1] - S[1]) || 1, k = Math.min(.45, 14 / d);
  const s0 = [S[0] + (N[0] - S[0]) * k, S[1] + (N[1] - S[1]) * k], W = pts[pts.length - 1];
  return `<path d="M${[s0, ...pts.slice(1)].map((q) => `${n2(q[0])},${n2(q[1])}`).join(' L')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`
    + `<circle cx="${n2(W[0])}" cy="${n2(W[1])}" r="${w / 2}" fill="${c}"/>`;
};
/** Gold: a sleeve over the robe casts its shade away from the light (down and right) and keeps a thin deep line round
 *  its edge, so a white sleeve on a white thobe reads as an arm (rulebook 17.3: a line where same colours overlap). */
const goldArmCast = (pts: number[][], c: string) => `<g transform="translate(4 5)">${armCast(pts, c, 46)}</g>${armCast(pts, deepOf(c), 43)}`;
/** One arm. `part`: the whole arm, or the upper arm / forearm alone (a hijab's cape covers the upper arm and the
 *  forearm lies over it). `front`: across the body, it casts one shade step onto the torso so a white sleeve still
 *  reads on a white thobe (`over`: a cape's outline, for a forearm lying over it); `rim` gives the same step all round (the rig's arms turn, so no fixed clip can follow them). */
function arm5(P: Plan, k: Pair, skin: string, sd: number, a: ArmS, o: { part?: 'all' | 'upper' | 'fore'; rim?: boolean; watch?: boolean; cuff?: string; over?: string } = {}): string {
  const part = o.part ?? 'all';
  const H = [a.x, a.y];
  const A = armPts(shoulder(P, sd), H, a.bend || 0, sd, a.elbowIn, a.elbow);
  let pts = A.pts;
  if (part === 'fore') { if (pts.length < 3) return ''; pts = pts.slice(1); }
  if (part === 'upper') pts = pts.length < 3 ? [pts[0], [(pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2]] : pts.slice(0, 2);
  const ht = a.hand || 'fist';
  let g = '';
  if (o.rim) g += cap(pts, 44, k[1]);
  // `over`: a forearm lying over a hijab's cape casts its shade on the cape too, so a white sleeve reads on white cloth.
  // (On the cape only: below it the whole arm, drawn first, already casts it on the robe.)
  // A hanging arm casts the same step on the robe where it lies over it (friend streak report 2026-12-08: a sleeve in
  // the robe's own colour vanished into it and the hands looked loose beside the hem).
  else if (!a.front && part === 'all') { const id = `fg${++uid}`; g += `<clipPath id="${id}"><path d="${torsoD(P)}"/></clipPath><g clip-path="url(#${id})">${tidy() ? goldArmCast(pts, k[1]) : armCast(pts, k[1])}</g>`; }
  else if (a.front && (part !== 'fore' || o.over)) { const id = `fg${++uid}`; g += `<clipPath id="${id}"><path d="${part === 'fore' ? o.over : torsoD(P)}"/></clipPath><g clip-path="url(#${id})">${part === 'fore' ? foreCast(pts, k[1]) : part === 'upper' ? cap(pts, 48, k[1]) : tidy() ? goldArmCast(pts, k[1]) : armCast(pts, k[1])}</g>`; }
  HANDK = P.kid ? .84 : 1;
  if (part !== 'upper' && ht !== 'wave') g += hand5(H, A.ang, ht, skin, sd);
  // (anime: the sleeve's underside a hard step darker, the lit cloth laid over it towards the light)
  // (clean: light cloth keeps a soft deep edge so a white sleeve reads on a white ground, and the lit cloth stays inside the
  // sleeve's outline instead of poking past it on the lit side, where it left the sleeve's edge broken)
  if (CLEAN && lightCloth(k[0])) g += cap(pts, 42.4, deepOf(k[1]));
  const lo = CLEAN ? -2.4 : -3.5;
  g += celOn() ? cap(pts, 38, k[1]) + `<g transform="translate(${lo} ${lo})">${cap(pts, 31, k[0])}</g>` : cap(pts, 38, k[0]);
  const W = pts[pts.length - 1];
  // Gold: every sleeve ends in a cuff (rulebook 14.1), a band a step deeper than the sleeve, so the sleeve has a clean
  // end above the hand.
  if (GS && part !== 'upper' && !o.cuff && ht !== 'wave') o = { ...o, cuff: SUIT ? BR.b : goldShade(k[0], .06, 8) };
  if (part !== 'upper' && o.cuff) { const p = pts[pts.length - 2], dd = Math.hypot(W[0] - p[0], W[1] - p[1]) || 1, ux = (W[0] - p[0]) / dd, uy = (W[1] - p[1]) / dd; g += `<line x1="${n2(W[0] - ux * 13)}" y1="${n2(W[1] - uy * 13)}" x2="${n2(W[0] - ux * 3)}" y2="${n2(W[1] - uy * 3)}" stroke="${o.cuff}" stroke-width="38"/>`; }
  if (part !== 'upper' && o.watch) g += watch5(W, A.ang);
  if (part !== 'upper' && ht === 'wave') g += hand5(W, A.ang, 'wave', skin, sd);
  return g;
}
/** Gold: the arms hang close beside the robe with a soft bend at the elbow, the hands at the hips touching the robe's
 *  edge (not paddles held out from the body), so the silhouette reads arm, hand, robe. */
const restArm = (P: Plan, sd: number): ArmS => (tidy() ? { x: sd * (P.kid ? (CLEAN && !GS ? 64 : 58.5) : 70), y: P.kid ? 152 : 178, bend: .1 } : { x: sd * P.rest[0], y: P.rest[1] });
/** The cuff band of the robes that have one. */
const cuffOf = (f: Fig) => f.outfit === 23 ? '#FFC800' : f.outfit === 24 || f.outfit === 26 ? '#FFD84A' : f.outfit === 7 || f.outfit === 25 ? '#f2c14e' : f.outfit === 27 ? '#e6cd8a' : f.outfit === 28 ? '#9e2a2b' : f.outfit === 29 ? '#cfd8ff' : f.outfit === 30 ? '#d8dde8' : DV_CUFF[f.outfit] ?? '';

// ---------- what each hand holds: the old item art kept, scaled by `s` so the old point `o` lands on `m` (u units,
// an adult's body); the hands go where the old drawing held it, through the same mapping, so the grip stays on the
// handle. null = that arm hangs at rest.
type HoldSpec = { o: [number, number]; m: [number, number]; s: number; l: [number, number] | null; r: [number, number] | null; lh?: Hand; rh?: Hand; dl?: [number, number]; dr?: [number, number]; el?: [number, number]; er?: [number, number]; top?: boolean };
type Nudge = Partial<Pick<HoldSpec, 'lh' | 'rh' | 'dl' | 'dr' | 'el' | 'er' | 'top'>>;
const ONE = (r: [number, number], m: [number, number], s: number, n: Nudge = {}): HoldSpec => ({ o: r, m, s, l: null, r, ...n });
const TWO = (l: [number, number], r: [number, number], m: [number, number], s: number, n: Nudge = {}): HoldSpec => ({ o: [(l[0] + r[0]) / 2, (l[1] + r[1]) / 2], m, s, l, r, ...n });
/** The v5 hands are big (half the head), so a hand that held an item's middle before moves to its edge or under it
 *  (dl / dr, u units) and the item shows. */
const HOLD: Record<number, HoldSpec> = {
  1: ONE([126, 200], [50, 128], 1.5),                                        // masbaha, hanging from the hand
  2: TWO([66, 206], [134, 206], [0, 146], 1.5, { dl: [-2, 12], dr: [2, 12], lh: 'grip', rh: 'grip' }), // an open mushaf, held from below
  3: TWO([76, 202], [124, 202], [0, 165], 1.5, { top: true, dl: [-14, 4], dr: [14, 4] }), // the book stand (sitting), the mushaf over the hands
  5: ONE([142, 196], [90, 118], 1.6),                                        // lantern
  6: ONE([142, 196], [90, 118], 1.6),                                        // golden lantern
  7: TWO([80, 204], [120, 204], [0, 140], 1.6, { dl: [-6, 30], dr: [6, 30] }), // jar of light
  8: ONE([152, 122], [70, 60], 1.1),                                         // crescent balloon, the hand raised
  9: ONE([142, 196], [90, 118], 1.6),                                        // fanous
  10: TWO([66, 204], [146, 176], [0, 140], 1.4),                             // suhoor drum and its stick
  11: TWO([68, 206], [132, 206], [0, 150], 1.5, { dl: [2, 14], dr: [-2, 14], lh: 'grip', rh: 'grip' }), // plate of dates
  12: TWO([80, 204], [120, 204], [0, 158], 1.6, { dl: [-4, 20], dr: [4, 20] }), // mabkhara
  13: TWO([70, 214], [160, 206], [16, 140], 1.6, { top: true, dl: [0, 10], dr: [6, 2] }), // finjan and dallah, over the hands
  14: TWO([70, 214], [138, 196], [8, 140], 1.6, { top: true, dl: [0, 10], dr: [6, 2] }), // tea glass and teapot, over the hands
  15: TWO([84, 206], [116, 206], [0, 160], 1.5, { dl: [-2, 12], dr: [2, 12] }), // bouquet
  16: TWO([68, 210], [132, 210], [0, 150], 1.5, { dl: [0, 10], dr: [0, 10], lh: 'grip', rh: 'grip' }), // Eid gift
  17: ONE([140, 222], [54, 132], 1.6, { top: true }),                     // rosewater, over the hand
  18: ONE([142, 186], [88, 116], 1.5),                                       // mishkat
  19: TWO([86, 210], [114, 210], [0, 150], 1.6, { dl: [-6, 16], dr: [6, 16] }), // orb of the heavens
  20: ONE([137, 205], [60, 118], 1.6, { top: true }),                      // suhoor water, over the hand
  21: TWO([68, 210], [132, 210], [0, 150], 1.5, { dl: [0, 10], dr: [0, 10] }), // Zanzibar chest (Devoted, Rajab)
  22: TWO([66, 206], [134, 206], [0, 146], 1.5, { dl: [-4, 16], dr: [4, 16] }), // notebook of Ramadan goals (Devoted, Sha'ban)
  23: ONE([126, 200], [50, 128], 1.5),                                       // olive-wood beads (Devoted, Ramadan)
  24: TWO([68, 206], [132, 206], [0, 150], 1.5, { dl: [2, 14], dr: [-2, 14] }), // tray of ma'amoul (Devoted, Shawwal)
  25: ONE([140, 198], [88, 120], 1.5),                                       // jabana coffee pot (Devoted, Dhul Qa'dah)
  26: ONE([137, 205], [60, 118], 1.6, { top: true }),                      // Zamzam flask (Devoted, Dhul Hijjah)
  27: ONE([140, 198], [88, 120], 1.5),                                       // lidded water jug (Devoted, Muharram)
  28: ONE([137, 205], [60, 118], 1.6, { top: true }),                      // brass compass (Devoted, Safar)
  29: TWO([86, 210], [114, 210], [0, 160], 1.5, { dl: [-2, 12], dr: [2, 12] }), // tulip vase (Devoted, Rabi' al-Awwal)
  30: TWO([68, 210], [132, 210], [0, 150], 1.5, { dl: [0, 10], dr: [0, 10] }), // rattan fruit basket (Devoted, Rabi' al-Akhir)
  31: TWO([70, 216], [138, 198], [8, 140], 1.6, { top: true, dl: [0, 10], dr: [6, 2] }), // teapot and piala (Devoted, Jumada al-Ula)
  32: ONE([142, 194], [90, 118], 1.6),                                       // Maghreb lantern (Devoted, Jumada al-Akhirah)
};
/** The arms (and what they hold) for the character's own pose: `back` before the body, `front` after it; `fore`
 *  goes over the head when a cape covers the chest. */
/** Where a rider's hands hold the reins (old box units, x from the middle). */
const REIN = [25, 140];
function holdParts(f: Fig, P: Plan, capeOver: boolean, ride = false): { back: string; front: string; fore: string } {
  const k = sleeve(f), skin = SKIN[f.skin][0], cuff = cuffOf(f);
  const kx = P.kid ? 62 / 72 : 1, ky = P.kid ? 114 / 146 : 1;
  const map = (u: number, v: number) => [u * kx, P.top + (v - 58) * ky];
  let back = '', front = '', fore = '';
  const watchSide = f.acc === 1 ? -1 : 0;
  if (ride) {
    // Riding: both hands hold the reins low in front, above the saddle (what is held waits until they get down).
    for (const sd of [-1, 1]) {
      const [x, y] = map(sd * REIN[0], REIN[1]), [ex, ey] = map(sd * 74, 150);
      const a: ArmS = { x, y, hand: 'fist', elbow: [ex, ey], front: true };
      if (capeOver) { front += arm5(P, k, skin, sd, a, { part: 'upper' }); fore += arm5(P, k, skin, sd, a, { part: 'fore', watch: sd === watchSide, cuff, over: capeD(f.wrap === 1) }); }
      else front += arm5(P, k, skin, sd, a, { watch: sd === watchSide, cuff });
    }
    return { back, front, fore };
  }
  if (f.hold === 4) {
    // Du'a: both palms cupped, raised in front of the chest.
    for (const sd of [-1, 1]) {
      const [x, y] = map(sd * 25, 116), [ex, ey] = map(sd * 88, 150);
      const a: ArmS = { x, y, hand: 'cup', elbow: [ex, ey], front: true };
      if (capeOver) { front += arm5(P, k, skin, sd, a, { part: 'upper' }); fore += arm5(P, k, skin, sd, a, { part: 'fore', watch: sd === watchSide, cuff, over: capeD(f.wrap === 1) }); }
      else front += arm5(P, k, skin, sd, a, { watch: sd === watchSide, cuff });
    }
    const [gx, gy] = map(0, 86);
    const glowArc = `<path class="fg-glow" d="M${n2(gx - 22)},${n2(gy)} Q${n2(gx)},${n2(gy - 22)} ${n2(gx + 22)},${n2(gy)}" fill="none" stroke="#FFE7A3" stroke-width="6" stroke-linecap="round" opacity=".7"/>`;
    if (capeOver) fore += glowArc; else front += glowArc;
    return { back, front, fore };
  }
  const H = HOLD[f.hold];
  // The old point o → m: item art in the old box units, a kid's a little smaller.
  const s = H ? H.s * (P.kid ? .88 : 1) : 1;
  const [mu, mv] = H ? map(H.m[0], H.m[1]) : [0, 0];
  const at = (p: [number, number]) => [mu + (p[0] - H!.o[0]) * s, mv + (p[1] - H!.o[1]) * s];
  let item = '';
  if (H) {
    ITEM_ONLY = true;
    try { item = holds(f); } finally { ITEM_ONLY = false; }
    // `fg-item` + its grip (`data-o`, item units): the path's player swings a masbaha round on it (folkDraw.ts).
    item = `<g class="fg-item" data-o="${H.o[0]} ${H.o[1]}" transform="translate(${n2(mu)} ${n2(mv)}) scale(${s}) translate(${-H.o[0]} ${-H.o[1]})">${item}</g>`;
  }
  const sides: [number, [number, number] | null | undefined, Hand | undefined, [number, number] | undefined, [number, number] | undefined][] = [[-1, H?.l, H?.lh, H?.dl, H?.el], [1, H?.r, H?.rh, H?.dr, H?.er]];
  let arms = '', foreArms = '', upper = '';
  for (const [sd, o, hd, nd, eo] of sides) {
    const watchOn = sd === watchSide;
    if (!H || !o) {
      // Gold: the resting arm hangs in front of the robe (outlined where it crosses it), not hidden behind the body.
      const ra = restArm(P, sd);
      if (!tidy()) back += arm5(P, k, skin, sd, ra, { watch: watchOn, cuff });
      // (under a cape the whole resting arm goes under it, the hand a little closer in, so the sleeve comes straight
      // down out of the cape's edge instead of lying over the cape or jutting out from under it like a pad)
      else if (capeOver) upper += arm5(P, k, skin, sd, { ...ra, x: sd * (P.kid ? 52 : 60), y: ra.y + 4 }, { watch: watchOn, cuff });
      else arms += arm5(P, k, skin, sd, ra, { watch: watchOn, cuff });
      continue;
    }
    let [x, y] = at(o);
    if (nd) { x += nd[0] * kx; y += nd[1] * ky; }
    const inFront = Math.abs(x) < P.W + 8 || y < P.top + 40;
    // `el` / `er`: the elbow, from the hand (a cup presented on the palm keeps the forearm level, out of its way).
    const a: ArmS = { x, y, hand: hd, bend: .45, front: inFront, elbow: eo ? [x + eo[0] * kx, y + eo[1] * ky] : undefined };
    if (!inFront) { arms += arm5(P, k, skin, sd, a, { watch: watchOn, cuff }); continue; }
    if (capeOver) { upper += arm5(P, k, skin, sd, a, { part: 'upper' }); foreArms += arm5(P, k, skin, sd, a, { part: 'fore', watch: watchOn, cuff, over: capeD(f.wrap === 1) }); }
    else arms += arm5(P, k, skin, sd, a, { watch: watchOn, cuff });
  }
  // The hands go over what they hold, except a small thing held up (`top`: a cup, a bottle), which the v5 hands and
  // sleeves would hide: it goes over them, the hand peeking out behind it.
  const over = (a: string, it: string) => (H?.top ? a + it : it + a);
  if (capeOver) { front += upper + arms; fore += over(foreArms, item); arms = ''; }
  else front += over(arms, item);
  return { back, front, fore };
}

// ---------- eyes and mouth (u units, on the head)
type EyeP = { lookX?: number; lookY?: number; pupil?: number; lid?: number; lidTilt?: number; cheek?: number; closed?: 'happy' | 'calm' | 'squeeze'; sparkle?: number; wink?: number; lash?: boolean };
type MouthP = { shape: 'smile' | 'flat' | 'frown' | 'grin' | 'o' | 'open'; open?: number; side?: number };
const EYE = '#FFFFFF', PUPIL = '#3C3C3C', MOUTH_V5 = '#B03A3A', TONGUE_V5 = '#F15A5A';
/** Gold: the mouth's inside a deep warm brown, the tongue rose (rulebook 14.1). */
const mouthIn = () => (GS ? '#6A2630' : MOUTH_V5), tongueC = () => (GS ? '#E7707F' : TONGUE_V5);
/** The anime eye's colours: the iris's shaded top, its body, its lit bottom; the pupil and the lid's line; the white's shade. */
const IRIS = ['#3B2416', '#6E4529', '#B98250'], PUPIL_A = '#22160F', EYE_SH = '#D9E0EE';
function eye5(cx: number, cy: number, side: number, e: EyeP, S: string, F: string): string {
  const w = 30, H0 = 40, x = cx - w / 2;
  const lid = Math.max(0, Math.min(1, e.lid || 0));
  const wink = e.wink && e.wink === side;
  if (e.closed || wink || lid > .86) {
    const k = wink ? 'happy' : e.closed || 'calm', yc = cy + (e.closed || wink ? 0 : 6);
    const d = k === 'happy' ? `M${n2(cx - 12)},${yc + 5} Q${n2(cx)},${yc - 9} ${n2(cx + 12)},${yc + 5}`
      : k === 'squeeze' ? `M${n2(cx - 11 * side)},${yc - 8} L${n2(cx + 9 * side)},${yc} L${n2(cx - 11 * side)},${yc + 8}`
        : `M${n2(cx - 12)},${yc + 1} Q${n2(cx)},${yc + 6} ${n2(cx + 12)},${yc + 1}`;
    return `<path d="${d}" fill="none" stroke="${F}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  const h = H0, top = cy - H0 / 2, bot = top + h;
  const id = `fg${++uid}`;
  const ps = e.pupil || 1;
  const pw = 13 * ps, ph = 20 * ps;
  const pcx = cx + Math.max(-1, Math.min(1, e.lookX || 0)) * (w / 2 - pw / 2 - 2.5), pcy = top + h / 2 - 6 + Math.max(-1, Math.min(1, e.lookY || 0)) * 8;
  const oval = (c: string, grow = 0) => GS ? `<ellipse cx="${n2(cx)}" cy="${n2(top + h / 2)}" rx="${n2(w / 2 + grow)}" ry="${n2(h / 2 + grow)}" fill="${c}"/>` : rr(x - grow, top - grow, w + 2 * grow, h + 2 * grow, w / 2 + grow, c);
  let g = oval(EYE);
  let inner = rr(pcx - pw / 2, pcy - ph / 2, pw, ph, pw / 2, PUPIL) + `<circle cx="${n2(pcx + 3.4)}" cy="${n2(pcy - 5.5 * ps)}" r="${n2(3.3 * ps)}" fill="#fff"/>`;
  if (e.sparkle) inner += `<circle cx="${n2(pcx - 3)}" cy="${n2(pcy + 5)}" r="1.8" fill="#fff"/>`;
  if (ANIME) {
    // The anime eye: the white shaded under the upper lid, an iris darker at its top and lit along its bottom, the pupil,
    // a large catch light up on the light's side and a small one under it (a second light, never a star).
    const iw = 18 * ps, ih = 26 * ps, ix = pcx - iw / 2, iy = pcy - ih / 2 + 1, ic = `fg${++uid}`;
    inner = `<path d="M${n2(x - 2)},${n2(top - 2)} H${n2(x + w + 2)} V${n2(top + 12)} Q${n2(cx)},${n2(top + 19)} ${n2(x - 2)},${n2(top + 12)} Z" fill="${EYE_SH}"/>`
      + `<clipPath id="${ic}"><rect x="${n2(ix)}" y="${n2(iy)}" width="${n2(iw)}" height="${n2(ih)}" rx="${n2(iw / 2)}"/></clipPath>`
      + rr(ix, iy, iw, ih, iw / 2, IRIS[1]) + `<g clip-path="url(#${ic})">`
      + `<ellipse cx="${n2(pcx)}" cy="${n2(iy + ih * .78)}" rx="${n2(iw * .5)}" ry="${n2(ih * .36)}" fill="${IRIS[2]}"/>`
      + `<rect x="${n2(ix - 2)}" y="${n2(iy - 2)}" width="${n2(iw + 4)}" height="${n2(ih * .36 + 2)}" fill="${IRIS[0]}"/>`
      + rr(pcx - 4.6 * ps, pcy - 6.6 * ps, 9.2 * ps, 14 * ps, 4.6 * ps, PUPIL_A) + '</g>'
      + `<ellipse cx="${n2(pcx + 3.6 * ps)}" cy="${n2(pcy - 5.6 * ps)}" rx="${n2(3.9 * ps)}" ry="${n2(4.8 * ps)}" fill="#fff"/>`
      + `<circle cx="${n2(pcx - 3.4 * ps)}" cy="${n2(pcy + 6.4 * ps)}" r="${n2(1.9 * ps)}" fill="#fff"/>`;
    if (e.sparkle) inner += `<path d="${star4(pcx - 4 * ps, pcy - 7 * ps, 3 * ps)}" fill="#fff"/>`;
  }
  g += `<clipPath id="${id}">${oval('#000')}</clipPath><g clip-path="url(#${id})"><g class="fg-pu">${inner}</g></g>`;
  // The lid and the cheek's push are skin over the eye only, held to the eye by a clip a hair larger than it (covering its
  // soft edge): spilling past it, they painted a block of skin over a beard once the head turned.
  const lc = `fg${++uid}`, lw = (lid > .02 || (e.cheek || 0) > .02) ? `<clipPath id="${lc}">${oval('#000', 1.2)}</clipPath>` : '';
  let over = '';
  if (lid > .02) {
    const ly = top - 1 + (h + 2) * lid, t = (e.lidTilt || 0) * 10;
    const yo = ly + t, yi = ly - t, xl = x - 3, xr = x + w + 3;
    const yl = side < 0 ? yo : yi, yr = side < 0 ? yi : yo;
    // (anime: the lid's edge sags a little in the middle, relaxed, so a lowered lid never reads as a frown)
    over += ANIME ? `<path d="M${n2(xl)},${n2(top - 3)} L${n2(xr)},${n2(top - 3)} L${n2(xr)},${n2(yr)} Q${n2(cx)},${n2((yl + yr) / 2 + 5)} ${n2(xl)},${n2(yl)} Z" fill="${S}"/>`
      : `<path d="M${n2(xl)},${n2(top - 3)} L${n2(xr)},${n2(top - 3)} L${n2(xr)},${n2(yr)} L${n2(xl)},${n2(yl)} Z" fill="${S}"/>`;
  }
  if ((e.cheek || 0) > .02) {
    const c = e.cheek || 0, cyy = bot - h * .5 * c;
    over += `<path d="M${n2(x - 3)},${n2(bot + 3)} L${n2(x - 3)},${n2(cyy + 7)} Q${n2(cx)},${n2(cyy - 9 * c)} ${n2(x + w + 3)},${n2(cyy + 7)} L${n2(x + w + 3)},${n2(bot + 3)} Z" fill="${S}"/>`;
  }
  if (over) g += `${lw}<g clip-path="url(#${lc})">${over}</g>`;
  if (ANIME) {
    // The lid's line: along the top of the open eye, or along a lowered lid's edge, a touch past the outer corner.
    // A tapered stroke: thin at the inner corner, fullest past the middle, closing at the outer one.
    const ly = top - 1 + (h + 2) * lid, t = (e.lidTilt || 0) * 10, yo = ly + t, yi = ly - t;
    if (lid > .02) {
      const ym = (yi + yo) / 2 + 2.5;
      g += `<path d="M${n2(cx - side * 14)},${n2(yi + .5)} Q${n2(cx)},${n2(ym + 1.2)} ${n2(cx + side * 16)},${n2(yo + 1.5)} Q${n2(cx)},${n2(ym - 2.6)} ${n2(cx - side * 14)},${n2(yi + .5)} Z" fill="${PUPIL_A}"/>`;
    } else {
      // sampled round the eye's top from the inner corner over to just past the outer one
      const c0 = top + 15, out: string[] = [], inn: string[] = [];
      for (let k = 0; k <= 14; k++) {
        const q = k / 14, th = Math.PI * (side < 0 ? 0.12 + 0.92 * q : 0.88 - 0.92 * q);
        const wd = (GS ? 1.3 : 1) + (GS ? 5.4 : 4.2) * Math.sin(Math.PI * Math.min(1, q * 1.25)) ** .7 * (q > .8 ? 1 - (q - .8) * 2.6 : 1);
        const ro = 15 + wd * .78, ri = 15 - wd * .22, c = Math.cos(th), sn2 = Math.sin(th);
        out.push(`${n2(cx + c * ro)},${n2(c0 - sn2 * ro)}`); inn.unshift(`${n2(cx + c * ri)},${n2(c0 - sn2 * ri)}`);
      }
      g += `<path d="M${out.join(' L')} L${inn.join(' L')} Z" fill="${PUPIL_A}"/>`;
    }
  }
  // Lashes (round 5's eye shape 2): one soft flick at the outer corner.
  if (e.lash) g += cap([[cx + side * 12, top + 8], [cx + side * 20, top + 1]], 5, PUPIL);
  return g;
}
function mouth5(mx: number, my: number, m: MouthP, F: string, onDark: string | null): string {
  const k = m.shape, sd = m.side || 1, W = 17;
  let a = Math.max(0, Math.min(1, m.open == null ? 1 : m.open));
  if (GS && onDark && (k === 'smile' || k === 'flat')) {
    // Gold: inside a beard the mouth is always open enough to read: a small smile, a skin lip round its dark inside and
    // the top teeth (a sleepy or flat one smaller, no teeth).
    const op = k === 'flat' ? .45 : 1, L = mx - (k === 'flat' ? 9 : 14) * sd, R = mx + (k === 'flat' ? 9 : 15) * sd;
    const d = `M${n2(L)},${n2(my - 3)} Q${n2(mx)},${n2(my - 1 - 2 * op)} ${n2(R)},${n2(my - 5 - 2 * op)} Q${n2(mx + 2 * sd)},${n2(my + 2 + 9 * op)} ${n2(L)},${n2(my - 3)} Z`;
    const id = `fg${++uid}`;
    return `<path d="${d}" fill="none" stroke="${onDark}" stroke-width="5.5" stroke-linejoin="round"/><path d="${d}" fill="${mouthIn()}"/>`
      + (k === 'flat' ? '' : `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${rr(mx - 20, my - 12, 40, 9 + op * 1.5, 2, '#fff')}<ellipse cx="${n2(mx + 2 * sd)}" cy="${n2(my + 8)}" rx="7" ry="3.4" fill="${tongueC()}"/></g>`);
  }
  if (k === 'smile' || k === 'flat') {
    const d = k === 'flat' ? `M${n2(mx - W * .7)},${my + 1} Q${n2(mx)},${my + 3} ${n2(mx + W * .7)},${my - 1}`
      : `M${n2(mx - W * sd)},${my - 3} Q${n2(mx - 2 * sd)},${my + 11} ${n2(mx + W * sd)},${my - 7}`;
    return `<path d="${d}" fill="none" stroke="${onDark || F}" stroke-width="6" stroke-linecap="round"/>`;
  }
  if (k === 'frown') return `<path d="M${n2(mx - W * .8)},${my + 5} Q${n2(mx)},${my - 6} ${n2(mx + W * .8)},${my + 3}" fill="none" stroke="${onDark || F}" stroke-width="6" stroke-linecap="round"/>`;
  const id = `fg${++uid}`;
  let d: string, H: number;
  // The 'o' sits a little lower and smaller, clear of the nose (it touched it on a surprised face).
  if (k === 'o') { const r = 6 + 4 * a; H = 10 + 10 * a; d = `M${n2(mx - r)},${my - 2} a${n2(r)},${n2(H / 2)} 0 1 0 ${n2(2 * r)},0 a${n2(r)},${n2(H / 2)} 0 1 0 ${n2(-2 * r)},0Z`; }
  else { if (k === 'grin') { a = .42; } H = 6 + 13 * a; const L = mx - W * sd, R = mx + (W + 3) * sd; d = `M${n2(L)},${my - 4} Q${n2(mx)},${my - 6} ${n2(R)},${my - 8} Q${n2(R - sd)},${n2(my - 4 + H)} ${n2(mx + 2 * sd)},${n2(my - 4 + H)} Q${n2(L + sd)},${n2(my - 4 + H - 2)} ${n2(L)},${my - 4} Z`; }
  let g = `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${mouthIn()}"/><g clip-path="url(#${id})">`;
  // (the teeth as wide and tall as the mouth needs, no more: clipped anyway, but a turned head places the mouth by its
  // shapes' box, and a band reaching far above it set the mouth out past the beard's edge in profile)
  if (k !== 'o') g += rr(mx - 22, my - 12, 44, 12 - 1 + 4.5 * Math.min(1, a + .3), 3, '#fff');
  if (k !== 'grin') g += `<ellipse cx="${n2(mx + 2 * sd)}" cy="${n2(my - 4 + H + 2)}" rx="10" ry="${n2(3 + 4 * a)}" fill="${tongueC()}"/>`;
  g += '</g>';
  return g;
}

/** The face a character shows: the user's own eyes and mouth, changed by a feeling. */
function look5(f: Fig, xp: Xp | null): { e: EyeP; m: MouthP; nod: number; brow: number } {
  const e: EyeP = {};
  if (f.eyes === 1) { e.pupil = 1.12; e.sparkle = 1; }
  // Lashes on women and girls only: on a man they read as frowning brows (Marwan 2026-12-05, "why the man has eyelashes").
  if (f.eyes === 2 && (f.body === WOMAN || f.body === GIRL)) e.lash = true;
  if (f.eyes === 3) e.lid = .18;
  if (f.eyes === 4) e.pupil = .82;
  if (f.age === 1) e.lid = (e.lid || 0) + .12;
  let m: MouthP = [{ shape: 'smile', side: 1 }, { shape: 'smile', side: -1 }, { shape: 'grin', side: 1 }, { shape: 'flat' }][f.mouth] as MouthP || { shape: 'smile', side: 1 };
  const beard = f.body === MAN && f.beard > 0;
  let nod = 0, brow = 0;
  switch (xp) {
    case 'happy': e.cheek = .5; m = { shape: 'grin', side: m.side || 1 }; break;
    // An 'o' inside a beard reads as a clown's nose, so a bearded face opens its smile instead.
    case 'wow': e.pupil = .58; e.lid = 0; m = beard ? { shape: 'open', open: .55 } : { shape: 'o', open: .9 }; brow = -7; break;
    case 'sleepy': e.closed = 'calm'; m = beard ? { shape: 'flat' } : { shape: 'o', open: .4 }; break;
    case 'calm': e.lid = .3; e.cheek = .4; m = { shape: 'smile', side: 1 }; break;
    case 'proud': e.lid = .3; e.cheek = .45; m = { shape: 'smile', side: 1 }; nod = -.6; brow = -2; break;
    case 'star': e.pupil = 1.14; e.sparkle = 1; e.cheek = .4; m = { shape: 'grin', side: 1 }; brow = -4; break;
    case 'think': e.lookX = -.8; e.lookY = -.7; m = { shape: 'flat' }; brow = -3; break;
    case 'laugh': e.closed = 'happy'; m = { shape: 'open', open: 1 }; break;
    case 'kind': e.lid = .2; e.cheek = .32; m = { shape: 'smile', side: 1 }; break;
    case 'dua': e.closed = 'calm'; m = { shape: 'flat' }; nod = .55; break;
    case 'peace': e.closed = 'calm'; m = { shape: 'smile', side: 1 }; nod = .7; break;
    case 'wink': e.wink = 1; e.cheek = .4; m = { shape: 'smile', side: -1 }; break;
    case 'aside': e.lookX = 1; e.lookY = .3; e.cheek = .25; m = { shape: 'smile', side: 1 }; break;
    // Phase 2 (the v5 feelings sheet): grateful, shy, determined, excited, relief, listening, a yawn.
    case 'thanks': e.closed = 'happy'; m = { shape: 'smile', side: 1 }; nod = -.3; break;
    case 'shy': e.lookX = 1; e.lid = .18; e.cheek = .4; m = { shape: 'smile', side: 1 }; break;
    // Determined = a building grin (lids a little down, cheeks up), never a glare (24 Dec: the old tilt read as cross).
    case 'set': e.lid = .26; e.lidTilt = -.22; e.cheek = .45; m = { shape: 'grin', side: m.side || 1 }; break;
    // Wide happy eyes; the sparkle in them only on women and children (never star eyes on a man).
    case 'excited': e.cheek = .4; e.pupil = 1.12; if (f.body !== MAN) e.sparkle = 1; m = { shape: 'grin', side: m.side || 1 }; break;
    case 'relief': e.closed = 'calm'; m = beard ? { shape: 'open', open: .3 } : { shape: 'o', open: .35 }; break;
    case 'listen': e.lid = .15; e.lookX = .7; e.lookY = -1; m = { shape: 'flat' }; break;
    case 'yawn': e.closed = 'calm'; m = beard ? { shape: 'open', open: .7 } : { shape: 'o', open: .85 }; break;
    // Reading (the room): lids lowered, pupils down at the mushaf in the hands, the head bowed a little.
    case 'read': e.lid = .42; e.lookY = 1; e.lookX = 0; e.cheek = .2; m = { shape: 'smile', side: 1 }; nod = .35; break;
  }
  if (GAZE) { e.lookX = GAZE[0]; e.lookY = GAZE[1]; }
  if (LOOK) { if (LOOK.lid !== undefined && !e.closed) e.lid = LOOK.lid; if (LOOK.smile) m = { shape: 'smile', side: m.side || 1 }; }
  return { e, m, nod, brow };
}
/** Eyes, brows, nose, mouth and cheek marks for one feeling (u units). */
/** Gold brows for each feeling: [lift (u, up < 0), tilt (degrees, inner end up > 0), arch 0..1]. Thick rounded slabs as
 *  wide as an eye in a darker hair colour (rulebook 14.1), tilting at most 20°; they act with the eyes, so a kind face's
 *  inner ends rise and a set face's come down a little (determined, never cross). */
const GOLD_BROW: Partial<Record<Xp | 'none', [number, number, number]>> = {
  none: [0, 3, .45], calm: [1, 4, .4], happy: [-3, 2, .75], laugh: [-5, 6, .95], wow: [-8, 5, 1], set: [-1, -4, .5],
  sleepy: [3, 2, .2], kind: [-2, 13, .55], proud: [-1, -4, .5], star: [-5, 4, .9], think: [-3, 0, .6], excited: [-5, 3, .85],
  thanks: [-2, 9, .6], shy: [-1, 10, .5], relief: [-1, 9, .5], listen: [-3, 6, .55], yawn: [-4, 8, .6], dua: [0, 8, .45],
  peace: [0, 6, .45], wink: [-2, -2, .6], aside: [-2, 3, .6], read: [2, 4, .35],
};
function goldBrows(f: Fig, xp: Xp | null, covered: boolean, dy: number, parts: boolean): string {
  const [lift0, tilt, arch] = GOLD_BROW[xp ?? 'none'] ?? GOLD_BROW.none!;
  const hat = !covered && [1, 3, 6, 7, 8, 9].includes(f.head);
  // Under a brim or a hijab's band the brows rise only as far as the cloth (it would hide them).
  const lift = covered || hat ? Math.max(lift0, -2) + 1.5 : lift0;
  const hc = f.age === 1 && f.hairC < 5 ? HAIR[5][0] : HAIR[f.hairC][0];
  const c = goldShade(hc, .08, 6), X = (dx: number) => dx * (covered ? .88 : 1);
  let g = '';
  for (const d of [-1, 1]) {
    const bx = X(d * 19.5), by = -31 + dy + lift, hw = 14.5, ins = bx - d * hw, out = bx + d * hw, a = arch * 5.5;
    // A slab thicker at the inner end, tapering to a rounded outer end, bowed upwards by the arch.
    const fine = f.body === WOMAN || f.body === GIRL, tIn = fine ? 3.7 : 4.6, tOut = fine ? 2.5 : 3.2;
    const path = `M${n2(ins)},${n2(by - tIn)} Q${n2(bx)},${n2(by - a - tIn - 1)} ${n2(out)},${n2(by - tOut)} `
      + `Q${n2(out + d * 3.4)},${n2(by)} ${n2(out)},${n2(by + tOut)} Q${n2(bx)},${n2(by - a + tIn - 1)} ${n2(ins)},${n2(by + tIn)} `
      + `Q${n2(ins - d * 4.4)},${n2(by)} ${n2(ins)},${n2(by - tIn)} Z`;
    const rot = xp === 'think' && d > 0 ? -10 : d * tilt;
    const b = `<path d="${path}" fill="${c}" transform="rotate(${n2(rot)} ${n2(bx)} ${n2(by)})"/>`;
    g += parts ? `<g data-p="b${d + 1}">${b}</g>` : b;
  }
  return g;
}
function features5(f: Fig, xp: Xp | null, covered: boolean, beard: boolean, parts = false, brows: 'in' | 'out' | 'only' = 'in'): string {
  if (brows === 'only') return GS && !f.brows && f.face !== 2 ? goldBrows(f, xp, covered, look5(f, xp).nod * 7, false) : '';
  const [S, Sd] = SKIN[f.skin], F = FEAT[f.skin];
  const { e, m, nod, brow } = look5(f, xp);
  const open = m.shape === 'open' || m.shape === 'grin' || m.shape === 'o';
  const dy = nod * 7, ey = -2 + dy, my = (beard ? 41 : 36) + (m.shape === 'o' ? 6 : open ? -3 : 0) + dy, X = (dx: number) => dx * (covered ? .88 : 1);
  let s = '';
  // Turned (headTurn): each part marked, so it goes round the head on its own (turnWarp.ts turnRigid `parts`).
  const P = (k: string, svg: string) => (parts && svg ? `<g data-p="${k}">${svg}</g>` : svg);
  // Cheek marks (round 5): blush, freckles, both, or a rosier blush.
  if (f.cheeks === 1 || f.cheeks === 3 || f.cheeks === 4) for (const d of [-1, 1]) s += P(`c${d + 1}`, rr(X(d * 30) - 12, 18 + dy, 24, f.cheeks === 4 ? 14 : 11, 6, '#FF8FA3', 'opacity=".5"'));
  if (f.cheeks === 2 || f.cheeks === 3) for (const d of [-1, 1]) s += P(`c${d + 1}`, [[-6, 20], [2, 24], [8, 19]].map(([a, b]) => `<circle cx="${n2(X(d * 30) + a)}" cy="${n2(b + dy)}" r="2.2" fill="${Sd}"/>`).join(''));
  // Closed or winking eyes never blink (a blink would flatten their arcs into lines).
  s += `<g class="fg-eyes${e.closed || e.wink ? ' shut' : ''}">${[-1, 1].map((d) => P(`e${d + 1}`, eye5(X(d * 19.5), ey, d, e, S, F))).join('')}</g>`;
  if (GS && !f.brows && brows === 'in') s += goldBrows(f, xp, covered, dy, parts);
  // Brows (round 5, none by default): rounded bars in the hair's colour that lift with surprise.
  if (f.brows) {
    const hc = f.age === 1 && f.hairC < 5 ? HAIR[5][0] : HAIR[f.hairC][0];
    for (const d of [-1, 1]) {
      const bx = X(d * 19.5), by = -30 + dy + brow - (e.closed ? -2 : 0), tilt = d * (xp === 'think' && d > 0 ? -8 : 0);
      s += P(`b${d + 1}`, f.brows === 3 ? `<path d="M${n2(bx - 13)},${n2(by + 4)} Q${n2(bx)},${n2(by - 6)} ${n2(bx + 13)},${n2(by + 4)}" fill="none" stroke="${hc}" stroke-width="6" stroke-linecap="round" transform="rotate(${tilt} ${n2(bx)} ${n2(by)})"/>`
        : `<g transform="rotate(${tilt} ${n2(bx)} ${n2(by)})">${rr(bx - 13, by - (f.brows === 2 ? 4.5 : 3), 26, f.brows === 2 ? 9 : 6, 4.5, hc)}</g>`);
    }
  }
  // Smile lines for an older look.
  if (f.age === 1) for (const d of [-1, 1]) s += P(`l${d + 1}`, `<path d="M${n2(X(d * 38))},${n2(-6 + dy)} q${d * 4},6 0,12" fill="none" stroke="${Sd}" stroke-width="3" stroke-linecap="round"/>`);
  if (f.head === 5) return s;   // a niqab covers the nose and mouth
  s += P('m', mouth5(X(5 * (m.side || 1)), my, m, F, beard ? S : null));
  s += P('n', (beard ? rr(-10, 13 + dy, 20, 17, 8.5, S) : GS ? rr(-7.5, 12 + dy, 15, 12.5, 6.2, shade(S, -.06)) : rr(-9, 11 + dy, 18, 15, 7.5, F))
    + (celOn() ? `<path d="M${beard ? 4 : 3},${n2((beard ? 28 : 24.5) + dy)} Q${beard ? 10 : 9},${n2((beard ? 25 : 22) + dy)} ${beard ? 9 : 8},${n2((beard ? 18 : 16) + dy)}" fill="none" stroke="${beard || GS ? Sd : shade(F, -.25)}" stroke-width="${GS && !beard ? 2.8 : 3.4}" stroke-linecap="round"/>` : ''));
  return s;
}

// ---------- head (u units): shape, ears, hair, beard, feelings, glasses, headwear
const HEADPATH = 'M-50,-16 A50,50 0 0 1 50,-16 L50,12 Q50,54 8,54 L-8,54 Q-50,54 -50,12 Z';
/** Headwear that wraps the face like a hijab (the face shows in an oval, the cloth falls over the shoulders). */
export const capeHead = (f: Fig) => !!SUIT || covers(f) || f.head === 2;
/** The cloth of a covered head. */
const clothOf = (f: Fig): Pair => SUIT ? [BR.b, BR.sh] : f.head === 10 ? ['#FBF3E4', '#E2D0AE'] : f.head === 11 ? ['#3B2B96', '#2A1E78'] : f.head === 2 ? ['#FFFFFF', '#E6E9F0'] : HEADC[f.headC];
/** The hijab's cape (u units). A khimar (wrap 1) falls longer and wider. */
const capeD = (long: boolean) => SUIT ? (SUIT === 'paper' ? PAPER_DOME : SUIT === 'storm' ? STORM_DOME : LANTERN_DOME) : long
  ? 'M-64,-8 A64,68 0 0 1 64,-8 L66,40 Q76,96 98,136 Q102,150 84,152 L-84,152 Q-102,150 -98,136 Q-76,96 -66,40 Z'
  : 'M-64,-8 A64,68 0 0 1 64,-8 L66,40 Q70,86 86,108 Q90,124 70,126 L-70,126 Q-90,124 -86,108 Q-70,86 -66,40 Z';
function hair5(f: Fig, part: 'nape' | 'back' | 'top' | 'side'): string {
  if (!f.hair) return '';
  // An older look greys the hair with the beard.
  const [Hc, Hd] = HAIR[f.age === 1 && f.hairC < 5 ? 5 : f.hairC];
  const top = (d: string) => `<path d="${d}" fill="${Hc}"/>`;
  // Long hair falls behind the shoulders, so its lower part is drawn before the body (`nape`).
  if (part === 'nape') return f.hair === 4 ? rr(-60, -20, 120, 124, 44, Hd) : '';
  if (part === 'side') return `<path d="M-52,-44 L-46.5,-44 L-46.5,8 L-52,8 Z M52,-44 L46.5,-44 L46.5,8 L52,8 Z" fill="${Hc}"/>`;
  if (part === 'back') {
    switch (f.hair) {
      case 4: return rr(-60, -46, 120, 70, 30, Hd) + rr(-60, -46, 120, 40, 20, Hc);
      case 5: return `<circle cx="0" cy="-80" r="24" fill="${Hc}"/><circle cx="-6" cy="-86" r="9" fill="${Hd}"/>`;
      case 9: return `<circle cx="0" cy="-26" r="68" fill="${Hc}"/>` + [[-52, -60], [0, -86], [52, -60], [-68, -14], [68, -14]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="24" fill="${Hc}"/>`).join('');
      case 10: return [-1, 1].map((d) => [0, 1, 2, 3, 4].map((i) => `<circle cx="${d * 54}" cy="${20 + i * 17}" r="${12 - i * .6}" fill="${i % 2 ? Hd : Hc}"/>`).join('')
        + `<g transform="translate(${d * 54},108)">${rr(-14, -6, 12, 12, 5, '#FF7D9A')}${rr(2, -6, 12, 12, 5, '#FF7D9A')}<circle r="5" fill="#E8577A"/></g>`).join('');
      case 11: return `<path d="M30,-70 Q92,-68 86,10 Q84,52 68,70 Q72,24 60,-6 Q52,-36 22,-52 Z" fill="${Hc}"/>` + `<g transform="translate(38,-64) rotate(30)">${rr(-10, -7, 20, 14, 7, '#FF7D9A')}</g>`;
    }
    return '';
  }
  // The top: one big shape over the crown with a fringe edge, in a style of its own.
  switch (f.hair) {
    case 1: return top('M-55,-2 Q-58,-76 0,-76 Q58,-76 55,-2 L42,-8 Q30,-34 6,-32 Q-14,-42 -34,-28 Q-44,-18 -43,-6 Z');
    case 6: return top('M-53,-6 Q-55,-72 0,-72 Q55,-72 53,-6 L45,-12 Q40,-40 0,-42 Q-40,-40 -45,-12 Z');
    case 7: return top('M-55,-2 Q-58,-78 0,-78 Q58,-78 55,-2 L44,-12 Q40,-30 30,-28 Q24,-40 12,-32 Q4,-44 -8,-32 Q-18,-42 -28,-30 Q-40,-32 -44,-12 Z');
    case 8: return top('M-55,-2 Q-58,-76 0,-76 Q58,-76 55,-4 Q48,-30 20,-36 Q-6,-38 -20,-46 Q-34,-26 -44,-6 Z') + rr(-23, -70, 6, 26, 3, Hd);
    case 2: return top('M-54,-2 Q-58,-70 0,-72 Q58,-70 54,-2 L44,-14 Q30,-30 0,-32 Q-30,-30 -44,-14 Z')
      + [[-40, -44, 18], [-20, -62, 20], [6, -68, 20], [30, -60, 19], [46, -40, 16], [-50, -22, 14], [52, -20, 13], [-24, -40, 15], [20, -42, 15]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${Hc}"/>`).join('');
    case 3: return top('M-55,-2 Q-58,-78 0,-80 Q62,-80 56,-6 Q52,-46 18,-46 Q30,-30 8,-22 Q2,-44 -24,-36 Q-42,-26 -44,-6 Z');
    case 9: return top('M-55,-2 Q-58,-74 0,-74 Q58,-74 55,-2 L46,-14 Q40,-34 0,-36 Q-40,-34 -46,-14 Z');
    default: return top('M-56,4 Q-58,-76 0,-76 Q58,-76 56,4 Q40,-36 4,-36 Q-14,-34 -28,-22 Q-44,-10 -56,4 Z');
  }
}
/** The back half of a top's hair: the same crown, but no fringe (a fringe is only at the front): its ends round off
 *  into the head just above the ear and close across the back of the head over the nape's hair (which covers the head's
 *  full width there), so from behind it is one mass of hair: no arch of the front hairline showing at the back, no
 *  pointed lock hanging out beside the ear, no ledge where the crown's hair meets the nape's. */
function backOfTop(top: string): string {
  return top.replace(/<path d="(M(-?[\d.]+),(-?[\d.]+) Q[^Q]+Q\S+ (-?[\d.]+),(-?[\d.]+))[^"]*"/, (all, outer, x0, y0, x1, y1) =>
    `<path d="${outer} Q${n2(+x1 * 0.99)},-5 ${n2(+x1 * 0.88)},-5 L${n2(+x0 * 0.88)},-5 Q${n2(+x0 * 0.99)},-5 ${x0},${y0} Z"`);
}
function beard5(f: Fig, scaleX: number): string {
  const len = [0, 0, 10, 26][f.beard] ?? 0, B = 78 + len;
  const hc = f.age === 1 && f.hairC < 5 ? HAIR[5][0] : HAIR[f.hairC][0];
  const d = `M-50,4 L-50,30 Q-49,${B - 4} 0,${B} Q49,${B - 4} 50,30 L50,4 L45,6 Q42,30 26,31 Q12,23 0,23 Q-12,23 -26,31 Q-42,30 -45,6 Z`;
  const tf = scaleX !== 1 ? `scale(${scaleX} 1)` : '';
  let g = `<path d="${d}" fill="${hc}"${tf ? ` transform="${tf}"` : ''}/>`;
  if (celOn()) {
    // Anime hair: the side away from the light a hard step darker, strands of light flowing down the lit side.
    // (each strand a pointed leaf of light, widest in its middle, the way anime draws a shine on hair)
    const hl = shade(hc, .2), leaf = (x0: number, y0: number, x1: number, y1: number, w: number) => {
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L * w, ny = (x1 - x0) / L * w;
      return `M${n2(x0)},${n2(y0)} Q${n2(mx + nx)},${n2(my + ny)} ${n2(x1)},${n2(y1)} Q${n2(mx - nx * .3)},${n2(my - ny * .3)} ${n2(x0)},${n2(y0)} Z`;
    };
    g += cel(d, shade(hc, -.32), -14, -7, tf) + `<path${tf ? ` transform="${tf}"` : ''} fill="${hl}" d="${leaf(-44, 22, -27, B - 16, 5)} ${leaf(-32, 42, -16, B - 6, 4.2)} ${leaf(-14, B - 26, -4, B - 3, 3)}"/>`;
  }
  return g;
}
function glasses5(f: Fig): string {
  if (!f.glasses) return '';
  const ey = -2;
  const [c, w] = f.glasses === 3 || f.glasses === 4 ? ['#E8B04A', 5.5] : f.glasses === 5 ? ['#8E6CF0', 5.5] : ['#33343F', 5];
  const frame = (x: number) => f.glasses === 2 || f.glasses === 4 ? `<rect x="${x - 21}" y="${ey - 22}" width="42" height="42" rx="13" fill="#fff" fill-opacity=".12" stroke="${c}" stroke-width="${w}"/>`
    : `<circle cx="${x}" cy="${ey}" r="22" fill="#fff" fill-opacity=".12" stroke="${c}" stroke-width="${w}"/>`;
  let s = frame(-21) + frame(21) + `<path d="M-4,${ey - 4} Q0,${ey - 8} 4,${ey - 4}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  if (f.glasses === 4) s += `<circle cx="0" cy="${ey - 6}" r="4" fill="#2FB27A"/>`;
  if (f.glasses === 5) s += [-1, 1].map((d) => `<path d="${star4(d * 46, ey - 14, 7)}" fill="#FFE07A" class="fg-twinkle"/>`).join('');
  return s;
}
function headwear5(f: Fig): string {
  const [C, Cd] = HEADC[f.headC];
  switch (f.head) {
    case 1: {
      // (clean: a white kufi keeps a soft deep edge round its dome and band, so its top shows on a light ground)
      const ed = CLEAN && lightCloth(C) ? `stroke="${deepOf(Cd)}" stroke-width="4.4" stroke-linejoin="round"` : '';
      let g = (ed ? `<path d="M-53,-40 A53,40 0 0 1 53,-40 Z" fill="none" ${ed}/>` + rr(-55, -49, 110, 13, 6.5, 'none', ed) : '')
        + `<path d="M-53,-40 A53,40 0 0 1 53,-40 Z" fill="${C}"/>` + (celOn() ? cel('M-53,-40 A53,40 0 0 1 53,-40 Z', Cd, -14, -8) : '') + rr(-55, -49, 110, 13, 6.5, Cd);
      for (const a of [-50, -25, 0, 25, 50]) { const x = 46 * Math.sin(a * Math.PI / 180), sc = Math.cos(a * Math.PI / 180); g += `<g transform="translate(${n2(x)},-63) scale(${n2(sc)},1) rotate(45)">${rr(-4, -4, 8, 8, 2.5, Cd)}</g>`; }
      return g;
    }
    case 3: case 8: case 9: {
      // The turban (imama): a lower wrap one step darker, the top wrap, a fold; the finest ones carry a jewel.
      const [T, Td] = f.head === 8 ? ['#FFF8EA', '#F0DCB6'] : f.head === 9 ? ['#3B2B96', '#2A1E78'] : [C, Cd];
      let g = rr(-60, -60, 120, 34, 17, Td) + `<ellipse cx="0" cy="-66" rx="55" ry="27" fill="${T}"/>`
        + `<path d="M-46,-52 Q0,-72 48,-54" fill="none" stroke="${Td}" stroke-width="6" stroke-linecap="round"/><path d="M-40,-78 Q-4,-92 34,-80" fill="none" stroke="${Td}" stroke-width="6" stroke-linecap="round"/>`;
      if (f.head === 8) g += `<path d="M-50,-48 Q0,-70 50,-48" fill="none" stroke="#E8B04A" stroke-width="5" stroke-linecap="round"/><g transform="translate(0,-60) rotate(45)">${rr(-9, -9, 18, 18, 5, '#2FB27A')}${rr(-5, -5, 6, 6, 3, '#A8F0CF')}</g>`;
      if (f.head === 9) g += `<path d="M-50,-48 Q0,-70 50,-48" fill="none" stroke="#FFD84A" stroke-width="5" stroke-linecap="round"/><path d="${crescentAt(0, -62, 11)}" fill="#FFD84A"/>`
        + [[-30, -76], [26, -82], [40, -64], [-40, -60]].map(([x, y]) => `<path d="${star4(x, y, 4)}" fill="#FFF3C4"/>`).join('');
      return g;
    }
    case 6:
      return `<path d="M-55,-34 Q-56,-90 0,-90 Q56,-90 55,-34 Z" fill="${C}"/>` + rr(-58, -46, 116, 22, 11, Cd)
        + [-40, -20, 0, 20, 40].map((x) => rr(x - 2.5, -86 + Math.abs(x) * .3, 5, 36 - Math.abs(x) * .3, 2.5, Cd, 'opacity=".55"')).join('') + `<circle cx="0" cy="-92" r="10" fill="${Cd}"/>`;
    case 7: {
      const [P0, P1] = f.headC === 0 ? ['#2A2B33', '#1A1B22'] : [C, Cd];
      return rr(-47, -86, 94, 46, 12, P0) + rr(-47, -50, 94, 8, 4, f.headC === 0 ? '#D9B35A' : P1) + rr(-38, -84, 40, 6, 3, '#fff', 'opacity=".14"');
    }
  }
  return '';
}
/** A head covered like a hijab: the cape and the cloth round the face (behind the face), then the band in front. */
function coveredBack(f: Fig, opening = true, flat = 0): string {
  if (SUIT) return SUIT === 'paper' ? paperDome(opening, flat) : SUIT === 'storm' ? stormDome(opening, flat) : suitDome(opening, flat);
  const [C, Cd] = clothOf(f);
  let s = '';
  if (f.wrap === 3) s += `<circle cx="0" cy="-78" r="30" fill="${C}"/>`;
  // Its hem a shade deeper (friend streak report 2026-12-08: a white hijab over a white abaya read as one white blob),
  // so the cape lies visibly over the robe in any colour; a light cloth's shade is too pale on white, so one step more.
  const light = parseInt(C.slice(1, 3), 16) + parseInt(C.slice(3, 5), 16) + parseInt(C.slice(5, 7), 16) > 640;
  const hem = light ? shade(Cd, -.12) : Cd;
  // The deeper hem lies only under the lower part: where its edge met the cloth's own edge (the hood's top and sides) it
  // bled through the cloth's anti-aliased edge as a dark hairline (a line down the hood where its front and back meet).
  // `flat` (a turn, 0..1 as it goes side-on): the hem's top edge straightens into a line round the cape. Its corners,
  // rising with the cape's rounded corners, are the silhouette's, not the cloth's: carried round they stood up as a peak
  // in the middle of the hem seen from the side.
  const cd = capeD(f.wrap === 1), top = 34 + flat * ((f.wrap === 1 ? 145 : 119) - 34);
  s += `<path d="${cd}" fill="${C}"/>` + clipped(cd, clipped(`M-200,${n2(top)} H200 V300 H-200 Z`, `<path d="${cd}" fill="${hem}"/>`) + `<path d="${cd}" fill="${C}" transform="translate(0 -7)"/>`);
  if (f.head === 2) { // the shemagh's check, in red on white (or the chosen colour)
    const ink = f.headC === 0 ? '#E8434F' : HEADC[f.headC][0], id = `fg${++uid}`;
    s += `<clipPath id="${id}"><path d="${capeD(false)}"/></clipPath><g clip-path="url(#${id})" stroke="${ink}" stroke-width="3" opacity=".75">`
      + Array.from({ length: 16 }, (_, i) => `<path d="M${-120 + i * 16},-90 L${-180 + i * 16},140M${-180 + i * 16},-90 L${-120 + i * 16},140"/>`).join('') + '</g>';
  }
  if (f.head === 11) s += [[-50, 70, 4], [44, 96, 3.6], [-30, 110, 3], [60, 40, 3]].map(([x, y, r]) => `<path d="${star4(x, y, r * 1.8)}" fill="#FFD84A"/>`).join('');
  // Gold: the cloth's side away from the light a hard step darker (rulebook 14.1: one shape + a shade band + a streak).
  if (GS && celOn() && !flat) s += cel(cd, Cd, -18, -6);
  if (opening) s += `<path d="${capsuleD(0, 49, -44, 58)}" fill="${Cd}"/>`;
  return s;
}
function coveredFront(f: Fig): string {
  if (SUIT) return SUIT === 'paper' ? `<ellipse cx="0" cy="8" rx="55" ry="61" fill="none" stroke="${PAPER.red}" stroke-width="8"/>` : SUIT === 'storm' ? stormGlass() : suitFrame();
  const [C, Cd] = clothOf(f);
  let s = '';
  // The niqab: a veil panel with its own lower edge, so it reads as cloth over the face, not the hijab closing over it.
  if (f.head === 5) {
    const nq = 'M-44,21 L44,21 L44,46 Q44,60 30,62 L-30,62 Q-44,60 -44,46 Z';
    const light = parseInt(C.slice(1, 3), 16) + parseInt(C.slice(3, 5), 16) + parseInt(C.slice(5, 7), 16) > 640;
    s += `<path d="${nq}" fill="${light ? shade(Cd, -.12) : Cd}"/>` + clipped(nq, `<path d="${nq}" fill="${C}" transform="translate(0 -5)"/>`) + rr(-44, 19, 88, 6, 3, Cd);
  }
  if (f.head === 2) {
    // The shemagh: a band over the forehead and a black agal (two rounded rings) on top.
    s += `<path d="M-50,-2 Q-52,-58 0,-60 Q52,-58 50,-2 L41,-12 Q36,-34 0,-36 Q-36,-34 -41,-12 Z" fill="${C}"/>`;
    s += rr(-54, -56, 108, 12, 6, '#2A2B33') + rr(-52, -44, 104, 11, 5.5, '#2A2B33');
    return s;
  }
  const band = 'M-50,-2 Q-52,-58 0,-60 Q52,-58 50,-2 L41,-12 Q36,-34 0,-36 Q-36,-34 -41,-12 Z';
  s += `<path d="${band}" fill="${C}"/>`;
  if (GS && celOn()) {
    s += cel(band, Cd, -12, -5);
    // one highlight streak along the lit side of the band, warm (none on a white or cream cloth: it would not show)
    if (hsl(C)[1] > .12 && hsl(C)[2] < .85) s += `<path d="M-44,-16 Q-46,-46 -16,-55" fill="none" stroke="${goldShade(C, -.15, -18)}" stroke-width="5" stroke-linecap="round"/>`;
  }
  if (f.wrap === 2) s += `<path d="M60,40 Q74,92 30,110 Q-10,124 -62,104 Q-58,96 -50,94 Q-6,108 30,92 Q56,76 50,44 Z" fill="${Cd}"/>`;
  // (the pin under the chin in a group of its own: a turned head hides it with that side of the face, headTurn)
  if (f.head === 10) s += `<path d="M-46,-8 Q-48,-54 0,-56 Q48,-54 46,-8" fill="none" stroke="#E8B04A" stroke-width="5" stroke-linecap="round"/><g data-pin="1"><circle cx="40" cy="44" r="7" fill="#FFF8EE"/><circle cx="38" cy="42" r="2.4" fill="#fff"/></g>`;
  else if (f.head === 11) s += `<path d="M-46,-8 Q-48,-54 0,-56 Q48,-54 46,-8" fill="none" stroke="#FFD84A" stroke-width="5" stroke-linecap="round"/><g data-pin="1"><path d="${crescentAt(40, 44, 8)}" fill="#FFD84A"/></g>`;
  else if (f.head === 4 && f.wrap !== 2) s += `<g data-pin="1"><circle cx="40" cy="44" r="6.5" fill="#FFC800"/></g>`;
  return s;
}
function head5(f: Fig, o: { xp?: Xp | null; all?: boolean } = {}): string {
  SUIT_XP = o.xp ?? null;
  const [S, Sd] = SKIN[f.skin];
  const covered = capeHead(f);
  const beard = f.body === MAN && f.beard > 0;
  let s = '';
  if (covered) s += coveredBack(f);
  else s += hair5(f, 'back');
  // Ears (not under a cloth), then the head (or the face's oval inside the cloth).
  if (!covered) s += [-1, 1].map((d) => `<circle cx="${d * 50}" cy="4" r="12" fill="${S}"/><circle cx="${d * 50 - d * 2.5}" cy="5" r="5.5" fill="${Sd}"/>`).join('');
  s += covered ? `<path d="${capsuleD(0, 44, -40, 52)}" fill="${S}"/>` : `<path d="${HEADPATH}" fill="${S}"/>`;
  const hat = [1, 3, 6, 7, 8, 9].includes(f.head);
  if (celOn()) {
    // The face's shade: down the side away from the light, and the band a cap's brim throws on the forehead.
    const fd = covered ? capsuleD(0, 44, -40, 52) : HEADPATH;
    s += cel(fd, Sd, -13, -6);
    if (!covered && hat) { const id = `fg${++uid}`; s += `<clipPath id="${id}"><path d="${fd}"/></clipPath><path clip-path="url(#${id})" d="M-60,-46 H60 V-33 Q44,-27 30,-31 Q14,-25 -2,-30 Q-20,-26 -34,-31 Q-48,-27 -60,-32 Z" fill="${Sd}"/>`; }
  }
  if (!covered && hat && f.hair) { const id = `fg${++uid}`; s += `<clipPath id="${id}"><path d="${HEADPATH}"/></clipPath><g clip-path="url(#${id})">${hair5(f, 'side')}</g>`; }
  if (beard) s += beard5(f, covered ? .88 : 1);
  if (f.face !== 2) {
    if (o.all) s += `<g class="fg-xp fg-x0">${features5(f, null, covered, beard, false, 'out')}</g>` + XPS.map((x) => `<g class="fg-xp fg-x-${x}">${features5(f, x, covered, beard, false, 'out')}</g>`).join('');
    else s += features5(f, o.xp ?? null, covered, beard, false, 'out');
  }
  if (!covered && !hat) s += hair5(f, 'top');
  if (covered) s += coveredFront(f);
  s += glasses5(f);
  if (!covered) s += headwear5(f);
  // Gold: the brows go over the fringe (as an anime face draws them), held under a brim or a hijab's band.
  if (GS && !f.brows && f.face !== 2) {
    if (o.all) s += `<g class="fg-xp fg-x0">${features5(f, null, covered, beard, false, 'only')}</g>` + XPS.map((x) => `<g class="fg-xp fg-x-${x}">${features5(f, x, covered, beard, false, 'only')}</g>`).join('');
    else s += features5(f, o.xp ?? null, covered, beard, false, 'only');
  }
  return s;
}

// ---------- turned (u units): a spin is a turnaround, never a flat picture squeezed like paper (owner 2026-12-22)
const mirrorX = (c: string) => (c ? `<g transform="scale(-1 1)">${c}</g>` : '');
/** The head turned `deg` degrees (±45, ±90, ±135, 180): the skin, the face, the hair and what is worn each turn round
 *  their own sphere, so the face slides round the head (its far eye narrowing), the ears come round with it (the near one
 *  over the cheek in profile, the far one gone behind), and past a quarter turn the back of the head shows (the hair down
 *  to the nape, the hijab's cloth, a cap from behind). Hair tied at the back moves the other way and comes in front of
 *  the head once the head shows its back. */
/** How each part of a face goes round the head (turnWarp.ts PartRule): the eyes ride a little inside the surface and stay
 *  readable edge-on, the far one gone behind the nose and cheek past about 70°; the nose rides on the surface and stands
 *  out of a profile; the mouth reaches the front edge in profile; cheeks, brows and smile lines go with their side. */
const FACE_PARTS: Record<string, PartRule> = {
  e: { inset: 0.78, min: 0.55, hide: 0.14, cut: true, minShow: 0.45 }, b: { inset: 0.8, min: 0.5, hide: 0.14, cut: true },
  n: { inset: 1, min: 0.9, hide: -0.2, free: true }, m: { inset: 0.72, min: 0.48, hide: -0.32, centre: 0.85 },
  c: { inset: 0.86, min: 0.4, hide: 0.1, cut: true }, l: { inset: 0.92, min: 0.4, hide: 0.05, cut: true },
};
/** A bare head's face (drawn in two passes, before and after the head): the mouth too slides past the cheek's edge and
 *  is cut by it, like the eyes, never fading. */
const FACE_TURN: Record<string, PartRule> = { ...FACE_PARTS, m: { ...FACE_PARTS.m, cut: true } };
/** Inside a face opening (a hijab): the far eye and cheek go behind the cloth's edge. */
const IN_OPENING: Record<string, PartRule> = Object.fromEntries(Object.entries(FACE_TURN).map(([k, r]) => [k, r.cut ? { ...r, cut: 'o', cutIn: 4 / 98 } : r]));
/** The turnaround's core shade: one cool violet laid thin over whatever it covers (skin, hair, cloth all go a step
 *  darker the same way), on the side away from the light, which stays put while the body turns under it. */
const TSH = '#2A1650', TSH_OP = 0.17;
const shadeW = (psi: number) => 0.8 * Math.abs(Math.sin(psi));
/** And the rim of light along that side's silhouette (light from behind: it lifts the shadow side off the background,
 *  a thin flat band, never a glow), only while turned. */
const RIM = '#FFFFFF', RIM_OP = 0.2;
const rimW = (psi: number) => 0.2 * Math.abs(Math.sin(psi)) ** 1.5;
/** Turned, the nose grows a bridge: skin sloping from the face's front down to the top of its tip, so in profile the nose
 *  comes out of the face instead of a ball stuck on its edge. Kept inside the nose's own width (so it goes round exactly
 *  where the nose does) and nothing while the face is to the front. */
function bridge(svg: string, sn: number, S: string): string {
  const m = Math.abs(sn) ** 1.5, d = Math.sign(sn) || 1;
  if (m < 0.08) return svg;
  return svg.replace(/(<g data-p="n">)(<rect x="(-?[\d.]+)" y="(-?[\d.]+)" width="([\d.]+)" height="([\d.]+)" rx="([\d.]+)")/, (all, g, r, x, y, w) => {
    const top = +y, half = +w / 2, cx = +x + half;
    // A soft fillet from the nose's top into the far eye's cheek line (no point rising into the eye: a thorn of skin
    // with a splinter of eye white beside it).
    const p = `M${n2(cx - d * (2 + 6 * m))},${n2(top + 7)} Q${n2(cx - d * 1)},${n2(top + 0.5 - 2 * m)} ${n2(cx + d * half * 0.72)},${n2(top + 2)} Z`;
    return `${g}<path d="${p}" fill="${S}"/>${r}`;
  });
}
/** Hair under a cap seen from the side: the strip at the temple grows into a hairline that sweeps back from the
 *  forehead to a sideburn in front of the ear (`m` 0..1: how far that side has come round to the viewer). Drawn in the
 *  front view's own units, as the profile's points carried back round the skull, so it turns with the head. */
function sideburn(d: number, m: number, Hc: string): string {
  // At m = 0 exactly the front view's strip at the temple (its edge at x = ±46.5, 18.4 from the ear in profile, down to
  // y 8), so nothing jumps as a side comes round; at m = 1 the hairline of a profile.
  // Its foot runs up behind the ear (which covers it), never a sliver of hair showing under the ear.
  const E = 18.4, pts: [number, number][] = [[-6, -48], [29, -48], [25, -37], [19.5, -26], [15.5, -15], [13.5, -4], [13, 10], [10.5, 17], [-6, 9]];
  const x = (X: number, y: number) => { const r = y > 12 ? 50 - (y - 12) * 0.4 : 50, P = X < 0 ? X : E + (X - E) * m; return P <= 0 ? -(r + 3) : -Math.sqrt(Math.max(0, r * r - P * P)); };
  const yy = (y: number) => (y > 8 ? 8 + (y - 8) * m : y);
  return `<path d="${pts.map(([X, y], i) => `${i ? 'L' : 'M'}${n2(d * -x(X, y))},${n2(yy(y))}`).join('')}Z" fill="${Hc}"/>`;
}
function hairBackTurn(f: Fig, psi: number): string {
  const cs = Math.cos(psi), sn = Math.sin(psi);
  if (f.hair === 4) {
    const [Hc, Hd] = HAIR[f.age === 1 && f.hairC < 5 ? 5 : f.hairC], piece = rr(-60, -46, 120, 70, 30, Hc), pp = new Profile([piece]);
    return insideTurn(-60, -46, 120, 70, 30, Hd, psi, pp, 0.95) + insideTurn(-60, -46, 120, 40, 20, Hc, psi, pp, 0.95)
      + turnSvg(piece, Math.PI + psi, pp, 0.95);
  }
  const b = hair5(f, 'back');
  if (f.hair === 10) {
    const i = b.indexOf('<circle cx="54"');
    if (i > 0) return [[-1, b.slice(0, i)], [1, b.slice(i)]].map(([d, g]) => `<g transform="translate(${n2(+d * 54 * (cs - 1) - 8 * sn)} 0)">${g}</g>`).join('');
  }
  return b;
}
function headTurn(f: Fig, xp: Xp | null, deg: number): string {
  SUIT_XP = xp;
  const psi = (deg * Math.PI) / 180, back = Math.PI + psi, cs = Math.cos(psi), sn = Math.sin(psi);
  const [S, Sd] = SKIN[f.skin];
  const covered = capeHead(f), beard = f.body === MAN && f.beard > 0, hat = [1, 3, 6, 7, 8, 9].includes(f.head);
  const [Hc] = HAIR[f.age === 1 && f.hairC < 5 ? 5 : f.hairC];
  let s = '';
  // The eyes look the way the head turns (the pupils slide inside their whites).
  const look = (svg: string) => svg.replace(/class="fg-pu"/g, `class="fg-pu" transform="translate(${n2(5 * sn)} 0)"`);
  // Hair tied behind (a bun, a ponytail) turns the other way round the back of the head.
  // A ponytail swept to one side in the front view swings round to hang off the back of the head in profile (its
  // middle from 55 to −60) and lies over the back of the head from behind; a bun rides round the crown.
  const tdx = f.hair === 5 ? -sn * 34 : 55 * cs - 60 * sn - 55;
  const tied = !covered && (f.hair === 5 || f.hair === 11) ? `<g transform="translate(${n2(tdx)} 0)">${hair5(f, 'back')}</g>` : '';
  // A covered head's cape goes round too: a round hood over shoulders less deep than they are wide (its silhouette
  // changes as it turns, never the same bell from every side), front and back each carried round, shaded on the far side.
  const capeP = covered ? new Profile([`<path d="${capeD(f.wrap === 1)}"/>`]) : null;
  if (covered && capeP) {
    const kc = (y: number) => (y < 30 ? 1 : Math.max(0.6, 1 - ((y - 30) / 90) * 0.4)), cd = capeD(f.wrap === 1), w = shadeW(psi);
    const fv = Math.min(1, Math.abs(sn) / 0.5), flat = fv * fv * (3 - 2 * fv);
    SUIT_NOTOP = true;
    s += turnSvg(mirrorX(coveredBack(f, false, flat)) + shadeFor(cd, back, capeP, TSH, w, 0.85, TSH_OP), back, capeP, kc)
      + turnSvg(coveredBack(f, false, flat) + shadeFor(cd, psi, capeP, TSH, w, 0.85, TSH_OP), psi, capeP, kc);
    SUIT_NOTOP = false;
    if (SUIT) s += suitTop();
  } else if (!tied) s += hairBackTurn(f, psi);
  if (tied && cs > -0.2) s += tied;
  // Ears: each where its side of the head has turned to; behind the head while it faces away or sideways. Coming round
  // to the front, the cheek's edge uncovers it from the outside in (the ear drawn over the head outside a line that
  // moves from the head's outline in to the ear's inner edge), so it never jumps in front of the cheek in one step.
  const ear = (side: number) => {
    const a = (side * Math.PI) / 2 + psi, x = 50 * Math.sin(a), d = Math.abs(x) < 1 ? 0 : Math.sign(x);
    const tv = Math.max(0, Math.min(1, (Math.cos(a) - 0.1) / 0.5)), t = tv * tv * (3 - 2 * tv);
    const svg = `<circle cx="${n2(x)}" cy="4" r="12" fill="${S}"/><circle cx="${n2(x - d * 2.5 * Math.abs(Math.sin(a)))}" cy="5" r="5.5" fill="${Sd}"/>`;
    if (t <= 0 || t >= 1 || !d) return { back: t < 1 ? svg : '', front: t >= 1 ? svg : '' };
    const R = headHalf(4) + 1, Xc = d * (R + t * (Math.abs(x) - 13 - R)), id = `fg${++uid}`;
    return { back: svg, front: `<clipPath id="${id}"><rect x="${n2(d > 0 ? Xc : Xc - 300)}" y="-40" width="300" height="80"/></clipPath><g clip-path="url(#${id})">${svg}</g>` };
  };
  const ears = covered ? [] : [ear(-1), ear(1)];
  for (const e of ears) s += e.back;
  if (covered) {
    // The face's opening (the hood's inside, the face, the band over the forehead) turns as one piece round the hood;
    // the eyes, nose and mouth slide round inside it. From behind, only the cloth.
    const C = clothOf(f), oval = `<path d="${capsuleD(0, 44, -40, 52)}"/>`, ovalP = new Profile([oval]);
    const block = `<path d="${capsuleD(0, 49, -44, 58)}" fill="${C[1]}"/><path d="${capsuleD(0, 44, -40, 52)}" fill="${S}"/>`;
    // The band and veil (and a pin) lie over the face, so they go on after it in one turn with the opening.
    // The opening rides the hood (so from the side the face sits at the hood's front edge, the nose just proud of it).
    // From the side the face stands just out of the hood's front edge, the nose and lips proud of it, the frame of cloth
    // round it going with it (one part: the opening, its band, veil and pin all placed the same way, opaque to the edge).
    const hood = capeP ?? ovalP, OPEN = { o: { inset: 0.78, min: 0.42, hide: -0.5, out: 14, past: capeP ? 0.3 : undefined } };
    // The opening's frame stays inside the hood's outline, which lets it out forward only round the face (where the face
    // stands proud of the cloth): over the forehead the hood curves back over it, never a second dome on its brow.
    // Where it stands proud the outline is the frame's own, its rounded top meeting the hood's edge lower down (a soft
    // concave corner, as cloth meets a brow), never a straight cut; past side-on it slides back into the hood with the face.
    // (two outlines: the frame's own for the cloth, a little further forward for the nose and lips standing proud of it)
    let hc = '', hf = '';
    if (capeP) {
      const kc = (y: number) => (y < 30 ? 1 : Math.max(0.6, 1 - ((y - 30) / 90) * 0.4));
      // (past side-on the frame narrows into the hood's edge with the face, below, so this stays with it to the end)
      const side = Math.sign(sn) || 1;
      const ot = /transform="([^"]+)"/.exec(turnRigid(`<g data-p="o">${block}</g>`, psi, hood, { parts: OPEN }))?.[1];
      const hoodOut = turnSvg(`<path d="${capeD(f.wrap === 1)}" fill="#000"/>`, psi, capeP, kc);
      const clip = (fwd: number) => {
        const id = `fg${++uid}`, on = ot && Math.abs(sn) > 0.05;
        s += `<clipPath id="${id}">${hoodOut}${on ? `<path d="${capsuleD(0, 49, -20, 58)}" transform="translate(${n2(side * fwd)} 0) ${ot}"/>` : ''}</clipPath>`;
        return id;
      };
      hc = clip(0);
      hf = clip(16);
    }
    const turnB = (svg: string, only?: string) => { const t = turnRigid(`<g data-p="o">${block}</g>` + svg, psi, hood, { parts: OPEN, only }); return hc && t ? `<g clip-path="url(#${hc})">${t}</g>` : t; };
    // Past side-on the face goes on round the hood's front edge: the opening (its frame, the face, the band and veil over
    // it) is foreshortened into that edge, narrowing towards it until it is gone by about 115°, while the hood's outline
    // takes back what stood proud of it (the nose first). Never a straight line wiping across the face.
    let squeeze = '';
    if (capeP && cs < 0) {
      const v = Math.min(1, -cs / 0.42), u = v * v * (3 - 2 * v), side = Math.sign(sn) || 1;
      const ot = /translate\(([-\d.]+) [-\d.]+\) scale\(([-\d.]+) 1\)/.exec(turnRigid(`<g data-p="o">${block}</g>`, psi, hood, { parts: OPEN }) ?? '');
      // (its front edge, standing proud of the hood side-on, comes back to the hood's outline as it narrows)
      const Xr = ot ? +ot[1] + side * 49 * +ot[2] : side * capeP.at(10), Xp = Xr + (side * (capeP.at(10) - 2) - Xr) * u;
      squeeze = `transform="translate(${n2(Xp)} 0) scale(${n2(Math.max(0.001, 1 - u) * 1000) / 1000} 1) translate(${n2(-Xr)} 0)"`;
    }
    const opening = s.length;
    s += turnB('');
    // (the face's features inside the same outline: past side-on the face goes on round the hood's edge, out of sight)
    const inHood = (t: string) => (hf && t ? `<g clip-path="url(#${hf})">${t}</g>` : t);
    // A beard under a hood: opaque and held inside the hood's outline, going round its edge with the face, no fading.
    if (beard && cs > -0.6) {
      const B = 78 + ([0, 0, 10, 26][f.beard] ?? 0), bd = beard5(f, 0.88);
      s += inHood(turnSvg(bd, psi, new Profile([oval, bd]), 0.7, (y) => 14 + Math.max(0, (y - 20) / (B - 20)) ** 1.6 * 28, 0));
    }
    // Eyes, cheeks and mouth are held by the face's own outline (round its corners too, never out over the cloth); the
    // nose alone may stand out past it, in profile.
    if (f.face !== 2) {
      const ft = look(features5(f, xp, true, beard, true)), [noseG, rest] = takeGroup(ft, '<g data-p="n">');
      const turnF = (svg: string) => turnRigid(`<g data-p="o" data-drop="1">${block}</g>` + svg, psi, hood, { parts: { ...OPEN, ...IN_OPENING, n: { ...FACE_PARTS.n, inset: 1.06, hide: -2 } }, drop: 'data-drop', follow: 'o' });
      const ot = hf ? /transform="([^"]+)"/.exec(turnRigid(`<g data-p="o">${block}</g>`, psi, hood, { parts: OPEN }))?.[1] : undefined;
      let fr = turnF(rest);
      if (ot && fr) { const id = `fg${++uid}`; s += `<clipPath id="${id}"><path d="${capsuleD(0, 44, -40, 52)}" transform="${ot}"/></clipPath>`; fr = `<g clip-path="url(#${id})">${fr}</g>`; }
      s += (hc && fr ? `<g clip-path="url(#${hc})">${fr}</g>` : fr) + (noseG ? inHood(turnF(noseG)) : '');
    }
    const cf = coveredFront(f), pin = /<g data-pin="1">([\s\S]*?)<\/g>$/.exec(cf);
    s += turnB(`<g data-p="o" data-over="1">${pin ? cf.slice(0, pin.index) : cf}</g>`, 'data-over');
    // The pin rides the hood's front edge and goes round out of sight with the face.
    if (pin) s += inHood(turnRigid(`<g data-p="o" data-drop="1">${block}</g><g data-p="q">${pin[1]}</g>`, psi, hood, { parts: { ...OPEN, q: { inset: 0.9, min: 0.5, hide: 0.12, cut: true, with: 'o', minShow: 0.45 } }, drop: 'data-drop', follow: 'o' }));
    if (squeeze) s = s.slice(0, opening) + `<g${hf ? ` clip-path="url(#${hf})"` : ''}><g ${squeeze}>${s.slice(opening)}</g></g>`;
    const gl = glasses5(f).replace(/ class="fg-twinkle"/g, '');
    if (gl) s += turnGlasses(gl, psi, hood);
  } else {
    // The back of the head: skin, the hair down to the nape (short hair higher, long hair and curls all the way).
    const ny = !f.hair ? null : f.hair === 4 || f.hair === 9 ? 70 : f.hair === 2 ? 34 : f.hair === 5 || f.hair === 10 || f.hair === 11 ? 36 : 32;
    // Short hair comes down behind each ear (which covers where it meets the temple) and curves down to the nape: seen
    // from the side it wraps the ear instead of cutting across the head in a straight line; long hair covers the ears.
    // (long hair and curls cover the whole back of the head: the head's own outline with a hair-coloured edge, as a clip
    // to the outline left the skin's soft edge as a pale line round the head over the hair hanging behind it)
    const nape = ny === null ? '' : ny > 40 ? `<path d="${HEADPATH}" fill="${Hc}" stroke="${Hc}" stroke-width="1.2" stroke-linejoin="round"/>` : clipped(HEADPATH,
      `<path d="M-70,-100 L70,-100 L70,10 L50,10 C49,14 47,${ny - 2} 42,${ny + 2} Q30,${ny + 14} 0,${ny + 16} Q-30,${ny + 14} -42,${ny + 2} C-47,${ny - 2} -49,14 -50,10 L-70,10 Z" fill="${Hc}"/>`);
    const skull = `<path d="${HEADPATH}"/>`, headP = new Profile([skull]);
    const w = shadeW(psi), rim = rimW(psi);
    // The skull sculpted for the turn (a profile, not the front view's outline spun round): the cranium rounds out behind
    // the ear, the jaw tucks in under it towards the neck, the face keeps its front. As the depth at each height (the
    // front and back half-depths' mean) and how far that height's section sits forward of the turning axis.
    const sF = (y: number) => (y < 40 ? 1 : 1 - ((y - 40) / 14) * 0.06);
    const sB = (y: number) => (y <= -16 ? 1.07 : y <= 12 ? 1.07 - ((y + 16) / 28) * 0.09 : 0.98 - ((y - 12) / 42) ** 1.4 * 0.42);
    const kS = (y: number) => (sF(y) + sB(y)) / 2, fS = (y: number) => (headP.at(y) * (sF(y) - sB(y))) / 2, fB = (y: number) => -fS(y);
    // One shade over head and hair alike: the hair's crown and the head behind it share the profile the shade is laid
    // by, so its edge runs on unbroken from the crown's hair down the nape (no step where one piece of hair meets another).
    const topH = !hat && f.hair ? hair5(f, 'top') : '', hp = topH ? new Profile([topH, skull]) : headP;
    // (long hair goes on past the head's outline, round its sides and down the back: there the outline is inside the hair,
    // so its rim of light stays on the crown above it, never a pale line drawn through the hair)
    const rimOn = (x: string) => (f.hair === 4 && x ? clipped('M-300,-300 H300 V-46 H-300 Z', x) : x);
    const litOf = (d: string, psi_: number) => shadeFor(d, psi_, hp, TSH, w, kS, TSH_OP, 0.55) + rimOn(shadeFor(d, psi_, hp, RIM, rim, kS, RIM_OP));
    const lit = (psi_: number) => litOf(HEADPATH, psi_);
    // The beard (a flatter shell than the head with a jaw: seen from the side its back edge runs from the sideburn down and
    // forward along the jaw, and its chin juts a little past the face), opaque all the way round, no fading ghost: what of
    // it turns past its edge goes into the edge (no seam), and its far side fills it out from behind.
    // Turned, the corner where the beard's cheek line meets the moustache rounds off (side-on it stood out as a notch of
    // skin under the cheek, a stair step by the nose).
    const bm = Math.min(1, Math.abs(sn) * 1.6);
    // (the front view's two curves as cubics, eased into one smooth line, its tangent unbroken where cheek meets lip)
    const L = (a: number, b: number) => n2(a + (b - a) * bm);
    const cheek = `C43,22 ${L(36.67, 34)},${L(30.33, 29)} ${L(26, 22)},${L(31, 28)} C${L(16.67, 12)},${L(25.67, 27)} ${L(8, 6)},23 0,23 `
      + `C${L(-8, -6)},23 ${L(-16.67, -12)},${L(25.67, 27)} ${L(-26, -22)},${L(31, 28)} C${L(-36.67, -34)},${L(30.33, 29)} -43,22 -45,6`;
    const bd = beard ? beard5(f, 1).replace('Q42,30 26,31 Q12,23 0,23 Q-12,23 -26,31 Q-42,30 -45,6', cheek) : '';
    let beardOn = '', mouthClip = '';
    if (bd) {
      const B = 78 + ([0, 0, 10, 26][f.beard] ?? 0);
      const bp = new Profile([skull, bd]), bf = (y: number) => 10 + Math.max(0, (y - 20) / (B - 20)) ** 1.6 * 30;
      // (seen from the side its back edge runs down from under the ear to the jaw, as a beard grows from the sideburn,
      // then forward under the jaw: carried round at the hang's offset all the way up, its back edge leaned forward from
      // the ear and left a wedge of bare cheek between it and the hair behind, side-on and turned away. Held back there,
      // its section is deeper by as much, so its front stays where it was.)
      const bb = (y: number) => (y < 46 ? 6 : 6 + ((y - 46) / Math.max(1, B - 46)) ** 1.4 * (bf(B) - 6));
      const bk = (y: number) => 0.7 + Math.max(0, bf(y) - bb(y)) / Math.max(12, bp.at(y));
      const tb = turnSvg(bd, psi, bp, bk, bb, 0);
      // Its far side too (against the jaw, hidden by it, but where it hangs below the chin it is the beard's own back,
      // which a head turned away shows round the neck: a solid beard, never a sliver at the cheek), and the neck, which
      // then stands nearer than the beard: it hides the beard's middle, so only its sides show past it.
      // Turned away, the body comes between: the robe's shoulders and back hide what of the beard hangs below them
      // (from behind only its sides show, round the neck above the shoulders; never a beard over the robe's back). The
      // robe seen at this angle is its outline drawn narrower (the turned torso, as bodyTurn draws it); it grows over
      // the beard from the middle as the turn goes on, so nothing pops.
      const P = plan(f), g = Math.max(0, Math.min(1, (-cs - 0.15) / 0.4));
      let hide = '';
      if (g > 0.02) {
        hide = `fg${++uid}`;
        s += `<clipPath id="${hide}"><path clip-rule="evenodd" d="M-300,-300 H300 V500 H-300 Z ${torsoSil(P, Math.sqrt(cs * cs + 0.84 * 0.84 * sn * sn) * g * (3 - 2 * g) * g)}"/></clipPath>`;
      }
      const behind = (x: string) => (hide && x ? `<g clip-path="url(#${hide})">${x}</g>` : x);
      // (the back half comes round from the first degree of a turn, half of it side-on: drawn only once turned away, it
      // appeared all at once at 90°; the neck comes in front of it as the head turns away)
      // (on the same section's middle as the front, and shallow behind it: a beard has no back, only its outline seen from
      // behind, so side-on it lies under the jaw behind the front half's edge, never a band reaching back under the ear)
      if (cs < 0.9998) s += behind(turnSvg(mirrorX(bd), back, bp, 0.3, (y) => -bb(y), 0.6));
      if (cs < 0.3) {
        // (opaque, coming out from behind the beard's front half on the face's side as the head turns away: faded in,
        // it laid a see-through block of skin over the beard's back half; whole before the back half shows below the jaw
        // at 92°, which came in as a dark band across the neck for a few degrees and went again under it)
        // (and it goes down into the robe, as the body's own neck does: on top of the robe's back its rounded end stood on
        // the collar like a block pasted on)
        const nv = Math.min(1, (0.3 - cs) / 0.3), no = nv * nv * (3 - 2 * nv), w2 = 34 * no;
        if (w2 > 0.3) {
          const nc = `fg${++uid}`;
          s += `<clipPath id="${nc}"><path clip-rule="evenodd" d="M-300,-300 H300 V500 H-300 Z ${torsoSil(P, Math.sqrt(cs * cs + 0.84 * 0.84 * sn * sn))}"/></clipPath>`
            + `<g clip-path="url(#${nc})">${rr(sn > 0 ? 17 - w2 : -17, 40, w2, P.top - 16, Math.min(12, w2 / 2), Sd)}</g>`;
        }
      }
      beardOn = behind(tb);
      // (the mouth's outline in a beard: the beard and the face, so side-on it reaches the beard's front, no further)
      const paths = (x: string) => [...x.matchAll(/<path d="([^"]+)"/g)].map((m) => `<path d="${m[1]}"/>`).join('');
      mouthClip = `fg${++uid}`;
      s += `<clipPath id="${mouthClip}">${paths(tb)}${paths(turnSvg(`<path d="${HEADPATH}"/>`, psi, headP, kS, fS))}</clipPath>`;
    } else if (f.face !== 2 && Math.abs(sn) > 0.2) {
      // Without a beard the face's own outline holds the mouth: side-on its smile stays on the lips' corner of the
      // profile, never a sliver of teeth standing out in the air past the chin.
      mouthClip = `fg${++uid}`;
      s += `<clipPath id="${mouthClip}">${turnSvg(`<path d="${HEADPATH}"/>`, psi, headP, kS, fS)}</clipPath>`;
    }
    // (the nose on its own: past side-on it goes round behind the cheek as the cheek's edge comes over it from the
    // face's side, over 15°, instead of dropping behind the head whole at 90° with half of it gone in one step)
    const [noseG, feat] = takeGroup(f.face !== 2 ? bridge(look(features5(f, xp, false, beard, true)), sn, S) : '', '<g data-p="n">');
    const nb = cs < 0 ? Math.min(1, -cs / 0.26) : 0;
    const noseBack = noseG && cs < 0.3 ? turnRigid(noseG, psi, headP, { parts: FACE_TURN, fwd: fS, layer: 'back' }) : '';
    if (feat && cs < 0.3) s += turnRigid(feat, psi, headP, { parts: FACE_TURN, fwd: fS, layer: 'back' });
    if (noseBack && nb >= 1) s += noseBack;
    s += turnSvg(`<path d="${HEADPATH}" fill="${S}"/>${nape}` + lit(back), back, headP, kS, fB);
    // (the face's overlap onto the back of the head narrows away over the last 15° before the back view: over hair it
    // stood as a line of skin down the head's edge, changing sides at 180°)
    const faceSeam = 0.5 * Math.max(0, Math.min(1, (1 + cs) / (1 - Math.cos(Math.PI / 12))));
    const face = turnSvg(`<path d="${HEADPATH}" fill="${S}"/>` + lit(psi), psi, headP, kS, fS, faceSeam);
    // Long hair falls past the jaw: turned well away, the strip of jaw still showing beside the hair behind the head goes
    // under the hair from the chin up to the ear's lobe (it stood as a crack of skin from the ear down to the shoulders,
    // narrowing to a line at the back view). The two halves of one shape, so no edge of skin shows round the hair's.
    // Long hair turned away falls over the side of the face below the ear: the face's edge shows only above a line that
    // climbs from the jaw (three quarters from behind, a little cheek under the ear) to the ear's lobe (from behind: no
    // skin under the ear; it started at 0.8 and higher, which left a crescent of cheek at 135 degrees and a sliver of
    // skin under the ear at 157.5).
    if (f.hair === 4 && cs < -0.5) {
      const v = Math.min(1, (-cs - 0.5) / 0.42), yc = n2(70 - v * v * (3 - 2 * v) * 58), up = `fg${++uid}`, dn = `fg${++uid}`;
      // (the hair's edge slanting up towards the back of the head, so the skin's end comes to a point, not a square end)
      // (the hair's edge a round lock through the ear's side, falling 32 degrees and curving on down towards the chin:
      // a straight cut read as the cheek sliced off)
      const sd = Math.sign(sn) || 1, lx = n2(sd * 7), ly = n2(+yc + 64), lock = `<circle cx="${lx}" cy="${ly}" r="75.5"/>`;
      s += `<clipPath id="${up}"><path clip-rule="evenodd" d="M-300,-300 H300 V500 H-300 Z M${n2(+lx - 75.5)},${ly} a75.5,75.5 0 1,0 151,0 a75.5,75.5 0 1,0 -151,0 Z"/></clipPath><clipPath id="${dn}">${lock}</clipPath>`
        + `<g clip-path="url(#${up})">${face}</g><g clip-path="url(#${dn})">${turnSvg(`<path d="${HEADPATH}" fill="${Hc}"/>`, psi, headP, kS, fS, faceSeam)}</g>`;
    } else s += face;
    // Each temple's hair (not clipped to the head: the clip's soft edge let the skin show as a line down the middle of
    // the hair in profile); a side turning away keeps its strip, which goes round the edge with it.
    // (turned away, the side still in view keeps a profile's hairline: going on to the back view it narrowed again and
    // left a sliver of skin standing between the hair and the edge, from the cap down to the ear)
    const side = hat && f.hair ? [-1, 1].map((d) => sideburn(d, -d * sn > 0 && cs < 0 ? 1 : Math.max(0, Math.min(1, -d * sn * 1.4)), Hc)).join('') : '';
    if (side) s += turnSvg(side, psi, headP, kS, fS);
    s += beardOn;
    let noseOn = '';
    if (noseG && cs >= 0) noseOn = turnRigid(noseG, psi, headP, { parts: FACE_TURN, fwd: fS, layer: 'front' });
    else if (noseBack && nb < 1) {
      const ho = /d="([^"]+)"/.exec(turnSvg(`<path d="${HEADPATH}"/>`, psi, headP, kS, fS))?.[1] ?? '';
      const kv = nb * nb * (3 - 2 * nb), k = 0.75 + 0.25 * kv, id = `fg${++uid}`;
      s += `<clipPath id="${id}"><path clip-rule="evenodd" d="M-300,-300 H300 V500 H-300 Z ${ho.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${n2(+x * k)},${y}`)}"/></clipPath>`;
      noseOn = `<g clip-path="url(#${id})">${noseBack}</g>`;
    }
    if (feat && mouthClip) {
      const [mg, rest] = takeGroup(feat, '<g data-p="m">');
      s += turnRigid(rest, psi, headP, { parts: FACE_TURN, fwd: fS, layer: 'front' }) + noseOn;
      const mt = mg ? turnRigid(mg, psi, headP, { parts: { m: { ...FACE_TURN.m, edgeOut: 4 } }, fwd: fS, layer: 'front' }) : '';
      if (mt) s += `<g clip-path="url(#${mouthClip})">${mt}</g>`;
    } else if (feat) s += turnRigid(feat, psi, headP, { parts: FACE_TURN, fwd: fS, layer: 'front' }) + noseOn;
    else s += noseOn;
    for (const e of ears) s += e.front;
    if (topH) {
      const bt = backOfTop(topH).replace(/fill="[^"]*"/g, `fill="${Hc}"`), pd = (x: string) => /<path d="([^"]+)"/.exec(x)?.[1];
      const flipD = (d: string) => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${n2(-x)},${y}`);
      const bd0 = pd(bt), td = pd(topH);
      // (the copy facing away keeps what turns past the edge on the edge: no thin lock of hair left standing out there)
      const sm = (v: number) => { const c = Math.max(0, Math.min(1, v / 0.15)); return 0.5 * c * c * (3 - 2 * c); };
      // A style swept to one side is wider on that side, and the turn carries every point round the head's widest reach
      // (the profile's): the narrow side's edge sat inside it, so turned it came in from the head's edge and opened a
      // stripe of scalp and sky between the front and the back (hair 2, 3, 8). Under the front, each side is filled out
      // to the other side's reach where its hair runs to the edge, growing in as the head turns (face on, the style keeps
      // its own outline); the back's copy is filled out to both sides the same way (with its mirror).
      const reach = (dx: number) => new Profile([`<g transform="translate(${dx} 0)">${topH}</g>`]);
      const PR = reach(1000), PL = reach(-1000), [y0, y1] = PR.span(), w = Math.min(1, Math.abs(sn) / 0.3), wf = w * w * (3 - 2 * w);
      let fillOut = '';
      if (wf > 0) for (const sd of [-1, 1]) {
        const out: string[] = [], inn: string[] = [];
        for (let y = y0; y <= y1 + 0.01; y += y < y0 + 8 ? 0.5 : 2) {
          const R = PR.at(y) - 1000, L = PL.at(y) - 1000, own = sd < 0 ? L : R, other = sd < 0 ? R : L;
          // (only where this side's hair reaches well out: a row holding a lock on the other side alone, or the end of
          // the fringe, is the forehead, which stays as drawn; the upper half is all crown; a hair past the reach, so it meets the back's copy with an
          // overlap, never edge to edge, where a hairline of scalp showed between them)
          const q = y < (y0 + y1) / 2 ? 1 : other > 0 ? Math.max(0, Math.min(1, (own / other - 0.45) / 0.2)) : 0, g = Math.max(0, other - own + 1.5) * wf * q * q * (3 - 2 * q);
          out.push(`${n2(sd * (own + g))},${n2(y)}`); inn.push(`${n2(sd * (own - 1.5))},${n2(y)}`);
        }
        fillOut += `<path d="M${out.join(' L')} L${inn.reverse().join(' L')} Z" fill="${Hc}"/>`;
      }
      s += turnSvg(bt + mirrorX(bt) + (bd0 ? litOf(flipD(bd0), back) : ''), back, hp, 1, undefined, sm(-cs))
        + turnSvg(fillOut + topH + (td ? litOf(td, psi) : ''), psi, hp, 1, undefined, sm(cs));
    }
    const gl = glasses5(f).replace(/ class="fg-twinkle"/g, '');
    if (gl) s += turnGlasses(gl, psi, headP);
    const hw = headwear5(f);
    if (hw) { const wp = new Profile([hw]); s += turnSvg(mirrorX(hw), back, wp) + turnSvg(hw, psi, wp); }
  }
  if (tied && cs <= -0.2) s += tied;
  return s;
}
/** Glasses turned with the head: each lens goes with its eye (the far one gone with it past about 70°), the bridge
 *  with the nose, and a temple arm runs back from the near lens to the ear once the head is side-on. */
function turnGlasses(gl: string, psi: number, prof: Profile): string {
  let i = 0;
  const marked = gl.replace(/<(circle|rect)\b/g, (m) => `<g data-p="${i < 2 ? `g${i++}` : 'n'}">${m}`).replace(/(<(?:circle|rect)\b[^>]*\/>)/g, '$1</g>')
    .replace(/<path d="M-4/, '<g data-p="n"><path d="M-4').replace(/(stroke-linecap="round"\/>)(?![\s\S]*stroke-linecap="round"\/>)/, '$1</g>');
  // (the far lens goes with its eye, round the head's edge and cut there, narrowing as it goes: faded out, it stood as a
  // see-through ring over the cheek for a few degrees)
  let s = turnRigid(marked, psi, prof, { parts: { g: { inset: 0.8, min: 0.45, hide: 0.14, cut: true }, n: { inset: 1, min: 0.6, hide: -0.25, free: true } } });
  // The temple arm: from the near lens's back edge (turnRigid's own placing of a `g` part) to the top of the near ear.
  const sn = Math.sin(psi), cs = Math.cos(psi), a = Math.abs(sn), R = prof.at(-2);
  if (a > 0.45 && cs > -0.35) {
    const c = /stroke="(#[0-9A-Fa-f]{6})"/.exec(gl)?.[1] ?? '#33343F', d = Math.sign(sn), ap = Math.abs(Math.atan2(sn, cs));
    const fc = Math.cos(ap - 0.433), lx = d * R * 0.8 * Math.sin(Math.min(Math.PI / 2, ap - 0.433)), hw = 22 * (0.45 + 0.55 * Math.max(0, fc));
    const ex = -d * 50 * cs, op = Math.min(1, (a - 0.45) / 0.25);
    if (fc > 0.14) s += `<path d="M${n2(lx - d * hw)},-7 L${n2(ex)},-5" stroke="${c}" stroke-width="4.5" stroke-linecap="round" fill="none" opacity="${n2(op)}"/>`;
  }
  return s;
}
/** The body turned `psi` (a spin's turnaround, owner 2026-12-22: "never like a paper"): the robe's front and back each
 *  carried round a flattened ellipse (so its buttons and trim go round its side and its back comes into view past a
 *  quarter turn), the shoes lining up in profile with their toes forward, and the arms hanging where the shoulders have
 *  turned to (each keeps its width, the far one behind the robe). Held items wait (the spin's arms are the player's). */
const front_ = (f: Fig) => front(f);
function bodyTurn(f: Fig, P: Plan, psi: number, nape: string): string {
  const k = sleeve(f), skin = SKIN[f.skin][0], cuff = cuffOf(f), D = 0.84, w = shadeW(psi);
  const cs = Math.cos(psi), sn = Math.sin(psi), t = torsoD(P), tp = new Profile([`<path d="${t}"/>`]);
  // x' = x cos ψ + z sin ψ, depth z' = −x sin ψ + z cos ψ (z: towards the viewer before turning).
  const X = (x: number, z: number) => x * cs + z * sn, Z = (x: number, z: number) => -x * sn + z * cs;
  let s = '';
  // Shoes: the far one first; seen from the side they show their length, toes the way the face looks. From the front
  // view to the side one shape becomes the other (`b` 0..1 over about 12°..30°): the round heel firms up, the toe rounds
  // forward, the sole comes in and the far shoe darkens, so a slow turn shows no step at the feet.
  if (!P.sit) {
    const shoes = [-1, 1].map((sd) => { const cx = sd * (P.shoeW / 2 + 4); return { x: X(cx, 6), z: Z(cx, 6) }; }).sort((a, b) => a.z - b.z);
    const L = P.shoeW * Math.abs(cs) + 34 * Math.abs(sn), d = Math.sign(sn) || 1, G = P.G;
    const bv = Math.max(0, Math.min(1, (Math.abs(sn) - 0.2) / 0.3)), b = bv * bv * (3 - 2 * bv);
    const y0 = G - 15, y1 = G + 1 - 2 * b, rh = 8 - 3 * b, rtx = 8 + 2 * b, rty = 8 + b, rb = 8 * (1 - b), sw = d > 0 ? 1 : 0;
    for (const q of shoes) {
      const x0 = q.x - L / 2 + 7 * sn, x1 = x0 + L, [h, t] = d > 0 ? [x0, x1] : [x1, x0];
      const fv = Math.max(0, Math.min(1, -q.z / 8)), col = shade(SHOE, -0.12 * b * fv * fv * (3 - 2 * fv));
      const A = (rx: number, ry: number, x: number, y: number) => (rx > 0.05 ? `A${n2(rx)},${n2(ry)} 0 0 ${sw} ${n2(x)},${n2(y)}` : `L${n2(x)},${n2(y)}`);
      const shape = `M${n2(h)},${n2(y1 - rb)} L${n2(h)},${n2(y0 + rh)} ${A(rh, rh, h + d * rh, y0)} L${n2(t - d * rtx)},${y0} ${A(rtx, rty, t, y0 + rty)}`
        + ` L${n2(t)},${n2(y1 - rb)} ${A(rb, rb, t - d * rb, y1)} L${n2(h + d * rb)},${n2(y1)} ${A(rb, rb, h, y1 - rb)} Z`;
      s += `<path d="${shape}" fill="${col}"/>`;
      if (b > 0.01) s += clipped(shape, `<rect x="${n2(Math.min(h, t) - 1)}" y="${G - 4}" width="${n2(L + 2)}" height="8" fill="${shade(SHOE, -0.3)}"${b < 1 ? ` opacity="${n2(b)}"` : ''}/>`);
    }
  }
  s += rr(-17, 40, 34, P.top - 30, 12, SKIN[f.skin][1]);
  // Long hair hanging behind the shoulders: in the front view its dark inside shows beside the neck, exactly as the
  // standing figure has it; turning, it goes round with the back (lying on the robe where the robe is wider, its own
  // round section above it, so side-on it falls behind the neck as a mass, never a line), its own colour from behind.
  // Turned away it lies over the robe's front too: what of the front has gone round out of sight piles up on the robe's
  // edge, which is inside the hair where the hair is wider (a pale line across it).
  let hang = '';
  const hd = /<rect x="(-?[\d.]+)" y="(-?[\d.]+)" width="([\d.]+)" height="([\d.]+)" rx="([\d.]+)"/.exec(nape);
  if (hd) {
    const [x, y, wd, h, r] = hd.slice(1).map(Number), [Hc, Hd] = HAIR[f.age === 1 && f.hairC < 5 ? 5 : f.hairC];
    const d = `M${x + r},${y} H${x + wd - r} A${r},${r} 0 0 1 ${x + wd},${y + r} V${y + h - r} A${r},${r} 0 0 1 ${x + wd - r},${y + h} H${x + r} A${r},${r} 0 0 1 ${x},${y + h - r} V${y + r} A${r},${r} 0 0 1 ${x + r},${y} Z`;
    const hp = new Profile([`<path d="${t}"/>`, `<path d="${d}"/>`]);
    s = insideTurn(x, y, wd, h, r, Hd, psi, hp, D) + s;
    hang = turnSvg(`<path d="${d}" fill="${Hc}"/>` + shadeFor(d, Math.PI + psi, hp, TSH, w, D, TSH_OP), Math.PI + psi, hp, D);
  }
  const hangD = cs < 0 ? /<path d="([^"]+)"/.exec(hang)?.[1] : undefined;
  // What is held (owner 2026-12-23, "props at every angle"): the item as the front view holds it, turned round its own
  // upright axis with the body (its back the front's mirror, as the head's is) and carried to where the turn puts it,
  // out in front of the chest or at the side; the hands that hold it go there with it, and it is drawn in depth order
  // with them and the robe (the far hand behind it, the near one over it, all of it behind the robe once turned away).
  const held = heldTurn(f, P);
  const things = (held?.parts ?? []).map((q) => {
    // (its glow is light round it, the same from every side: kept flat, behind it, and out of its outline)
    // (its lines kept whole wherever they face the viewer: a stick or a frame reaches its own outline, where a seam on
    // the body would thin away, and went thin even from the front)
    const ic = `<g transform="translate(${n2(-q.cx)} 0)">${q.item}</g>`, ip = new Profile([ic]), ix = X(q.cx, q.z);
    const svg = `<g transform="translate(${n2(ix)} 0)">${q.glow ? `<g transform="translate(${n2(-q.cx)} 0)">${q.glow}</g>` : ''}`
      + `${turnSvg(mirrorX(ic), Math.PI + psi, ip, 0.9, undefined, 0.5, true)}${turnSvg(ic, psi, ip, 0.9, undefined, 0.5, true)}</g>`;
    const z = Z(q.cx, q.z), rs = Math.sqrt(cs * cs + 0.84 * 0.84 * sn * sn) * held!.rh;
    // In front of the robe while its middle is nearer than the body's, or while it is mostly out beside the robe's side.
    return { ahead: z >= 0 || Math.abs(ix) > rs + 0.4 * q.ri, z: z + (held!.top ? 0.5 : -0.5), svg: `<g class="fg-tarm fg-tarm${q.sd < 0 ? 0 : 1}">${svg}</g>` };
  });
  // The arms: shoulders and hands where the turn has carried them, the hands a little forward of the body.
  const arms = [-1, 1].map((sd) => {
    const hh = held?.hands[sd] ?? attArm(P, sd), R = hh ?? restArm(P, sd), rz = hh ? hh.z : 9;
    const S0 = shoulder(P, sd), sx = X(S0[0], 0), hx = X(R.x, rz);
    const e = Math.abs(sx) < .5 ? sd * (cs < 0 ? -1 : 1) : Math.sign(sx);
    // (each arm in a group of its own: the phone's turned body is drawn without the arms that act, folkDraw.ts)
    // How far an arm has gone round behind the body (`u`): 0 at the hand's depth from the front view, 1 at its depth from
    // behind. It goes a step smaller and into the body's shade as it goes, and the robe's side comes over it from the
    // shoulder out to the hand (the arm drawn over the robe outside a line that grows from inside the shoulder out to
    // the robe's own edge), so in a slow turn it slips behind the body instead of jumping there.
    // (the arm going round to the back from the front view slips behind the robe's side over its first 40°, `fp`: at
    // the hand's own depth it reached the back within 13°, so the robe's outline narrowed over the sleeve took it
    // away in a quick arc, the vest showing through it and the hand cut by a straight line)
    // (a hand holding something out in front stays in front of the robe: no slip behind its side)
    const ad = Math.acos(Math.max(-1, Math.min(1, cs))) * 180 / Math.PI, fv0 = !hh && sd * sn > 0 && ad < 40 ? ad / 40 : -1;
    const fp = fv0 < 0 ? -1 : fv0 * fv0 * (3 - 2 * fv0);
    const z = Z(R.x, rz), uv = Math.max(0, Math.min(1, (9 - z) / 18)), u = fp >= 0 ? fp : uv * uv * (3 - 2 * uv);
    const kk: Pair = u > 0 ? [shade(k[0], -0.1 * u), shade(k[1], -0.1 * u)] : k;
    const aim: ArmS = hh ? { ...hh, x: hx, elbow: hh.elbow ? [hx + (hh.elbow[0] - hh.x) * cs, hh.elbow[1]] : undefined } : { x: hx, y: R.y };
    // (a still's arms keep today's look: the outline step only on light cloth, where a white sleeve would vanish into a
    // white thobe; elsewhere it read as a dark line round the arm)
    const arm = STILL_TURN ? withCel(() => arm5({ ...P, sh: [Math.abs(sx), P.sh[1]] }, kk, u > 0 ? shade(skin, -0.1 * u) : skin, e, aim, { rim: lightCloth(kk[0]), cuff, watch: f.acc === 1 && sd < 0 }))
      : arm5({ ...P, sh: [Math.abs(sx), P.sh[1]] }, kk, u > 0 ? shade(skin, -0.1 * u) : skin, e, aim, { rim: true, cuff, watch: f.acc === 1 && sd < 0 });
    // An attitude's hand across the body under a hijab: the cape covers the upper arm, the forearm lies over the cape
    // (its outline narrowed with the turn), as the front view's poses have it.
    if (!held?.hands[sd] && hh?.front && u < 1 && capeHead(f)) {
      const over = capeD(f.wrap === 1).replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${n2(+x * cs)},${y}`);
      TURN_FORE += withCel(() => arm5({ ...P, sh: [Math.abs(sx), P.sh[1]] }, kk, skin, e, aim, { part: 'fore', over, cuff, watch: f.acc === 1 && sd < 0 }));
    } else if (STILL_TURN && !held?.hands[sd] && hh?.front && u < 1 && f.beard && hh.y < 128) {
      // A hand up at the chest or chin of a bearded man lies over the beard (the head is drawn after the body).
      TURN_FORE += withCel(() => arm5({ ...P, sh: [Math.abs(sx), P.sh[1]] }, kk, skin, e, aim, { part: 'fore', cuff, watch: f.acc === 1 && sd < 0 }));
    }
    const sy = P.sh[1];
    let g = u > 0 ? `<g transform="translate(${n2(sx)} ${n2(sy)}) scale(${n2(1 - 0.08 * u)}) translate(${n2(-sx)} ${n2(-sy)})">${arm}</g>` : arm;
    let clip = '';
    if (fp > 0) {
      // The robe's side comes over it from inside the shoulder out to its own edge, the side line held clear of the
      // hand until the end, when the hand goes behind the robe's edge as it moves in behind it.
      const mr = Math.sqrt(cs * cs + D * D * sn * sn), cy = P.top + P.W, sy = P.sh[1];
      // (the side line passing inside the hand's inner edge low on the hand, where it comes nearest the robe's corner)
      const qa0 = Math.max(0, (Math.abs(sx) - 22) / (mr * robeHalf(P, sy))), fh = Math.max(0.2, Math.min(1, (R.y + 12 - cy) / (P.hem - 16 - cy)));
      const qs0 = Math.max(qa0, Math.min(1, (Math.abs(hx) - 24 - P.W * mr * qa0 * (1 - fh)) / (fh * P.hemW * mr)));
      clip = `fg${++uid}`;
      s += `<clipPath id="${clip}"><path clip-rule="evenodd" d="M-300,-300 H300 V500 H-300 Z ${robeCover(P, mr, Math.sign(hx) || 1, qa0 + fp * (1 - qa0), qs0 + fp * (1 - qs0))}"/></clipPath>`;
    } else if (u > 0 && u < 1) {
      clip = `fg${++uid}`;
      s += `<clipPath id="${clip}"><path clip-rule="evenodd" d="M-300,-300 H300 V500 H-300 Z ${torsoSil(P, Math.sqrt(cs * cs + D * D * sn * sn) * (0.4 + 0.6 * u))}"/></clipPath>`;
    }
    // Turned away, the arm lies on the robe's front, which goes round behind its back from the shoulder down: the robe's
    // back comes over the arm from inside the shoulder (sleeve top hidden from ~113°) out past the hand (~168°), where
    // the slip above takes over. Drawn whole until then, the arm lay across the back as if reaching behind it.
    const pv = hh ? 0 : Math.max(0, Math.min(1, (ad - 113) / 55));
    const pc = pv * pv * (3 - 2 * pv);
    if (u < 1 && pv > 0) {
      const mr = Math.sqrt(cs * cs + D * D * sn * sn), rc = `fg${++uid}`;
      // (never past the robe's own edge: what reaches out beyond it stays in view)
      const q0 = (Math.abs(sx) - 22) / (mr * robeHalf(P, sy));
      s += `<clipPath id="${rc}"><path clip-rule="evenodd" d="M-300,-300 H300 V500 H-300 Z ${robeCover(P, mr, Math.sign(hx) || 1, q0 + pc * (1 - q0))}"/></clipPath>`;
      g = `<g clip-path="url(#${rc})">${g}</g>`;
    }
    // (and, turned away, under the long hair lying over the shoulders as it goes: drawn over the hair at its last
    // degrees, its sleeve's top showed as a pale wedge over the hair on the far shoulder)
    // (the hair falls over the sleeve's top as the robe does, then over the rest as it slips behind)
    let gh = g;
    const hm = u < 1 ? Math.max(pc, u * u * (3 - 2 * u)) : 0;
    if (hangD && hm > 0) {
      // (the hair's outline, narrowed like the robe's, comes over the arm from the middle out as it goes)
      const hc = `fg${++uid}`, m = hm, sq = hangD.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${n2(+x * m)},${y}`);
      s += `<clipPath id="${hc}"><path clip-rule="evenodd" d="M-300,-300 H300 V500 H-300 Z ${sq}"/></clipPath>`;
      gh = `<g clip-path="url(#${hc})">${g}</g>`;
    }
    return { u, z, svg: `<g class="fg-tarm fg-tarm${sd < 0 ? 0 : 1}"${clip ? ` clip-path="url(#${clip})"` : ''}>${gh}</g>` };
  });
  // The item goes with the arm that keeps it (the right one, kept whole by a pose holding one thing), in depth order:
  // in front of the robe while its middle is (or it reaches past the robe's side), behind it once turned away.
  const sorted = (list: typeof arms, ahead: boolean) => [...list.map((a) => ({ z: a.z, svg: a.svg })), ...things.filter((t) => t.ahead === ahead)]
    .sort((a, b) => a.z - b.z).map((a) => a.svg).join('');
  s += sorted(arms.filter((a) => a.u >= 1), false);
  // The robe: its back (and what is carried on it, and long hair down the back), then its front.
  ROBE5 = torsoD(P, true);
  const id = `fg${++uid}`;
  const front = `<clipPath id="${id}"><path d="${t}"/></clipPath><path d="${t}" fill="${k[0]}"/><g clip-path="url(#${id})">${SUIT ? (SUIT === 'fanous' ? suitBody(P) : otherBody(P, false)) : `<g transform="${OLD(P)}">${robeBody(f)}</g>`}</g>${SUIT === 'fanous' ? suitFlare(P) : ''}`
    + (front_(f) ? `<g transform="${OLD(P)}">${front_(f)}</g>` : '') + shadeFor(t, psi, tp, TSH, w, D, TSH_OP);
  ROBE5 = '';
  const bk = back(f);
  // The robe's back: its far edge and hem a step deeper (the cloth lifted up and across). Turning away from the back view
  // the side band narrows away and the hem's top edge straightens into a line round the robe and fades (the front has
  // none, so side-on it would stop in the middle of the hem): both are the silhouette's
  // (its side, its rounded corners), and carried round with the cloth they stood as a stripe and a notch down the
  // middle of the robe seen from the side.
  const fv = Math.min(1, Math.abs(sn) / 0.5), fl = fv * fv * (3 - 2 * fv), ht = -100 + fl * (P.hem - 6 + 100);
  const backPic = `<path d="${t}" fill="${k[0]}"/>` + clipped(t, clipped(`M-300,${n2(ht)} H300 V500 H-300 Z`, `<path d="${t}" fill="${k[1]}"${fl > 0 ? ` opacity="${n2(1 - 0.85 * fl)}"` : ''}/>`
    + `<path d="${t}" fill="${k[0]}" transform="translate(${n2(5 * (1 - fl))} -6)"/>`)) + (SUIT ? clipped(t, suitBody(P, true)) + (SUIT === 'fanous' ? suitFlare(P, true) : '') : '') + (bk ? `<g transform="${OLD(P)}">${bk}</g>` : '');
  s += turnSvg(mirrorX(backPic) + shadeFor(t, Math.PI + psi, tp, TSH, w, D, TSH_OP), Math.PI + psi, tp, D) + (cs < 0 ? turnSvg(front, psi, tp, D) + hang : hang + turnSvg(front, psi, tp, D));
  s += sorted(arms.filter((a) => a.u < 1), true);
  return s;
}
/** An attitude's arm for a turned body (u units, with its depth: hands across the body before the chest), or none to
 *  leave it at rest; a hand that holds something keeps it (heldTurn comes first). */
function attArm(P: Plan, sd: number): (ArmS & { z: number }) | undefined {
  const T = ATT_ARMS?.[sd < 0 ? 0 : 1];
  if (!T) return undefined;
  const kx = P.kid ? 62 / 72 : 1, ky = P.kid ? 114 / 146 : 1;
  return { ...T, x: T.x * kx, y: P.top + (T.y - 58) * ky, elbow: T.elbow ? [T.elbow[0] * kx, P.top + (T.elbow[1] - 58) * ky] : undefined, z: T.front ? 14 : T.back ? -34 : 9 };
}
/** What is held, for a turned body: each thing as the front view places it (u units), its upright axis `cx`, how far in
 *  front of the body it is held (`z`: before the chest where it is carried in front, else beside the body) and the hand
 *  it goes with; and the hands that hold (by side, with their depth). A pot in one hand and its cup in the other are two
 *  things, each turning on its own axis where its hand carries it. None for the du'a hands, the book stand or a seat. */
const GLOW = /<circle[^>]*class="fg-glow"[^>]*\/>/g;
/** Holds of two things, one in each hand (old box units: what lies left of the middle is the left hand's). */
const PAIRS = new Set([10, 13, 14, 31]);
/** A drawing's elements at its top level. */
function topLevel(svg: string): string[] {
  const out: string[] = [], re = /<(\/?)([a-zA-Z]+)[^>]*?(\/?)>/g;
  let depth = 0, start = 0, m: RegExpExecArray | null;
  while ((m = re.exec(svg))) {
    if (depth === 0) start = m.index;
    if (m[1]) depth--; else if (!m[3]) depth++;
    if (depth === 0) out.push(svg.slice(start, re.lastIndex));
  }
  return out;
}
type Thing = { item: string; glow: string; cx: number; ri: number; z: number; sd: number };
function heldTurn(f: Fig, P: Plan): { parts: Thing[]; rh: number; top: boolean; hands: Record<number, ArmS & { z: number }> } | null {
  const H = HOLD[f.hold];
  if (!H || P.sit || f.hold === 3) return null;
  const kx = P.kid ? 62 / 72 : 1, ky = P.kid ? 114 / 146 : 1;
  const map = (u: number, v: number) => [u * kx, P.top + (v - 58) * ky];
  const s = H.s * (P.kid ? .88 : 1), [mu, mv] = map(H.m[0], H.m[1]);
  const at = (p: [number, number]) => [mu + (p[0] - H.o[0]) * s, mv + (p[1] - H.o[1]) * s];
  let art = '';
  ITEM_ONLY = true;
  try { art = holds(f); } finally { ITEM_ONLY = false; }
  const place = (a: string) => (a ? `<g class="fg-item" transform="translate(${n2(mu)} ${n2(mv)}) scale(${s}) translate(${-H.o[0]} ${-H.o[1]})">${a}</g>` : '');
  const hands: Record<number, ArmS & { front: boolean; z: number }> = {};
  for (const [sd, o, hd, nd, eo] of [[-1, H.l, H.lh, H.dl, H.el], [1, H.r, H.rh, H.dr, H.er]] as const) {
    if (!o) continue;
    let [x, y] = at(o as [number, number]);
    if (nd) { x += nd[0] * kx; y += nd[1] * ky; }
    const inFront = Math.abs(x) < P.W + 8 || y < P.top + 40;
    hands[sd] = { x, y, hand: hd, bend: .45, front: inFront, z: 9, elbow: eo ? [x + eo[0] * kx, y + eo[1] * ky] : undefined };
  }
  // Before the chest: the robe's front there (its half width, as deep as the turned robe is) and half the thing beyond it
  // (held close: a wide thing would otherwise swing out past the picture's edge); beside the body otherwise.
  const depth = (cx: number, ri: number, yc: number, front: boolean) => {
    if (!front) return 9;
    const rh = robeHalf(P, Math.min(P.hem - 10, Math.max(P.top + 10, yc))), q = Math.min(1, Math.abs(cx) / Math.max(1, rh));
    return 0.84 * rh * Math.sqrt(1 - q * q) + Math.min(0.6 * ri, 10);
  };
  const groups: [number, string][] = PAIRS.has(f.hold) && H.l && H.r
    ? [-1, 1].map((sd) => [sd, topLevel(art).filter((e) => { const [a, , b] = bounds(e); return (a + b) / 2 < 100 === sd < 0; }).join('')])
    : [[1, art]];
  const parts: Thing[] = [];
  let rh = 0;
  for (const [sd, a] of groups) {
    if (!a) continue;
    const item = place(a.replace(GLOW, '')), glow = place(a.match(GLOW)?.join('') ?? '');
    const [x0, y0, x1, y1] = bounds(item), cx = (x0 + x1) / 2, ri = (x1 - x0) / 2, yc = (y0 + y1) / 2;
    // (one thing in both hands is in front when either hand is; a thing in one hand goes where that hand is)
    const front = groups.length > 1 ? !!hands[sd]?.front : Object.values(hands).some((h) => h.front);
    const z = depth(cx, ri, yc, front);
    parts.push({ item, glow, cx, ri, z, sd });
    for (const k of groups.length > 1 ? [sd] : [-1, 1]) if (hands[k]) hands[k].z = z;
    rh = Math.max(rh, robeHalf(P, Math.min(P.hem - 10, Math.max(P.top + 10, yc))));
  }
  for (const h of Object.values(hands)) h.front = true;
  return { parts, rh, top: !!H.top, hands };
}
/** The body seen from behind (a spin's back half): the robe's back in its colour with its shaded edge, the shoes, and
 *  what is carried on the back now in front of it. */
function body5Back(f: Fig, P: Plan): string {
  const k = sleeve(f);
  let s = '';
  if (!P.sit) s += rr(-P.shoeW - 4, P.G - 15, P.shoeW, 16, 8, SHOE) + rr(4, P.G - 15, P.shoeW, 16, 8, SHOE);
  else { const h = P.G - 4 - (P.hem - 10); s += rr(-P.hemW - 22, P.hem - 10, 2 * P.hemW + 44, h, h / 2, k[1]) + rr(-P.hemW - 14, P.hem - 10, 2 * P.hemW + 28, h * .55, h * .275, k[0]); }
  s += rr(-17, 40, 34, P.top - 30, 12, SKIN[f.skin][1]);
  const t = torsoD(P);
  s += `<path d="${t}" fill="${k[1]}"/>` + clipped(t, `<path d="${t}" fill="${k[0]}" transform="translate(5 -6)"/>`);
  const bk = back(f);
  if (bk) s += `<g transform="${OLD(P)}">${bk}</g>`;
  return s;
}

/** One of phase 2's faces as a group for an actor's head copy, put in beside the faces it already carries. */
export function faceGroup(f: Fig, xp: Xp): string {
  const covered = capeHead(f), beard = f.body === MAN && f.beard > 0;
  return f.face === 2 ? '' : `<g class="fg-xp fg-x-${xp}">${features5(f, xp, covered, beard)}</g>`;
}

// ---------- the body (u units)
/** The robe (and what is worn on it), clipped to the new body; old cloth details keep their art, mapped onto it. */
function body5(f: Fig, P: Plan): string {
  const [S] = SKIN[f.skin], k = sleeve(f);
  let s = '';
  // What is carried on the back (a prayer mat, a backpack), behind everything.
  const bk = back(f);
  if (bk) s += `<g transform="${OLD(P)}">${bk}</g>`;
  // Shoes under the hem, or a lap when sitting.
  if (!P.sit) s += rr(-P.shoeW - 4, P.G - 15, P.shoeW, 16, 8, SHOE) + rr(4, P.G - 15, P.shoeW, 16, 8, SHOE)
    + (GS ? [-P.shoeW - 4, 4].map((x) => rr(x, P.G - 7, P.shoeW, 8, 4, goldShade(SHOE, .1)) + rr(x + 6, P.G - 13, P.shoeW * .42, 3.6, 1.8, goldShade(SHOE, -.16, -10))).join('') : '');
  else { const h = P.G - 4 - (P.hem - 10); s += rr(-P.hemW - 22, P.hem - 10, 2 * P.hemW + 44, h, h / 2, k[1]) + rr(-P.hemW - 14, P.hem - 10, 2 * P.hemW + 28, h * .55, h * .275, k[0]); }
  // The neck (under the head).
  s += rr(-17, 40, 34, P.top - 30, 12, GS ? deepOf(SKIN[f.skin][1]) : SKIN[f.skin][1]);
  ROBE5 = torsoD(P, true);
  const id = `fg${++uid}`;
  if (CLEAN && lightCloth(k[0])) s += `<path d="${torsoD(P)}" fill="none" stroke="${deepOf(k[1])}" stroke-width="4.4" stroke-linejoin="round"/>`;
  s += `<clipPath id="${id}"><path d="${torsoD(P)}"/></clipPath><path d="${torsoD(P)}" fill="${k[0]}"/><g clip-path="url(#${id})">${SUIT ? (SUIT === 'fanous' ? suitBody(P) : otherBody(P, false)) : `<g transform="${OLD(P)}">${robeBody(f)}</g>`}</g>`;
  const flare = SUIT === 'fanous' ? suitFlare(P) : '';
  ROBE5 = '';
  if (celOn()) s += SUIT ? `<g opacity=".28">${cel(torsoD(P), '#3A2470', -16, -6)}</g>` : GS ? goldRobe(f, P, k) : robeShade(P, k[1]);
  const fr = front(f);
  if (fr) s += `<g transform="${OLD(P)}">${fr}</g>`;
  s += flare;
  void S;
  return s;
}

/** Gold robe: the side away from the light (cool shade), two hard folds falling from under the arms that open at the hem,
 *  the hem's underside, the shade under the collar, and the beard's shadow on the chest (deep where it meets the side's
 *  shade); on coloured cloth one warm light along the lit shoulder. */
function goldRobe(f: Fig, P: Plan, k: Pair): string {
  const d = torsoD(P), y0 = P.top, h = P.hem - y0, hw = P.hemW, c = k[1], dp = deepOf(c);
  const fold = (x: number, top: number, w: number, lean: number) => `M${n2(x)},${n2(top)} Q${n2(x + lean * .5 + w * .35)},${n2(top + (P.hem - top) * .55)} ${n2(x + lean + w)},${n2(P.hem + 2)} L${n2(x + lean - w * .5)},${n2(P.hem + 2)} Q${n2(x + lean * .5 - w * .2)},${n2(top + (P.hem - top) * .6)} ${n2(x)},${n2(top)} Z`;
  let inner = `<path d="${fold(-hw * .5, y0 + h * .42, 12, -7)} ${fold(hw * .44, y0 + h * .36, 15, 8)}" fill="${c}"/>`;
  // the hem's underside: a band that curls in at the hem
  inner += `<path d="M${-hw},${n2(P.hem - 7)} Q0,${n2(P.hem - 2)} ${hw},${n2(P.hem - 7)} V${P.hem + 2} H${-hw} Z" fill="${c}"/>`;
  inner += `<path d="M-30,${n2(y0 - 4)} Q0,${n2(y0 + 16)} 30,${n2(y0 - 4)} Z" fill="${c}"/>`;
  if (f.body === MAN && f.beard > 0) {
    const len = [0, 0, 10, 26][f.beard] ?? 0, B = 78 + len;
    inner += `<path d="M-40,${y0} Q-38,${n2(B + 2)} 4,${n2(B + 9)} Q46,${n2(B + 2)} 48,${y0} Z" fill="${c}"/>`
      + `<path d="M22,${n2(y0 + 4)} Q40,${n2(B - 4)} 6,${n2(B + 9)} Q40,${n2(B + 4)} 48,${y0} Z" fill="${dp}"/>`;
  }
  let lit = '';
  if (hsl(k[0])[1] > .08) lit = `<path d="M${n2(-P.W + 6)},${n2(y0 + P.W)} A${P.W - 6},${P.W - 6} 0 0 1 ${n2(-P.W * .2)},${n2(y0 + 7)}" fill="none" stroke="${goldShade(k[0], -.12, -18)}" stroke-width="5" stroke-linecap="round" opacity=".9"/>`;
  const id = `fg${++uid}`;
  return cel(d, c, -16, -6) + `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}${lit}</g>`;
}
/** The anime robe's shade: the side away from the light, the shade under the collar and the arms, and the cloth's folds
 *  falling from the waist to the hem (pointed where they start, opening at the hem), with the hem's own small folds. */
function robeShade(P: Plan, c: string): string {
  const d = torsoD(P), y0 = P.top, h = P.hem - y0, wy = y0 + h * .46, hw = P.hemW;
  const fold = (x: number, top: number, w: number, lean: number) => `M${n2(x)},${n2(top)} Q${n2(x + lean * .4 + w * .5)},${n2((top + P.hem) / 2)} ${n2(x + lean + w)},${n2(P.hem + 2)} L${n2(x + lean - w * .4)},${n2(P.hem + 2)} Q${n2(x + lean * .4 - w * .1)},${n2((top + P.hem) / 2 + 6)} ${n2(x)},${n2(top)} Z`;
  const id = `fg${++uid}`;
  const inner = `<path d="M-30,${n2(y0 - 4)} Q0,${n2(y0 + 16)} 30,${n2(y0 - 4)} Z" fill="${c}"/>`
    + `<path d="${fold(-hw * .42, wy, 11, -6)} ${fold(hw * .18, wy + 10, 9, 4)} ${fold(hw * .62, wy - 8, 13, 9)} ${fold(-hw * .02, wy + h * .3, 7, 0)}" fill="${c}"/>`;
  return cel(d, c, -16, -6) + `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
}

// ---------- the actor's raised arms and the rig (u units)
/** The arm poses an actor carries: both up (a cheer), the right one waving. */
const UP: ArmS[] = [{ x: -84, y: -62 }, { x: 84, y: -62 }];
const WAVE: ArmS = { x: 92, y: -14, hand: 'wave', bend: .5 };
/** Arms raised from behind the body: hidden where the torso (and a hijab's cape) covers them. */
function raisedArms(f: Fig, P: Plan, which: 'up' | 'wave'): string {
  const k = sleeve(f), skin = SKIN[f.skin][0], cuff = cuffOf(f), w = f.acc === 1;
  const id = `fg${++uid}`;
  const cover = `<path d="${torsoD(P)}" fill="#000"/>` + (capeHead(f) ? `<path d="${capeD(f.wrap === 1)}" fill="#000"/>` : '');
  const mask = `<mask id="${id}" maskUnits="userSpaceOnUse" x="-200" y="-200" width="400" height="460"><rect x="-200" y="-200" width="400" height="460" fill="#fff"/>${cover}</mask>`;
  const kx = P.kid ? 62 / 72 : 1, ky = P.kid ? 114 / 146 : 1;
  const m = (a: ArmS): ArmS => ({ ...a, x: a.x * kx, y: P.top + (a.y - 58) * ky });
  if (which === 'up') return `${mask}<g mask="url(#${id})">${arm5(P, k, skin, -1, m(UP[0]), { watch: w, cuff })}${arm5(P, k, skin, 1, m(UP[1]), { cuff })}</g>`;
  const wv = m(WAVE);
  const E = armPts(shoulder(P, 1), [wv.x, wv.y], wv.bend || 0, 1).E;
  // The waving forearm sits outside the u-space group, in the box's own units, so its pivot (the elbow) is the same
  // point for the SVG's own wave (px origin) and for the actor's HTML layer (`data-o`, a percentage of the box).
  const [ex, ey] = [100 + E[0] * K, P.hy + E[1] * K];
  return `<g transform="${U(P)}">${mask}<g mask="url(#${id})">${arm5(P, k, skin, -1, restArm(P, -1), { watch: w, cuff })}${arm5(P, k, skin, 1, wv, { part: 'upper' })}</g></g>`
    + `<g class="fg-wave-arm" data-o="${pcOf(P, E)}" style="transform-origin:${n2(ex)}px ${n2(ey)}px"><g transform="${U(P)}">${arm5(P, k, skin, 1, wv, { part: 'fore', cuff })}</g></g>`;
}
/** A point (u units) as a percentage of the 200 × 262 box, for the HTML layers' transform-origin. */
const pcOf = (P: Plan, [u, v]: number[]) => `${n2((100 + u * K) / 2)}% ${n2((P.hy + v * K) / 2.62)}%`;
// ---------- the feelings (owner approval 2026-12-01: the eight from the v5 sheet, plus each personality's own way of
// being happy): each one a drawn pose of the arms, the art he approved, in u units for a grown-up (a child's mapped
// like the raised arms). [screen-left arm, screen-right arm]; null = that arm hangs at rest.
export type PoseName = 'happy' | 'proud' | 'cheer' | 'encourage' | 'think' | 'surprised' | 'salam' | 'dua' | 'heart' | 'pump' | 'point' | 'thumb'
  | 'grateful' | 'shy' | 'determined' | 'excited' | 'relief' | 'welcome' | 'listen' | 'sleepy' | 'takbir' | 'qiyam'
  | 'clap' | 'laugh' | 'peek' | 'amazed' | 'hug' | 'chin' | 'offer' | 'fist' | 'fistL' | 'fistOut' | 'fistOutL' | 'fists' | 'fistsOut';
const POSES: Record<PoseName, [ArmS | null, ArmS | null]> = {
  happy: [{ x: -114, y: 116 }, { x: 114, y: 116 }],                                                  // a right answer: arms open
  proud: [{ x: -64, y: 150, elbow: [-98, 116], front: true }, { x: 64, y: 150, elbow: [98, 116], front: true }], // hands on the hips
  cheer: [{ x: -84, y: -62 }, { x: 84, y: -62 }],                                                   // both arms up
  encourage: [null, { x: 104, y: 92, hand: 'cup', elbow: [74, 132], front: true }],                 // an open hand: "it's all right"
  think: [{ x: -62, y: 150, elbow: [-96, 118], front: true }, { x: 22, y: 62, elbow: [80, 112], front: true }], // hand at the chin
  surprised: [{ x: -82, y: 12, bend: .45 }, { x: 82, y: 12, bend: .45 }],                           // hands up beside the face
  salam: [{ x: 16, y: 114, elbow: [-84, 136], front: true }, null],                                // hand on the heart, a bow
  dua: [{ x: -25, y: 116, hand: 'cup', elbow: [-88, 150], front: true }, { x: 25, y: 116, hand: 'cup', elbow: [88, 150], front: true }],
  heart: [{ x: 16, y: 114, elbow: [-80, 140], front: true }, null],                                 // Calm: hand on the heart
  pump: [null, { x: 92, y: -18, bend: .55 }],                                                       // Cheerful: a fist pump
  point: [null, { x: 100, y: 70, hand: 'point' }],                                                  // Thoughtful: points at the answer
  thumb: [{ x: -80, y: 28, hand: 'thumb', bend: .5 }, null],                                        // Playful: a thumbs up
  // Phase 2 (owner go 2026-12-01): the other eight from the same sheet.
  grateful: [{ x: 4, y: 116, elbow: [-90, 140], front: true }, { x: 26, y: 122, elbow: [92, 146], front: true }], // both hands on the heart
  shy: [{ x: -8, y: 168, elbow: [-60, 130], front: true }, { x: 12, y: 172, elbow: [62, 132], front: true }], // hands together low, fidgeting
  determined: [{ x: -62, y: 150, elbow: [-96, 118], front: true }, { x: 88, y: -4, elbow: [106, 96] }], // a fist up, a hand on the hip
  // Five in a row, one jump (2026-12-24): one fist punched straight up the outside at the top ("yes!", never across the
  // face), the elbow nearly straight and firm, the other arm left at rest; and its mirror.
  fist: [null, { x: 82, y: -64, elbow: [100, 24] }],
  fistL: [{ x: -82, y: -64, elbow: [-100, 24] }, null],
  // on the way up it sweeps out to the side (never up past the cheek)
  fistOut: [null, { x: 112, y: 30, elbow: [92, 84] }],
  fistOutL: [{ x: -112, y: 30, elbow: [-92, 84] }, null],
  // Ten in a row: the same jump with both fists up (and both sweeping out on the way)
  fists: [{ x: -82, y: -64, elbow: [-100, 24] }, { x: 82, y: -64, elbow: [100, 24] }],
  fistsOut: [{ x: -112, y: 30, elbow: [-92, 84] }, { x: 112, y: 30, elbow: [92, 84] }],
  excited: [{ x: -68, y: 50, elbow: [-64, 122], front: true }, { x: 68, y: 50, elbow: [64, 122], front: true }], // fists by the cheeks
  relief: [null, { x: 30, y: -42, elbow: [108, -2], front: true }],                   // a hand wipes the forehead
  welcome: [{ x: -118, y: 46 }, { x: 118, y: 46 }],                                                 // arms open wide
  listen: [{ x: -74, y: 4, elbow: [-112, 70], front: true }, null],                                 // a hand cupped behind the ear
  sleepy: [{ x: -8, y: -96, elbow: [-96, -26] }, { x: 8, y: -96, elbow: [96, -26] }],               // a big stretch, arms over the head
  // The Devoted personalities' moves (owner approval 2026-12-13).
  clap: [{ x: -6, y: 92, elbow: [-84, 128], front: true }, { x: 6, y: 92, elbow: [84, 128], front: true }],   // hands together at the chest
  laugh: [{ x: 6, y: 160, elbow: [-74, 140], front: true }, { x: 96, y: 40, bend: .5 }],           // a hand on the belly, the other up
  peek: [{ x: -8, y: -4, elbow: [-100, 52], front: true }, null],                                // a hand over the eyes, a visor
  amazed: [{ x: -108, y: 136, bend: .3 }, { x: 108, y: 136, bend: .3 }],                                                  // hands out low and open
  hug: [{ x: 34, y: 108, elbow: [-78, 136], front: true }, { x: -34, y: 116, elbow: [78, 142], front: true }], // arms crossed on the heart
  chin: [null, { x: 20, y: 64, elbow: [82, 116], front: true }],                                   // a hand at the chin
  offer: [{ x: -58, y: 132, hand: 'cup', elbow: [-90, 152], front: true }, { x: 58, y: 132, hand: 'cup', elbow: [90, 152], front: true }], // both hands open, offering
  // The path's praying man (owner 2026-12-01, "like praying"): the takbir, then standing with the right hand over the left.
  takbir: [{ x: -84, y: 10, hand: 'raise', elbow: [-102, 128] }, { x: 84, y: 10, hand: 'raise', elbow: [102, 128] }],
  qiyam: [{ x: -8, y: 132, elbow: [-66, 162], front: true }, { x: 12, y: 126, elbow: [70, 158], front: true }],
};
/** With something held in the right hand only (a masbaha, a lantern), a feeling is played by the free left arm: its
 *  own half of the pose, or the right arm's mirrored where that arm is the one that says it (a hand at the chin, a
 *  fist up, a fist pump, a point). The drawn right arm keeps holding the item. */
const ONE_RIGHT: Partial<Record<PoseName, 1>> = { think: 1, determined: 1, chin: 1 };
/** The courses' action pictures: a still with its arms placed by hand (`figureArms`). */
let CUSTOM: [ArmS | null, ArmS | null] | null = null;
export type { ArmS };
/** A still character whose arms are placed by hand: [screen-left arm = the character's RIGHT arm, screen-right arm =
 *  its left], u units like POSES. Also where each hand lands in the 200 × 262 box, to put what it holds there. */
export function figureArms(f: Fig, arms: [ArmS | null, ArmS | null], xp?: Xp, o: { tilt?: number; gaze?: [number, number]; look?: { lid?: number; smile?: boolean } } = {}): { svg: string; hands: ([number, number] | null)[] } {
  CUSTOM = arms;
  try {
    const P = plan(f), kx = P.kid ? 62 / 72 : 1, ky = P.kid ? 114 / 146 : 1;
    const svg = figureSvg(f, { still: true, pose: '__c' as PoseName, xp: xp ?? ('happy' as Xp), ...o });
    const hands = arms.map((a) => (a ? [n2(100 + a.x * kx * K), n2(P.hy + (P.top + (a.y - 58) * ky) * K)] as [number, number] : null));
    return { svg, hands };
  } finally { CUSTOM = null; }
}
function poseTarget(name: PoseName, sd: number, one: boolean): ArmS | null {
  const [l, r] = (name as string) === '__c' && CUSTOM ? CUSTOM : POSES[name];
  if (!one) return sd < 0 ? l : r;
  if (sd > 0) return null;
  const mirror = (a: ArmS): ArmS => ({ ...a, x: -a.x, elbow: a.elbow ? [-a.elbow[0], a.elbow[1]] : undefined });
  return l && !ONE_RIGHT[name] ? l : r ? mirror(r) : l;
}
/** Whether the character holds something in one hand only (the other is free to act). */
export const oneHand = (f: Fig) => !!HOLD[f.hold] && !HOLD[f.hold].l;
/** The face each pose wears. */
export const POSE_FACE: Record<PoseName, Xp> = {
  happy: 'happy', proud: 'proud', cheer: 'laugh', encourage: 'kind', think: 'think', surprised: 'wow', salam: 'peace', dua: 'dua',
  heart: 'calm', pump: 'laugh', point: 'aside', thumb: 'wink',
  grateful: 'thanks', shy: 'shy', determined: 'set', excited: 'excited', relief: 'relief', welcome: 'happy', listen: 'listen', sleepy: 'yawn',
  takbir: 'read', qiyam: 'read',
  clap: 'happy', laugh: 'laugh', peek: 'aside', amazed: 'wow', hug: 'thanks', chin: 'think', offer: 'kind',
  fist: 'happy', fistL: 'happy', fistOut: 'happy', fistOutL: 'happy', fists: 'happy', fistsOut: 'happy',
};
/** Where one arm is `t` of the way from rest to a pose (u units): on the way it swings out in an arc and bends a
 *  little; past 1 it overshoots (the follow-through), then settles. A cup, a point or a thumbs up stays a fist until
 *  the arm arrives. */
function armAt(f: Fig, P: Plan, name: PoseName, sd: number, t: number, one = false): ArmS {
  const kx = P.kid ? 62 / 72 : 1, ky = P.kid ? 114 / 146 : 1;
  const m = (a: ArmS): ArmS => ({ ...a, x: a.x * kx, y: P.top + (a.y - 58) * ky, elbow: a.elbow ? [a.elbow[0] * kx, P.top + (a.elbow[1] - 58) * ky] : undefined });
  const R = restArm(P, sd), T = poseTarget(name, sd, one);
  if (!T || t <= 0) return R;
  const G = m(T);
  if (t === 1) return G;
  const lerp = (a: number, b: number) => a + (b - a) * t;
  const arc = G.front || t > 1 ? 0 : Math.sin(Math.min(1, t) * Math.PI) * .22 * Math.hypot(G.x - R.x, G.y - R.y);
  const S0 = shoulder(P, sd), E0 = [(S0[0] + R.x) / 2, (S0[1] + R.y) / 2];
  const EG = G.elbow ?? armPts(S0, [G.x, G.y], G.bend || 0, sd, G.elbowIn).E;
  return {
    x: lerp(R.x, G.x) + sd * arc, y: lerp(R.y, G.y), front: G.front,
    hand: t < 1 ? (G.hand === 'cup' || G.hand === 'point' || G.hand === 'thumb' ? 'fist' : G.hand) : G.hand,
    elbow: G.elbow || t < 1 ? [lerp(E0[0], EG[0]) + sd * arc * .5, lerp(E0[1], EG[1])] : undefined, bend: G.elbow || t < 1 ? undefined : G.bend,
  };
}
/** A pose's arms `t` of the way from rest (u units): `back` behind the body, `under` over the body but under the head
 *  (a cape's whole front arms), `front` over the head (arms across the body, or their forearms over a cape). */
function poseArms(f: Fig, P: Plan, name: PoseName, t: number): { back: string; under: string; front: string } {
  const k = sleeve(f), skin = SKIN[f.skin][0], cuff = cuffOf(f), cape = capeHead(f), w = f.acc === 1 ? -1 : 0;
  let back = '', under = '', front = '';
  for (const sd of [-1, 1]) {
    const a = armAt(f, P, name, sd, t), o = { watch: sd === w, cuff };
    if (!a.front) back += arm5(P, k, skin, sd, a, o);
    // Under a cape, the whole arm first (its shade on the robe below the cape), then the forearm over the cape.
    else if (cape) { under += arm5(P, k, skin, sd, a, o); front += arm5(P, k, skin, sd, a, { ...o, part: 'fore', over: capeD(f.wrap === 1) }); }
    else front += arm5(P, k, skin, sd, a, o);
  }
  return { back, under, front };
}

// ---------- the rig's jointed arms (owner 2026-12-01: "not even 30 frames per second"): a pose is no longer shown as
// a few drawings in turn; each arm is cut into its pieces — upper arm, elbow, forearm, wrist, hand — which rig.ts puts
// on HTML layers and turns about the shoulder and the elbow, so the graphics chip moves them at the screen's own rate.
// Everything here is in the 200 × 262 box's units (u units mapped through `U`).
export type Pt = [number, number];
/** One arm's joints at a moment: shoulder, elbow, wrist, the hand's centre and the forearm's angle (radians). */
export interface Joints { S: Pt; E: Pt; W: Pt; H: Pt; af: number }
export interface Geo { au: number; lu: number; af: number; lf: number }
/** How far the forearm has gone when the upper arm has gone t of the way (it leads a little). */
export const tf = (t: number) => t + .6 * t * (1 - t);
export interface RigArm {
  sd: number;
  /** Across the body (over the head's layer), its sleeve shaded where it lies on the robe. */
  front: boolean;
  /** Under a hijab's or shemagh's cape: the whole arm under the head, the forearm again over the cape. */
  cape: boolean;
  sleeve: string; shade: string; skin: string; cuff: string; watch: boolean;
  /** Sizes (box units): the sleeve's width, its shade's, the hand's radius, the wrist's distance to the hand. */
  w: number; ws: number; r: number;
  /** The hand the pose ends with (a cup, a point, a thumbs up), drawn round its final centre `H`; null for a fist. */
  hand: { svg: string; box: [number, number, number, number]; H: Pt; af: number } | null;
  joints: (t: number) => Joints;
  /** The shoulder, and the upper arm's and the forearm's angles (radians) and lengths at rest and in the pose; the
   *  upper arm's go from one to the other with t, the forearm's with `tf(t)` (a little ahead). */
  S: Pt; from: Geo; to: Geo;
  /** The arm hanging at rest, for the moments around rest when an arm across the body is still behind it. */
  rest: { svg: string; box: [number, number, number, number] };
}
export interface PoseRig {
  arms: RigArm[];
  /** Arms that stay at rest in this pose, drawn once (behind the body). */
  still: { svg: string; box: [number, number, number, number] }[];
  /** The robe (where a front arm casts its shade) and a cape (where a forearm over it casts its shade), as mask
   *  pictures over their bounding boxes. */
  torso: { mask: string; box: [number, number, number, number] };
  cape: { mask: string; box: [number, number, number, number] } | null;
}
const toBox = (P: Plan, [u, v]: number[]): Pt => [100 + u * K, P.hy + v * K];
/** A small SVG of u-unit drawing `inner` over the box region `b` (box units). */
function boxSvg(P: Plan, b: [number, number, number, number], inner: string): string {
  return `<svg viewBox="${n2(b[0])} ${n2(b[1])} ${n2(b[2])} ${n2(b[3])}" aria-hidden="true"><g transform="${U(P)}">${inner}</g></svg>`;
}
/** A mask picture: `d` (u units) filled over the box region `b`. */
function maskPic(P: Plan, b: [number, number, number, number], d: string): string {
  return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${n2(b[0])} ${n2(b[1])} ${n2(b[2])} ${n2(b[3])}" preserveAspectRatio="none"><g transform="${U(P)}"><path d="${d}"/></g></svg>`);
}
/** The region (box units) round the u-unit points `pts`, `pad` u units wider all round. */
function regionOf(P: Plan, pts: number[][], pad: number): [number, number, number, number] {
  const b = pts.map((q) => toBox(P, q)), xs = b.map((q) => q[0]), ys = b.map((q) => q[1]), p = pad * K;
  const x0 = Math.floor(Math.min(...xs) - p), y0 = Math.floor(Math.min(...ys) - p);
  return [x0, y0, Math.ceil(Math.max(...xs) + p) - x0, Math.ceil(Math.max(...ys) + p) - y0];
}
/** What the bendy player needs to draw a character's arms as soft hoses (box units): the shoulders, where the hands
 *  rest, the sleeve, its shade and the skin, the widths, the neck, and a hijab's cape (u units, `u2b` to the box). */
export function bendyRig(f: Fig) {
  const P = plan(f), k = sleeve(f);
  // A light sleeve's rim one step deeper (as the cape's hem), so a white arm still reads against a white robe.
  const light = parseInt(k[0].slice(1, 3), 16) + parseInt(k[0].slice(3, 5), 16) + parseInt(k[0].slice(5, 7), 16) > 640;
  return {
    kid: P.kid, sh: [-1, 1].map((sd) => toBox(P, shoulder(P, sd))), rest: [-1, 1].map((sd) => toBox(P, [sd * P.rest[0], P.rest[1]])),
    len: Math.hypot(P.rest[0] - P.sh[0], P.rest[1] - P.sh[1]) * K, sleeve: k[0], shade: light ? shade(k[1], -.12) : k[1], skin: SKIN[f.skin][0],
    w: 38 * K, ws: 46 * K, r: 25 * K, u2b: [K, 0, 0, K, 100, P.hy] as [number, number, number, number, number, number],
    cape: capeHead(f) ? capeD(f.wrap === 1) : null, torso: torsoD(P), mount: rides(f) ? ANIMALS[f.pet]!.back! : null,
    face: [100, P.hy + 7 * K, 51 * K],
    // The anime finish: the sleeve's cel step (arm5's under-stroke) and the anime hand at rest (animeHand).
    cel: ANIME ? k[1] : null,
  };
}
/** One arm's place in a feeling's pose for the bendy player (box units): the hand, the elbow when the drawing names one,
 *  the hand's shape and whether the arm crosses in front of the body. */
export interface BendyArm { H: number[]; E: number[] | null; hand: string; front: boolean }
/** Everything the bendy player needs to know about a character besides its pictures (bendyActor.ts): its rig, each
 *  feeling's arms (only the free left arm's when something is held in the right hand), and what it holds. */
export function bendyData(f: Fig) {
  const P = plan(f), rig = bendyRig(f);
  const held = f.hold > 0 && f.hold !== 4, one = held && oneHand(f);
  const kx = P.kid ? 62 / 72 : 1, ky = P.kid ? 114 / 146 : 1;
  const map = (x: number, y: number) => toBox(P, [x * kx, P.top + (y - 58) * ky]);
  const poses: Record<string, (BendyArm | null)[]> = {};
  if (!held || one) {
    for (const name of Object.keys(POSES) as PoseName[]) {
      poses[name] = [-1, 1].map((sd) => {
        const T = poseTarget(name, sd, one);
        if (!T) return null;
        return { H: map(T.x, T.y), E: T.elbow ? map(T.elbow[0], T.elbow[1]) : null, hand: T.hand ?? 'fist', front: !!T.front };
      });
    }
  }
  return {
    rig: { ...rig, skinD: SKIN[f.skin][1] }, poses, hold: (held ? (one ? 'one' : 'two') : 'none') as 'none' | 'one' | 'two',
    sit: f.pose === 1, rides: rides(f), faces: POSE_FACE as Record<string, string>,
  };
}
/** A pose's jointed arms, for rig.ts (made the first time a pose plays on a character). `one`: only the free left
 *  arm acts (something is held in the right hand, which stays as drawn). */
export function poseRig(f: Fig, name: PoseName, one = false): PoseRig {
  const P = plan(f), k = sleeve(f), skin = SKIN[f.skin][0], cuff = cuffOf(f), cape = capeHead(f), wSide = f.acc === 1 ? -1 : 0;
  const arms: RigArm[] = [], still: PoseRig['still'] = [];
  const restOf = (sd: number) => {
    const R = restArm(P, sd);
    const box = regionOf(P, [shoulder(P, sd), [R.x, R.y]], 34);
    return { svg: boxSvg(P, box, arm5(P, k, skin, sd, R, { watch: sd === wSide, cuff })), box };
  };
  for (const sd of [-1, 1]) {
    const T = poseTarget(name, sd, one);
    if (!T) { if (!one) still.push(restOf(sd)); continue; }
    const G = armAt(f, P, name, sd, 1, one), S0 = shoulder(P, sd);
    // An arm's joints in a drawing: the elbow (a straight arm's halfway to the wrist), the wrist, the hand, and the
    // upper arm's and the forearm's angles and lengths.
    const geo = (a: ArmS) => {
      const H = [a.x, a.y], A = armPts(S0, H, a.bend || 0, sd, a.elbowIn, a.elbow), W = A.pts[A.pts.length - 1];
      const E = A.pts.length === 3 ? A.pts[1] : [(S0[0] + W[0]) / 2, (S0[1] + W[1]) / 2];
      const af = Math.atan2(H[1] - E[1], H[0] - E[0]);
      return { au: Math.atan2(E[1] - S0[1], E[0] - S0[0]), lu: Math.hypot(E[0] - S0[0], E[1] - S0[1]), af, lf: (W[0] - E[0]) * Math.cos(af) + (W[1] - E[1]) * Math.sin(af) };
    };
    const g0 = geo(restArm(P, sd)), g1 = geo(G);
    // The pose's angles by the shortest way round from rest's, and the lengths in box units.
    const short = (a: number, b: number) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d; };
    const from: Geo = { au: g0.au, lu: g0.lu * K, af: g0.af, lf: g0.lf * K };
    const to: Geo = { au: short(g0.au, g1.au), lu: g1.lu * K, af: short(g0.af, g1.af), lf: g1.lf * K };
    let hand: RigArm['hand'] = null;
    if (G.hand === 'cup' || G.hand === 'point' || G.hand === 'thumb') {
      const A = armPts(shoulder(P, sd), [G.x, G.y], G.bend || 0, sd, G.elbowIn, G.elbow);
      const box = regionOf(P, [[G.x, G.y]], 62);
      hand = { svg: boxSvg(P, box, hand5([G.x, G.y], A.ang, G.hand, skin, sd)), box, H: toBox(P, [G.x, G.y]), af: A.ang };
    }
    arms.push({
      sd, front: !!G.front, cape: !!G.front && cape, sleeve: k[0], shade: k[1], skin, cuff, watch: sd === wSide,
      w: 38 * K, ws: 48 * K, r: 25 * K, hand, rest: restOf(sd), S: toBox(P, S0), from, to,
      joints: (t) => {
        // Turned at the joints, not slid: the shoulder's and the elbow's angles (and the two lengths) go from rest to
        // the pose, so the hand stays at the end of its forearm all the way and the arm swings in an arc; past 1 the
        // angles carry on a little (the follow-through).
        // The forearm a little ahead of the upper arm (the hand rises early instead of dipping on the way).
        const f = tf(t);
        const lerp = (a: number, b: number, k = t) => a + (b - a) * k;
        const turn = (a: number, b: number, k = t) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * k; };
        const au = turn(g0.au, g1.au), af = turn(g0.af, g1.af, f), lu = lerp(g0.lu, g1.lu), lf = lerp(g0.lf, g1.lf, f);
        const E = [S0[0] + Math.cos(au) * lu, S0[1] + Math.sin(au) * lu];
        const W = [E[0] + Math.cos(af) * lf, E[1] + Math.sin(af) * lf];
        const H = [W[0] + Math.cos(af) * 34, W[1] + Math.sin(af) * 34];
        return { S: toBox(P, S0), E: toBox(P, E), W: toBox(P, W), H: toBox(P, H), af };
      },
    });
  }
  const tb = regionOf(P, [[-P.hemW, P.top], [P.hemW, P.hem]], 2);
  const cb = regionOf(P, f.wrap === 1 ? [[-102, -76], [102, 152]] : [[-90, -76], [90, 126]], 2);
  return {
    arms, still,
    torso: { mask: maskPic(P, tb, torsoD(P)), box: tb },
    cape: cape ? { mask: maskPic(P, cb, capeD(f.wrap === 1)), box: cb } : null,
  };
}
/** The long hair behind the shoulders (drawn before the body, `.fg-nape`): rig.ts puts a copy under the jointed arms,
 *  which go behind the body. */
export function napeOf(f: Fig): { svg: string; box: [number, number, number, number] } | null {
  const d = capeHead(f) ? '' : hair5(f, 'nape');
  if (!d) return null;
  const P = plan(f), box = regionOf(P, [[-60, -20], [60, 104]], 2);
  return { svg: boxSvg(P, box, d), box };
}

// --- Companions and mounts (rare looks): drawn in animals.ts, placed here. ---------------------------------------------
const petCache = new Map<number, string>();
/** A mount's own drawing (ground at y 0), for the room's window: it waits outside while its rider sits indoors. */
export function mountArt(pet: number): string {
  const p = ANIMALS[pet];
  if (!p?.back) return '';
  if (!petCache.has(pet)) petCache.set(pet, p.art());
  return petCache.get(pet)!;
}
/** The companion (in front) or the mount (behind) of a character, as SVG in box units. Each carries its kind and its
 *  placement (`data-t`: x, x scale, scale), so an actor can find its parts' pivots in the box. */
function petParts(f: Fig): { back: string; front: string } {
  const p = ANIMALS[f.pet];
  if (!p) return { back: '', front: '' };
  const x = kid(f) ? p.kx ?? p.x : p.x, sx = p.flip ? -p.s : p.s;
  if (!petCache.has(f.pet)) petCache.set(f.pet, p.art());
  const g = `<g transform="translate(${x} 249) scale(${sx} ${p.s})">${petCache.get(f.pet)}</g>`;
  const d = `data-k="${p.kind}" data-t="${x} ${sx} ${p.s}"`;
  return p.back ? { back: `<g class="fg-mount" ${d}>${g}</g>`, front: '' } : { back: '', front: `<g class="fg-pet" ${d}>${g}</g>` };
}

// --- Riding (owner 2026-12-01: "when the character rides the horses and camels, something cool"): a mount picked with
// the Riding pose (pose 1, nothing on a book stand) carries its rider. The mount stands larger across the box; the rider
// is the character itself, smaller, sitting in the saddle (cut at the hips, which the saddle hides), one leg hanging
// down the near side to the stirrup. Shown where the caller asks (`ride`): the builder, the profile, the live character.
/** Whether a character rides its mount. */
export const rides = (f: Fig) => !!ANIMALS[f.pet]?.back && f.pose === 1 && f.hold !== 3;
const rideCache = new Map<number, string>();
/** Where everything goes when riding: the mount's scale and x, the rider's scale and offset, its seat line. */
export function ridePlan(f: Fig) {
  const A = ANIMALS[f.pet]!, camel = A.back === 'camel', k = kid(f);
  const ms = camel ? .335 : .43, mx = camel ? 96 : 90;
  const [sx, sy] = A.seat!;
  const X = mx + sx * ms, Y = 249 + sy * ms;
  const R = k ? .64 : .58, ay = k ? 214 : 212;
  return { camel, ms, mx, R, ay, tx: n2(X - 100 * R), ty: n2(Y - ay * R), X, Y };
}
/** The mount under its rider (`.fg-mount`), and in front of the rider its near side (`.fg-rf`): the robe draped over
 *  the saddle from the lap (it hides where the rider is cut) and the rider's leg down to the stirrup. */
function rideParts(f: Fig, r: ReturnType<typeof ridePlan>): { back: string; front: string } {
  const A = ANIMALS[f.pet]!;
  if (!rideCache.has(f.pet)) rideCache.set(f.pet, A.art(true));
  const t = `translate(${r.mx} 249) scale(${r.ms})`, d = `data-k="${A.kind}" data-t="${r.mx} ${r.ms} ${r.ms}"`;
  const back = `<g class="fg-mount fg-ride" ${d}><g transform="${t}">${rideCache.get(f.pet)}</g></g>`;
  // The near side, in the mount's units round the seat (sx, sy): the leg in the robe's colour with a shoe in a stirrup.
  const [sx, sy] = A.seat!;
  const robe = f.outfit === 6 && female(f.body) ? '#2a2d38' : f.outfit === 7 ? '#16a37a' : CLOTH[f.outC][0];
  const robeD = f.outfit === 6 && female(f.body) ? '#15171e' : f.outfit === 7 ? '#0a5a43' : CLOTH[f.outC][1];
  const kd = kid(f) ? .86 : 1, L = (r.camel ? 92 : 104) * kd;
  // Thigh forward over the side, knee, shin down to a shoe resting in a small stirrup.
  const pts = [[sx + 8, sy + 2], [sx + 34, sy + L * .42], [sx + 26, sy + L]].map((p) => `${n2(p[0])},${n2(p[1])}`).join(' ');
  const leg = `<polyline points="${pts}" fill="none" stroke="${robeD}" stroke-width="${n2(46 * kd)}" stroke-linecap="round" stroke-linejoin="round" transform="translate(2 3)"/>`
    + `<polyline points="${pts}" fill="none" stroke="${robe}" stroke-width="${n2(44 * kd)}" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<path d="M${sx + 10},${sy + L + 22} L${sx + 12},${sy + L + 30} H${sx + 52} L${sx + 54},${sy + L + 22}" fill="none" stroke="#c99a3a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<path d="M${sx + 6},${sy + L + 22} Q${sx + 8},${sy + L - 4} ${sx + 30},${sy + L - 2} Q${sx + 54},${sy + L} ${sx + 56},${sy + L + 22} Z" fill="#4a3428"/>`;
  // The reins, from the rider's hands to the bit (the halter on a camel), sagging a little; in box units.
  const P = plan(f), kx = P.kid ? 62 / 72 : 1, ky = P.kid ? 114 / 146 : 1;
  const bit = r.camel ? [189, -363] : [181, -239];
  const bx = r.mx + bit[0] * r.ms, by = 249 + bit[1] * r.ms;
  const reins = [-1, 1].map((sd) => {
    const hx = r.tx + r.R * (100 + sd * REIN[0] * kx * K), hy = r.ty + r.R * (P.hy + (P.top + (REIN[1] - 58) * ky) * K);
    return `<path d="M${n2(hx)},${n2(hy)} Q${n2((hx + bx) / 2)},${n2(Math.max(hy, by) + 8)} ${n2(bx)},${n2(by)}" fill="none" stroke="#6B3E26" stroke-width="1.6" stroke-linecap="round"/>`;
  }).join('');
  // The robe's skirt drapes over the mount's side from the rider's lap (box units round the seat X, Y), so the lap
  // never ends in a straight edge over the saddle.
  const hw = kid(f) ? 38 : 39, D = r.camel ? 17 : 15, X = r.X, Y = r.Y;
  // Longest at the back, rising towards the front where the leg comes out over it.
  const sk = `M${n2(X - hw)},${n2(Y - 8)} C${n2(X - hw - 2)},${n2(Y + 2)} ${n2(X - hw - 5)},${n2(Y + D * .7)} ${n2(X - hw - 3)},${n2(Y + D)}`
    + ` Q${n2(X - hw + 2)},${n2(Y + D + 3)} ${n2(X - hw * .5)},${n2(Y + D + 1)} Q${n2(X)},${n2(Y + D - 2)} ${n2(X + hw * .55)},${n2(Y + D * .6)}`
    + ` Q${n2(X + hw + 1)},${n2(Y + D * .4)} ${n2(X + hw)},${n2(Y - 8)} Z`;
  const skirt = `<path d="${sk}" fill="${robeD}" transform="translate(1.2 1.8)"/><path d="${sk}" fill="${robe}"/>`
    + `<path d="M${n2(X - hw * .4)},${n2(Y + 1)} Q${n2(X - hw * .45)},${n2(Y + D * .55)} ${n2(X - hw * .62)},${n2(Y + D)}" fill="none" stroke="${robeD}" stroke-width="1.3" stroke-linecap="round" opacity=".5"/>`;
  const front = `<g class="fg-rf" data-t="${r.mx} ${r.ms} ${r.ms}">${skirt}<g transform="${t}">${leg}</g><g class="fg-rn">${reins}</g></g>`;
  return { back, front };
}

const kid = (f: Fig) => f.body === BOY || f.body === GIRL;
/** The whole character, standing on the ground. An actor also carries every feeling's face and raised arms. */
export function figureSvg(f: Fig, o: { label?: string; size?: number; still?: boolean; actor?: boolean; cheer?: boolean; xp?: Xp; pose?: PoseName; ride?: boolean; plain?: boolean; turn?: number;
  arms?: [ArmS | null, ArmS | null]; gaze?: [number, number]; look?: { lid?: number; smile?: boolean }; tilt?: number; lean?: number; inner?: boolean;
  /** Only its head (`<g class="fg-head">…</g>`): the everyday moments' faces (costumes/dayCommon headOf), which never need the body
   *  that a turned figure would otherwise turn too. */ head?: boolean } = {}): string {
  // The user's own character at rest wears its personality's face (data/persona.ts REST_FACE), seated, holding the
  // day's mushaf or lantern, with a companion or not; `plain` for the builder's tiles, which show the parts themselves.
  if (!o.xp && !o.pose && !o.cheer && !o.actor && !o.plain && isMyFigure(f)) { const rf = restFace(); if (rf) o = { ...o, xp: rf as Xp }; }
  const P = plan(f), T = U(P);
  const cape = capeHead(f);
  // A still in one of the feelings' poses (the builder's personality tiles, the light actor): its arms in place of
  // what is held, and its face.
  const pa = o.pose ? poseArms(f, P, o.pose, 1) : null;
  if (o.pose && !o.xp) o = { ...o, xp: POSE_FACE[o.pose] };
  // Turned (a spin's turnaround, owner 2026-12-22: "never like a paper"): the head drawn at that angle; seen from
  // behind past a quarter turn, the body is its back. Its arms hang at rest or hold what is held (bodyTurn), or take an
  // attitude's arms (`arms`); the phone's acting characters hide them and draw their own (folkDraw.ts).
  const turned = o.turn !== undefined, turn = turned ? ((o.turn! % 360) + 540) % 360 - 180 : 0;
  const hp = o.cheer || turned ? { back: '', front: '', fore: '' } : pa ? { back: pa.back, front: pa.under, fore: pa.front } : holdParts(f, P, cape, !!(o.ride && rides(f)));
  const up = o.cheer ? raisedArms(f, P, 'up') : '';
  GAZE = o.gaze ?? null; LOOK = o.look ?? null;
  // (a turned still is a picture, mostly seen at list size: its turned outlines with points 2.4 units apart instead of
  // 1.1, under half the cost; a chord's sag stays under a tenth of a pixel at 260 px)
  const step0 = o.still && turned ? warpStep(2.4) : -1;
  STILL_TURN = !!(o.still && turned);
  let hd: string;
  try { hd = turned ? noCel(() => headTurn(f, o.xp ?? null, turn)) : head5(f, o.actor ? { all: true } : { xp: o.xp ?? (o.cheer ? 'happy' : null) }); } finally { GAZE = null; LOOK = null; }
  if (o.head) { STILL_TURN = false; if (step0 > 0) warpStep(step0); return `<g class="fg-head">${o.tilt ? `<g transform="rotate(${n2(o.tilt)} 100 ${n2(P.hy + 46 * K)})">` : ''}<g transform="${T}">${hd}</g>${o.tilt ? '</g>' : ''}</g>`; }
  const nape = capeHead(f) || !hair5(f, 'nape') ? '' : `<g class="fg-nape">${hair5(f, 'nape')}</g>`;
  ATT_ARMS = turned ? o.arms ?? null : null; TURN_FORE = '';
  let tb = '', tf = '';
  try { tb = turned ? noCel(() => bodyTurn(f, P, (turn * Math.PI) / 180, nape)) : ''; tf = TURN_FORE; } finally { ATT_ARMS = null; TURN_FORE = ''; STILL_TURN = false; if (step0 > 0) warpStep(step0); }
  const body = turned ? `<g transform="${T}">${tb}</g>`
    : `<g transform="${T}">${nape}<g class="fg-arms fg-ab">${hp.back}</g>${body5(f, P)}<g class="fg-arms">${hp.front}</g>${o.cheer ? up : ''}</g>`;
  // An attitude's head tilt turns it about the neck (u y 46), its lean the whole figure about the feet.
  const head = `<g class="fg-head">${o.tilt ? `<g transform="rotate(${n2(o.tilt)} 100 ${n2(P.hy + 46 * K)})">` : ''}<g transform="${T}">${hd}</g>${o.tilt ? '</g>' : ''}</g>`;
  const fore = hp.fore || tf ? `<g class="fg-arms fg-fore"><g transform="${T}">${hp.fore}${tf}</g></g>` : '';
  const act = o.actor ? `<g class="fg-up"><g transform="${T}">${raisedArms(f, P, 'up')}</g></g><g class="fg-wv">${raisedArms(f, P, 'wave')}</g>` : '';
  const size = o.size ? ` width="${o.size}" height="${Math.round(o.size * 1.31)}"` : '';
  const shadow = rr(100 - (P.kid ? 46 : 56), 242.6, P.kid ? 92 : 112, 10.4, 5.2, '#1d2440', 'class="fg-shadow" opacity=".16"');
  const open = `<svg viewBox="0 0 200 262"${size} class="fg${P.kid ? ' fg-k' : ''}${o.still ? ' still' : ''}${o.ride && rides(f) ? ' fg-rides' : ''}" ${o.label ? `role="img" aria-label="${o.label}"` : 'aria-hidden="true"'}>`;
  const lean = (svg: string) => (o.lean ? `<g transform="rotate(${n2(o.lean)} 100 ${n2(P.hy + P.G * K)})">${svg}</g>` : svg);
  if (o.inner) return `${body}${head}${fore}`;
  const actG = `<g class="fg-act"><g class="fg-bob">${lean(`${body}${head}${fore}${act}`)}</g></g>`;
  if (o.ride && rides(f)) {
    const r = ridePlan(f), m = rideParts(f, r), cid = `fg-rc${r.ay}`;
    // The rider, cut at its seat (the draped robe hides the edge); `data-r` lets an actor move it on a layer instead.
    return `${open}<defs><clipPath id="${cid}"><rect x="-60" y="-80" width="320" height="${r.ay + 80}"/></clipPath></defs>${backLight(f)}${m.back}`
      + `<g class="fg-rider" transform="translate(${r.tx} ${r.ty}) scale(${r.R})" data-r="${r.tx} ${r.ty} ${r.R} ${r.ay}"><g clip-path="url(#${cid})">${actG}</g></g>${m.front}</svg>`;
  }
  const pet = petParts(f);
  return `${open}${backLight(f)}${pet.back}${shadow}${actG}${pet.front}</svg>`;
}
/** The prize backgrounds' own touches (centre x, y, radius r): stars on the aurora, rays on the sun. */
export function bgDeco(bg: number, x: number, y: number, r: number): string {
  // The Devoted backgrounds reach the disc's edge, so they are clipped to it.
  if (bg >= 15 && bg <= 26) return clipped(`M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`, bgDeco0(bg, x, y, r));
  return bgDeco0(bg, x, y, r);
}
function bgDeco0(bg: number, x: number, y: number, r: number): string {
  if (bg === 13 || bg === 14) return bgHQ(bg, x, y, r);
  if (bg === 8) return [[-.55, -.5, .09], [.5, -.62, .07], [.62, .1, .06], [-.7, .25, .05], [.1, -.8, .05]].map(([a, b, k]) => {
    const cx = x + a * r, cy = y + b * r, R = k * r;
    return `<path d="M${cx} ${cy - R}L${cx + R * .3} ${cy - R * .3}L${cx + R} ${cy}L${cx + R * .3} ${cy + R * .3}L${cx} ${cy + R}L${cx - R * .3} ${cy + R * .3}L${cx - R} ${cy}L${cx - R * .3} ${cy - R * .3}Z" fill="#fff" opacity=".85"/>`;
  }).join('') + `<path d="M${x - r} ${y - r * .1}Q${x} ${y - r * .55} ${x + r} ${y - r * .25}" stroke="#a8ffe6" stroke-width="${r * .14}" fill="none" opacity=".35"/>`;
  if (bg === 10) {
    const m = `M${x + r * .52} ${y - r * .78}a${r * .26} ${r * .26} 0 1 0 ${r * .14} ${r * .46}a${r * .2} ${r * .2} 0 1 1 ${-r * .14} ${-r * .46}z`;
    return `<path d="${m}" fill="#ffe7a3"/>` + [[-.62, -.2], [-.36, -.5], [.66, .05]].map(([a, b]) => {
      const cx = x + a * r, cy = y + b * r, w = r * .07;
      return `<circle cx="${cx}" cy="${cy}" r="${w * 2.6}" fill="#ffd36b" opacity=".3"/><rect x="${cx - w}" y="${cy - w * 1.4}" width="${w * 2}" height="${w * 2.8}" rx="${w * .6}" fill="#ffcf55"/>`;
    }).join('');
  }
  if (bg === 11) return Array.from({ length: 9 }, (_, i) => {
    const t = i / 8, cx = x - r * .85 + t * r * 1.7, cy = y - r * .55 + Math.sin(t * Math.PI) * r * .22;
    const c = ['#fff3c4', '#ffd25e', '#9ff5da', '#ffb0c8'][i % 4];
    return `<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${(r * .1).toFixed(2)}" fill="${c}" opacity=".35"/><circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${(r * .05).toFixed(2)}" fill="${c}"/>`;
  }).join('') + `<path d="M${x - r} ${y - r * .6}Q${x} ${y - r * .2} ${x + r} ${y - r * .6}" stroke="#fff" stroke-width="${r * .025}" fill="none" opacity=".5"/>`;
  if (bg === 9) return Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2, w = 0.13;
    const p = (rr: number, t: number) => `${(x + Math.cos(t) * rr).toFixed(2)} ${(y + Math.sin(t) * rr).toFixed(2)}`;
    return `<path d="M${x} ${y}L${p(r * .97, a - w)}L${p(r * .97, a + w)}Z" fill="#fff6c8" opacity="${i % 2 ? .22 : .38}"/>`;
  }).join('');
  if (bg >= 18 && bg <= 26) return dvScene(bg, x, y, r);
  if (bg === 15) {
    // Rajab: a carved Lamu door, its studs and lintel, and the line of the sea.
    const w = r * .46, top = y - r * .52, bot = y + r;
    let d = `<rect x="${n2(x - w / 2)}" y="${n2(top)}" width="${n2(w)}" height="${n2(bot - top)}" rx="${n2(r * .04)}" fill="#fff" opacity=".2"/>`
      + `<path d="M${n2(x - w * .62)} ${n2(top - r * .02)}Q${n2(x)} ${n2(top - r * .2)} ${n2(x + w * .62)} ${n2(top - r * .02)}" stroke="#fff" stroke-width="${n2(r * .05)}" fill="none" opacity=".35"/>`
      + `<path d="M${n2(x)} ${n2(top + r * .06)}V${n2(bot)}" stroke="#fff" stroke-width="${n2(r * .02)}" opacity=".3"/>`;
    for (let i = 0; i < 4; i++) for (const sd of [-1, 1]) d += `<circle cx="${n2(x + sd * w * .25)}" cy="${n2(top + r * (.18 + i * .2))}" r="${n2(r * .025)}" fill="#fff4d0" opacity=".7"/>`;
    return d + `<path d="M${x - r} ${n2(y + r * .3)}Q${x} ${n2(y + r * .22)} ${x + r} ${n2(y + r * .3)}" stroke="#fff" stroke-width="${n2(r * .03)}" fill="none" opacity=".35"/>`;
  }
  if (bg === 16) {
    // Sha'ban: the moon rising over mud-brick towers with their wooden beams.
    let d = `<circle cx="${n2(x + r * .42)}" cy="${n2(y - r * .48)}" r="${n2(r * .2)}" fill="#fff1c8" opacity=".9"/><circle cx="${n2(x + r * .42)}" cy="${n2(y - r * .48)}" r="${n2(r * .34)}" fill="#fff1c8" opacity=".18"/>`;
    for (const [a, h, w] of [[-.62, .55, .16], [-.3, .78, .2], [.04, .62, .18], [.38, .86, .22], [.7, .5, .16]]) {
      const cx = x + a * r, tw = w * r, tt = y + r * (1 - h);
      d += `<path d="M${n2(cx - tw / 2)} ${n2(y + r)}V${n2(tt + tw * .4)}Q${n2(cx)} ${n2(tt - tw * .3)} ${n2(cx + tw / 2)} ${n2(tt + tw * .4)}V${n2(y + r)}Z" fill="#4a2440" opacity=".55"/>`;
      for (let j = 1; j <= 3; j++) d += `<path d="M${n2(cx - tw * .7)} ${n2(tt + j * r * .14)}H${n2(cx + tw * .7)}" stroke="#4a2440" stroke-width="${n2(r * .025)}" opacity=".55"/>`;
    }
    return d;
  }
  if (bg === 17) {
    // Ramadan: old city rooftops and domes under a string of lit lanterns.
    let d = `<path d="M${x - r} ${n2(y - r * .5)}Q${x} ${n2(y - r * .18)} ${x + r} ${n2(y - r * .5)}" stroke="#fff" stroke-width="${n2(r * .018)}" fill="none" opacity=".45"/>`;
    for (let i = 0; i < 7; i++) {
      const t = (i + .5) / 7, cx = x - r + t * 2 * r, cy = y - r * .5 + Math.sin(t * Math.PI) * r * .3, w = r * .055;
      d += `<circle cx="${n2(cx)}" cy="${n2(cy + w * 2)}" r="${n2(w * 2.6)}" fill="#ffd36b" opacity=".28"/><path d="M${n2(cx - w)} ${n2(cy + w * .6)}Q${n2(cx)} ${n2(cy - w * .6)} ${n2(cx + w)} ${n2(cy + w * .6)}V${n2(cy + w * 3)}H${n2(cx - w)}Z" fill="#ffcf55"/>`;
    }
    const sky = `M${x - r} ${y + r}V${n2(y + r * .5)}H${n2(x - r * .62)}V${n2(y + r * .36)}H${n2(x - r * .34)}V${n2(y + r * .46)}`
      + `Q${n2(x - r * .2)} ${n2(y + r * .12)} ${n2(x - r * .06)} ${n2(y + r * .46)}H${n2(x + r * .08)}V${n2(y + r * .06)}H${n2(x + r * .16)}V${n2(y + r * .3)}`
      + `H${n2(x + r * .34)}V${n2(y + r * .4)}Q${n2(x + r * .52)} ${n2(y + r * .1)} ${n2(x + r * .7)} ${n2(y + r * .4)}H${x + r}V${y + r}Z`;
    d += `<path d="${sky}" fill="#0a0620" opacity=".55"/>`;
    for (const [a, b] of [[-.5, .62], [.0, .66], [.24, .52], [.6, .58]]) d += `<rect x="${n2(x + a * r)}" y="${n2(y + b * r)}" width="${n2(r * .05)}" height="${n2(r * .07)}" rx="${n2(r * .02)}" fill="#ffcf55" opacity=".8"/>`;
    return d;
  }
  if (bg === 12) {
    // Night of Qadr: soft light coming down from above, a thin crescent, a few rising lights.
    const rays = [-.5, -.22, .06, .34, .6].map((a, i) => {
      const x0 = x + a * r * .5, w = r * (.07 + (i % 2) * .04);
      return `<path d="M${(x0 - w * .3).toFixed(2)} ${y - r}L${(x0 + w * .3).toFixed(2)} ${y - r}L${(x0 + a * r * .9 + w).toFixed(2)} ${y + r}L${(x0 + a * r * .9 - w).toFixed(2)} ${y + r}Z" fill="#fff3c4" opacity="${i % 2 ? .12 : .2}"/>`;
    }).join('');
    const m = `M${x - r * .5} ${y - r * .74}a${r * .22} ${r * .22} 0 1 0 ${r * .12} ${r * .4}a${r * .17} ${r * .17} 0 1 1 ${-r * .12} ${-r * .4}z`;
    return rays + `<path d="${m}" fill="#ffe7a3"/>` + [[.55, -.5, .05], [.7, .2, .04], [-.7, .3, .035], [.3, .6, .03], [-.35, .7, .03]].map(([a, b, k]) =>
      `<circle cx="${(x + a * r).toFixed(2)}" cy="${(y + b * r).toFixed(2)}" r="${(k * r * 2.4).toFixed(2)}" fill="#ffd36b" opacity=".25"/><circle cx="${(x + a * r).toFixed(2)}" cy="${(y + b * r).toFixed(2)}" r="${(k * r).toFixed(2)}" fill="#fff6d8"/>`).join('');
  }
  return '';
}
/** The Devoted backgrounds for Shawwal → Jumada al-Akhirah, in the disc's own units (centre x, y, radius r). Places
 *  only, no people. */
function dvScene(bg: number, x: number, y: number, r: number): string {
  const X = (a: number) => n2(x + a * r), Y = (b: number) => n2(y + b * r), R = (k: number) => n2(k * r);
  const lights = (c: string[], b0: number, sag: number) => `<path d="M${X(-1)} ${Y(b0)}Q${X(0)} ${Y(b0 + sag)} ${X(1)} ${Y(b0)}" stroke="#fff" stroke-width="${R(.012)}" fill="none" opacity=".5"/>`
    + Array.from({ length: 9 }, (_, i) => { const t = (i + .5) / 9, b = b0 + 2 * t * (1 - t) * sag * 2 * .5 + sag * 0; return `<circle cx="${X(-1 + 2 * t)}" cy="${Y(b0 + 4 * t * (1 - t) * sag * .5)}" r="${R(.06)}" fill="${c[i % c.length]}" opacity=".3"/><circle cx="${X(-1 + 2 * t)}" cy="${Y(b0 + 4 * t * (1 - t) * sag * .5)}" r="${R(.028)}" fill="${c[i % c.length]}"/>`; void b; }).join('');
  switch (bg) {
    case 18: // Shawwal: a courtyard's arches under strings of Eid lights
      return lights(['#fff3c4', '#ffd25e', '#ffb0c8', '#9ff5da'], -.55, .36) + lights(['#ffd25e', '#fff3c4'], -.25, .22)
        + `<path d="M${X(-1)} ${Y(1)}V${Y(.3)}H${X(1)}V${Y(1)}Z" fill="#5a2340" opacity=".5"/>`
        + [-.6, 0, .6].map((a) => `<path d="M${X(a - .2)} ${Y(1)}V${Y(.55)}Q${X(a - .2)} ${Y(.38)} ${X(a)} ${Y(.34)}Q${X(a + .2)} ${Y(.38)} ${X(a + .2)} ${Y(.55)}V${Y(1)}Z" fill="#ffd6a8" opacity=".35"/>`).join('');
    case 19: { // Dhul Qa'dah: the tower houses of Sana'a, white gypsum round their windows
      let d = '';
      for (const [a, w, h] of [[-.7, .32, .7], [-.32, .3, .95], [.06, .34, .8], [.46, .3, 1.05], [.84, .3, .66]]) {
        d += `<rect x="${X(a - w / 2)}" y="${Y(1 - h)}" width="${R(w)}" height="${R(h + .1)}" fill="#7a3a22" opacity=".6"/>`;
        for (let k = 0; k < 3; k++) { const wy = 1 - h + .12 + k * .22; if (wy > .9) break; d += `<path d="M${X(a - .06)} ${Y(wy + .08)}V${Y(wy)}Q${X(a)} ${Y(wy - .06)} ${X(a + .06)} ${Y(wy)}V${Y(wy + .08)}Z" fill="#fff4e0" opacity=".85"/>`; }
      }
      return d;
    }
    case 20: // Dhul Hijjah: a mountain pass at dawn, the light coming through it
      return `<circle cx="${X(0)}" cy="${Y(.1)}" r="${R(.3)}" fill="#fff1c8" opacity=".55"/><circle cx="${X(0)}" cy="${Y(.1)}" r="${R(.16)}" fill="#fff6dc"/>`
        + `<path d="M${X(-1)} ${Y(1)}V${Y(.05)}L${X(-.55)} ${Y(-.3)}L${X(-.18)} ${Y(.25)}L${X(0)} ${Y(.42)}L${X(.18)} ${Y(.25)}L${X(.55)} ${Y(-.36)}L${X(1)} ${Y(.1)}V${Y(1)}Z" fill="#3b2c6e" opacity=".6"/>`
        + `<path d="M${X(-1)} ${Y(1)}V${Y(.5)}Q${X(-.3)} ${Y(.38)} ${X(0)} ${Y(.62)}Q${X(.4)} ${Y(.42)} ${X(1)} ${Y(.55)}V${Y(1)}Z" fill="#241a4a" opacity=".7"/>`;
    case 21: // Muharram: a still sea at first light
      return `<circle cx="${X(.1)}" cy="${Y(.12)}" r="${R(.2)}" fill="#fff4dc"/><rect x="${X(-1)}" y="${Y(.12)}" width="${R(2)}" height="${R(1)}" fill="#3f7fb0" opacity=".55"/>`
        + [.2, .3, .42, .56].map((b, i) => `<path d="M${X(.1 - .3 + i * .05)} ${Y(b)}H${X(.1 + .3 - i * .05)}" stroke="#fff4dc" stroke-width="${R(.02)}" stroke-linecap="round" opacity="${.8 - i * .15}"/>`).join('');
    case 22: { // Safar: the caravan route under the stars, over the dunes
      let d = [[-.6, -.6], [-.2, -.75], [.4, -.6], [.7, -.3], [-.75, -.15], [.15, -.35], [-.35, -.4]].map(([a, b], i) => `<path d="${star4(x + a * r, y + b * r, r * (i % 3 ? .03 : .05))}" fill="#fff6d8"/>`).join('');
      d += `<path d="M${X(-1)} ${Y(1)}V${Y(.3)}Q${X(-.4)} ${Y(.1)} ${X(.1)} ${Y(.35)}Q${X(.6)} ${Y(.15)} ${X(1)} ${Y(.3)}V${Y(1)}Z" fill="#c98a4a" opacity=".55"/>`
        + `<path d="M${X(-1)} ${Y(1)}V${Y(.6)}Q${X(0)} ${Y(.4)} ${X(1)} ${Y(.65)}V${Y(1)}Z" fill="#8a5a2a" opacity=".6"/>`
        + `<path d="M${X(-.7)} ${Y(.95)}Q${X(-.1)} ${Y(.6)} ${X(.5)} ${Y(.42)}" stroke="#ffe0a8" stroke-width="${R(.02)}" fill="none" stroke-dasharray="${R(.04)} ${R(.05)}" opacity=".7"/>`;
      return d;
    }
    case 23: { // Rabi' al-Awwal: an orchard in blossom
      let d = `<path d="M${X(-1)} ${Y(1)}V${Y(.6)}Q${X(0)} ${Y(.5)} ${X(1)} ${Y(.6)}V${Y(1)}Z" fill="#8fd08a" opacity=".55"/>`;
      for (const [a, b, k] of [[-.6, .2, .3], [.05, .05, .36], [.62, .25, .28]]) {
        d += `<path d="M${X(a)} ${Y(.62)}V${Y(b + .05)}" stroke="#8a5a3a" stroke-width="${R(.04)}"/>`;
        for (let i = 0; i < 9; i++) { const t = i * 2.4; d += `<circle cx="${X(a + Math.cos(t) * k * (.3 + (i % 3) * .3))}" cy="${Y(b - .05 + Math.sin(t) * k * .55 * (.3 + (i % 3) * .3))}" r="${R(k * .26)}" fill="${i % 2 ? '#ffc4d4' : '#fff0f4'}" opacity=".9"/>`; }
      }
      return d;
    }
    case 24: // Rabi' al-Akhir: rice terraces stepping down the hill
      return [0, 1, 2, 3, 4].map((i) => { const b = -.1 + i * .24; return `<path d="M${X(-1)} ${Y(b + .14)}Q${X(-.3)} ${Y(b - .04 + (i % 2) * .05)} ${X(.3)} ${Y(b + .06)}Q${X(.7)} ${Y(b + .12)} ${X(1)} ${Y(b)}V${Y(1.1)}H${X(-1)}Z" fill="${['#9be07a', '#6cc25a', '#4fa848', '#3b8f3e', '#2f7a35'][i]}" opacity=".75"/>`
        + `<path d="M${X(-1)} ${Y(b + .14)}Q${X(-.3)} ${Y(b - .04 + (i % 2) * .05)} ${X(.3)} ${Y(b + .06)}Q${X(.7)} ${Y(b + .12)} ${X(1)} ${Y(b)}" stroke="#e8ffd0" stroke-width="${R(.012)}" fill="none" opacity=".7"/>`; }).join('');
    case 25: { // Jumada al-Ula: snow on a Samarkand-blue ribbed dome
      let d = `<path d="M${X(-1)} ${Y(1)}V${Y(.62)}Q${X(0)} ${Y(.5)} ${X(1)} ${Y(.62)}V${Y(1)}Z" fill="#fff" opacity=".85"/>`
        + `<path d="M${X(-.34)} ${Y(.62)}V${Y(.18)}H${X(.34)}V${Y(.62)}Z" fill="#c9a77a" opacity=".85"/>`
        + `<path d="M${X(-.34)} ${Y(.3)}H${X(.34)}" stroke="#2f7fc0" stroke-width="${R(.05)}" opacity=".8"/>`;
      const dome = `M${X(-.38)} ${Y(.18)}Q${X(-.46)} ${Y(-.12)} ${X(-.2)} ${Y(-.36)}Q${X(0)} ${Y(-.52)} ${X(0)} ${Y(-.62)}Q${X(0)} ${Y(-.52)} ${X(.2)} ${Y(-.36)}Q${X(.46)} ${Y(-.12)} ${X(.38)} ${Y(.18)}Z`;
      d += `<path d="${dome}" fill="#2c8fd0"/>`;
      for (const k of [-.24, -.08, .08, .24]) d += `<path d="M${X(k * 1.4)} ${Y(.18)}Q${X(k * 1.3)} ${Y(-.2)} ${X(0)} ${Y(-.58)}" stroke="#7fd6ea" stroke-width="${R(.018)}" fill="none" opacity=".8"/>`;
      d += `<path d="M${X(-.2)} ${Y(-.36)}Q${X(0)} ${Y(-.52)} ${X(0)} ${Y(-.62)}Q${X(0)} ${Y(-.52)} ${X(.2)} ${Y(-.36)}Q${X(0)} ${Y(-.42)} ${X(-.2)} ${Y(-.36)}Z" fill="#fff"/>`
        + `<path d="M${X(-.4)} ${Y(.18)}Q${X(0)} ${Y(.12)} ${X(.4)} ${Y(.18)}Q${X(0)} ${Y(.24)} ${X(-.4)} ${Y(.18)}Z" fill="#fff"/>`
        + `<path d="M${X(0)} ${Y(-.62)}V${Y(-.74)}" stroke="#e8c36a" stroke-width="${R(.02)}"/>`;
      return d + [[-.7, -.5], [.7, -.4], [-.8, .2], [.8, .3], [-.6, .45], [.62, .5], [.32, -.72], [-.36, -.7]].map(([a, b]) => `<circle cx="${X(a)}" cy="${Y(b)}" r="${R(.03)}" fill="#fff" opacity=".9"/>`).join('');
    }
    default: // Jumada al-Akhirah: the Atlas mountains at dusk, a first star
      return `<path d="${star4(x + .5 * r, y - .6 * r, r * .06)}" fill="#fff6d8"/>`
        + `<path d="M${X(-1)} ${Y(1)}V${Y(.2)}L${X(-.6)} ${Y(-.15)}L${X(-.3)} ${Y(.12)}L${X(.1)} ${Y(-.3)}L${X(.5)} ${Y(.1)}L${X(.8)} ${Y(-.05)}L${X(1)} ${Y(.1)}V${Y(1)}Z" fill="#4a2a5e" opacity=".55"/>`
        + `<path d="M${X(-.6)} ${Y(-.15)}L${X(-.5)} ${Y(-.06)}L${X(-.68)} ${Y(-.07)}ZM${X(.1)} ${Y(-.3)}L${X(.22)} ${Y(-.18)}L${X(-.02)} ${Y(-.19)}Z" fill="#fff" opacity=".7"/>`
        + `<path d="M${X(-1)} ${Y(1)}V${Y(.55)}Q${X(0)} ${Y(.35)} ${X(1)} ${Y(.55)}V${Y(1)}Z" fill="#2c1838" opacity=".7"/>`;
  }
}
/** Head and shoulders for an avatar disc: SVG markup in the disc's own units (centre 20,20, radius r). */
export function bustMarkup(f: Fig, r = 17, zoom = false, att?: Parameters<typeof figureSvg>[1]): string {
  const P = plan(f), T = U(P), cape = capeHead(f);
  const hp = holdParts(f, P, cape);
  // (an attitude, attitudes.ts: the figure as that still draws it, turned, tilted, looking its way)
  const inner = att ? figureSvg(f, { ...att, lean: 0, inner: true }) : `<g transform="${T}">${capeHead(f) ? '' : hair5(f, 'nape')}<g class="fg-arms">${hp.back}</g>${body5(f, P)}<g class="fg-arms">${hp.front}</g></g>`
    + `<g class="fg-head"><g transform="${T}">${head5(f, { xp: !zoom && isMyFigure(f) ? ((restFace() || null) as Xp | null) : null })}</g></g>${hp.fore ? `<g transform="${T}">${hp.fore}</g>` : ''}`;
  const id = `fg${++uid}`;
  const [a, b] = BG[f.bg];
  // A window round the head, a little below its middle so the shoulders show (box units).
  // v5 heads are larger: the window takes in a kufi, turban or knit cap whole (heads reach y 19–29, the hijab's
  // crown 32) and still shows the shoulders; the close-up (the builder's face tabs) frames the face itself.
  const w = zoom ? 112 : 140, cy = P.hy + (zoom ? -2 : 6), s = (2 * r) / w;
  return `<defs><clipPath id="${id}"><circle cx="20" cy="20" r="${r}"/></clipPath><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`
    + `<circle cx="20" cy="20" r="${r}" fill="url(#${id}g)"/>${bgDeco(f.bg, 20, 20, r)}<circle cx="14" cy="12" r="${r * 0.7}" fill="#fff" opacity=".12" clip-path="url(#${id})"/><circle cx="20" cy="20" r="${r - r * .04}" fill="none" stroke="${shade(b, -.35)}" stroke-width="${r * .08}" opacity=".45"/>`
    + `<g clip-path="url(#${id})"><g transform="translate(${20 - r} ${20 - r}) scale(${s.toFixed(4)}) translate(${-(100 - w / 2)} ${-(cy - w / 2)})">${inner}</g></g>`;
}
/** What the costumes (src/ui/costumes) borrow from the figure: its hands and its skin tones. */
export const COSTUME_KIT = { hand: (x: number, y: number, ang: number, skin: number, sd: number, type: Hand = 'fist') => hand5([x, y], ang, type, SKIN[skin][0], sd), skin: SKIN, feat: FEAT };
