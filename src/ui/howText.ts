// How an earned piece is won, in words: its own line ("Comes with 25 Learn lessons"), or for an animal that comes with a
// badge (`b:{badge id}`) that badge's goal ("Memorise 100 ayat"), in the reader's language.
import { rt, type RankKey } from '../i18n/ranks';
import { badgeGoal } from '../i18n/badges';
import { BADGES } from '../data/badges';
import type { How } from './figure';

export function howText(how: How | string): string {
  if (how.startsWith('b:')) { const d = BADGES.find((b) => b.id === how.slice(2)); return d ? badgeGoal(d) : ''; }
  return rt(`fb.how.${how}` as RankKey);
}
