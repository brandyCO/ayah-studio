// #/me/room on the phone (ui/room.ts is the web's; docs/native.md): the room as one picture made from its own drawing
// (wall, window, shelves with trophies and badges, the pieces in each place), the user's seated character stood on
// its cushion by the Stage, and a dock built from the room's data: a button per place showing what stands there, Shop,
// Dress up, Share, Stickers. A place opens a kit sheet of its pieces: tap one owned to put it in, one not owned to try
// it in the room behind, then Get it for Light.
import { colN, row, type N } from '../nativeUi';
import { nativeSheet } from '../kit';
import { Taps, alpha, chip, css, drawn, drawnKey, drawnLater, forgetDrawn, iconArt, iconBtn, img, tx, type Built, type Look } from './base';
import { hasArt } from '../nativeUi';
import { safe } from '../nativeUi';
import { cssBox, cssText, tok } from '../tokens';
import '../../ui/room.css';
import { ROOM_ITEMS, SLOTS, buyRoom, ownsRoom, roomLook, roomLookShown, roomTrying, setRoomLook, setRoomTry, type RoomItem, type Slot } from '../../data/roomItems';
import { limitedIn, limitedNow, thisWeek } from '../../data/limited';
import { prizeWins, wallet } from '../../data/garden';
import { streak } from '../../data/journey';
import { badgeStates } from '../../data/badges';
import { rt, type RankKey } from '../../i18n/ranks';
import { nwt } from '../../i18n/news';
import { mpt } from '../../i18n/mePages';
import { haptic, toast } from '../../ui/dom';
import { themeId } from '../../ui/theme';

export const RAR: Record<string, string> = { common: '#ff8c9bb0', rare: '#ff3d8bfd', epic: '#ff8b5cf6', legendary: '#ffe6a100', prize: '#ffe6a100' };
export const name = (id: string) => rt(`rs.i.${id}` as RankKey);
// tileArt lives in roomShop (with the web's sheet): loaded once, then each tile drawn from its markup.
let tileArt: ((slot: Slot, id: string | null) => string) | null = null;
export const tilePic = async (slot: Slot, id: string | null, s: number) => {
  tileArt ??= (await import('../../ui/roomShop')).tileArt;
  return drawnLater(`rs2:${slot}:${id ?? '-'}:${s}`, () => { const e = document.createElement('span'); e.style.cssText = `display:block;width:${s}px;height:${s}px`; e.innerHTML = tileArt!(slot, id); (e.firstElementChild as HTMLElement | null)?.setAttribute('style', 'width:100%;height:100%'); return e; }, s, s);
};

type RoomPic = typeof import('../../ui/room').roomPicture;
type Probe = NonNullable<ReturnType<RoomPic>>;
const colours = (night: boolean) => ({ WALL: night ? '#ff3b3466' : '#fff3e2c7', FLOOR: night ? '#ff5b4a7a' : '#ffc99a6a', FLOOR2: night ? '#ff463a62' : '#ffb5875a' });
let pics: { roomPicture: RoomPic; probe: Probe } | null = null;
// What of the time the room's picture shows (ui/room.ts roomTime), set once that module is in: never the hour, so the picture
// the phone kept is shown after a restart until the sky or the day changes (rig 2026-12-25).
let roomTimeOf = () => String(new Date().getHours());
// The last picture of each size the phone holds (shown under a new one until it lands), and the last one asked for.
const ready = new Map<string, string>(), asked = new Map<string, string>();
// The pictures made while decorating (each piece tried on, and those drawn ahead): let go of when the sheet closes.
const tries = new Set<string>();

/** The room's picture as it shows now (a piece tried on included): the full room, or the smaller one over the
 *  decorate sheet. Its key says everything it shows, so a piece tried on and the same piece put in share it. */
function roomArt(roomPicture: RoomPic, probe: Probe, dec: boolean, first = false) {
  const W = Math.min(innerWidth, 720);
  const dockH = 10 + 78 + 4 + 10 + 48 + 12 + (probe.cups ? 26 : 0);
  // The room fills the screen above the dock (Marwan 2026-12-05: "inside a box", the window cut off): drawn at that
  // height, wider than the phone, starting at the window and the character, swiped sideways to the shelves (as the
  // web's room). The character is drawn into the picture, so it moves with the room. While decorating, the whole
  // room shows above the low sheet, so the piece tried on is seen in place.
  const Hs = dec ? Math.round(W / 1.6) : Math.max(260, Math.round(innerHeight - safe().t - 56 - dockH - safe().b));
  // The window and the character fit on the first screen (the scene's left 55 %); the wall carries on above it.
  const sh = dec ? Hs : Math.min(Hs, Math.round(W * 1.14)), sceneW = dec ? W : Math.round(sh * 1.6);
  const shown = roomLookShown();
  const best = Math.max(streak().best, streak().days);
  const { WALL } = colours(probe.night);
  const sig = JSON.stringify([shown, roomTimeOf(), best, prizeWins().length, badgeStates().filter((b) => b.earned).length, themeId(), probe.sit]);
  const k0 = `roomfull6:${Hs}:${sceneW}:${sh}:${sig}`;
  const k = drawnLater(k0, () => {
    const parts = roomPicture(sceneW, undefined, true);
    if (!parts) return document.createElement('div');
    parts.scene.querySelector('.rm-vig')?.remove(); // no dark edges: the room runs on into the wall above it
    Object.assign(parts.scene.style, { height: `${sh}px`, borderRadius: '0', boxShadow: 'none', aspectRatio: 'auto', position: 'absolute', left: '0', bottom: '0' });
    // The wall above the scene, its stripes carried on up to the top bar (the plain wall only).
    const box = document.createElement('div');
    box.style.cssText = `position:relative;width:${sceneW}px;height:${Hs}px;background:${css(WALL)};overflow:hidden`;
    if (!shown.wall) for (let i = 0; i < 4; i++) {
      const st = document.createElement('i');
      st.style.cssText = `position:absolute;top:0;bottom:0;left:${Math.round(sceneW * (i * 0.25 + 0.1094))}px;width:${Math.round(sceneW * 0.0312)}px;background:${css(probe.night ? '#732e2852' : '#73e6cfac')}`;
      box.append(st);
    }
    box.append(parts.scene);
    return box;
  }, sceneW, Hs, first);
  return { k, key: drawnKey(k0), w: sceneW, h: Hs };
}

/** Every piece of a place, tried on in the decorating room, drawn ahead one at a time (each a few ms of building, then
 *  drawn in the background): the tap shows it at once (Marwan 2026-12-07: "why is it not instant?"). */
let aheadSeq = 0;
function drawPlaceAhead(slot: Slot, ids: (string | null)[]) {
  const me = ++aheadSeq;
  const list = [...ids];
  const step = () => {
    if (me !== aheadSeq || !decorating || !pics) return;
    const id = list.shift();
    if (id === undefined) return;
    const was = roomTrying();
    setRoomTry(slot, id);
    try { const a = roomArt(pics.roomPicture, pics.probe, true); tries.add(a.key); }
    finally { setRoomTry(was?.slot ?? null, was?.id ?? null); }
    window.setTimeout(step, 40);
  };
  window.setTimeout(step, 150);
}
/** The pictures made while decorating let go of, but for what the room shows now (memory: each is a whole room). */
function letGoTries() {
  if (!pics) return;
  const keep = new Set<string>([roomArt(pics.roomPicture, pics.probe, true).key]);
  forgetDrawn([...tries].filter((k) => !keep.has(k)));
  for (const k of [...tries]) if (!keep.has(k)) tries.delete(k);
  for (const [d, k] of ready) if (!keep.has(k) && !hasArt(k)) ready.delete(d);
}

let sendT = 0;
const share = () => { clearTimeout(sendT); sendT = window.setTimeout(() => void import('../../together/ranks').then((m) => m.sendRoom()), 3000); };

/** Draws the room's pictures while the phone is idle, so opening the room shows it at once (Marwan 2026-12-07). */
export function warmRoom(L: Look) { void roomPage(new Taps(), L, () => {}, true).catch(() => {}); }

// A piece seen in a player's room (their profile, a shop window): your own room opens with it tried on, its place's sheet
// over it, to get it or put it back.
let pendingTry: { slot: Slot; id: string } | null = null;
export function openRoomTrying(slot: Slot, id: string) { pendingTry = { slot, id }; location.hash = '#/me/room'; }

export async function roomPage(tp: Taps, L: Look, repaint: () => void, warm = false): Promise<Built> {
  const tryNow = !warm ? pendingTry : null;
  if (tryNow) { pendingTry = null; setRoomTry(tryNow.slot, tryNow.id); }
  const { roomPicture, shareChar, roomTime } = await import('../../ui/room');
  roomTimeOf = roomTime;
  const probe = roomPicture(100);
  if (!probe) {
    const backK = await iconArt('back', 24, L.text);
    const top = row({ p: [10 + safe().t, 12, 8, 12], gap: 6, bg: L.bg },
      iconBtn(backK, tp.on(() => { haptic(6); if (history.length > 1) history.back(); else location.hash = '#/me'; }), mpt('mp.back')),
      tx(mpt('mp.room'), 19, L.text, { wt: 800, grow: 1, ln: 1 }));
    return { top, body: colN({ p: [40, 24, 40, 24], al: 'c', gap: 14 }, tx(mpt('mp.roomMake'), 17, L.text, { ta: 'c' }),
      chip(L, rt('room.edit'), tp.on(() => dressUp(repaint)), true)) };
  }
  // As the web's `.rm-full` (ui/room.ts roomScreen): the room fills the screen on its wall colour, its bar floating on
  // it, the dock on the floor colour below. The web's room is wider than the phone and glides to 80 % of its width;
  // the phone shows that same part of it.
  const night = probe.night;
  const { WALL, FLOOR, FLOOR2 } = colours(night);
  const INK = night ? '#fff3eeff' : '#ff3b2a16';
  const backK = await iconArt('back', 26, '#ff3b2a16');
  const top = row({ p: [10 + safe().t, 12, 6, 12], gap: 8, bg: WALL },
    colN({ w: 40, h: 40, r: 20, bg: '#d9ffffff', edge: [3, '#2e000000'], al: 'c', jc: 'c', label: mpt('mp.back'),
      tap: tp.on(() => { haptic(6); if (history.length > 1) history.back(); else location.hash = '#/me'; }) }, img(backK, 26)),
    tx(mpt('mp.room'), tok('fs-l', 'n') || 20, INK, { wt: 900, grow: 1, ln: 1 }));
  const W = Math.min(innerWidth, 720);
  const look = roomLook();
  pics = { roomPicture, probe };
  // The room as it shows now, wanted first (a piece just tried on jumps the queue).
  const a = roomArt(roomPicture, probe, decorating, true);
  const roomK = await a.k, Hs = a.h, sceneW = a.w, dim = `${sceneW}x${Hs}`;
  if (decorating) tries.add(roomK);
  // Never a blank room (Marwan 2026-12-07: "the whole room disappears and reappears with the change"): until the new
  // picture is on the phone, the last one of this size stays under it, and the new one lands over it.
  const was = asked.get(dim);
  if (was && hasArt(was)) ready.set(dim, was);
  asked.set(dim, roomK);
  if (hasArt(roomK)) ready.set(dim, roomK);
  let under: N | null = null;
  if (!hasArt(roomK)) {
    const same = ready.get(dim);
    if (same) under = img(same, sceneW, Hs);
    else if (decorating) {
      // Decorate just opened and its smaller picture is not in yet: the full room's picture, scaled so its scene fills
      // the box exactly (the scene is the full picture's bottom part, 1.6 times as wide as it is tall).
      const full = [...ready].find(([d]) => d !== dim);
      if (full) {
        const [fw, fh] = full[0].split('x').map(Number), f = sceneW / fw;
        under = img(full[1], sceneW, Math.round(fh * f), { abs: [Hs - Math.round(fh * f), null, null, 0] });
      }
    }
  }
  const pic = colN({ w: sceneW, h: Hs, clip: true }, under, img(roomK, sceneW, Hs, under ? { abs: [0, null, null, 0] } : {}));
  // Opening Decorate shows the room at once too: its smaller picture is drawn while the room is looked at.
  if (!decorating) window.setTimeout(() => { if (pics) void roomArt(pics.roomPicture, pics.probe, true); }, 400);
  const p = probe;
  const room = sceneW > W
    ? row({ id: 'hs:rm-room', hs: true, w: W, h: Hs, self: 'c', rtl: false, bg: WALL, al: 'e' } as Partial<N>, pic)
    : colN({ w: W, h: Hs, self: 'c', rtl: false, bg: WALL }, pic);
  // The dock: a tile per place (`.rm-slot-b`: cream, its piece, a + while empty), then Shop and the chips.
  const plusK = await drawnLater('rm-plus', () => { const e = document.createElement('b'); e.textContent = '+'; e.style.cssText = 'font:900 24px/1 var(--ui-round,system-ui);color:#b5875a'; return e; }, 24, 24);
  const slotBtns = await Promise.all(SLOTS.map(async (s) => colN({ k: s, w: 64, al: 'c', gap: 2, p: [6, 2, 5, 2], r: 16, bg: '#fffff8ec', edge: [4, '#38000000'],
    tap: tp.on(() => openPlace(s, repaint)), label: rt(`rs.${s}` as RankKey) },
    colN({ w: 58, h: 48, r: 10, clip: true, al: 'c', jc: 'c' },
      colN({ op: look[s] ? 1 : 0.5 }, img(await tilePic(s, look[s] ?? null, 58), 58, 48)),
      look[s] ? null : colN({ abs: [12, null, null, 17] }, img(plusK, 24))),
    tx(rt(`rs.${s}` as RankKey), 11, '#ff3b2a16', { wt: 900, ta: 'c', ln: 2, lh: 13 }))));
  // As the web's `.rm-slots`: one row of places scrolling sideways.
  const rows: N[] = [row({ id: 'hs:rm-slots', hs: true, gap: 8, p: [0, 0, 4, 0] } as Partial<N>, ...slotBtns)];
  // `.rm-dock-main .chip`: the app's chip in cream.
  const cb = cssBox('button.chip'), ct = cssText('button.chip');
  const cream = (label: string, tap: string) => colN({ p: [8, 13, 8, 13], r: 99, fit: true, ...cb, bg: '#fffff8ec', al: 'c', jc: 'c', tap, label },
    tx(label, ct.z ?? 14, '#ff3b2a16', { wt: Math.max(ct.wt ?? 700, 700), ln: 1 }));
  const bB = cssBox('button:primary brand-btn'), bT = cssText('button:primary brand-btn');
  const dock = colN({ p: [8, 12, 12 + safe().b, 12], gap: 10, bg: FLOOR },
    colN({ h: 3, bg: FLOOR2, abs: [0, 0, null, 0] }),
    probe.cups ? tx(rt('room.sub', { n: probe.cups }), 13, night ? '#d9f3eeff' : '#ffffffff', { wt: 800, ta: 'c' }) : null,
    ...rows,
    row({ gap: 8, al: 'c' },
      colN({ grow: 1, minH: 46, p: [10, 14, 10, 14], al: 'c', jc: 'c', r: 16, ...bB, label: rt('rs.shop'), tap: tp.on(() => openPlace(undefined, repaint)) },
        tx(`✦ ${rt('rs.shop')}`, bT.z ?? 16, bT.c ?? '#ffffffff', { wt: Math.max(bT.wt ?? 800, 800), ln: 1, f: bT.f })),
      cream(rt('room.edit'), tp.on(() => dressUp(repaint))),
      cream(rt('room.share'), tp.on(() => void shareChar(p.code))),
      cream(rt('st.stickers'), tp.on(() => { haptic(6); void import('../../ui/stickers').then((m) => m.openStickers(p.code)); }))));
  // the place's sheet a moment after the room shows (a piece brought from a player's room, tried on above)
  if (tryNow) setTimeout(() => openPlace(tryNow.slot, repaint), 350);
  return { top, body: colN({ bg: WALL }, room), dock, bg: WALL };
}

function dressUp(repaint: () => void) {
  void import('../../ui/figureBuilder').then((b) => {
    let code: string | null = null;
    try { code = localStorage.getItem('rankFigure') || null; } catch { /* ignore */ }
    b.openBuilder({ figure: code, wins: 0 }, () => repaint());
  });
}

/** A place's pieces in a sheet (no `slot`: the first place). */
let decorating = false;
function openPlace(first: Slot | undefined, repaint: () => void) {
  haptic(6);
  decorating = true;
  repaint();
  let slot: Slot = first ?? 'plant', aheadFor: Slot | null = null;
  const sh = nativeSheet(async (tp, L) => {
    const cur = roomLook()[slot] ?? null;
    const tr = roomTrying();
    const trying = tr?.id ? ROOM_ITEMS.find((r) => r.id === tr.id) ?? null : null;
    const items = ROOM_ITEMS.filter((i) => i.slot === slot);
    // This place's pieces drawn ahead in the room (the last place's let go of first).
    if (aheadFor !== slot) { if (aheadFor) letGoTries(); aheadFor = slot; drawPlaceAhead(slot, [null, ...items.map((i) => i.id)]); }
    const put = (id: string | null) => { setRoomTry(null); setRoomLook(slot, id); haptic(6); share(); repaint(); void sh.update(); };
    const tryOn = (it: RoomItem) => {
      const t = roomTrying();
      if (t && t.slot === it.slot && t.id === it.id) setRoomTry(null); else setRoomTry(it.slot, it.id);
      haptic(6); repaint(); void sh.update();
    };
    const get = (it: RoomItem) => {
      const left = wallet();
      if (left < (it.price ?? 0)) { toast(rt('rs.short', { n: (it.price ?? 0) - left })); return; }
      if (!buyRoom(it)) return;
      setRoomTry(null);
      setRoomLook(it.slot, it.id);
      haptic(14);
      void import('../../ui/sfx').then((m) => m.sfx.pop());
      toast(rt('rs.got', { name: name(it.id) }));
      share(); repaint(); void sh.update();
    };
    const tile = async (it: RoomItem | null): Promise<N> => {
      const id = it?.id ?? null;
      const own = !it || ownsRoom(it);
      const on = cur === id, tryingThis = !!it && trying?.id === it.id;
      const away = !!it?.limited && limitedNow(thisWeek()) !== `rm:${it.id}`;
      const n = it?.limited ? limitedIn(`rm:${it.id}`, thisWeek()) : -1;
      const foot = !it || own ? null : it.win ? tx(rt(`rs.win${it.win}` as RankKey), 10.5, L.muted, { wt: 800, ta: 'c', ln: 2 })
        : away ? tx(n === 1 ? rt('rs.limNext') : rt('rs.limBack', { n }), 10.5, L.muted, { wt: 800, ta: 'c' })
          : tx(`✦ ${it.price}${it.limited ? ` · ${rt('rs.limNow')}` : ''}`, 12, L.text, { wt: 900, ta: 'c' });
      const rc = it ? RAR[it.r] ?? RAR.common : L.line;
      // Picked = gold, tried on = green, with a tick: never purple, the colour of Epic pieces (Marwan 2026-12-05).
      const mark = on ? '#ffffc533' : tryingThis ? '#ff58cc02' : '';
      return colN({ grow: 1, al: 'c', gap: 4, p: [8, 4, 8, 4], r: 16, bg: mark ? alpha(mark, 0.14) : L.card,
        bd: [mark ? 3 : 1.5, mark || (it && it.r !== 'common' ? rc : L.line)], edge: [3, mark || L.line],
        tap: tp.on(() => (own ? put(id) : tryOn(it!))), label: it ? name(it.id) : rt('rs.none') },
        it ? row({ p: [1, 7, 1, 7], r: 99, fit: true, bg: rc }, tx(rt(`rs.r.${it.r}` as RankKey).toUpperCase(), 9, '#ffffffff', { wt: 900 })) : null,
        mark ? colN({ abs: [-6, -6, null, null], w: 24, h: 24, r: 12, bg: mark, al: 'c', jc: 'c', bd: [2, '#ffffffff'] }, tx('✓', 13, '#ffffffff', { wt: 900, ln: 1 })) : null,
        colN({ op: own ? 1 : 0.75 }, img(await tilePic(slot, id, 64), 64)),
        tx(it ? name(it.id) : slot === 'rug' || slot === 'wall' || slot === 'floor' || slot === 'view' ? rt('rs.default') : rt('rs.none'), 12, L.text, { wt: 900, ta: 'c', ln: 2 }),
        foot);
    };
    const tiles = await Promise.all([tile(null), ...items.map((it) => tile(it))]);
    const grid: N[] = [];
    for (let i = 0; i < tiles.length; i += 3) {
      const part = tiles.slice(i, i + 3);
      while (part.length < 3) part.push(colN({ grow: 1 }));
      grid.push(row({ gap: 8, al: 'x' }, ...part));
    }
    const away = trying && !!trying.limited && limitedNow(thisWeek()) !== `rm:${trying.id}`;
    const tryBar = trying ? colN({ gap: 8, p: [10, 12, 10, 12], r: 16, bg: alpha('#ff58cc02', 0.1), bd: [1.5, '#ff58cc02'] },
      tx(nwt('nw.trying', { name: name(trying.id) }), 14, L.text, { wt: 900 }),
      row({ gap: 8, wrap: true },
        trying.win ? tx(rt(`rs.win${trying.win}` as RankKey), 13, L.muted, { wt: 800 })
          : away ? tx(rt('rs.limBack', { n: limitedIn(`rm:${trying.id}`, thisWeek()) }), 13, L.muted, { wt: 800 })
            : chip(L, `${nwt('nw.tryGet')} · ✦ ${trying.price}`, tp.on(() => get(trying)), true),
        chip(L, nwt('nw.tryOff'), tp.on(() => { setRoomTry(null); haptic(6); repaint(); void sh.update(); })))) : null;
    return colN({ gap: 12 },
      row({ gap: 8 }, tx(rt('rs.title'), 20, L.text, { wt: 900, grow: 1 }), tx(`✦ ${wallet()}`, 15, L.text, { wt: 900 })),
      row({ id: 'hs:rs-slots', hs: true, gap: 6 } as Partial<N>, ...SLOTS.map((s) => chip(L, rt(`rs.${s}` as RankKey), tp.on(() => { if (s === slot) return; slot = s; haptic(4); void sh.update(); }), s === slot))),
      tryBar,
      ...grid,
      tx(`${nwt('nw.tryHint')} ${rt('rs.sub')}`, 12, L.muted));
  // A low sheet over a barely dimmed room: what is picked is seen in the room above it (Marwan 2026-12-05).
  }, () => { decorating = false; aheadSeq++; setRoomTry(null); letGoTries(); repaint(); }, false, false, { frac: 0.5, light: true });
}

/** A friend's room, view only: their room as one picture, their character seated in it (a tap: a small hop). */
export function openVisitNative(v: import('../../ui/room').Visit & { name: string | null }) {
  haptic(6);
  void import('./overlay').then(({ overlay }) => overlay('visit', async (tp, L, close) => {
    const { roomPicture, roomTime } = await import('../../ui/room');
    const backK = await iconArt('back', 24, L.text);
    const top = row({ p: [10, 12, 8, 12], gap: 6, bg: L.bg },
      iconBtn(backK, tp.on(() => { haptic(6); close(); }), mpt('mp.back')),
      tx(rt('room.visit', { name: v.name ?? '' }), 22, L.text, { wt: 900, grow: 1, ln: 1 }));
    const W = Math.min(innerWidth, 720), H = Math.round(W * 0.625);
    let parts: ReturnType<typeof roomPicture> = null;
    const k = await drawn(`visit:${W}:${JSON.stringify([v.figure, v.room, v.badges, v.best, roomTime(), themeId()])}`,
      () => { parts = roomPicture(W, v); return parts?.scene ?? document.createElement('div'); }, W, H);
    parts ??= roomPicture(W, v);
    const p = parts as ReturnType<typeof roomPicture>;
    const sitW = Math.round(W * 0.23), sitH = Math.round(sitW * 1.31);
    const room = colN({ w: W, h: H, self: 'c', rtl: false },
      img(k, W, H),
      p ? colN({ abs: [null, null, Math.round(H * 0.15), Math.round(W * 0.29)], w: sitW, h: sitH, tap: tp.on(() => haptic(6)) }, tp.actor('rv-them', p.sit, sitW, sitH)) : null);
    return { top, body: colN({ p: [0, 0, 120, 0], gap: 14 }, room, tx(rt('room.visitSub'), 13, L.muted, { ta: 'c', p: [0, 16, 0, 16] })) };
  }));
}
