// The living costumes (owner 2026-12-26: "the 20 costumes ready … displayed in a way that makes people want to get
// them"). Each is a finished film in a phone file (public/costumes/{id}.suit, played by the phone: src/native/suit.ts)
// and its best still (public/costumes/{id}.webp, 512 px, drawn from the same file at `still`). Final files and their
// numbers: /mnt/project-files/sellable-costumes/THE-20.md (the lead costume thread's list).
//
// HOW EACH IS GOT — the one table to change (the owner decides the values; these are suggestions):
//   `light`  its price in Light (null: not sold for Light)
//   `earn`   a goal that gives it for free: a badge family's count (src/data/badges.ts FAMILIES) reaching `n`
// Real-money sales wait for the owner's bank account; nothing here is random, nothing has a countdown.
import { familyHave } from './badges';
import { shopAdd, shopHas, wallet } from './garden';

export type CostumeKind = 'man' | 'woman' | 'boy' | 'girl';
export type CostumeGroup = 'people' | 'animals' | 'nature';
export type CostumeRarity = 'rare' | 'epic' | 'legendary';
export type EarnFam = 'streak' | 'adhkar' | 'lessons' | 'goals' | 'top3' | 'wins' | 'juz' | 'dhikr' | 'nights' | 'pages' | 'surahs' | 'fullday' | 'listen';
export interface Costume {
  id: string;
  /** null until its final file is in the app (then it is listed) */
  file: string | null;
  /** its wall: the film's own background colour (#rrggbb) */
  paper: string;
  kind: CostumeKind; group: CostumeGroup; rarity: CostumeRarity;
  /** seconds: its opening (played once), its round (repeated), its best still (inside the round) */
  open: number; loop: number; still: number;
  /** the part of its film's view it is shown by, as shares of the view [x, y, w, h]: everything it draws across its whole
   *  film (things flying in from off stage left out), centred, a little room round it; its still picture is exactly this */
  frame: [number, number, number, number];
  /** Across the view, where its film is busy: [left, width] of what is drawn in at least 10 % of its pictures, then the width
   *  drawn in at least 3 %. In the get-it moment, with no card round it, the character is as large as these allow; what flies
   *  wider for a moment meets the screen's own edge. */
  busy: [number, number, number];
  light: number | null;
  earn: { fam: EarnFam; n: number } | null;
}

// Measured on every frame of each film (all 20, 15 a second): see `frame` above.
const BUSY: Record<string, Costume['busy']> = {
  kurdish3: [0.084, 0.87, 0.97], kurdishDress3: [0.034, 0.889, 0.976], kurdishGirl3: [0.109, 0.714, 0.857], kurdishBoy3: [0.202, 0.564, 0.726],
  falconer3: [0.096, 0.701, 0.839], horse4: [0.065, 0.895, 0.989], camel3: [0.078, 0.826, 0.851], oryx3: [0.178, 0.645, 0.914],
  pearldiver6: [0.071, 0.814, 0.92], honeycomb3: [0.109, 0.839, 0.914], moonpillow3: [0.165, 0.764, 0.832], palm3: [0.14, 0.82, 0.839],
  uyghur6: [0.084, 0.682, 0.726], somali6: [0.109, 0.808, 0.851], malay6: [0.04, 0.795, 0.851], fennecR: [-0.01, 1.02, 1.02],
  turtleE: [0.003, 0.876, 0.932], astronomerF: [0.021, 0.989, 0.989], elephantD: [0.084, 0.764, 0.857], hedgehogR: [0.052, 0.851, 0.889],
};
const FRAME: Record<string, Costume['frame']> = {
  kurdish3: [-0.02, 0.061, 1.003, 0.802],
  kurdishDress3: [0.024, 0.049, 0.996, 0.927],
  kurdishGirl3: [0.08, 0.18, 0.884, 0.734],
  kurdishBoy3: [0.029, 0.011, 0.95, 0.997],
  falconer3: [0.005, -0.014, 0.953, 0.909],
  horse4: [-0.02, 0.081, 1.009, 0.807],
  camel3: [0.049, 0.067, 0.921, 0.878],
  oryx3: [-0.02, -0.014, 1.034, 0.984],
  pearldiver6: [0.005, 0.055, 0.946, 0.946],
  honeycomb3: [0.024, 0.124, 0.971, 0.896],
  moonpillow3: [0.105, 0.149, 0.89, 0.815],
  palm3: [0.042, 0.024, 0.941, 0.921],
  uyghur6: [0.042, 0.143, 0.778, 0.777],
  somali6: [0.093, 0.143, 0.877, 0.752],
  malay6: [0.0, -0.02, 0.955, 1.003],
  fennecR: [-0.02, 0.024, 1.04, 0.996],
  turtleE: [-0.02, 0.086, 0.952, 0.865],
  astronomerF: [-0.001, 0.063, 1.021, 0.817],
  elephantD: [0.049, 0.196, 0.94, 0.752],
  hedgehogR: [0.042, 0.118, 0.941, 0.753],
};

const c = (id: string, file: string | null, paper: string, kind: CostumeKind, group: CostumeGroup, rarity: CostumeRarity,
  [open, loop, still]: [number, number, number], light: number | null, earn: Costume['earn'] = null): Costume =>
  ({ id, file, paper, kind, group, rarity, open, loop, still, frame: (file && FRAME[file]) || [0, 0, 1, 1], busy: (file && BUSY[file]) || [0, 1, 1], light, earn });

// Suggested prices: rare 1,200 · epic 2,000 · legendary 3,500 Light (a limited shop piece is 1,000–2,500).
export const COSTUMES: Costume[] = [
  c('kurdishMan', 'kurdish3', '#ffdc7a', 'man', 'people', 'legendary', [3.05, 12.4, 4.6], 3500, { fam: 'streak', n: 30 }),
  c('kurdishWoman', 'kurdishDress3', '#bde6dc', 'woman', 'people', 'epic', [2.15, 13.3, 9.35], 2000, { fam: 'adhkar', n: 30 }),
  c('kurdishGirl', 'kurdishGirl3', '#e9d8f6', 'girl', 'people', 'epic', [3, 12, 13.5], 2000, { fam: 'lessons', n: 25 }),
  c('kurdishBoy', 'kurdishBoy3', '#cfe59a', 'boy', 'people', 'epic', [3.2, 12.6, 11.07], 2000, { fam: 'goals', n: 30 }),
  c('falconer', 'falconer3', '#ffc9a3', 'man', 'people', 'legendary', [3.1, 11.68, 14.29], null, { fam: 'top3', n: 3 }),
  c('horseRider', 'horse4', '#c9c3f5', 'woman', 'people', 'legendary', [2.9, 10.6, 5.99], null, { fam: 'wins', n: 1 }),
  c('camel', 'camel3', '#bfe3f2', 'man', 'animals', 'epic', [3.65, 7.6, 4.6], 2000, { fam: 'juz', n: 5 }),
  c('oryx', 'oryx3', '#d3de86', 'man', 'animals', 'rare', [2.4, 9, 4.28], 1200),
  c('pearlDiver', 'pearldiver6', '#86cfc6', 'man', 'people', 'epic', [0, 13.3, 1.66], 2000),
  c('honeycomb', 'honeycomb3', '#9be0da', 'boy', 'nature', 'rare', [0.5, 10, 0.92], 1200, { fam: 'dhikr', n: 10000 }),
  c('nightBlanket', 'moonpillow3', '#b3aee6', 'girl', 'nature', 'rare', [0.5, 10.8, 4.55], 1200, { fam: 'nights', n: 14 }),
  c('datePalm', 'palm3', '#e8e2f4', 'man', 'nature', 'rare', [2.9, 12, 13.4], 1200, { fam: 'pages', n: 100 }),
  c('uyghur', 'uyghur6', '#8fe3c6', 'woman', 'people', 'epic', [0.02, 10.8, 9.47], 2000),
  c('somali', 'somali6', '#efcdbb', 'woman', 'people', 'rare', [0, 9.8, 7.1], 1200),
  c('malayKite', 'malay6', '#f4c9f0', 'man', 'people', 'rare', [0.6, 10.6, 1.4], 1200),
  c('fennec', 'fennecR', '#a9bff2', 'boy', 'animals', 'rare', [0.01, 9.1, 6.46], 1200),
  c('turtle', 'turtleE', '#cfedea', 'boy', 'animals', 'rare', [2.4, 9.4, 8.28], 1200, { fam: 'surahs', n: 10 }),
  c('astronomer', 'astronomerF', '#5b5496', 'woman', 'people', 'epic', [0.01, 11, 5.05], 2000, { fam: 'fullday', n: 7 }),
  c('hedgehog', 'hedgehogR', '#b5ddd0', 'man', 'animals', 'rare', [0.01, 14.45, 12.65], 1200, { fam: 'listen', n: 10 }),
  // In work (the lead costume thread); listed once its final file is in public/costumes/.
  c('elephant', 'elephantD', '#ffe88f', 'man', 'animals', 'epic', [0, 9, 7.3], 2000),
];

export const GROUPS: CostumeGroup[] = ['people', 'animals', 'nature'];
/** The costumes in the app now (their file is here). */
export const costumesShown = () => COSTUMES.filter((x) => x.file);
export const costumeById = (id: string) => COSTUMES.find((x) => x.id === id && x.file);
export const stillUrl = (x: Costume) => `costumes/${x.file}.webp`;
export const suitUrl = (x: Costume) => `costumes/${x.file}.suit`;

const key = (x: Costume) => `cs:${x.id}`;
export const costumeOwned = (x: Costume) => shopHas(key(x));
export const costumesOwned = () => costumesShown().filter(costumeOwned).length;
/** Where its goal stands: have (capped at n) of n; null when it has none. */
export function earnState(x: Costume): { have: number; n: number; done: boolean } | null {
  if (!x.earn) return null;
  const have = Math.min(x.earn.n, Math.max(0, Math.floor(familyHave(x.earn.fam))));
  return { have, n: x.earn.n, done: have >= x.earn.n };
}
export const canAfford = (x: Costume) => x.light !== null && wallet() >= x.light;
/** Takes it: free when its goal is met, else for its Light. False when neither holds (or already owned). */
export function getCostume(x: Costume): boolean {
  if (costumeOwned(x)) return false;
  if (earnState(x)?.done) return shopAdd(key(x), 0);
  if (x.light !== null && wallet() >= x.light) return shopAdd(key(x), x.light);
  return false;
}
