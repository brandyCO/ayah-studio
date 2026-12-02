// The full-app emulator check (scripts/screen-check.mjs, launch-check.yml mode = screens) opens every moment, sheet and flow
// through these, on a debug build where localStorage `appCheck` = '1' (main.ts loads this file only then). Each one starts
// what a user would see and returns at once; the check takes the picture, then presses back.
/* eslint-disable @typescript-eslint/no-explicit-any */
type Run = () => unknown;

const week = () => {
  const d = new Date(), out: { day: string; state: string; label: string }[] = [];
  for (let i = -6; i <= 0; i++) { const x = new Date(d); x.setDate(d.getDate() + i); out.push({ day: x.toISOString().slice(0, 10), state: i === 0 ? 'today' : 'lit', label: 'SSMTWTF'[x.getDay()] }); }
  return out;
};
const cel = (m: any) => import('./ui/celebrate').then((c) => void c.celebrate(m));
const badge = (i: number) => import('./data/badges').then((b) => b.BADGES[i % b.BADGES.length]);

export const CHECKS: Record<string, Run> = {
  'moment:lantern': () => cel({ kind: 'lantern', title: 'Pages read', sub: '5 of 5 pages', kicker: 'Goal met' }),
  'moment:star': () => cel({ kind: 'star', title: 'Every goal met', sub: 'Alhamdulillah' }),
  'moment:chest': () => cel({ kind: 'chest', title: 'Your chest', sub: 'Tap to open', loot: [{ kind: 'light', n: 60 }, { kind: 'freeze' }] }),
  'moment:medal': () => badge(3).then((b) => cel({ kind: 'medal', badge: b })),
  'moment:rosette': () => badge(40).then((b) => cel({ kind: 'rosette', badge: b })),
  'moment:khatm': () => badge(60).then((b) => cel({ kind: 'khatm', badge: b })),
  'moment:flame': () => badge(0).then((b) => cel({ kind: 'flame', badge: b, days: 7 })),
  'moment:hifz': () => cel({ kind: 'hifz', s: 112, step: 2, from: 1, title: 'Al-Ikhlas', sub: 'Gold' }),
  'moment:streak': () => import('./ui/streakMoment').then((m) => void m.streakMoment(8, week() as any, week()[6].day)),
  'moment:powerup': () => import('./ui/powerUp').then((m) => void m.powerUp(30)),
  'moment:unlock-shop': () => import('./ui/unlock').then((m) => m.playUnlock('shop' as any, () => {}, () => {})),
  'moment:unlock-room': () => import('./ui/unlock').then((m) => m.playUnlock('room' as any, () => {}, () => {})),
  'sheet:week-gifts': () => import('./ui/weekGifts').then((m) => m.openWeekGifts()),
  'sheet:shop': () => import('./ui/shop').then((m) => m.openShop()),
  'sheet:tasbih': () => import('./ui/tasbih').then((m) => m.openTasbih()),
  'sheet:feedback': () => import('./ui/feedback').then((m) => m.openFeedback()),
  'sheet:report': () => import('./ui/report').then((m) => m.openReport()),
  'sheet:lamp-wall': () => import('./ui/lampWall').then((m) => m.openLampWall()),
  'sheet:duel': () => import('./ui/challenges').then((m) => m.openDuel()),
  'sheet:create': () => import('./ui/tabs').then((m) => m.openCreate()),
  'flow:onboarding': () => import('./ui/onboard').then((m) => m.openOnboarding(true)),
  'flow:guide': () => import('./ui/guide').then((m) => m.startGuide(true)),
  'flow:first-screen': () => import('./ui/firstScreen').then((m) => m.openFirstScreen(() => {})),
};

export function installAppCheck() {
  (globalThis as { __check?: unknown }).__check = {
    names: Object.keys(CHECKS),
    run: (name: string) => { try { void Promise.resolve(CHECKS[name]?.()).catch((e) => console.error('check', name, e)); return 1; } catch (e) { console.error('check', name, e); return 0; } },
  };
}
