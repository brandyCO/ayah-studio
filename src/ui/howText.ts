// How an earned piece is won, in words: its own line ("Comes with 25 Learn lessons"), or for an animal that comes with a
// badge (`b:{badge id}`) that badge's goal ("Memorise 100 ayat"), in the reader's language.
import { rt, type RankKey } from '../i18n/ranks';
import { badgeGoal } from '../i18n/badges';
import { BADGES } from '../data/badges';
import { devotedMonth, type How } from './figure';
import { dvt } from '../i18n/devoted';

export function howText(how: How | string, piece?: string): string {
  // The month's set (data/monthPass.ts): the scene on 1 lit day of its Hijri month, the piece to hold on 5, the outfit
  // on 7 with Devoted.
  if (how === 'devoted' || how === 'month') {
    const m = piece ? devotedMonth(piece) : 0;
    if (!m) return dvt('dv.lockHead');
    const month = dvt(`dv.month.${m}` as never);
    return how === 'devoted' ? dvt('dv.lookHow', { month }) : dvt(piece?.startsWith('bg:') ? 'dv.lookHowBg' : 'dv.lookHowHold', { month });
  }
  if (how.startsWith('b:')) { const d = BADGES.find((b) => b.id === how.slice(2)); return d ? badgeGoal(d) : ''; }
  return rt(`fb.how.${how}` as RankKey);
}
