// The drawn award set (Marwan 24 Dec: achievements like Duolingo's, each its own shaped badge with a character or scene,
// from the character rulebook; drawn by the character thread). One drawing per badge family, five tiers (step 0 Bronze …
// 4 Diamond), filled in here as each family is done: Achievements, Stats, the claim rows and the claim moment pick it up
// by themselves, and a family with no drawing yet keeps its medal (recordArt.ts `awardArt`, ui/badge.ts `badgeArt`).
//
// Families and their tiers (src/data/badges.ts FAMILIES; ids are `${fam}-${step}`):
//   read:   streak 7/30/100/180/365 · pages 10/100/604/2000/6040 · surahs 1/10/30/60/114 · juz 1/5/10/20/30 · kahf 1/4/12/26/52
//   listen: listen (hours) 1/10/50/200/500
//   learn:  lessons 1/25/100/300/1000 · memo (ayat) 10/100/500/1500/6236 · trees (surahs by heart) 1/5/15/38/114
//           water (surah reviews) 5/25/100/300/1000 · strong (pages held strong) 1/10/50/200/604
//   dua:    dhikr 1k/10k/50k/100k/500k · adhkar 7/30/100/365/1000 · lanterns 10/100/500/1500/5000 · nights 7/30/100/180/365
//           fullday 1/7/30/100/365
//   goals:  goals (days) 7/30/100/180/365 · weeks 1/4/12/26/52
//   ranks:  league 1–5 (Hijrah … a week won in Fath Makkah) · top3 1/3/10/25/50 · wins 1/2/5/10/25
//   create: reels 1/10/50/150/500 · shares 1/10/50/150/500
//
// A drawing is an SVG laid out on the box below (taller than wide, like Duolingo's awards); the slot keeps that shape at
// every size (3 to a row on Achievements, 36–56 px in rows). `num` is the tier's goal, already in the reader's digits
// (null: nothing won yet, draw the family's shape in grey); `earned` = this tier is won.
// The cast's drawings (awardArt.ts, character thread): this module is only ever loaded on demand, so they stay off the
// first load and every reader of AWARDS finds them filled.
import { AWARD_DRAWS, AWARD_SHAPES } from './awardArt';

export const AWARD_BOX = { w: 100, h: 115 };
export interface AwardDraw { (o: { step: number; earned: boolean; num: string | null; w: number; h: number; dark: boolean }): SVGSVGElement | HTMLElement }
/** Bump when a drawing changes, so phones draw it again instead of showing the kept picture. */
export const AWARD_VERSION = 2;
export const AWARDS: Partial<Record<string, AwardDraw>> = { ...AWARD_DRAWS };
/** Each drawn family's plain shape in its colours (no person): shown under the drawing until it has filled in. */
export const AWARD_SHAPES_OF: Partial<Record<string, AwardDraw>> = { ...AWARD_SHAPES };
/** The slot's height for a width: the box's shape when the family has its drawing, square for the medal. */
export const awardH = (fam: string, w: number) => (AWARDS[fam] ? Math.round((w * AWARD_BOX.h) / AWARD_BOX.w) : w);
