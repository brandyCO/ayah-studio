// Claim all (owner request 2026-11-30, "a button in the mail to read all and claim at the same time"): every chest the
// user has waiting, opened in one harvest moment from the mail, and every letter marked read. Loaded with the mail.
// What it takes: today's and this week's goal chests (and the chests for all of them), Friday's Al-Kahf chest, earned
// badges, new character pieces, and with a connection the Ranks prizes and finished challenge chests. A friend's gift
// is not in it: it plays its own message, so its letter keeps its Open.
import { ALL_LIGHT, BADGE_LIGHT, WEEK_ALL_LIGHT, lightFor, todayGoals, weekAllId, weekClaimed, weekGoals } from '../data/goals';
import { BADGES } from '../data/badges';
import { badgeClaimed, claimBadge, claimGoal, earnedBadges, goalClaimed, pageReadSince } from '../data/journey';
import { KAHF_LIGHT, KAHF_PAGES, isFriday, surprise } from '../data/friday';
import { earnedPieces, grantPiece } from '../data/wardrobe';
import { useBoost } from '../data/weekGift';
import { account } from '../cloud/auth';
import { goalLabel } from './goalName';
import { badgeName } from '../i18n/badges';
import { t } from '../i18n';
import '../i18n/late'; // the English strings outside the first page
import { mpt } from '../i18n/mePages';
import { rt, type RankKey } from '../i18n/ranks';
import type { Challenge, Prize } from '../together/ranks';

/** One chest in the harvest. `light` 0 = a character piece (`piece`). */
interface Take { id: string; label: string; light: number; piece?: string; local?: () => void }

const kept = (): { prizes?: Prize[]; challenges?: Challenge[] } => {
  // Only this account's kept Ranks answers (another account signed in on this phone has its own).
  try { const c = JSON.parse(localStorage.getItem('rankCache') ?? 'null'); return c?.who && c.who === account()?.id ? c.v ?? {} : {}; } catch { return {}; }
};

/** What is waiting on this device now (the server's prizes and challenge chests as last known). */
function waitingLocal(): Take[] {
  const out: Take[] = [];
  const list = todayGoals(), wk = weekGoals();
  for (const g of list) if (g.done >= g.target && !goalClaimed(g.id)) out.push({ id: g.id, label: goalLabel(g), light: lightFor(g) });
  if (list.length > 1 && list.every((g) => g.done >= g.target) && !goalClaimed('all')) out.push({ id: 'all', label: t('chest.day'), light: ALL_LIGHT });
  if (isFriday() && !goalClaimed('kahf')) {
    const since = new Date(); since.setHours(0, 0, 0, 0);
    if (KAHF_PAGES.every((p) => pageReadSince(p, since.getTime()))) out.push({ id: 'kahf', label: mpt('mp.fri.kahf'), light: KAHF_LIGHT });
  }
  for (const g of wk) if (g.done >= g.target && !weekClaimed(g.id)) out.push({ id: g.id, label: goalLabel(g), light: lightFor(g) });
  if (wk.length > 1 && wk.every((g) => g.done >= g.target) && !weekClaimed(weekAllId())) out.push({ id: weekAllId(), label: t('wkg.chest'), light: WEEK_ALL_LIGHT });
  // Goals take their day's surprise and a Double Light boost as they open, like Me's "Open all".
  for (const c of out) { const id = c.id, n = c.light; c.local = () => claimGoal(id, n); }
  for (const id of Object.keys(earnedBadges())) {
    if (!/^[a-z0-9]+-[0-4]$/.test(id) || badgeClaimed(id)) continue;
    const b = BADGES.find((x) => x.id === id);
    if (!b) continue;
    const n = BADGE_LIGHT[b.tier] ?? 25;
    out.push({ id: `b:${id}`, label: badgeName(b), light: n, local: () => claimBadge(id, n) });
  }
  for (const p of earnedPieces()) {
    const [slot, v] = p.split(':');
    out.push({ id: `fg:${p}`, label: rt(`fb.${slot}.${v}` as RankKey), light: 0, piece: p, local: () => { grantPiece(p); } });
  }
  return out;
}

/** How many chests and how much Light wait (shown on the mail's Claim all). Server prizes count as last known. */
export function waitingSummary(): { n: number; light: number } {
  const loc = waitingLocal();
  const rk = kept();
  const prizes = (rk.prizes ?? []).filter((p) => !p.claimed);
  const chs = (rk.challenges ?? []).filter((c) => c.over && !c.claimed);
  return { n: loc.length + prizes.length + chs.length, light: loc.reduce((a, c) => a + c.light, 0) + prizes.reduce((a, p) => a + (p.light || 0), 0) };
}

/** Opens everything: server chests first (they say their Light), then one harvest moment, then it is all kept.
 *  Returns how many chests were opened, and whether some needed a connection that was not there. */
export async function claimEverything(): Promise<{ n: number; later: boolean }> {
  const loc = waitingLocal();
  for (const c of loc) if (c.light > 0 && !c.id.startsWith('b:')) {
    const id = c.id;
    c.light *= surprise(id) * useBoost();
    const n = c.light;
    c.local = () => claimGoal(id, n);
  }
  const server: Take[] = [];
  let later = false;
  const rk = kept();
  const prizes = (rk.prizes ?? []).filter((p) => !p.claimed);
  const chs = (rk.challenges ?? []).filter((c) => c.over && !c.claimed);
  if (prizes.length || chs.length) {
    const r = await import('../together/ranks');
    const cap = <T,>(p: Promise<T>) => Promise.race([p, new Promise<never>((_, no) => setTimeout(() => no(new Error('slow')), 8000))]);
    const got = await Promise.allSettled([
      ...prizes.map(async (p) => {
        if (!(await cap(r.claimPrize(p)))) return null;
        if (p.piece) grantPiece(p.piece);
        return { id: `pz:${p.week}`, label: rt('rk.trophies'), light: p.light } as Take;
      }),
      ...chs.map(async (c) => {
        const x = await cap(r.claimChallenge(c));
        return x ? ({ id: `cc:${c.id}`, label: c.friend?.name || rt('rk.trophies'), light: x.light } as Take) : null;
      }),
    ]);
    for (const g of got) {
      if (g.status === 'fulfilled' && g.value) server.push(g.value);
      else if (g.status === 'rejected') later = true;
    }
  }
  const all = [...loc, ...server];
  if (!all.length) return { n: 0, later };
  // Kept before the moment plays: closing the app mid-way never loses a chest (owner: nothing earned is ever lost).
  for (const c of loc) c.local?.();
  window.dispatchEvent(new Event('journey-changed'));
  const [{ harvest }, { pieceArt }] = await Promise.all([import('./harvest'), import('./wardrobeCard')]);
  await harvest(all.map((c) => ({ label: c.label, light: c.light, art: c.piece ? pieceArt(c.piece, 40) : undefined })));
  void import('./nudges').then((m) => m.afterGoodMoment());
  return { n: all.length, later };
}
