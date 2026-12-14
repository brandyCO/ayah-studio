// How an earned piece is won, in words: its own line ("Comes with 25 Learn lessons"), or for an animal that comes with a
// badge (`b:{badge id}`) that badge's goal ("Memorise 100 ayat"), in the reader's language.
import { rt, type RankKey } from '../i18n/ranks';
import { badgeGoal } from '../i18n/badges';
import { BADGES } from '../data/badges';
import { devotedMonth, type How } from './figure';
import { dvt } from '../i18n/devoted';

export function howText(how: How | string, piece?: string): string {
  if (how === 'devoted') { const m = piece ? devotedMonth(piece) : 0; return m ? dvt('dv.lookHow', { month: dvt(`dv.month.${m}` as never) }) : dvt('dv.lockHead'); }
  if (how.startsWith('b:')) { const d = BADGES.find((b) => b.id === how.slice(2)); return d ? badgeGoal(d) : ''; }
  if (how === 'devoted') return '';
  return rt(`fb.how.${how}` as RankKey);
}
