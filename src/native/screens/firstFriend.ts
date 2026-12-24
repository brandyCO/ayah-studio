// "You and {name} are friends now" (the instant add-friend reward, agreed with the frames thread 2026-12-24): a small
// page over the screen it opens on (profile, News, the invite page), both characters standing together, drawn by the
// phone, and one Claim. Claim → the chest moment → the friend's profile (ui/firstFriend.ts runs that order).
import { colN, row } from '../nativeUi';
import { overlay } from './overlay';
import { alpha, iconArt, img, tx } from './base';
import { bigBtn, head } from './dialogs';
import { haptic } from '../../ui/dom';

export function openFirstFriendNative(o: { me: string | null; them: string | null; initial: string; title: string; body: string; light: number; claim: string; onClaim: () => void }) {
  haptic(10);
  const pg = overlay('first-friend', async (tp, L, close) => {
    const starK = await iconArt('star', 20, '#ffe9a514');
    const W = 128, H = 166;
    const who = (id: string, code: string | null, letter: string) => code
      ? colN({ w: W, h: H }, tp.actor(id, code, W, H))
      : colN({ w: W, h: H, al: 'c', jc: 'e' }, colN({ w: 96, h: 96, r: 48, al: 'c', jc: 'c', bg: L.accent, edge: [4, alpha('#ff000000', 0.25)] },
        tx(letter, 40, L.ink, { wt: 900 })));
    const body = colN({ p: [8, 20, 40, 20], gap: 14 },
      colN({ self: 'c', w: 300, h: 210, r: 105, bg: alpha(L.accent, 0.1), al: 'c', jc: 'e', anim: 'pop' },
        row({ rtl: false, gap: -18, p: [0, 0, 14, 0] }, who('ff-me', o.me, ''), who('ff-them', o.them, o.initial))),
      tx(o.title, 24, L.text, { wt: 900, ta: 'c' }),
      tx(o.body, 15, L.muted, { ta: 'c', lh: 22 }),
      row({ self: 'c', gap: 6, p: [8, 16, 8, 16], r: 20, bg: alpha('#ffe9a514', 0.16) }, img(starK, 20), tx(`+${o.light}`, 18, L.text, { wt: 900 })),
      colN({ p: [10, 0, 0, 0] }, bigBtn(L, o.claim, tp.on(() => { haptic(12); close(() => o.onClaim()); }))));
    return { top: await head(tp, L, '', close), body };
  });
  return pg;
}
