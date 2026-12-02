// #/me/room on the phone (ui/room.ts is the web's; docs/native.md): the room as one picture made from its own drawing
// (wall, window, shelves with trophies and badges, the pieces in each place), the user's seated character stood on
// its cushion by the Stage, and a dock built from the room's data: a button per place showing what stands there, Shop,
// Dress up, Share, Stickers. A place opens a kit sheet of its pieces: tap one owned to put it in, one not owned to try
// it in the room behind, then Get it for Light.
import { colN, row, type N } from '../nativeUi';
import { nativeSheet } from '../kit';
import { Taps, alpha, chip, drawn, iconArt, iconBtn, img, tx, type Built, type Look } from './base';
import { ROOM_ITEMS, SLOTS, buyRoom, ownsRoom, roomLook, roomLookShown, roomTrying, setRoomLook, setRoomTry, type RoomItem, type Slot } from '../../data/roomItems';
import { limitedIn, limitedNow, thisWeek } from '../../data/limited';
import { prizeWins, wallet } from '../../data/garden';
import { streak } from '../../data/journey';
import { badgeStates } from '../../data/badges';
import { rt, type RankKey } from '../../i18n/ranks';
import { nwt } from '../../i18n/news';
import { mpt } from '../../i18n/mePages';
import { haptic, toast } from '../../ui/dom';
import { star } from '../../ui/lightChip';
import { themeId } from '../../ui/theme';

const RAR: Record<string, string> = { common: '#ff8c9bb0', rare: '#ff3d8bfd', epic: '#ff8b5cf6', legendary: '#ffe6a100', prize: '#ffe6a100' };
const name = (id: string) => rt(`rs.i.${id}` as RankKey);
// tileArt lives in roomShop (with the web's sheet): loaded once, then each tile drawn from its markup.
let tileArt: ((slot: Slot, id: string | null) => string) | null = null;
const tilePic = async (slot: Slot, id: string | null, s: number) => {
  tileArt ??= (await import('../../ui/roomShop')).tileArt;
  return drawn(`rs2:${slot}:${id ?? '-'}:${s}`, () => { const e = document.createElement('span'); e.style.cssText = `display:block;width:${s}px;height:${s}px`; e.innerHTML = tileArt!(slot, id); (e.firstElementChild as HTMLElement | null)?.setAttribute('style', 'width:100%;height:100%'); return e; }, s, s);
};

let sendT = 0;
const share = () => { clearTimeout(sendT); sendT = window.setTimeout(() => void import('../../together/ranks').then((m) => m.sendRoom()), 3000); };

export async function roomPage(tp: Taps, L: Look, repaint: () => void): Promise<Built> {
  const backK = await iconArt('back', 24, L.text);
  const starK = await drawn('sh-star', () => star(), 24, 24);
  const top = row({ p: [10, 12, 8, 12], gap: 6, bg: L.bg },
    iconBtn(backK, tp.on(() => { haptic(6); if (history.length > 1) history.back(); else location.hash = '#/me'; }), mpt('mp.back')),
    tx(mpt('mp.room'), 24, L.text, { wt: 900, grow: 1, ln: 1 }),
    row({ gap: 4, p: [6, 12, 6, 10], r: 99, fit: true, bg: L.soft, bd: [1.5, L.line], tap: tp.on(() => void import('../../ui/shop').then((m) => m.openShop({ focus: 'room', onChange: repaint }))) },
      img(starK, 20), tx(wallet().toLocaleString(), 15, L.text, { wt: 900 })));
  const { roomPicture, shareChar } = await import('../../ui/room');
  const W = Math.min(innerWidth, 720), H = Math.round(W * 0.625);
  const sky = new Date().getHours();
  const best = Math.max(streak().best, streak().days);
  const sig = JSON.stringify([roomLookShown(), sky, best, prizeWins().length, badgeStates().filter((b) => b.earned).length, themeId()]);
  let parts: ReturnType<typeof roomPicture> = null;
  const roomK = await drawn(`room:${W}:${sig}`, () => { parts = roomPicture(W); return parts?.scene ?? document.createElement('div'); }, W, H);
  parts ??= roomPicture(W);
  if (!parts) {
    return { top, body: colN({ p: [40, 24, 40, 24], al: 'c', gap: 14 }, tx(mpt('mp.roomMake'), 17, L.text, { ta: 'c' }),
      chip(L, rt('room.edit'), tp.on(() => dressUp(repaint)), true)) };
  }
  const p = parts;
  const sitW = Math.round(W * 0.23), sitH = Math.round(sitW * 1.31);
  const room = colN({ w: W, h: H, self: 'c', rtl: false },
    img(roomK, W, H),
    colN({ abs: [null, null, Math.round(H * 0.15), Math.round(W * 0.29)], w: sitW, h: sitH, tap: tp.on(() => haptic(6)) }, tp.actor('rm-me', p.sit, sitW, sitH)));
  const look = roomLook();
  const slotBtns = await Promise.all(SLOTS.map(async (s) => colN({ k: s, w: 74, al: 'c', gap: 4, p: [6, 4, 8, 4], r: 16, bg: look[s] ? L.card : L.soft, bd: [1.5, look[s] ? L.accent : L.line], edge: [3, L.line],
    tap: tp.on(() => openPlace(s, repaint)), label: rt(`rs.${s}` as RankKey) },
    img(await tilePic(s, look[s] ?? null, 52), 52), tx(rt(`rs.${s}` as RankKey), 11.5, L.text, { wt: 800, ta: 'c', ln: 1 }))));
  const rows: N[] = [];
  for (let i = 0; i < slotBtns.length; i += 4) rows.push(row({ gap: 8, jc: 'c' }, ...slotBtns.slice(i, i + 4)));
  const body = colN({ p: [0, 0, 120, 0], gap: 14 },
    room,
    colN({ p: [0, 16, 0, 16], gap: 12 },
      p.cups ? tx(rt('room.sub', { n: p.cups }), 13, L.muted, { ta: 'c' }) : null,
      ...rows,
      row({ gap: 8, wrap: true, jc: 'c' },
        chip(L, `✦ ${rt('rs.shop')}`, tp.on(() => openPlace(undefined, repaint)), true),
        chip(L, rt('room.edit'), tp.on(() => dressUp(repaint))),
        chip(L, rt('room.share'), tp.on(() => void shareChar(p.code))),
        chip(L, rt('st.stickers'), tp.on(() => { haptic(6); void import('../../ui/stickers').then((m) => m.openStickers(p.code)); })))));
  return { top, body };
}

function dressUp(repaint: () => void) {
  void import('../../ui/figureBuilder').then((b) => {
    let code: string | null = null;
    try { code = localStorage.getItem('rankFigure') || null; } catch { /* ignore */ }
    b.openBuilder({ figure: code, wins: 0 }, () => repaint());
  });
}

/** A place's pieces in a sheet (no `slot`: the first place). */
function openPlace(first: Slot | undefined, repaint: () => void) {
  haptic(6);
  let slot: Slot = first ?? 'plant';
  const sh = nativeSheet(async (tp, L) => {
    const cur = roomLook()[slot] ?? null;
    const tr = roomTrying();
    const trying = tr?.id ? ROOM_ITEMS.find((r) => r.id === tr.id) ?? null : null;
    const items = ROOM_ITEMS.filter((i) => i.slot === slot);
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
      return colN({ grow: 1, al: 'c', gap: 4, p: [8, 4, 8, 4], r: 16, bg: on || tryingThis ? alpha(L.accent, 0.12) : L.card,
        bd: [on || tryingThis ? 2.5 : 1.5, on || tryingThis ? L.accent : it && it.r !== 'common' ? rc : L.line], edge: [3, L.line],
        tap: tp.on(() => (own ? put(id) : tryOn(it!))), label: it ? name(it.id) : rt('rs.none') },
        it ? row({ p: [1, 7, 1, 7], r: 99, fit: true, bg: rc }, tx(rt(`rs.r.${it.r}` as RankKey).toUpperCase(), 9, '#ffffffff', { wt: 900 })) : null,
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
    const tryBar = trying ? colN({ gap: 8, p: [10, 12, 10, 12], r: 16, bg: alpha(L.accent, 0.1), bd: [1.5, L.accent] },
      tx(nwt('nw.trying', { name: name(trying.id) }), 14, L.text, { wt: 900 }),
      row({ gap: 8, wrap: true },
        trying.win ? tx(rt(`rs.win${trying.win}` as RankKey), 13, L.muted, { wt: 800 })
          : away ? tx(rt('rs.limBack', { n: limitedIn(`rm:${trying.id}`, thisWeek()) }), 13, L.muted, { wt: 800 })
            : chip(L, `${nwt('nw.tryGet')} · ✦ ${trying.price}`, tp.on(() => get(trying)), true),
        chip(L, nwt('nw.tryOff'), tp.on(() => { setRoomTry(null); haptic(6); repaint(); void sh.update(); })))) : null;
    return colN({ gap: 12 },
      row({ gap: 8 }, tx(rt('rs.title'), 20, L.text, { wt: 900, grow: 1 }), tx(`✦ ${wallet()}`, 15, L.text, { wt: 900 })),
      row({ wrap: true, gap: 6 }, ...SLOTS.map((s) => chip(L, rt(`rs.${s}` as RankKey), tp.on(() => { if (s === slot) return; slot = s; haptic(4); void sh.update(); }), s === slot))),
      tryBar,
      ...grid,
      tx(`${nwt('nw.tryHint')} ${rt('rs.sub')}`, 12, L.muted));
  }, () => { if (roomTrying()) { setRoomTry(null); repaint(); } });
}

/** A friend's room, view only: their room as one picture, their character seated in it (a tap: a small hop). */
export function openVisitNative(v: import('../../ui/room').Visit & { name: string | null }) {
  haptic(6);
  void import('./overlay').then(({ overlay }) => overlay('visit', async (tp, L, close) => {
    const { roomPicture } = await import('../../ui/room');
    const backK = await iconArt('back', 24, L.text);
    const top = row({ p: [10, 12, 8, 12], gap: 6, bg: L.bg },
      iconBtn(backK, tp.on(() => { haptic(6); close(); }), mpt('mp.back')),
      tx(rt('room.visit', { name: v.name ?? '' }), 22, L.text, { wt: 900, grow: 1, ln: 1 }));
    const W = Math.min(innerWidth, 720), H = Math.round(W * 0.625);
    let parts: ReturnType<typeof roomPicture> = null;
    const k = await drawn(`visit:${W}:${JSON.stringify([v.figure, v.room, v.badges, v.best, new Date().getHours(), themeId()])}`,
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
