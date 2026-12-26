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
  // the everyday moments' files for this look (native/momentFiles.ts): made now, their path (or 'none') left for the check
  'make:day7': () => import('./native/momentFiles').then((m) => m.warmMoment('day7orig')).then((p) => { (globalThis as any).__mf7 = p ?? 'none'; }),
  'make:complete': () => import('./native/momentFiles').then((m) => m.warmMoment('complete4')).then((p) => { (globalThis as any).__mfc = p ?? 'none'; }),
  'ahead:day7': () => import('./native/momentFiles').then((m) => m.day7Ahead()),
  'suit:stat': () => import('./native/momentFiles').then((m) => m.momentStat()).then((s) => { (globalThis as any).__mfs = JSON.stringify(s); }),
  'suit:known': () => import('./native/momentFiles').then((m) => { (globalThis as any).__mfk = JSON.stringify({ complete: m.momentFile('complete4'), day7: m.momentFile('day7orig'), loads: m.loads }); }),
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
  'note:plain': () => import('./ui/dom').then((m) => m.toast('Saved. You can find it in your library.')),
  'note:action': () => import('./ui/dom').then((m) => m.toast('Not enough Light for this piece yet.', { action: { label: 'Earn Light', on: () => { location.hash = '#/goals'; } } })),
  'dl:fajr-locked': () => Promise.all([import('./native/screens/dialogs'), import('./i18n')]).then(([d, i]) => d.openFajrChestNative({ state: 'locked', light: 30, title: i.t('fc.foundTitle'), body: i.t('fc.foundBody', { fajr: '05:12', dhuhr: '12:05' }), yes: i.t('fc.remind'), no: i.t('fc.later'), onYes() {} })),
  'dl:fajr-ready': () => Promise.all([import('./native/screens/dialogs'), import('./i18n')]).then(([d, i]) => d.openFajrChestNative({ state: 'ready', light: 30, title: i.t('fc.readyTitle'), body: i.t('fc.readyBody', { dhuhr: '12:05' }), yes: i.t('fc.open'), no: i.t('fc.later'), onYes() {} })),
  'dl:widget-offer': () => Promise.all([import('./native/screens/dialogs'), import('./i18n')]).then(([d, i]) => d.openWidgetOfferNative({ title: i.t('nudge.wgTitle'), body: i.t('nudge.wgBody'), yes: i.t('nudge.wgAdd'), no: i.t('nudge.notNow'), onYes() {} })),
  'dl:badge-sheet': () => Promise.all([import('./native/screens/dialogs'), import('./i18n'), import('./i18n/badges'), import('./i18n/daily'), badge(2)]).then(([d, i, bn, dy, b]) => d.openBadgeNative({ def: b, tier: b.tier, icon: b.icon, name: bn.badgeName(b), goal: bn.badgeGoal(b), when: i.t('bd.earned', { date: '24 Dec 2026' }), share: dy.dyt('dy.share'), close: i.t('common.close'), onShare() {} })),
  'dl:badge-card': () => badge(2).then((b) => import('./ui/badgeShare').then((m) => m.badgeCanvas(b, '2026-12-24'))).then((c) => { const im = new Image(); im.src = c.toDataURL('image/jpeg', 0.8); im.style.cssText = 'position:fixed;inset:0;margin:auto;width:86vw;z-index:9999'; im.onclick = () => im.remove(); document.body.append(im); }),
  'dl:first-friend': () => import('./ui/figure').then((f) => dispatchEvent(new CustomEvent('friend-made', { detail: { pid: 'qa', name: 'Aisha', figure: f.encode({ ...f.DEFAULT, body: 1, head: 4, headC: 3 }), first: true } }))),
};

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
  // The Duolingo checklist's sheets (onboarding / notifications thread, 24 Dec), opened as they show to a user.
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
