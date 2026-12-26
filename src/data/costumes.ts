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
  light: number | null;
  earn: { fam: EarnFam; n: number } | null;
}

const c = (id: string, file: string | null, paper: string, kind: CostumeKind, group: CostumeGroup, rarity: CostumeRarity,
  [open, loop, still]: [number, number, number], light: number | null, earn: Costume['earn'] = null): Costume =>
  ({ id, file, paper, kind, group, rarity, open, loop, still, light, earn });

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
