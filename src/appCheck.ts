// The full-app emulator check (scripts/screen-check.mjs, launch-check.yml mode = screens) opens every moment, sheet and flow
// through these, on a debug build where localStorage `appCheck` = '1' (main.ts loads this file only then). Each one starts
// what a user would see and returns at once; the check takes the picture, then presses back.
/* eslint-disable @typescript-eslint/no-explicit-any */
type Run = () => unknown;

// The app's week runs Saturday to Friday (weekOf() in data/journey.ts), lettered like Me does (Intl, narrow).
const week = () => {
  const d = new Date(), out: { day: string; state: string; label: string }[] = [];
  const fmt = new Intl.DateTimeFormat(document.documentElement.lang || undefined, { weekday: 'narrow' });
  const sat = new Date(d); sat.setDate(d.getDate() - ((d.getDay() + 1) % 7));
  for (let i = 0; i < 7; i++) {
    const x = new Date(sat); x.setDate(sat.getDate() + i);
    const k = Math.round((x.getTime() - d.getTime()) / 864e5);
    out.push({ day: `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`, state: k === 0 ? 'today' : k < 0 ? 'lit' : 'future', label: fmt.format(x) });
  }
  return out;
};
const todayOf = (w: { state: string; day: string }[]) => w.find((x) => x.state === 'today')!.day;
const cel = (m: any) => import('./ui/celebrate').then((c) => void c.celebrate(m));
const badge = (i: number) => import('./data/badges').then((b) => b.BADGES[i % b.BADGES.length]);

export const CHECKS: Record<string, Run> = {
  'moment:lantern': () => cel({ kind: 'lantern', title: 'Pages read', sub: '5 of 5 pages', kicker: 'Goal met' }),
  'moment:star': () => cel({ kind: 'star', title: 'Every goal met', sub: 'Alhamdulillah' }),
  'moment:chest': () => cel({ kind: 'chest', title: 'Your chest', sub: 'Every goal met today', loot: [{ kind: 'light', n: 60 }, { kind: 'freeze' }] }),
  'moment:medal': () => badge(3).then((b) => cel({ kind: 'medal', badge: b })),
  'moment:rosette': () => badge(40).then((b) => cel({ kind: 'rosette', badge: b })),
  'moment:khatm': () => badge(60).then((b) => cel({ kind: 'khatm', badge: b })),
  'moment:flame': () => badge(0).then((b) => cel({ kind: 'flame', badge: b, days: 7 })),
  'moment:hifz': () => cel({ kind: 'hifz', s: 112, step: 2, from: 1, title: 'Al-Ikhlas', sub: 'Gold' }),
  'moment:streak': () => import('./ui/streakMoment').then((m) => void m.streakMoment(8, week() as any, todayOf(week()))),
  'moment:streak7': () => import('./ui/streakMoment').then((m) => void m.streakMoment(7, week() as any, todayOf(week()))),
  'moment:powerup': () => import('./ui/powerUp').then((m) => void m.powerUp(30)),
  'moment:fire7': () => import('./ui/powerUp').then((m) => void m.powerUp(7)),
  'moment:unlock-shop': () => import('./ui/unlock').then((m) => m.playUnlock('shop' as any, () => {}, () => {})),
  'moment:unlock-room': () => import('./ui/unlock').then((m) => m.playUnlock('room' as any, () => {}, () => {})),
  'moment:row5': () => import('./native/moments/rowScene').then((m) => m.playInARow(5)),
  'moment:row10': () => import('./native/moments/rowScene').then((m) => m.playInARow(10)),
  'moment:gift100': () => import('./native/moments/streakGiftScene').then((m) => void m.playStreakGift({ days: 100 })),
  'moment:promise7': () => import('./native/moments/promiseScene').then((m) => void m.playPromise({ kind: 'kept', goal: 7, next: 14 })),
  'moment:promise-end': () => import('./native/moments/promiseScene').then((m) => void m.playPromise({ kind: 'ended', goal: 7 })),
  'moment:row-warm5': () => import('./native/moments/rowScene').then((m) => m.warmInARow(5)),
  'moment:row-warm10': () => import('./native/moments/rowScene').then((m) => m.warmInARow(10)),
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
  'note:plain': () => import('./ui/dom').then((m) => m.toast('Saved. You can find it in your library.')),
  'note:action': () => import('./ui/dom').then((m) => m.toast('Not enough Light for this piece yet.', { action: { label: 'Earn Light', on: () => { location.hash = '#/goals'; } } })),
};
// Each ground move on its own (groundMoves.ts GROUND, in its order), and the same move the other way round (-l).
['twirl', 'backflip', 'boing', 'shakeoff', 'stretch', 'closer', 'drumroll', 'joy', 'wobble', 'trophy'].forEach((name, i) => {
  CHECKS[`moment:act-${name}`] = () => import('./native/moments/actScene').then((m) => m.playAct(i));
  CHECKS[`moment:act-${name}-l`] = () => import('./native/moments/actScene').then((m) => m.playAct(i + 10));
});
// Five in a row, acted pose to pose (actedMoves.ts), and its mirror (-l).
(['', '-l'] as const).forEach((l, v) => {
  CHECKS[`moment:row5-joy${l}`] = () => import('./native/moments/rowScene').then((m) => m.playInARow(5, null, v));
  CHECKS[`moment:row-warm5-joy${l}`] = () => import('./native/moments/rowScene').then((m) => m.warmInARow(5, null, v));
});
// Ten in a row, the mid-air high five (actedMoves.ts hi5): the user on the left, and on the right (-l).
(['', '-l'] as const).forEach((l, v) => {
  CHECKS[`moment:row10-hi5${l}`] = () => import('./native/moments/rowScene').then((m) => m.playInARow(10, null, 100 + v));
  CHECKS[`moment:row-warm10-hi5${l}`] = () => import('./native/moments/rowScene').then((m) => m.warmInARow(10, null, 100 + v));
});
// Five and ten play the hop (Duolingo's rhythm) by default; the one flight from below it replaced, to compare (-arc).
(['', '-l'] as const).forEach((l, v) => {
  CHECKS[`moment:row5-arc${l}`] = () => import('./native/moments/rowScene').then((m) => m.playInARow(5, null, v, 'arc'));
  CHECKS[`moment:row-warm5-arc${l}`] = () => import('./native/moments/rowScene').then((m) => m.warmInARow(5, null, v, 'arc'));
  CHECKS[`moment:row10-arc${l}`] = () => import('./native/moments/rowScene').then((m) => m.playInARow(10, null, 100 + v, 'arc'));
  CHECKS[`moment:row-warm10-arc${l}`] = () => import('./native/moments/rowScene').then((m) => m.warmInARow(10, null, 100 + v, 'arc'));
});
// Each air move of the ten in a row (moveLib.ts AIR, in its order), and the same move the other way round (-l).
['salto', 'pirouette', 'star', 'cartwheel', 'dive', 'clap', 'uppercut', 'oops', 'toss', 'hug'].forEach((name, i) => {
  for (const n of [10] as const) {
    CHECKS[`moment:row${n}-${name}`] = () => import('./native/moments/rowScene').then((m) => m.playInARow(n, null, i));
    CHECKS[`moment:row${n}-${name}-l`] = () => import('./native/moments/rowScene').then((m) => m.playInARow(n, null, i + 10));
    // (got ready the way a lesson gets it ready at 3 or 8 in a row, with this very move)
    CHECKS[`moment:row-warm${n}-${name}`] = () => import('./native/moments/rowScene').then((m) => m.warmInARow(n, null, i));
    CHECKS[`moment:row-warm${n}-${name}-l`] = () => import('./native/moments/rowScene').then((m) => m.warmInARow(n, null, i + 10));
  }
});

// —— The sweep's hands (scripts/sweep.mjs): what is on the phone's kit screens, found by its words and tapped the way the
// phone's own tap event does (nativeUi.ts `kitSeen`). ——
type KN = { tap?: string; label?: string; s?: string; kids?: (KN | null)[]; edge?: unknown };
const textOf = (n: KN | null | undefined, d = 0): string => (!n || d > 40 ? '' : [n.label ?? '', n.s ?? '', ...(n.kids ?? []).map((c) => textOf(c, d + 1))].join(' '));
function find(n: KN | null | undefined, ok: (n: KN) => boolean, d = 0): string | undefined {
  if (!n || d > 40) return undefined;
  for (const c of n.kids ?? []) { const f = find(c, ok, d + 1); if (f) return f; } // the smallest tappable box that matches
  return n.tap && ok(n) ? n.tap : undefined;
}
const seenNow = () => import('./native/nativeUi').then((m) => m.kitSeen);
async function onScreen() {
  const k = await seenNow();
  return [...k.trees.entries()].filter(([, v]) => !v.off).sort((a, b) => b[1].at - a[1].at);
}
async function tapWhere(ok: (n: KN) => boolean, parts = ['dock', 'top', 'body']): Promise<string> {
  const k = await seenNow();
  for (const [sid, v] of await onScreen()) for (const part of parts) {
    const id = find(v.o[part] as KN, ok);
    if (id) { for (const f of k.taps) f({ sid, tap: id, a: id, y: 0 }); return `${sid}:${id}`; }
  }
  return '';
}
export const kitHands = {
  /** taps the smallest button whose words (label or text) match, on the newest screen first */
  tap: (pattern: string) => { const re = new RegExp(pattern, 'i'); return tapWhere((n) => re.test(textOf(n))); },
  /** taps the screen's main chunky button (one with a bottom edge), the dock first */
  primary: () => tapWhere((n) => !!n.edge && textOf(n).trim().length > 0, ['dock', 'body']),
  /** the words on screen, newest screen first (to check what a screen or note says) */
  texts: async () => (await onScreen()).map(([sid, v]) => `${sid}: ${['top', 'body', 'dock'].map((p) => textOf(v.o[p] as KN)).join(' ').replace(/\s+/g, ' ').trim().slice(0, 600)}`),
  /** a character to wear (the default one) with the Cheerful personality, so its moves show */
  figure: () => import('./ui/figure').then((m) => { localStorage.setItem('rankFigure', m.encode(m.DEFAULT)); localStorage.setItem('figPersona', 'cheerful'); }),
};

export function installAppCheck() {
  (globalThis as { __check?: unknown }).__check = {
    names: Object.keys(CHECKS),
    kit: kitHands,
    run: (name: string) => { try { void Promise.resolve(CHECKS[name]?.()).catch((e) => console.error('check', name, e)); return 1; } catch (e) { console.error('check', name, e); return 0; } },
  };
}
