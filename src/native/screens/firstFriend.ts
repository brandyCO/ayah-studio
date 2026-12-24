// "You and {name} are friends now" (the instant add-friend reward, agreed with the frames thread 2026-12-24): a small
// page over the screen it opens on (profile, News, the invite page), laid out the Duolingo reward way: both characters
// and the line a little above the middle, the chest under them, Claim full width in the dock. Characters drawn by the
// phone (tp.actor). Claim → the chest moment → the friend's profile (ui/firstFriend.ts runs that order).
import { colN, row, safe } from '../nativeUi';
import { overlay } from './overlay';
import { alpha, drawn, img, tx } from './base';
import { bigBtn, head } from './dialogs';
import { haptic } from '../../ui/dom';

export function openFirstFriendNative(o: { me: string | null; them: string | null; initial: string; title: string; body: string; light: number; claim: string; onClaim: () => void }) {
  haptic(10);
  const pg = overlay('first-friend', async (tp, L, close) => {
    const { chest, chestTier } = await import('../../ui/chest');
    const Z = 104;
    const art = await drawn(`ff-chest:${chestTier(o.light)}`, () => { const e = chest(o.light, 'ready', ''); e.querySelectorAll('.ck-aura, .ck-amt').forEach((a) => a.remove()); e.style.width = e.style.height = `${Z}px`; return e; }, Z, Z).catch(() => '');
    const W = 128, H = 166, sf = safe();
    const who = (id: string, code: string | null, letter: string) => code
      ? colN({ w: W, h: H }, tp.actor(id, code, W, H))
      : colN({ w: W, h: H, al: 'c', jc: 'e' }, colN({ w: 96, h: 96, r: 48, al: 'c', jc: 'c', bg: L.accent, edge: [4, alpha('#ff000000', 0.25)] },
        tx(letter, 40, L.ink, { wt: 900 })));
    // The room between the top bar and the dock; the block sits a little above its middle (more room under it).
    const dockH = 8 + 58 + Math.max(16, sf.b), room = Math.max(420, innerHeight - sf.t - 62 - dockH);
    const body = colN({ minH: room, jc: 'c', p: [0, 20, Math.round(room * 0.08), 20], gap: 14 },
      colN({ self: 'c', w: 300, h: 200, r: 100, bg: alpha(L.accent, 0.1), al: 'c', jc: 'e', anim: 'pop' },
        row({ rtl: false, gap: 0, p: [0, 0, 12, 0] }, who('ff-me', o.me, ''), who('ff-them', o.them, o.initial))),
      tx(o.title, 24, L.text, { wt: 900, ta: 'c' }),
      tx(o.body, 15, L.muted, { ta: 'c', lh: 22 }),
      colN({ self: 'c', al: 'c', gap: 4, p: [8, 0, 0, 0] },
        art ? colN({ w: Z, h: Z, anim: 'bob' }, img(art, Z, Z)) : null,
        tx(`+${o.light} ✦`, 18, L.accent, { wt: 900, ta: 'c' })));
    const dock = colN({ p: [8, 16, Math.max(16, sf.b), 16], bg: L.bg },
      bigBtn(L, o.claim, tp.on(() => { haptic(12); close(() => o.onClaim()); })));
    return { top: await head(tp, L, '', close), body, dock };
  });
  return pg;
}
