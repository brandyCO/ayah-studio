// Seven days of gifts (owner request 2026-11-24, "a 7 days of a week popup where each day gives something, like many
// of the 4X games"): seven tiles, days 1–6 in two rows and day 7 a wide tile with the biggest chest. Taken tiles carry
// a gold stamp, today's glows with Claim, the rest wait with their prize shown (never random). It pops up when the app
// opens until today's gift is taken, Me has a small card, Settings and the onboarding show it. Claiming plays the chest
// moment with exactly what the tile showed, then the calendar comes back with the stamp landing; a gift that opens the
// shop, the room or the wardrobe plays that unlock moment after it. Data: src/data/weekGift.ts.
import { flare } from './flare';
import { hasPlugin } from '../native';
import './weekGifts.css';
import { claimGift, giftId, giftsOn, giftView, jumuahPiece, lanternsLit, lanternsNeed, type Prize } from '../data/weekGift';
import { daysOpened, markRevealed, type Reveal } from '../data/reveal';
import { firstSyncPending, onSyncStatus, syncNow } from '../cloud/sync';
import { account } from '../cloud/auth';
import { whenQuiet, whenStill } from '../quiet';
import { fe } from '../i18n/front';
import { locale } from '../i18n';
import '../i18n/late'; // the English strings outside the first page
import { rt } from '../i18n/ranks';
import { chestArt, chestTier } from './chest';
import { h, haptic, toast, toastShowing } from './dom';
import { freezeArt } from './flat';
import { icon } from './icons';
import { popIn, reduced, rise, squash, stagger } from './juice';
import { avatar, lookName } from './rankAvatars';
import { actor, myFigureCode } from './actor';
import { tileArt } from './roomShop';
import { pieceArt } from './wardrobeCard';

const NS = 'http://www.w3.org/2000/svg';
/** A small paper lantern, lit (warm glow and flame) or waiting (grey). Friday's six, and the lamp refill's picture. */
function lantern(lit: boolean, size = 18): SVGSVGElement {
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', '0 0 24 30');
  s.setAttribute('width', String(size));
  s.setAttribute('height', String(Math.round(size * 1.25)));
  s.setAttribute('aria-hidden', 'true');
  const [b, sh, w] = lit ? ['#ffcf55', '#d39a26', '#fff3c2'] : ['#b9b2cc', '#8e86a6', '#ddd8ea'];
  s.innerHTML = `${lit ? '<circle cx="12" cy="16" r="11" fill="#ffd27a" opacity=".45"/>' : ''}`
    + `<path d="M8 6.5h8l-1.2 3H9.2z" fill="${sh}"/><path d="M10.6 3.2h2.8v3.3h-2.8z" fill="${sh}"/>`
    + `<path d="M7.6 9.5h8.8c.9 0 1.4.5 1.4 1.4v9.6c0 1.3-1 2.3-2.3 2.3H8.5c-1.3 0-2.3-1-2.3-2.3v-9.6c0-.9.5-1.4 1.4-1.4z" fill="${b}"/>`
    + `<path d="M8.8 11.4h6.4v8.8c0 .6-.4 1-1 1h-4.4c-.6 0-1-.4-1-1z" fill="${w}"/>`
    + (lit ? '<path d="M12 12.6c1.6 1.8 2.3 3.2 2.3 4.6a2.3 2.3 0 0 1-4.6 0c0-1.4.7-2.8 2.3-4.6z" fill="#ff8a2e"/><path d="M12 15.6c.7.8 1 1.4 1 2a1 1 0 0 1-2 0c0-.6.3-1.2 1-2z" fill="#ffe27a"/>' : '')
    + `<path d="M6.6 22.8h10.8l1 2.4H5.6z" fill="${sh}"/>`;
  return s;
}
const frameNo = (id: string) => +id.split(':')[1];
export const frameArtEl = (id: string, size: number) => avatar(0, 0, size, frameNo(id), myFigureCode());
export const frameLabel = (id: string) => lookName('frame', frameNo(id), document.documentElement.lang === 'ar') ?? fe('wg.frame');

/** A chest at rest as one picture (Marwan 2026-11-24: the calendar lagged opening on a slow phone): its still layers
 *  (shadow, box, lid) joined into one SVG image, made once per tier and theme, instead of ~6 stacked SVGs a tile
 *  the phone has to lay out and paint. The moving parts (aura, open mouth, glints) and what shows only when it is
 *  open (the heap of coins, the lid's inside) are left out; the moving parts show only
 *  when a chest is ready to open, which the calendar never shows. */
const stills = new Map<string, string>();
function stillChest(tier: ReturnType<typeof chestTier>): HTMLElement {
  const key = `${tier}|${getComputedStyle(document.documentElement).getPropertyValue('--rw-n3')}`;
  let src = stills.get(key);
  if (!src) {
    const art = chestArt(tier);
    art.querySelectorAll('.ck-aura, .ck-mouth, .ck-glints, .ck-heap, .ck-in').forEach((x) => x.remove());
    const inner = [...art.querySelectorAll('svg')].map((sv) => sv.innerHTML).join('');
    src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 76" overflow="visible">${inner}</svg>`)}`;
    stills.set(key, src);
  }
  return h('img', { class: 'gw-chest', src, alt: '', draggable: 'false', decoding: 'async' });
}

/** The prize's picture: a chest sized by its Light, or the piece itself. */
export function prizeArt(p: Prize, big = false, small = false): HTMLElement {
  const box = h('span', { class: 'gw-art', 'aria-hidden': 'true' });
  if (p.room) box.innerHTML = tileArt('plant', p.room);
  else if (p.piece) box.append(pieceArt(p.piece, big ? (small ? 60 : 72) : small ? 40 : 50));
  else if (p.freeze) box.append(freezeArt());
  else if (p.lamps) box.append(h('span', { class: 'gw-lamps' }, lantern(true, 22), lantern(true, 30), lantern(true, 22)));
  else if (p.boost) box.append(h('span', { class: 'gw-x2' }, '×2'));
  else if (p.jumuah) box.append(h('span', { class: 'gw-jm' }, stillChest(4), h('span', { class: 'gw-jm-piece' }, frameArtEl(jumuahPiece(), 54))));
  else box.append(stillChest(chestTier(p.light ?? 0)));
  return box;
}
export function prizeLabel(p: Prize): string {
  if (p.room) return rt(`rs.i.${p.room}` as 'rs.i.palm');
  if (p.piece) return rt(`fb.${p.piece.replace(':', '.')}` as 'fb.hold.5');
  if (p.freeze) return fe('wg.freeze');
  if (p.lamps) return fe('wg.lamps');
  if (p.boost) return fe('wg.boost', { n: p.boost });
  return fe('wg.light', { n: p.light ?? 0 });
}
/** Friday's tile: the week's piece and a freeze, and the six lanterns the days before it light. */
function fridayExtras(state: string): HTMLElement {
  const lit = lanternsLit(), need = lanternsNeed();
  const row = h('span', { class: 'gw-six' }, ...Array.from({ length: 6 }, (_, i) => {
    const off = i < 6 - need; // days before the calendar began this week: not asked for
    return h('i', { class: off ? 'off' : i - (6 - need) < lit ? 'lit' : '' }, lantern(!off && i - (6 - need) < lit, 16));
  }));
  const full = need > 0 && lit >= need;
  return h('span', { class: `gw-fri${full ? ' full' : ''}` },
    h('small', { class: 'gw-plus' }, `+ ${frameLabel(jumuahPiece())} · ${fe('wg.freeze')}`),
    state === 'got' ? '' : row,
    state === 'got' ? '' : h('small', { class: 'gw-six-t' }, full ? fe('wg.sixDone') : fe('wg.sixLeft', { n: Math.max(0, need - lit) })));
}

/** "Today" in the interface language (Intl, no new string). */
export function todayWord(): string {
  const w = new Intl.RelativeTimeFormat(locale(), { numeric: 'auto' }).format(0, 'day');
  return w.charAt(0).toLocaleUpperCase(locale()) + w.slice(1);
}
/** The tile's name: "Day 3" in the first week, the weekday after it (Friday called Jumu'ah). */
export function dayName(first: boolean, i: number): string {
  if (first) return fe('wg.day', { n: i + 1 });
  if (i === 6) return fe('wg.friday');
  const d = new Date(2026, 10, 21 + i); // 21 Nov 2026 was a Saturday
  return new Intl.DateTimeFormat(locale(), { weekday: 'long' }).format(d);
}

/** The grid (the sheet, Me's card and the onboarding use it). `stamp`: the tile whose stamp lands now. */
export function giftGrid(opt: { onClaim?: (tile: HTMLElement) => void; stamp?: number; small?: boolean } = {}): HTMLElement {
  const v = giftView();
  const tiles = v.prizes.map((p, i) => {
    const state = v.states[i];
    const today = state === 'today';
    const last = i === 6;
    const extras = p.frame && last ? h('span', { class: 'gw-extra' }, frameArtEl(p.frame, 34), h('small', {}, `+ ${fe('wg.frame')}`))
      : p.jumuah ? fridayExtras(state) : '';
    const t = h(today && opt.onClaim ? 'button' : 'div', { class: `gw-tile s-${state}${last ? ' d7' : ''}${!v.first && last ? ' jumua' : ''}` },
      h('small', { class: 'gw-day' }, dayName(v.first, i)),
      prizeArt(p, last, opt.small),
      h('b', { class: 'gw-name' }, prizeLabel(p)),
      extras,
      p.opens ? h('span', { class: 'gw-opens' }, fe(`wg.opens.${p.opens}`)) : '',
      // Without a claim handler today's tile is only marked; never a Claim button that does nothing.
      today ? (opt.onClaim ? h('span', { class: 'gw-claim' }, fe('wg.claim')) : h('span', { class: 'gw-today' }, todayWord())) : '',
      state === 'missed' ? h('span', { class: 'gw-missed' }, fe('wg.missed')) : '',
      state === 'got' ? h('span', { class: `gw-stamp${opt.stamp === i ? ' land' : ''}` }, icon('check', 20)) : '');
    if (today && opt.onClaim) t.addEventListener('click', () => opt.onClaim!(t));
    return t;
  });
  return h('div', { class: `gw-grid${opt.small ? ' small' : ''}` }, ...tiles);
}

function lootOf(p: Prize, got: { light: number; piece: string | null; full: boolean }): import('./celebrate').Loot[] {
  const loot: import('./celebrate').Loot[] = [];
  if (got.light) loot.push({ kind: 'light', n: got.light });
  if (p.freeze || got.full) loot.push({ kind: 'freeze' });
  if (p.room || p.piece) loot.push({ kind: 'item', art: prizeArt(p), label: prizeLabel(p) });
  if (p.lamps) loot.push({ kind: 'item', art: h('span', { class: 'gw-lamps' }, lantern(true, 22), lantern(true, 30), lantern(true, 22)), label: fe('wg.lamps') });
  if (p.boost) loot.push({ kind: 'item', art: h('span', { class: 'cel-x2' }, '×2'), label: fe('wg.boost', { n: p.boost }), rare: true });
  if (p.frame) loot.push({ kind: 'item', art: frameArtEl(p.frame, 56), label: frameLabel(p.frame), rare: true });
  if (got.piece) loot.push({ kind: 'item', art: frameArtEl(got.piece, 60), label: frameLabel(got.piece), rare: true });
  return loot;
}

export function openUnlock(k: Reveal) {
  const done = () => markRevealed(k);
  const go = () => {
    done();
    if (k === 'shop') void import('./shop').then((m) => m.openShop());
    else if (k === 'room') location.hash = '#/me/room';
    else void import('./figureBuilder').then((b) => {
      let code: string | null = null;
      try { code = localStorage.getItem('rankFigure') || null; } catch { /* ignore */ }
      b.openBuilder({ figure: code, wins: 0 }, () => undefined, 'wardrobe');
    });
  };
  const played = (): string[] => { try { return JSON.parse(localStorage.getItem('unlockPlayed') ?? '[]') as string[]; } catch { return []; } };
  if (played().includes(k)) return;
  // Never straight after the chest that opened it (owner 2026-12-22: no two full-screen moments in a row): once the screen
  // under it has been seen, untouched, a moment; meanwhile its part is already open.
  void import('../quiet').then((q) => q.whenStill(1600, 120_000)).then((ok) => {
    if (!ok || played().includes(k)) return;
    try { localStorage.setItem('unlockPlayed', JSON.stringify([...played(), k])); } catch { /* storage blocked */ }
    void import('./unlock').then((m) => m.playUnlock(k, go, done));
  });
}

/** The calendar sheet. `stamp`: the day just claimed (its stamp lands); `after`: run when it closes. */
let taking = false;
/** Takes today's tile and plays its chest (the calendar sheet and the onboarding's preview). `before` runs just before
 *  the chest moment (the sheet closes). 'taken' = this account already took it on another phone. */
export async function claimToday(tile: HTMLElement, before?: () => void): Promise<ReturnType<typeof claimGift> | 'taken'> {
  // Signed in, the tile is taken on the account first (src/together/weekGiftAccount.ts): a day this account took on
  // another phone or before a reinstall is refused there and shows as taken here, without crediting it again.
  const g = giftId();
  if (!g || taking) return null;
  taking = true;
  try {
    const acc = await import('../together/weekGiftAccount');
    if (await acc.takeOnAccount(g.id, g.day) === 'taken') { toast(fe('wg.taken')); return 'taken'; }
  } catch (e) {
    toast(fe(e && typeof e === 'object' && 'offline' in e ? 'wg.offline' : 'wg.failed'));
    return null;
  } finally { taking = false; }
  const got = claimGift();
  if (!got) return null;
  haptic(14);
  squash(tile);
  const { celebrate } = await import('./celebrate');
  before?.();
  const last = got.day === 7;
  await celebrate({ kind: 'chest', title: dayName(got.first, got.day - 1), sub: fe(last ? (got.first ? 'wg.lastSub' : got.full ? 'wg.fridaySub' : 'wg.fridayPart') : 'wg.chestSub'),
    kicker: fe('wg.title'), loot: lootOf(got.prize, got) }, null, got.light);
  return got;
}

export function openWeekGifts(stamp?: number, after?: () => void) {
  if (document.querySelector('dialog.gw')) return;
  markPopped();
  if (!giftsOn(daysOpened(), firstSyncPending())) { void syncNow(); return; }
  // On the phone the calendar is a sheet of the kit, built from the same data (docs/native.md: no page behind).
  if (hasPlugin('NativeUi')) { void import('../native/screens/weekGifts').then((m) => m.openWeekGiftsNative(stamp, after)); return; }
  const v = giftView();
  const close = () => { haptic(8); d.close(); };
  const claim = async (tile: HTMLElement) => {
    const got = await claimToday(tile, () => d.close());
    if (got === 'taken') { d.close(); openWeekGifts(); return; }
    if (!got) return;
    openWeekGifts(got.day - 1, got.prize.opens ? () => openUnlock(got.prize.opens!) : undefined);
  };
  const grid = giftGrid({ onClaim: (t) => void claim(t), stamp });
  // The user's own character hands the gifts over: a wave as the sheet opens, a cheer as a stamp lands.
  const who = actor('gw-actor');
  const btn = v.ready
    ? h('button', { class: 'primary brand-btn gw-go', onclick: () => { const t = grid.querySelector<HTMLElement>('.s-today'); if (t) void claim(t); } }, fe('wg.claimToday'))
    : h('button', { class: 'primary brand-btn gw-go', onclick: close }, fe('wg.tomorrow'));
  const d = h('dialog', { class: 'gw', 'aria-label': fe('wg.title') },
    h('div', { class: 'gw-card' },
      h('button', { class: 'icon-btn gw-x', 'aria-label': fe('co.close'), onclick: close }, icon('close', 22)),
      h('header', { class: 'gw-head' },
        h('span', { class: 'gw-ribbon' }, fe(v.first ? 'co.title' : 'wg.thisWeek')),
        h('h2', {}, fe('wg.title')),
        h('p', {}, fe(v.first ? 'wg.sub' : 'wg.subWeek'))),
      grid,
      h('footer', { class: 'gw-foot' }, who?.el ?? '', btn))) as HTMLDialogElement;
  d.addEventListener('close', () => { d.remove(); after?.(); });
  d.addEventListener('click', (e) => { if (e.target === d) close(); });
  window.addEventListener('hashchange', () => d.open && d.close(), { once: true });
  document.body.append(d);
  d.showModal();
  if (!reduced()) {
    // Slow phones (Marwan 2026-11-24): the sheet is laid out, painted and its pictures decoded while still
    // invisible, and only then pops in, so the pop and the tiles' rise are pure compositor moves.
    const card = d.querySelector<HTMLElement>('.gw-card')!;
    card.style.opacity = '0';
    const tiles = [...grid.children] as HTMLElement[];
    const pics = [...d.querySelectorAll('img')].map((im) => im.decode().catch(() => undefined));
    const ready = Promise.race([Promise.all(pics), new Promise((r) => setTimeout(r, 450))]);
    const frame = () => new Promise((r) => requestAnimationFrame(() => r(undefined)));
    void ready.then(frame).then(frame).then(() => {
      if (!d.open) return;
      card.style.opacity = '';
      popIn(card);
      stagger(tiles, (el, delay) => rise(el, 14, { delay, feel: 'bouncy' }), 45, 120);
    });
  }
  // While today's gift waits for its Claim, the chest moment's code and sounds get ready in an idle moment after the
  // sheet has popped in (Marwan 2026-11-30, a slow phone: Claim used to wait for them to load and start first).
  if (v.ready) {
    const idle = (f: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(f, { timeout: 2500 }) : setTimeout(f, 200));
    setTimeout(() => idle(() => { if (!d.open) return; void import('./celebrate'); void import('./sfx').then((m) => m.warmSounds()); }), 900);
  }
  if (who && !reduced()) setTimeout(() => { if (!d.open) return; if (stamp) who.cheer(1600); else who.wave(1400); }, stamp ? 480 : 700);
  if (stamp) void import('./sfx').then((m) => setTimeout(() => { m.sfx.pop?.(); const tile = grid.children[stamp] as HTMLElement | undefined; if (tile) flare(tile, stamp === 6 ? 3 : 1, { size: tile.clientWidth * 2.2, hold: 1400 }); }, 420));
}

/** Me's card: the seven tiles as dots, today's waiting or the next one coming. */
export function weekGiftCard(): HTMLElement | '' {
  if (!giftsOn(daysOpened(), firstSyncPending())) return '';
  const v = giftView();
  const dots = v.states.map((st) => h('i', { class: st }));
  const next = v.states.findIndex((st) => st === 'later');
  const show = v.ready ? v.at : next >= 0 ? next : 6;
  return h('button', { class: `me-card gw-card-me${v.ready ? ' ready' : ''}`, onclick: () => openWeekGifts() },
    h('span', { class: 'gw-me-art' }, prizeArt(v.prizes[show])),
    h('span', { class: 'gw-me-txt' },
      h('small', {}, fe('wg.title')),
      h('b', {}, v.ready ? fe('wg.waiting') : fe('wg.next', { day: dayName(v.first, show) })),
      h('span', { class: 'gw-dots', 'aria-hidden': 'true' }, ...dots)),
    v.ready ? h('span', { class: 'gw-claim' }, fe('wg.claim')) : icon('right', 18));
}

// True once this launch's sync has finished a round (Marwan 2026-12-02: "he don't get the popup until syncing"). An
// error, no connection or a sync still running after a minute gives false: no popup this time, it is tried again when
// the app comes back (rewards.ts), never shown on a phone that has not caught up with the account.
function afterSync(): Promise<boolean> {
  if (!account()) return Promise.resolve(false);
  return new Promise((res) => {
    let stop: (() => void) | null = null, over = false;
    const done = (ok: boolean) => { if (over) return; over = true; clearTimeout(t); queueMicrotask(() => stop?.()); res(ok); };
    const t = setTimeout(() => done(false), 60e3);
    stop = onSyncStatus((st) => { if (st.state === 'ok') done(true); else if (st.state === 'error' || st.state === 'offline') done(false); });
  });
}

/** When the app opens (and on each return, once a day at most per launch): the calendar, while today's gift waits.
 *  Never in the app's first seconds (Marwan 2026-11-30): signed in it waits until this launch's sync has finished
 *  and the account's calendar has been read (another phone may have taken today's tile), then for a quiet moment. */
const guideOwed = () => { try { return localStorage.getItem('guidePending') === '1'; } catch { return false; } };
// The day the calendar was last on screen, kept on the phone (and the account): it pops up by itself at most once a
// day, across launches too (Marwan 2026-12-05: seen once after the sync, then it came again).
const dayKey = () => new Date().toDateString();
const popped = () => { try { return localStorage.getItem('weekGiftPopped') === dayKey(); } catch { return false; } };
function markPopped() { try { localStorage.setItem('weekGiftPopped', dayKey()); } catch { /* private mode */ } }
let shownDay = '';
let waiting = false, waitingAt = 0;
const nativeOpen = () => import('../native/screens/weekGifts').then((m) => m.weekGiftsShowing()).catch(() => false);
export function maybeWeekGifts() {
  // Only once signed in (owner 2026-12-01): a guest finishes onboarding and the tour first, then signs in. Never while
  // the guided tour after onboarding is still owed (owner 2026-12-02: onboarding first, then the guide, then popups,
  // which gives the phone that time to download; guide.ts asks again when it ends).
  if (waiting || !account() || guideOwed()) return;
  const day = new Date().toDateString();
  if (shownDay === day || popped()) return;
  waiting = true; waitingAt = performance.now();
  void afterSync().then(async (synced) => {
    if (!synced) { waiting = false; return; }
    if (account() && !(await import('../together/weekGiftAccount').then((m) => m.pullAccountGifts()))) { waiting = false; return; }
    waiting = false;
    if (guideOwed() || !giftsOn(daysOpened(), firstSyncPending()) || !giftView().ready || shownDay === day || popped()) return;
    shownDay = day;
    // Its pictures are drawn ahead, one at a time in the wait below, so the pop-up opens with nothing left to draw
    // (Marwan 2026-12-07: it still lagged a little; drawn on opening they took the page while it faded in).
    if (hasPlugin('NativeUi')) setTimeout(() => whenQuiet(() => { void import('../native/screens/weekGifts').then((m) => m.warmWeekGifts()); }, 800, 4000), Math.max(0, 5000 - performance.now()));
    // Never while the app is still starting (Marwan 2026-12-02: "immediately after I opened the app … laggy popup"):
    // not before 9 s after the page loaded, so the first page, its neighbours and the start-up work are done.
    setTimeout(offer, Math.max(0, 9000 - performance.now()));
  });
}

const BUSY = 'dialog[open], .cel, .ul, .gd, .rw, body[data-popup]';
const busyRoute = () => /^#\/(reel|kids|class|cj|t\/)/.test(location.hash);
/** Opens today's calendar at the first still moment (src/quiet.ts whenStill: the screen left alone 3.5 s, never over a
 *  page being turned, a sheet, a moment or a toast). Until then it keeps trying while the app is on screen (QA gate
 *  2026-12-07: given up after one wait, it never came while the Ramadan teaser was open); hidden, the return offers it. */
function offer() {
  void whenStill().then(async (still) => {
    const day = new Date().toDateString();
    if (shownDay !== day || popped() || !giftView().ready || document.hidden) { if (!popped()) shownDay = ''; return; }
    const free = still && !busyRoute() && !toastShowing() && !document.querySelector(BUSY) && !(hasPlugin('NativeUi') && await nativeOpen());
    if (free && !popped()) { openWeekGifts(); return; }
    setTimeout(offer, busyRoute() ? 15_000 : 4000);
  });
}

/** True while today's calendar is on its way (being decided, or waiting for a still moment): other app-open pop-ups,
 *  the Ramadan teaser first, wait behind it (Marwan 2026-12-02: onboarding, then the guide, then the gift pop-ups). */
export function weekGiftsPending(): boolean {
  if (!account() || popped()) return false;
  // A sync or account read that never answers holds nothing behind it for long.
  return (waiting && performance.now() - waitingAt < 90_000) || shownDay === new Date().toDateString();
}

