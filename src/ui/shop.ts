// The Light shop (owner request 2026-11-12, "a shop-like feeling … every single item, seasonal items that are not
// buyable at the moment"): one full-screen shop, opened from every Light chip and from Ranks. A lantern-lit stall on
// top with the Light to spend and the character at the counter; this week's prizes and the next season up front;
// then every piece the app has, by kind — power-ups, character parts, room pieces, avatars and frames (all for
// Light), and what can only be won (streaks, Ranks weeks, badges, seasons, app icons), locked with how and when
// it comes back. Tap a piece: a card with it large, and Get / Wear / Put in my room / Use. Never money, nothing random.
import { yearsWithApp } from '../data/years';
import { howText } from './howText';
import { coverWhileOpen } from './coverPage';
import { nativeScreen, screenOn } from '../native/screenNative';
import { flattenSvg, svgPictureFromMarkup } from './svgPicture';
import './shop.css';
import { icon } from './icons';
import { sht, type ShopKey } from '../i18n/shop';
import { nwt } from '../i18n/news';
import { rt, type RankKey } from '../i18n/ranks';
import { bt, type BadgeKey } from '../i18n/badges';
import { lang, t, timeLeft, tr as tr2 } from '../i18n';
import '../i18n/late'; // the English strings outside the first page
import { h, haptic, toast } from './dom';
import { sfx } from './sfx';
import { reduced, popIn, squash, tick } from './juice';
import { star } from './lightChip';
import { freezeArt } from './flat';
import { avatar, lookName } from './rankAvatars';
import { PREMIUM } from './deco/frames';
import { FX, effectLayer } from './deco/effects';
import { DEFAULT, PIECES, bustMarkup, PRICE, PRIZE, WARDROBE, encode, figureSvg, options, parse, weekPiece, wearing, type Fig, type How, type Slot as FigSlot } from './figure';
import { ROOM_ITEMS, buyRoom, ownsRoom, roomLook, setRoomLook, type RoomItem } from '../data/roomItems';
import { tileArt } from './roomShop';
import { backSvg, specialNow } from './room';
import { APP_ICONS, levelNeed, pickedIcon, tierRarity, unlockedIcons, type AppIconId } from './appIcons';
import { lampNext, lampOf } from '../data/shop';
import { lwt } from '../i18n/lampWall';
import { ITEMS, FREEZE_MAX, FREEZE_PRICE, bankedFreezes, buy, buyFreeze, limitedIn, limitedNow, owns, weekPrize, weeksUntil, won, type Item, type Wins } from '../data/shop';
import { shopAdd, shopHas, wallet } from '../data/garden';
import { jumuahIn } from '../data/weekGift';
import { fe } from '../i18n/front';
import { badgeFor, ownsPiece, hijri, seasonNow, streakNeed } from '../data/wardrobe';
import { BADGES } from '../data/badges';
import { lightOn, stats, streak } from '../data/journey';
import { dayKey } from '../data/readLog';
import { rankWeek, weekEndAt } from '../data/rankDay';
import { actor, myFigureCode } from './actor';
import type { Status } from '../together/ranks';
import { backCloses } from './backCloses';
import { hasPlugin } from '../native';

export type Rar = 'common' | 'cute' | 'rare' | 'epic' | 'legendary' | 'mythic' | 'prize';
export type Sec = 'power' | 'char' | 'room' | 'look' | 'fx' | 'won' | 'season' | 'icons';
export type State = 'own' | 'buy' | 'locked';
export interface Ware {
  id: string; sec: Sec; name: string; rar: Rar; price?: number; for: ShopKey;
  /** Sold one week at a time (never on the stall). */
  lim?: boolean;
  /** On Today's stall: the price before the discount. */
  was?: number;
  /** Bought under this id (a stall price records it at the price paid). */
  store?: string;
  art: () => Node; state: () => State;
  /** The piece where it will live, for the large card: on you, in your room, on your board row. */
  big?: (got: boolean) => Node;
  /** The same place without it (owner request 2026-11-23, "try it on before buying"): the card switches between them. */
  bare?: () => Node;
  /** One true line on what having it does. */
  why?: ShopKey;
  /** Why it is locked, and a small line (when it comes back, progress). */
  how?: string; when?: () => string; progress?: () => [number, number] | null;
  /** The progress counts days (a streak, the default) or things done (a badge's count). */
  count?: boolean;
  doBuy?: () => boolean;
  /** What can be done with it once owned. */
  use?: { label: ShopKey; done: ShopKey; active: () => boolean; run: () => Promise<void> | void };
}

/** Today's three stall pieces: a fixed shuffle of every piece for Light, three a day, walked through in order so a
 *  piece comes round again only after all the others. */
function stallPick<T extends { id: string }>(pool: T[], now = new Date()): T[] {
  if (pool.length < 3) return [];
  const sorted = [...pool].sort((a, b) => (a.id < b.id ? -1 : 1));
  let x = 7;
  for (let i = sorted.length - 1; i > 0; i--) { x = (x * 1103515245 + 12345) & 0x7fffffff; const j = x % (i + 1); [sorted[i], sorted[j]] = [sorted[j], sorted[i]]; }
  const day = Math.floor((new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12).getTime() - Date.UTC(2026, 10, 12, 12)) / 864e5);
  const start = (((day * 3) % sorted.length) + sorted.length) % sorted.length;
  return [0, 1, 2].map((k) => sorted[(start + k) % sorted.length]);
}
const nf = () => new Intl.NumberFormat(document.documentElement.lang || undefined);
const num = (n: number) => nf().format(n);
/** Twinkles round the finest pieces (legendary and up; mythic a few more). */
const sparks = (rar: Rar, n: number): Node[] => (rar === 'legendary' || rar === 'mythic' || rar === 'prize'
  ? Array.from({ length: rar === 'mythic' ? n + 2 : n }, (_, i) => h('i', { class: 'sh-spark', 'aria-hidden': 'true', style: `--i:${i}` })) : []);
const svgBox = (markup: string, cls = 'sh-svg') => { const s = h('span', { class: cls }); s.innerHTML = markup; return s; };
/** A list tile's art: the drawing as one still picture, made without parsing its shapes (svgPicture.ts). */
const svgPic = (markup: string, cls = 'sh-svg') => { const p = svgPictureFromMarkup(markup); if (!p) return svgBox(markup, cls); const s = h('span', { class: cls }); s.append(p); return s; };

/** Days until a season comes round again (0 = on now), from the Umm al-Qura calendar; −1 when unknown. */
const seasonCache = new Map<string, number>();
export function daysUntilSeason(how: How): number {
  const key = `${dayKey()}|${how}`;
  const kept = seasonCache.get(key);
  if (kept !== undefined) return kept;
  const now = new Date();
  let out = -1;
  for (let i = 0; i < 400; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, 12);
    const s = seasonNow(d);
    if (s === how || ((how === 'qadr' || how === 'ten') && s === 'ramadan' && (hijri(d)?.day ?? 0) >= 21) || (how === 'jumuah' && d.getDay() === 5)) { out = i; break; }
  }
  seasonCache.set(key, out);
  return out;
}
const SEASONS: How[] = ['jumuah', 'ramadan', 'ten', 'qadr', 'fitr', 'hajj', 'adha'];
const isSeason = (how: How) => SEASONS.includes(how);
/** Weeks until a weekly prize piece comes round (0 = this week). */
function pieceWeeks(id: string, week: string): number {
  for (let i = 0; i < 6; i++) {
    const d = new Date(Date.parse(`${week}T12:00Z`) + i * 6048e5).toISOString().slice(0, 10);
    if (weekPiece(d) === id) return i;
  }
  return -1;
}
/** The character to show a part on: the user's own when it can wear it, else the default look that can. */
function figFor(piece: string): Fig | null {
  const [slot, v] = piece.split(':');
  const mine = parse(myFigureCode());
  for (const base of [mine, DEFAULT, { ...DEFAULT, body: 1 }, { ...DEFAULT, body: 2 }, { ...DEFAULT, body: 3 }]) {
    if (base && options(slot as FigSlot, base as Fig).includes(Number(v))) return wearing(base as Fig, piece);
  }
  return null;
}
const canWearNow = (piece: string) => { const [slot, v] = piece.split(':'); const mine = parse(myFigureCode()) ?? DEFAULT; return options(slot as FigSlot, mine).includes(Number(v)); };
const wearingNow = (piece: string) => { const [slot, v] = piece.split(':'); const mine = parse(myFigureCode()); return !!mine && mine[slot as FigSlot] === Number(v); };
/** Where each held thing sits on a grown-up (box units x0 y0 x1 y1, measured on the v5 drawing; a child's is ~14
 *  lower): a held piece is shown, and drawn again large, centred on it. Du'a (4): the cupped hands. */
const HELD: Record<number, number[]> = {
  1: [119, 181, 156, 238], 2: [56, 167, 142, 216], 3: [58, 200, 140, 248], 4: [70, 150, 130, 190], 5: [131, 173, 202, 244],
  6: [122, 161, 212, 251], 7: [60, 162, 140, 244], 8: [141, 51, 183, 132], 9: [124, 162, 209, 251], 10: [34, 158, 141, 235],
  11: [58, 167, 140, 208], 12: [79, 132, 119, 231], 13: [48, 143, 169, 215], 14: [55, 165, 170, 221], 15: [68, 149, 128, 240],
  16: [65, 156, 134, 217], 17: [121, 99, 163, 200], 18: [118, 160, 212, 262], 19: [49, 122, 151, 220],
};
/** The small worn extras' close-ups (watch, pouch, pearls, brooch, medallion, jasmine); the big ones show whole. */
const ACC_ZOOM: Record<number, number[]> = { 1: [10, 162, 70], 3: [46, 114, 72], 5: [60, 112, 80], 6: [44, 120, 72], 9: [60, 128, 72], 10: [72, 120, 72] };
/** A part shown where it is worn (`zoom` false: the tile; true: the card's round close-up): a headpiece or glasses
 *  on the head, a held thing at the hands, a small extra where it hangs; clothes show on the whole character. */
function view(f: Fig, slot: string, zoom: boolean): string | undefined {
  const kid = f.body >= 2;
  const box = (x: number, y: number, s: number) => `${Math.round(x)} ${Math.round(y)} ${Math.round(s)} ${Math.round(s)}`;
  if (slot === 'hold') {
    const b = HELD[f.hold];
    if (!b) return undefined;
    const s = Math.max(b[2] - b[0], b[3] - b[1], 64) + (zoom ? 18 : 44);
    return box((b[0] + b[2]) / 2 - s / 2, (b[1] + b[3]) / 2 + (kid ? 14 : 0) - s / 2, s);
  }
  const dy = kid ? 22 : 0;
  if (slot === 'head' || slot === 'wrap') return zoom ? undefined : box(30, 6 + dy, 140);
  if (slot === 'glasses') return zoom ? box(60, 58 + dy, 80) : box(55, 50 + dy, 90);
  if (slot === 'acc' && zoom && ACC_ZOOM[f.acc]) { const [x, y, s] = ACC_ZOOM[f.acc]; return box(x, y + dy, s); }
  return undefined;
}
const figArt = (piece: string) => () => {
  const f = figFor(piece);
  if (!f) return svgBox('', 'sh-svg fig');
  const slot = piece.split(':')[0];
  if (slot === 'bg') return svgPic(`<svg viewBox="2 2 36 36">${bustMarkup(f, 18)}</svg>`, 'sh-svg fig disc');
  const crop = view(f, slot, false);
  const svg = figureSvg(f, { still: true });
  return svgPic(crop ? svg.replace('viewBox="0 0 200 262"', `viewBox="${crop}"`) : svg, `sh-svg fig${crop ? ' crop' : ''}`);
};
/** A part's name as the builder shows it (the plain backgrounds are just "Background"). */
const partName = (piece: string) => {
  const [slot, v] = piece.split(':');
  if (slot === 'bg' && Number(v) < 8) return v === '6' || v === '7' ? sht(`sh.bg.${v}` as ShopKey) : rt('fb.tab.bg');
  return rt(`fb.${slot}.${v}` as RankKey);
};
/** A part large: on the user's whole character (a background as the big disc behind them), alive — it cheers once
 *  it is theirs. */
const figBig = (piece: string) => (got: boolean) => {
  const f = figFor(piece);
  if (!f) return figArt(piece)();
  const a = actor('sh-actor', encode(f));
  if (!a) return figArt(piece)();
  const slot = piece.split(':')[0];
  const box = h('span', { class: `sh-big fig${slot === 'bg' ? ' on-bg' : ''}` });
  if (slot === 'bg') box.append(svgBox(`<svg viewBox="2 2 36 36">${bustMarkup(f, 18).replace(/<g clip-path[^]*$/, '')}</svg>`, 'sh-svg fig disc sh-bgdisc'));
  box.append(a.el);
  const zoom = view(f, slot, true);
  if (zoom) box.append(svgBox(figureSvg(f, { still: true }).replace('viewBox="0 0 200 262"', `viewBox="${zoom}"`), 'sh-zoom'));
  // Trying on something to wear: a little shy in it (phase 2 feelings, owner go 2026-12-01); once it is theirs, a cheer.
  const wear = slot === 'outfit' || slot === 'pattern' || slot === 'head' || slot === 'acc' || slot === 'glasses';
  if (!reduced()) setTimeout(() => (got ? a.cheer(1800) : wear ? a.shy() : a.hop(0.5)), got ? 120 : 420);
  return box;
};
/** A part on the user's whole character, still (the phone's piece card; with `on` false: as they are now). */
export const figStill = (piece: string, on: boolean): Node => {
  const f = on ? figFor(piece) : parse(myFigureCode()) ?? DEFAULT;
  return f ? svgBox(figureSvg(f, { still: true }), 'sh-svg fig') : svgBox('', 'sh-svg fig');
};
/** You as you are now, without the piece. */
const figBare = () => {
  const a = actor('sh-actor', encode(parse(myFigureCode()) ?? DEFAULT));
  return a ? h('span', { class: 'sh-big fig' }, a.el) : svgBox('', 'sh-svg fig');
};
const skyNow = (): 'dawn' | 'day' | 'dusk' | 'night' => { const hr = new Date().getHours(); return hr >= 5 && hr < 8 ? 'dawn' : hr >= 8 && hr < 16 ? 'day' : hr >= 16 && hr < 19 ? 'dusk' : 'night'; };
/** A room piece standing in the user's own room, as it is now. */
const roomBig = (it: RoomItem) => () => {
  const best = Math.max(streak().best, streak().days);
  const look = { ...roomLook(), [it.slot]: it.id };
  return svgBox(backSvg(skyNow(), best, false, look, seasonNow(), reduced(), { days: streak().days, special: specialNow(), years: yearsWithApp() }), 'sh-big room');
};
/** The user's room as it is now. */
const roomBare = () => svgBox(backSvg(skyNow(), Math.max(streak().best, streak().days), false, roomLook(), seasonNow(), reduced(), { days: streak().days, special: specialNow(), years: yearsWithApp() }), 'sh-big room');
const partRar = (p: number): Rar => (p >= 3000 ? 'mythic' : p >= 1500 ? 'legendary' : p >= 150 ? 'epic' : p >= 100 ? 'rare' : 'common');
const RANK_RAR: Record<string, Rar> = { sun: 'epic', p1: 'legendary', p2: 'epic', p3: 'epic', w1: 'epic', w3: 'epic', w5: 'legendary', w10: 'mythic', week: 'legendary', friday: 'mythic' };

export interface ShopOpts { focus?: Sec | 'featured'; onChange?: () => void; /** Choosing a piece to give a friend. */ giftTo?: { pid: string; name: string } }

/** Opens the shop full screen (Android back / ‹ close it). */
export async function openShop(o: ShopOpts = {}): Promise<void> {
  let status: Status | null = null;
  let wonItems: string[] = [];
  const signedIn = async () => !!(await import('../cloud/auth')).account();
  const wins = (): Wins => ({ bestTier: status?.bestTier ?? status?.tier ?? 0, bestPlace: status?.bestPlace ?? null, wins: status?.wins ?? 0, items: wonItems });
  const tier = () => status?.tier ?? 0;
  const week = () => status?.weekStart ?? rankWeek();

  // --- every piece the app has ---
  const wares = (): Ware[] => {
    const out: Ware[] = [];
    out.push({
      id: 'freeze', sec: 'power', name: rt('rk.freezeTitle'), rar: 'rare', price: FREEZE_PRICE, for: 'sh.forStreak',
      art: () => freezeArt(84) as unknown as Node, why: 'sh.why.freeze',
      state: () => (bankedFreezes() >= FREEZE_MAX ? 'own' : 'buy'),
      when: () => sht('sh.kept', { n: bankedFreezes(), m: FREEZE_MAX }),
      doBuy: buyFreeze,
    });
    for (const [piece, price] of Object.entries(PRICE)) {
      out.push({
        id: `fg:${piece}`, sec: 'char', name: partName(piece), rar: partRar(price), price, for: 'sh.forChar', store: `fg:${piece}`,
        art: figArt(piece), big: figBig(piece), bare: figBare, why: 'sh.why.char', state: () => (shopHas(`fg:${piece}`) ? 'own' : 'buy'),
        doBuy: () => wallet() >= price && shopAdd(`fg:${piece}`, price),
        use: { label: 'sh.wear', done: 'sh.worn', active: () => wearingNow(piece), run: () => wear(piece) },
      });
    }
    for (const it of ROOM_ITEMS) {
      const win = !!it.win;
      out.push({
        id: `rm:${it.id}`, sec: win ? 'won' : 'room', name: rt(`rs.i.${it.id}` as RankKey), rar: win ? (it.win === 1 ? 'legendary' : 'epic') : it.r === 'legendary' ? (it.price! >= 2000 ? 'mythic' : 'legendary') : it.r as Rar,
        price: it.price, for: 'sh.forRoom', art: () => svgPic(tileArt(it.slot, it.id), 'sh-svg room'), big: roomBig(it), bare: roomBare, why: 'sh.why.room', store: win ? undefined : `rm:${it.id}`,
        lim: !!it.limited,
        state: () => (ownsRoom(it) ? 'own' : win || (it.limited && limitedNow(week()) !== `rm:${it.id}`) ? 'locked' : 'buy'),
        how: win ? rt(`rs.win${it.win}` as RankKey) : it.limited ? sht('sh.limHow') : undefined,
        when: it.limited ? () => { if (ownsRoom(it)) return ''; const n = limitedIn(`rm:${it.id}`, week()); return n === 0 ? sht('sh.limLeft') : n === 1 ? sht('sh.nextWeek') : sht('sh.backWeeks', { n }); } : undefined,
        doBuy: () => buyRoom(it),
        use: { label: 'sh.place', done: 'sh.placed', active: () => roomLook()[it.slot] === it.id, run: () => placeRoom(it) },
      });
    }
    const lookUse = (it: Item): Ware['use'] => ({
      label: 'sh.use', done: 'sh.inUse',
      active: () => (it.kind === 'avatar' ? status?.avatar === it.ref && !status?.figure : status?.frame === it.ref),
      run: () => useLook(it),
    });
    const lookArt = (it: Item) => () => (it.kind === 'avatar' ? avatar(it.ref as number, tier(), 84)
      : avatar(status?.private ? 0 : status?.avatar ?? 0, tier(), 84, it.ref as number, status?.figure ?? myFigureCode()));
    // Large: the piece big, then the user's own row on a board wearing it, as their league will see it.
    const lookBig = (it: Item) => () => {
      // Large and alone on screen, the piece plays its full motion (`live`); the board row stays still like a list.
      const av = (size: number, live = false) => (it.kind === 'avatar' ? avatar(it.ref as number, tier(), size, status?.frame ?? 0, undefined, live)
        : avatar(status?.private ? 0 : status?.avatar ?? 0, tier(), size, it.ref as number, status?.figure ?? myFigureCode(), live));
      return h('span', { class: 'sh-big look' }, h('span', { class: 'sh-big-av' }, av(132, true)),
        h('span', { class: 'sh-row', 'aria-hidden': 'true' }, h('b', { class: 'sh-row-n' }, '1'), av(34),
          h('span', { class: 'sh-row-name' }, status?.name || sht('sh.you'))));
    };
    const lookBare = () => {
      const av = (size: number, live = false) => avatar(status?.private ? 0 : status?.avatar ?? 0, tier(), size, status?.frame ?? 0, status?.figure ?? myFigureCode(), live);
      return h('span', { class: 'sh-big look' }, h('span', { class: 'sh-big-av' }, av(132, true)),
        h('span', { class: 'sh-row', 'aria-hidden': 'true' }, h('b', { class: 'sh-row-n' }, '1'), av(34), h('span', { class: 'sh-row-name' }, status?.name || sht('sh.you'))));
    };
    for (const it of ITEMS) {
      if (it.kind === 'icon' || it.kind === 'effect') continue;
      const name = lookName(it.kind as 'avatar' | 'frame', it.ref as number, lang() === 'ar')
        ?? (it.kind === 'avatar' ? rt('rk.avatarN', { n: (it.ref as number) + 1 }) : rt('rk.frameN', { n: it.ref as number }));
      if (it.limited) {
        const name2 = sht(`sh.lim.${it.ref}` as ShopKey);
        out.push({ id: it.id, sec: 'look', name: name2, rar: (it.price ?? 0) >= 1000 ? 'mythic' : 'legendary', price: it.price, for: 'sh.forBoards', art: lookArt(it), big: lookBig(it), bare: lookBare, why: 'sh.why.look',
          state: () => (shopHas(it.id) ? 'own' : limitedNow(week()) === it.id ? 'buy' : 'locked'),
          how: sht('sh.limHow'),
          when: () => { if (shopHas(it.id)) return ''; const n = limitedIn(it.id, week()); return n === 0 ? sht('sh.limLeft') : n === 1 ? sht('sh.nextWeek') : sht('sh.backWeeks', { n }); },
          doBuy: () => buy(it, week()), use: lookUse(it) });
      } else if (it.price) {
        out.push({ id: it.id, sec: 'look', name, rar: (it.kind === 'frame' && PREMIUM[it.ref as number]?.r) || (it.price >= 3000 ? 'mythic' : it.price >= 2000 ? 'legendary' : it.price >= 400 ? 'epic' : 'rare'), price: it.price, for: 'sh.forBoards', art: lookArt(it), big: lookBig(it), bare: lookBare, why: 'sh.why.look', store: it.id,
          state: () => (owns(it.kind as 'avatar' | 'frame', it.ref as number, wins()) ? 'own' : 'buy'), doBuy: () => buy(it), use: lookUse(it) });
      } else if (it.win) {
        const w = it.win;
        out.push({ id: it.id, sec: 'won', name, rar: RANK_RAR[w], for: 'sh.forBoards', art: lookArt(it), big: lookBig(it), bare: lookBare, why: 'sh.why.won',
          state: () => (w === 'friday' ? shopHas(it.id) : w === 'week' ? wonItems.includes(it.id) : won(w, wins())) ? 'own' : 'locked',
          how: w === 'friday' ? fe('wg.jmHow') : w === 'week' ? (it.kind === 'avatar' ? `${sht('sh.first')} · ${rt('rk.win.week')}` : `${sht('sh.top23')} · ${rt('rk.win.week')}`) : rt(`rk.win.${w}` as RankKey),
          when: w === 'friday' ? () => { if (shopHas(it.id)) return ''; const n = jumuahIn(it.id); return n === 0 ? sht('sh.thisWeek') : n === 1 ? sht('sh.nextWeek') : n > 0 ? sht('sh.backWeeks', { n }) : ''; }
            : w === 'week' ? () => { const n = weeksUntil(it.id, week()); return n === 0 ? sht('sh.thisWeek') : n > 0 ? (n === 1 ? sht('sh.nextWeek') : sht('sh.backWeeks', { n })) : ''; } : undefined,
          use: lookUse(it) });
      }
    }
    // Profile effects: a little profile card with the effect over it; large, the user's own card with it playing.
    const fxCard = (n: number, w: number, live: boolean, named: boolean) => {
      const av = avatar(status?.private ? 0 : status?.avatar ?? 0, tier(), Math.round(w * .44), status?.frame ?? 0, status?.figure ?? myFigureCode(), live);
      return h('span', { class: `sh-fx${named ? ' big' : ''}`, style: `width:${w}px;height:${Math.round((w * 400) / 240)}px` },
        h('span', { class: 'sh-fx-ban' }), h('span', { class: 'sh-fx-av' }, av),
        named ? h('b', { class: 'sh-fx-name' }, status?.name || sht('sh.you')) : '', h('i', { class: 'sh-fx-ln' }), h('i', { class: 'sh-fx-ln short' }),
        effectLayer(n, w, live) ?? '');
    };
    for (const it of ITEMS) {
      if (it.kind !== 'effect') continue;
      const n = it.ref as number, x = FX[n];
      if (!x || !it.price) continue;
      out.push({ id: it.id, sec: 'fx', name: lang() === 'ar' ? x.ar : tr2('extra', `fx.${n}`) ?? x.en, rar: x.r, price: it.price, for: 'sh.forProfile', store: it.id,
        art: () => fxCard(n, 50, false, false), big: () => h('span', { class: 'sh-big look' }, fxCard(n, 168, !reduced(), true)), why: 'sh.why.fx',
        state: () => (shopHas(it.id) ? 'own' : 'buy'), doBuy: () => buy(it),
        use: { label: 'sh.use', done: 'sh.inUse', active: () => myFx() === n, run: () => useFx(n) } });
    }
    // The champion's outfit, the weekly prize pieces, streak and season pieces: earned, never sold.
    const best = () => Math.max(streak().best, streak().days);
    out.push({ id: `fg:${PRIZE}`, sec: 'won', name: rt(`fb.${PRIZE.replace(':', '.')}` as RankKey), rar: 'legendary', for: 'sh.forChar', art: figArt(PRIZE), big: figBig(PRIZE), why: 'sh.why.won',
      state: () => ((status?.wins ?? 0) > 0 ? 'own' : 'locked'), how: rt('rk.win.w1'),
      use: { label: 'sh.wear', done: 'sh.worn', active: () => wearingNow(PRIZE), run: () => wear(PRIZE) } });
    for (const [piece, p] of Object.entries(WARDROBE)) {
      if (piece === PRIZE) continue;
      const season = isSeason(p.how);
      const need = streakNeed(p.how);
      const bd = BADGES.find((b) => b.id === badgeFor(p.how));
      out.push({
        id: `fg:${piece}`, sec: season ? 'season' : 'won', name: partName(piece), rar: p.r, for: 'sh.forChar', art: figArt(piece), big: figBig(piece), bare: figBare, why: season ? 'sh.why.season' : 'sh.why.won',
        state: () => (ownsPiece(piece) ? 'own' : 'locked'),
        how: p.how === 'week' ? `${sht('sh.top3')} · ${rt('fb.how.week')}` : howText(p.how, piece),
        when: season ? () => { const n = daysUntilSeason(p.how); return n === 0 ? sht('sh.onNow') : n > 0 ? sht('sh.backIn', { n }) : ''; }
          : p.how === 'week' && PIECES.includes(piece) ? () => { const n = pieceWeeks(piece, week()); return n === 0 ? sht('sh.thisWeek') : n > 0 ? (n === 1 ? sht('sh.nextWeek') : sht('sh.backWeeks', { n })) : ''; } : undefined,
        progress: need ? () => [Math.min(best(), need), need] : bd ? () => [Math.min(bd.have(), bd.need), bd.need] : undefined, count: !!bd,
        use: { label: 'sh.wear', done: 'sh.worn', active: () => wearingNow(piece), run: () => wear(piece) },
      });
    }
    // Today's stall (owner request 2026-11-12): three pieces a day at 30 % off, the same for everyone that day.
    const pool = out.filter((w) => w.store && w.price && !w.lim && (w.sec === 'char' || w.sec === 'room' || w.sec === 'look' || w.sec === 'fx'));
    for (const w of stallPick(pool)) {
      const p = Math.round((w.price! * 0.7) / 5) * 5, id = w.store!, after = w.sec === 'room' ? ROOM_ITEMS.find((r) => `rm:${r.id}` === id) : null;
      w.was = w.price; w.price = p;
      w.doBuy = () => { if (wallet() < p || !shopAdd(id, p)) return false; if (after) setRoomLook(after.slot, after.id); return true; };
    }
    for (const id of APP_ICONS) {
      out.push({
        id: `ic:${id}`, sec: 'icons', name: bt(`ic.${id}` as BadgeKey), rar: tierRarity(id), for: 'sh.forHome', why: 'sh.why.icon',
        art: () => h('img', { class: 'sh-icon', src: `${import.meta.env.BASE_URL}icons/app-${id}.webp`, alt: '', width: 84, height: 84, loading: 'lazy' }),
        state: () => (unlockedIcons().has(id) ? 'own' : 'locked'), how: bt(`ic.${id}How` as BadgeKey), progress: () => levelNeed(id),
        use: { label: 'sh.use', done: 'sh.inUse', active: () => pickedIcon() === id, run: () => useIcon(id) },
      });
    }
    return out;
  };

  // --- what owning does ---
  async function wear(piece: string) {
    if (!canWearNow(piece)) { toast(sht('sh.cantWear')); return; }
    const { setFigure } = await import('../together/ranks');
    const f = wearing(parse(myFigureCode()) ?? DEFAULT, piece);
    await setFigure(encode(f));
    if (status) status.figure = encode(f);
  }
  function placeRoom(it: RoomItem) {
    setRoomLook(it.slot, it.id);
    void import('../together/ranks').then((m) => m.sendRoom()).catch(() => {});
  }
  async function useLook(it: Item) {
    if (!status) { toast(sht('sh.signIn')); return; }
    const { setLook, setFigure } = await import('../together/ranks');
    if (it.kind === 'avatar') {
      await setLook(it.ref as number, status.private, status.frame);
      if (status.figure) await setFigure(null);
      status.avatar = it.ref as number; status.figure = null;
    } else {
      await setLook(status.avatar, status.private, it.ref as number);
      status.frame = it.ref as number;
    }
  }
  let fxNow = 0;
  const myFx = () => fxNow;
  void import('../together/ranks').then((m) => { fxNow = m.myEffect(); });
  async function useFx(n: number) {
    if (!status) { toast(sht('sh.signIn')); return; }
    const { setEffect } = await import('../together/ranks');
    await setEffect(n);
    fxNow = n;
  }
  async function useIcon(id: AppIconId) {
    try { localStorage.setItem('appIconPick', id); localStorage.removeItem('seasonIcon'); } catch { /* ignore */ }
    (await import('./theme')).refreshAppIcon();
  }

  // On the phone the shop is the kit's own screen, built from these same pieces (docs/native.md: no page behind).
  if (hasPlugin('NativeUi') || (globalThis as { __nui?: unknown }).__nui) {
    const load = async () => {
      if (!(await signedIn())) return;
      const r = await import('../together/ranks');
      const [s, p] = await Promise.all([r.rankStatus().catch(() => null), r.myPrizes().catch(() => [])]);
      status = s;
      wonItems = (p ?? []).map((x) => x.item).filter((i): i is string => !!i);
    };
    (await import('../native/screens/shop')).openShopNative({ o, wares, load, status: () => status, week });
    return;
  }

  // --- the page ---
  const purseN = h('b', { class: 'sh-purse-n' });
  const purse = h('button', { class: 'sh-purse', type: 'button', 'aria-label': sht('sh.purse') }, star(), purseN);
  const earnLine = h('p', { class: 'sh-earn small' });
  const lampLine = h('p', { class: 'sh-lampline small' });
  const counter = h('div', { class: 'sh-counter', 'aria-hidden': 'true' });
  const cats = h('nav', { class: 'sh-cats', role: 'tablist' });
  const body = h('div', { class: 'sh-body' });
  const back = h('button', { class: 'icon-btn sh-back back-btn', 'aria-label': t('common.close') }, icon('back', 22));
  const lanterns = h('div', { class: 'sh-lanterns', 'aria-hidden': 'true' }, ...[0, 1, 2, 3, 4].map((i) => h('i', { style: `--i:${i}` })));
  const stall = h('header', { class: 'sh-stall' }, lanterns,
    h('div', { class: 'sh-top' }, back, h('h1', {}, sht('sh.title')), h('span', { class: 'sh-gap' })),
    h('div', { class: 'sh-hero' }, counter,
      h('div', { class: 'sh-wallet' }, h('span', { class: 'sh-wallet-k small' }, sht('sh.purse')), purse, earnLine, lampLine)),
    h('div', { class: 'sh-awning', 'aria-hidden': 'true' }));
  const giftBar = o.giftTo ? h('div', { class: 'sh-giftbar' }, icon('gift', 18), sht('sh.giftMode', { name: o.giftTo.name })) : '';
  const d: HTMLDialogElement = h('dialog', { class: `sh-page${reduced() ? ' still' : ''}`, 'data-nt': 'push', 'aria-label': sht('sh.title') }, giftBar, stall, cats, body);

  let pushed = false;
  /** Closes the piece open over the page (Esc on the page goes to it first). */
  let topSheet: (() => void) | null = null;
  try { history.pushState({ shop: 1 }, ''); pushed = true; } catch { /* ignore */ }
  const onPop = () => { pushed = false; d.close(); };
  window.addEventListener('popstate', onPop);
  const close = () => { if (pushed) history.back(); else d.close(); };
  back.onclick = close;
  d.addEventListener('cancel', (e) => { e.preventDefault(); if (topSheet) topSheet(); else close(); });
  d.addEventListener('close', () => { window.removeEventListener('popstate', onPop); clearInterval(clock); io.disconnect(); clearTimeout(filling); clearTimeout(lighting); d.remove(); o.onChange?.(); });
  window.addEventListener('hashchange', () => { pushed = false; d.close(); }, { once: true });

  let shown = -1;
  const paintPurse = () => {
    const n = wallet();
    if (shown >= 0 && n !== shown && !reduced()) tick(purseN, n, { from: shown, ms: 600, fmt: num });
    else purseN.textContent = num(n);
    shown = n;
    earnLine.textContent = sht('sh.earned', { d: num(lightOn(dayKey())), w: num(stats('week').light), a: num(stats('all').light) });
    const lamp = lampOf(), next = lampNext();
    // Only the lamp itself up here (F22); how far the next one is shows with the totals (tap the purse).
    lampLine.hidden = !lamp;
    lampLine.replaceChildren(lamp ? rt(`rk.lamp${lamp}` as RankKey) : '');
    earnLine.append(h('span', { class: 'sh-lampnext' }, ' · ', next === null ? sht('sh.lampTop') : sht('sh.lampNext', { n: num(next) })));
  };
  purse.onclick = () => { earnLine.classList.toggle('open'); haptic(); };

  // The character at the counter (or Noor's lantern without one).
  const paintCounter = async () => {
    const code = myFigureCode();
    if (code) {
      const { actor } = await import('./actor');
      const a = actor('sh-actor', code);
      if (a) { counter.replaceChildren(a.el); if (!reduced()) setTimeout(() => a.wave(1400), 500); counter.onclick = () => a.happy(); return; }
    }
    counter.replaceChildren(h('span', { class: 'sh-noor' }));
  };

  const CATS: (Sec | 'featured')[] = ['featured', 'power', 'char', 'room', 'look', 'fx', 'won', 'season', 'icons'];
  const catKey = (c: Sec | 'featured') => `sh.c.${c}` as ShopKey;
  const sections = new Map<string, HTMLElement>();
  let all: Ware[] = [];

  // Grid art is drawn only as it comes near the screen, a few per frame, so opening never builds hundreds at once.
  // One observer watches the shop's few sections, never its hundreds of tiles: each observed element is measured on
  // every frame of a scroll (a tile each was ~0.5 s of main thread per scroll at 6× CPU), and so is every
  // `content-visibility: auto` box. Which tiles are on screen is read once, when the page has come to rest.
  const pending = new Map<Element, Ware>();
  const near = new Set<Element>();
  let filling = 0;
  // Pictures are made between motions: never while the page springs open, a piece is open or a finger scrolls.
  let quietUntil = Date.now() + 450, lastScroll = 0;
  const later = () => { if (!filling) filling = window.setTimeout(() => requestAnimationFrame(fill), 50); };
  /** The waiting art within a screen of the view, nearest first (all places read before anything changes). */
  // Scrolled by the phone: all of it, nearest first (the phone shows pictures of the whole page).
  // (Once the phone shows it: the rest, a little at a time, each landing drawn again under the phone's view.)
  const native = screenOn();
  const everyArt = () => native && document.documentElement.classList.contains('nscr');
  const wanted = () => {
    const vh = innerHeight, out: [Element, number][] = [], every = everyArt();
    for (const c of every ? sections.values() : near) for (const el of c.querySelectorAll('.sh-art')) {
      if (!pending.has(el)) continue;
      const r = el.getBoundingClientRect();
      if (every || (r.bottom > -vh && r.top < 2 * vh)) out.push([el, r.top < 0 ? -r.bottom + vh : r.top > vh ? r.top : 0]);
    }
    return out.sort((a, b) => a[1] - b[1]).map((x) => x[0]);
  };
  const fill = () => {
    filling = 0;
    if (!pending.size || (!near.size && !everyArt())) return;
    if (d.classList.contains('held') || Date.now() < quietUntil || Date.now() - lastScroll < 140) { later(); return; }
    const list = wanted();
    const t0 = performance.now();
    while (list.length && performance.now() - t0 < 6) {
      const el = list.shift()!, w = pending.get(el)!;
      pending.delete(el);
      el.replaceChildren(flattenSvg(w.art()));
      // A drawn SVG picture is parsed when it lands: one such piece at a time keeps every frame short.
      if (el.querySelector('img')) break;
    }
    if (list.length) later();
  };
  // Only tiles on screen twinkle and shine (each moving sparkle is a layer the page composites every frame).
  // A tile's twinkles start and stop only when the page is still: switched during a scroll, every tile coming into view
  // added and dropped layers frame after frame. While a piece is open they all rest: `.on` comes off the few on screen
  // (a class on the page itself restyled every tile, 20–90 ms at 6× CPU) and goes back when it closes.
  const lit = new Set<Element>();
  let lighting = 0;
  const light = () => {
    lighting = 0;
    if (document.documentElement.classList.contains('nscr')) return; // (the phone shows them still)
    const held = d.classList.contains('held');
    if (!held && Date.now() - lastScroll < 160) { lighting = window.setTimeout(light, 180); return; }
    const want = new Set<Element>();
    if (!held) for (const c of near) for (const t of c.querySelectorAll('.sh-tile')) { const r = t.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) want.add(t); }
    for (const t of lit) if (!want.has(t)) { t.classList.remove('on'); lit.delete(t); }
    for (const t of want) if (!lit.has(t)) { t.classList.add('on'); lit.add(t); }
  };
  const io = new IntersectionObserver((es) => {
    for (const e of es) if (e.isIntersecting) near.add(e.target); else near.delete(e.target);
    later();
    if (!lighting) lighting = window.setTimeout(light, 0);
  }, { root: d, rootMargin: '100% 0px' });
  const hold = (on: boolean) => {
    if (on === d.classList.contains('held')) return;
    d.classList.toggle('held', on);
    clearTimeout(lighting); lighting = 0;
    if (on) light(); else lighting = window.setTimeout(light, 0);
  };
  const lazyArt = (w: Ware, cls = 'sh-art') => { const el = h('span', { class: cls }); pending.set(el, w); return el; };

  const tile = (w: Ware) => {
    const st = w.state();
    const left = wallet();
    const el = h('button', { class: `sh-tile r-${w.rar} s-${st}${st === 'buy' && (w.price ?? 0) > left ? ' short' : ''}`, type: 'button', onclick: () => openWare(w) },
      h('span', { class: 'sh-rar' }, sht(`sh.r.${w.rar}` as ShopKey)),
      ...sparks(w.rar, 3),
      lazyArt(w),
      h('span', { class: 'sh-name' }, w.name),
      foot(w, st));
    el.dataset.id = w.id;
    return el;
  };
  const foot = (w: Ware, st: State) => {
    if (st === 'own') return h('span', { class: 'sh-foot own' }, w.use?.active() ? `✓ ${sht(w.use.done)}` : `✓ ${sht('sh.owned')}`);
    if (st === 'buy') return h('span', { class: 'sh-foot price' }, w.was ? h('s', { class: 'sh-was' }, num(w.was)) : '', star(), num(w.price ?? 0));
    const when = w.when?.() ?? '';
    const pr = w.progress?.();
    return h('span', { class: 'sh-foot lock' },
      pr ? h('span', { class: 'sh-prog', style: `--p:${pr[0] / pr[1]}` }, h('i', {})) : '',
      h('span', { class: 'sh-lock-t' }, icon('lock', 14), when || (pr ? sht(w.count ? 'sh.of' : 'sh.days', { n: pr[0], m: pr[1] }) : w.how ?? sht('sh.locked'))));
  };

  const section = (c: Sec, sub: ShopKey, list: Ware[]) => {
    // While the page is still being built in quiet moments, a long section comes 12 tiles at a time.
    const now = slowly ? list.slice(0, 12) : list;
    const grid = h('div', { class: `sh-grid${c === 'power' ? ' wide' : ''}` }, ...now.map(tile));
    const later: (() => void)[] = [];
    for (let i = 12; slowly && i < list.length; i += 12) { const part = list.slice(i, i + 12); later.push(() => { grid.append(...part.map(tile)); }); }
    rest.unshift(...later);
    const s = h('section', { class: `sh-sec sec-${c}`, id: `sh-${c}` },
      h('h2', {}, sht(catKey(c))), h('p', { class: 'muted small' }, sht(sub)), grid);
    sections.set(c, s);
    io.observe(s);
    return s;
  };

  const featured = () => {
    const wk = week();
    const ids = [weekPrize(wk, 1), weekPrize(wk, 2), `fg:${weekPiece(wk)}`];
    const tags = [sht('sh.first'), sht('sh.top23'), sht('sh.top3')];
    const prizes = ids.map((id) => all.find((w) => w.id === id)).filter((w): w is Ware => !!w);
    const left = weekEndAt().getTime() - Date.now();
    const weekCard = h('div', { class: 'sh-feat week' },
      h('div', { class: 'sh-feat-head' }, h('b', {}, icon('trophy', 18), sht('sh.weekTitle')), h('span', { class: 'sh-pill' }, sht('sh.weekEnds', { t: timeLeft(left) }))),
      h('div', { class: 'sh-feat-row' }, ...prizes.map((w, i) => h('button', { class: `sh-prize r-${w.rar}`, type: 'button', onclick: () => openWare(w) },
        lazyArt(w), h('span', { class: 'sh-tag' }, tags[i])))),
      h('p', { class: 'small sh-feat-sub' }, sht('sh.weekSub')));
    // The next season and what it brings.
    const seasonal = all.filter((w) => w.sec === 'season');
    const next = Math.min(...seasonal.map((w) => daysUntilSeason(WARDROBE[w.id.slice(3)].how)).filter((n) => n >= 0));
    const on = seasonNow();
    const sCard = h('button', { class: 'sh-feat season', type: 'button', onclick: () => jump('season') },
      h('span', { class: 'sh-crescent', 'aria-hidden': 'true' }),
      h('div', { class: 'sh-feat-head' }, h('b', {}, on ? sht('sh.seasonNow') : sht('sh.seasonTitle')),
        Number.isFinite(next) && !on ? h('span', { class: 'sh-pill gold' }, sht('sh.seasonIn', { n: next })) : ''),
      h('div', { class: 'sh-feat-row' }, ...seasonal.slice(0, 4).map((w) => h('span', { class: `sh-prize sm r-${w.rar}` }, lazyArt(w)))));
    const deals = all.filter((w) => w.was);
    const nextDay = new Date(); nextDay.setHours(24, 0, 0, 0);
    const ml = nextDay.getTime() - Date.now();
    const stallCard = deals.length ? h('div', { class: 'sh-feat stall' },
      h('div', { class: 'sh-feat-head' }, h('b', {}, icon('lamp', 18), sht('sh.stallTitle')), h('span', { class: 'sh-pill' }, sht('sh.stallEnds', { t: timeLeft(ml) }))),
      h('div', { class: 'sh-feat-row' }, ...deals.map((w) => h('button', { class: `sh-prize r-${w.rar}${w.state() === 'own' ? ' own' : ''}`, type: 'button', onclick: () => openWare(w) },
        lazyArt(w), h('span', { class: 'sh-tag deal' }, w.state() === 'own' ? `✓ ${sht('sh.owned')}` : '−30%')))),
      h('p', { class: 'small sh-feat-sub' }, sht('sh.stallSub'))) : '';
    const lim = all.find((w) => w.id === limitedNow(week()));
    const limCard = lim ? h('button', { class: `sh-feat limited r-${lim.rar}`, type: 'button', onclick: () => openWare(lim) },
      h('div', { class: 'sh-feat-head' }, h('b', {}, `✦ ${sht('sh.limTitle')}`), h('span', { class: 'sh-pill gold' }, sht('sh.weekEnds', { t: timeLeft(left) }))),
      h('div', { class: 'sh-lim-row' }, lazyArt(lim, 'sh-art big'),
        h('span', { class: 'sh-lim-txt' }, h('b', {}, lim.name), h('span', { class: 'small' }, lim.state() === 'own' ? `✓ ${sht('sh.owned')}` : sht('sh.limSub')),
          lim.state() === 'own' ? '' : h('span', { class: 'sh-foot price' }, star(), num(lim.price ?? 0))))) : '';
    // The lamp wall: Light spent on a du'a for someone who passed away.
    const lwCard = h('button', { class: 'sh-feat lamps', type: 'button', onclick: () => void import('./lampWall').then((m) => m.openLampWall({ onChange: paintPurse })) },
      h('div', { class: 'sh-lw-row' }, h('span', { class: 'sh-lw-ic', 'aria-hidden': 'true' }, icon('lamp', 22)),
        h('span', { class: 'sh-lim-txt' }, h('b', {}, lwt('lw.door')), h('span', { class: 'small' }, lwt('lw.doorSub')))));
    const s = h('section', { class: 'sh-sec sec-featured', id: 'sh-featured' }, limCard, stallCard, weekCard, lwCard, sCard);
    sections.set('featured', s);
    io.observe(s);
    return s;
  };

  // The first screen (Featured, Power-ups) is built with the page; the other sections follow one per quiet moment once it
  // has slid in, so opening never builds and styles ~200 tiles at once. A jump to a section not built yet builds the rest.
  let rest: (() => HTMLElement | void)[] = [];
  let resting = 0, slowly = false;
  const buildRest = () => { clearTimeout(resting); resting = 0; for (const f of rest.splice(0)) { const el = f(); if (el) body.append(el); } };
  const buildNext = () => {
    resting = 0;
    if (!rest.length || !d.isConnected) return;
    if (d.classList.contains('held') || Date.now() - lastScroll < 200) { resting = window.setTimeout(buildNext, 250); return; }
    slowly = true;
    const el = rest.shift()!(); if (el) body.append(el);
    slowly = false;
    if (rest.length) resting = window.setTimeout(() => ('requestIdleCallback' in window ? requestIdleCallback(buildNext, { timeout: 600 }) : buildNext()), 30);
  };
  const paint = (first = false) => {
    io.disconnect(); pending.clear(); near.clear(); lit.clear();
    clearTimeout(resting); resting = 0;
    all = wares();
    sections.clear();
    const by = (c: Sec) => all.filter((w) => w.sec === c);
    const rank: Record<Rar, number> = { mythic: 0, legendary: 1, prize: 2, epic: 3, rare: 4, cute: 5, common: 6 };
    const parts: (() => HTMLElement)[] = [
      featured,
      () => section('power', 'sh.powerSub', by('power')),
      () => section('char', 'sh.charSub', by('char').sort((a, b) => (a.price ?? 0) - (b.price ?? 0))),
      () => section('room', 'sh.roomSub', by('room').sort((a, b) => (a.price ?? 0) - (b.price ?? 0))),
      () => section('look', 'sh.lookSub', by('look')),
      () => section('fx', 'sh.fxSub', by('fx').sort((a, b) => (a.price ?? 0) - (b.price ?? 0))),
      () => section('won', 'sh.wonSub', by('won').sort((a, b) => Number(b.state() === 'own') - Number(a.state() === 'own') || rank[a.rar] - rank[b.rar])),
      () => section('season', 'sh.seasonSub', by('season').sort((a, b) => daysUntilSeason(WARDROBE[a.id.slice(3)].how) - daysUntilSeason(WARDROBE[b.id.slice(3)].how))),
      () => section('icons', 'sh.iconsSub', by('icons')),
      () => h('p', { class: 'muted small sh-note' }, sht('sh.note')),
    ];
    if (first) {
      body.replaceChildren(...parts.slice(0, 2).map((f) => f()));
      rest = parts.slice(2);
      resting = window.setTimeout(buildNext, 700);
    } else { rest = []; body.replaceChildren(...parts.map((f) => f())); }
    paintPurse();
  };
  const jump = (c: Sec | 'featured') => {
    if (!sections.has(c)) buildRest();
    const s = sections.get(c);
    if (!s) return;
    const top = s.getBoundingClientRect().top - d.getBoundingClientRect().top + d.scrollTop - cats.offsetHeight - 8;
    d.scrollTo({ top, behavior: reduced() ? 'auto' : 'smooth' });
  };
  const paintCats = (on: string) => cats.replaceChildren(...CATS.map((c) => h('button', {
    class: `sh-cat${c === on ? ' on' : ''}`, role: 'tab', 'aria-selected': String(c === on), type: 'button', 'data-c': c,
    onclick: () => { haptic(); jump(c); },
  }, sht(catKey(c)))));
  // The chip of the section in view lights up as the page scrolls.
  let curCat = 'featured';
  // Measured at most every 120 ms (each read of the sections' places forced a layout per scroll event while art
  // was landing in the tiles).
  let catT = 0;
  d.addEventListener('scroll', () => {
    lastScroll = Date.now();
    later();
    if (!lighting) lighting = window.setTimeout(light, 180);
    if (!catT) catT = window.setTimeout(pickCat, 120);
  }, { passive: true });
  function pickCat() {
    catT = 0;
    const y = d.scrollTop + cats.offsetHeight + 40;
    let cur = 'featured';
    const base = d.getBoundingClientRect().top - d.scrollTop;
    for (const c of CATS) { const s = sections.get(c); if (s && s.getBoundingClientRect().top - base <= y) cur = c; }
    if (cur !== curCat) {
      curCat = cur;
      // Only the strip moves sideways (scrollIntoView would also stop the page's own smooth scroll).
      for (const b of cats.children) { const on = (b as HTMLElement).dataset.c === cur; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); }
      const on = cats.querySelector<HTMLElement>('.on');
      if (on) cats.scrollTo({ left: on.offsetLeft - (cats.clientWidth - on.offsetWidth) / 2, behavior: reduced() ? 'auto' : 'smooth' });
    }
  }

  const refresh = (id?: string) => {
    const y = d.scrollTop;
    paint();
    d.scrollTop = y;
    if (id && !reduced()) { const el = body.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`); if (el) squash(el, 0.12); }
  };

  // --- one piece, large ---
  function openWare(w: Ware) {
    haptic();
    const card = h('div', { class: `sh-card r-${w.rar}` });
    const dim = h('i', { class: 'sh-dim', 'aria-hidden': 'true' });
    // Opened with show() inside the shop page, not showModal(): a second modal makes everything behind it inert, and
    // that alone restyled every element of the shop (~5,000) on open and again on close (0.25–0.7 s at 6× CPU).
    const sheet = h('dialog', { class: 'sh-sheet in-page', 'aria-modal': 'true' }, dim, card);
    // Closing slides the card away first (transform only), then the dialog goes.
    let shutting = false;
    const shut = () => {
      if (shutting) return;
      shutting = true;
      if (reduced() || !sheet.open) { sheet.close(); return; }
      sheet.classList.add('out');
      card.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(40%)', opacity: 0 }], { duration: 180, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' })
        .finished.then(() => sheet.close(), () => sheet.close());
    };
    sheet.addEventListener('cancel', (e) => { e.preventDefault(); shut(); });
    sheet.addEventListener('click', (e) => { if (e.target === sheet || e.target === dim) shut(); });
    sheet.addEventListener('close', () => {
      sheet.remove();
      if (topSheet === shut) topSheet = null;
      // The stall wakes a moment later, not in the same frame as the card leaves (two smaller frames on a slow phone).
      setTimeout(() => { if (!d.querySelector('dialog.sh-sheet')) hold(false); }, 220);
    });
    topSheet = shut;
    hold(true);
    let without = false;
    const paintCard = (justGot = false) => {
      const st = w.state();
      const left = wallet();
      if (st === 'own') without = false;
      const big = without && w.bare ? w.bare() : w.big?.(justGot);
      const art = h('div', { class: `sh-card-art${big ? ' wide' : ''}` }, h('i', { class: 'sh-rays', 'aria-hidden': 'true' }),
        ...sparks(w.rar, 8), big ?? w.art());
      // Try it on: the same place with and without it, one tap apart.
      const tryOn = w.bare && w.big && st !== 'own' ? h('div', { class: 'sh-try', role: 'group', 'aria-label': nwt('nw.tryOn') },
        ...([false, true] as const).map((wear) => h('button', { class: `sh-try-b${without !== wear ? ' on' : ''}`, type: 'button', 'aria-pressed': String(without !== wear),
          onclick: () => { if (without === !wear) return; without = !wear; haptic(6); sfx.tick(); paintCard(); } }, wear ? nwt('nw.tryWith') : nwt('nw.tryWithout')))) : '';
      const acts: Node[] = [];
      if (st === 'buy') {
        const price = w.price ?? 0;
        if (left >= price) {
          acts.push(h('button', { class: 'primary brand-btn sh-buy', type: 'button', onclick: () => {
            if (!w.doBuy?.()) { toast(sht('sh.need', { n: Math.max(0, price - wallet()) })); return; }
            sfx.pop(0, w.rar === 'legendary' || w.rar === 'mythic'); sfx.shimmer(); haptic(20);
            toast(sht('sh.got', { name: w.name }));
            paintCard(true); refresh(w.id);
            o.onChange?.();
          } }, sht('sh.get'), ' ', star(), num(price)));
        } else {
          acts.push(h('p', { class: 'sh-short' }, sht('sh.need', { n: num(price - left) })),
            h('button', { class: 'chip sh-earn-btn', type: 'button', onclick: () => { shut(); close(); setTimeout(() => { location.hash = '#/goals'; }, 60); } }, `✦ ${sht('sh.earn')}`));
        }
      } else if (st === 'own' && w.use) {
        const u = w.use;
        const on = u.active();
        acts.push(h('button', { class: `primary brand-btn sh-use${on ? ' done' : ''}`, type: 'button', disabled: on, onclick: async (e: Event) => {
          const b = e.currentTarget as HTMLButtonElement;
          b.disabled = true;
          try { await u.run(); sfx.tick(); haptic(12); } catch (err) { toast((err as Error).message); }
          paintCard(); refresh(w.id); o.onChange?.();
        } }, on ? `✓ ${sht(u.done)}` : sht(u.label)));
      } else if (st === 'own') acts.push(h('p', { class: 'sh-owned' }, `✓ ${w.id === 'freeze' ? sht('sh.full') : sht('sh.owned')}`));
      const gift = o.giftTo;
      if (gift && w.store && w.price && st !== 'locked') {
        const price = w.price;
        acts.push(h('button', { class: `${st === 'own' ? 'primary brand-btn' : 'chip'} sh-gift-btn`, type: 'button', disabled: wallet() < price, onclick: async (e: Event) => {
          const b = e.currentTarget as HTMLButtonElement;
          const { confirmGift } = await import('./giftSend');
          if (!(await confirmGift(gift.name, h('span', { class: 'gs-confirm-amt' }, w.name ?? '', ' · ', star(), ` ${num(price)}`)))) return;
          b.disabled = true;
          try {
            const { giftPiece } = await import('../together/lightGifts');
            const now = await giftPiece(gift.pid, w.store!, price);
            sfx.pop(0, true); sfx.shimmer(); haptic(20);
            toast(sht(now ? 'sh.giftSent' : 'sh.giftQueued', { name: gift.name }));
            shut(); close();
          } catch (err) { toast((err as Error).message === 'need' ? sht('sh.need', { n: price - wallet() }) : (err as Error).message); b.disabled = false; }
        } }, icon('gift', 18), `${sht('sh.giftThis', { name: gift.name })} · `, star(), num(price)));
      }
      if (st === 'locked') {
        const pr = w.progress?.();
        acts.push(h('p', { class: 'sh-how' }, icon('lock', 18), w.how ?? sht('sh.locked')));
        if (pr) acts.push(h('div', { class: 'sh-prog big', style: `--p:${pr[0] / pr[1]}` }, h('i', {})), h('p', { class: 'small muted' }, sht(w.count ? 'sh.of' : 'sh.days', { n: pr[0], m: pr[1] })));
        const when = w.when?.();
        if (when) acts.push(h('span', { class: 'sh-pill gold' }, when));
      }
      card.replaceChildren(
        h('button', { class: 'icon-btn sh-card-x', 'aria-label': t('common.close'), onclick: shut }, '✕'),
        h('span', { class: 'sh-rar big' }, sht(`sh.r.${w.rar}` as ShopKey)),
        art,
        tryOn,
        h('h2', {}, w.name),
        h('p', { class: 'muted small sh-for' }, sht(w.for), w.when && st !== 'locked' ? ` · ${w.when()}` : ''),
        w.why ? h('p', { class: 'sh-why' }, sht(w.why)) : '',
        ...acts);
      if (justGot && !reduced()) {
        art.classList.add('got');
        if (!big) popIn(art.lastElementChild as Element);
        void import('./actor').then((m) => m.sparkle(art, 18, 0.5));
      }
    };
    d.append(sheet);
    // The open attribute rather than show(): show() moves focus at once, which lays out the whole shop in the click
    // (~130 ms at 6× CPU); the close button takes focus once the card is built.
    sheet.setAttribute('open', '');
    backCloses(sheet);
    const focusX = () => card.querySelector<HTMLElement>('.sh-card-x')?.focus({ preventScroll: true });
    if (reduced()) { paintCard(); focusX(); return; }
    // The tap answers at once: the dim fades in this frame (on the compositor), the card is built in the next task
    // and made ready unseen (pictures decoded, laid out), then it springs in on transform / opacity alone.
    card.style.opacity = '0';
    const frame = () => new Promise((r) => requestAnimationFrame(r));
    void frame().then(() => new Promise((r) => setTimeout(r, 0))).then(() => {
      if (!sheet.open) return;
      paintCard();
      const imgs = [...card.querySelectorAll('img')].map((i) => i.decode().catch(() => {}));
      return Promise.race([Promise.all(imgs), new Promise((r) => setTimeout(r, 450))]).then(frame).then(frame).then(() => {
        if (!sheet.open) return;
        card.style.opacity = '';
        popIn(card, { stiffness: 260, damping: 18 });
        focusX();
      });
    });
  }

  // Updates the "back in / this week" lines and the week's time left once a minute.
  const clock = window.setInterval(() => { if (d.open) paintPurse(); }, 60_000);
  const artT = native ? window.setInterval(() => { if (pending.size) later(); else clearInterval(artT); }, 800) : 0;
  d.addEventListener('close', () => clearInterval(artT), { once: true });
  paint(true);
  paintCats('featured');
  document.body.append(d);
  d.showModal();
  coverWhileOpen(d);
  // Scrolled by the phone while at rest (going native, phase 4); the page takes over for every tap and motion.
  const nativeOff = nativeScreen(d);
  d.addEventListener('close', nativeOff, { once: true });
  quietUntil = Date.now() + 500;
  void paintCounter();
  if (!reduced()) { sfx.whoosh(); popIn(purse); }
  if (o.focus && o.focus !== 'featured') requestAnimationFrame(() => jump(o.focus!));
  // What the server knows (tier, look, prizes won): painted again once it arrives.
  if (await signedIn()) {
    const r = await import('../together/ranks');
    const [s, p] = await Promise.all([r.rankStatus().catch(() => null), r.myPrizes().catch(() => [])]);
    status = s;
    wonItems = (p ?? []).map((x) => x.item).filter((i): i is string => !!i);
    if (d.open) refresh();
  }
}
