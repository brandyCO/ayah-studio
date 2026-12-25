// Profiles built by the phone (docs/native.md): the Me tab (your own profile) and any player's page opened over a screen
// (sid `profile`). From the Ranks data kept on the phone, then the server's answer; Follow, Add friend, Accept, the "what
// others see" switches call the same functions as the web page.
//
// Laid out as Duolingo's profile, measured on Marwan's screenshots at a 390 dp phone (24 Dec, "the way profile screen is"):
// the name as the title with plain icons, the character large on a pale band of its own colour (~200 dp, the figure ~186 dp
// tall standing on the band's foot), then white space instead of cards: a caps identity line, three plain counts, one wide
// chunky button (46 dp, 14 dp corners, 2 dp outline, 4 dp foot) beside a square one, caps section labels (15 dp, heavy,
// muted) ~28 dp apart over bordered tiles (2 dp, 16 dp corners) and big badges (72 dp). docs/style.md, "Profile".
import { colN, row, safe, type N } from '../nativeUi';
import { nativeSheet } from '../kit';
import { Taps, alpha, bar, card, drawn, drawnDone, drawnLater, drawnReady, iconArt, imageArt, img, look, mix, surface, svgArt, tx, ui, signInHero, type Built, type Look, SEP } from './base';
import { SHOW, answerFriend, askFriend, followPlayer, friendInvite, friendInviteLink, myFlag, myShow, peekKept, peekProfile, rankProfile, removeFriend, sendProfile, tierOf, unfollowPlayer, type Friends, type Profile, type Row, type ShowKey } from '../../together/ranks';
import { account } from '../../cloud/auth';
import { BADGES, badgeStates } from '../../data/badges';
import { streak, stats } from '../../data/journey';
import { levelProgress, myXp } from '../../data/xp';
import { ft } from '../../i18n/friends';
import { rt, type RankKey } from '../../i18n/ranks';
import { mpt } from '../../i18n/mePages';
import { dir, locale, t } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { myFigureCode } from '../../ui/actor';
import type { StageActor } from '../stageActor';
import { figPic } from './peopleParts';
import { haptic, toast } from '../../ui/dom';

const TIER_RING = ['#ffc47a4c', '#ffa9b0f2', '#ff5fcfc0', '#ffe891aa', '#fff2c14e'];
const num = (n: number) => n.toLocaleString(locale());
const tcOf = (tier: number) => TIER_RING[tier] ?? TIER_RING[0];
// His measurements (dp): side margin, room between sections, the band and the figure on it.
const SIDE = 16, SEC = 28, BAND = 200, ROOM_H = 260, FIG_W = 156, FIG_H = 194, BIG_W = 196, BIG_H = 244;

const lastPic = new Map<string, string>();
/** A picture whose key changed (the league's colour came in with the server's answer) keeps showing the one before
 *  until its own is on the phone (QA 12 Dec: the avatar went to an empty disc for seconds on a slow phone). */
function steady(slot: string, key: string, paint?: () => void): string {
  if (!key) return key;
  if (drawnReady(key)) { lastPic.set(slot, key); return key; }
  const prev = lastPic.get(slot);
  const shown = prev && drawnReady(prev) ? prev : key;
  void drawnDone(key).then((ok) => { if (!ok) return; lastPic.set(slot, key); if (shown !== key) paint?.(); });
  return shown;
}

/** The profile's banner, the page's own look kept (coordinator 24 Dec, "use his banner"): the league's colour deepening down
 *  a 160° slope, a light from the top right and a faint khatam pattern, behind the title and the character. One drawing
 *  from the screen's top to the band's foot, cut in two pictures: the title bar's slice and the band's (so they meet
 *  exactly at rest and the title bar keeps its slice while the page scrolls under it). The ink: deep night, which reads
 *  on every league's colour (≥ 4:1 on the deepest, clay). */
export const BAN_INK = '#ff1c1433';
const hex = (c: string) => '#' + c.slice(3);
const bannerSvg = (tc: string, W: number, H: number) => {
  const a = hex(mix(tc, '#ff1b1040', 0.85)), b = hex(mix(tc, '#ff120a30', 0.35)), hi = hex(mix(tc, '#ffffffff', 0.75));
  const an = (160 * Math.PI) / 180, vx = Math.sin(an), vy = -Math.cos(an), half = (Math.abs(W * vx) + Math.abs(H * vy)) / 2;
  const [x1, y1, x2, y2] = [W / 2 - vx * half, H / 2 - vy * half, W / 2 + vx * half, H / 2 + vy * half].map((v) => v.toFixed(1));
  // the khatam: two squares, one turned 45°, a 30 px tile, faded out from a point up and to the right
  const star = 'M9 4h12v12H9zM15 1.5l8.5 8.5-8.5 8.5-8.5-8.5z';
  return `<defs><linearGradient id="bg" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`
    + `<radialGradient id="hi" cx=".85" cy="0" r=".9" gradientTransform="translate(.85 0) scale(1 1.33) translate(-.85 0)"><stop offset="0" stop-color="${hi}"/><stop offset=".55" stop-color="${hi}" stop-opacity="0"/></radialGradient>`
    + `<pattern id="kh" width="30" height="30" patternUnits="userSpaceOnUse"><path d="${star}" transform="translate(0 5)" fill="none" stroke="#fff" stroke-width="1.3" stroke-linejoin="round"/></pattern>`
    + `<radialGradient id="km" cx=".7" cy=".4" r=".75"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><mask id="m"><rect width="${W}" height="${H}" fill="url(#km)"/></mask></defs>`
    + `<rect width="${W}" height="${H}" fill="url(#bg)"/><rect width="${W}" height="${H}" fill="url(#hi)"/><rect width="${W}" height="${H}" fill="url(#kh)" mask="url(#m)" opacity=".16"/>`;
};
/** The banner's two slices for a screen `W` wide whose title bar is `topH` tall: [title bar, band]. */
export function bannerPics(tier: number, W: number, topH: number): Promise<[string, string]> {
  const tc = tcOf(tier), H = topH + BAND, inner = bannerSvg(tc, W, H);
  return Promise.all([svgArt(`pban:t:${tier}:${W}:${topH}`, inner, W, topH, '#ffffffff', `0 0 ${W} ${topH}`),
    svgArt(`pban:b:${tier}:${W}:${topH}`, inner, W, BAND, '#ffffffff', `0 ${topH} ${W} ${BAND}`)]);
}
/** The title bar on the banner: its slice behind, `kids` over it (back, the name, the icons). */
export async function bannerTop(tier: number, slot: string, paint: () => void, ...kids: (N | null)[]): Promise<{ top: N; heroK: string; W: number }> {
  const W = Math.round(innerWidth), topH = 56 + safe().t;
  const [tk, hk] = await bannerPics(tier, W, topH);
  const topK = steady(`bant:${slot}`, tk, paint), heroK = steady(`banb:${slot}`, hk, paint);
  const top = row({ h: topH, p: [8 + safe().t, 8, 4, SIDE], gap: 2, al: 'c', bg: mix(tcOf(tier), '#ff1b1040', 0.85), clip: true },
    topK ? img(topK, W, topH, { abs: [0, null, null, 0] }) : null, ...kids);
  return { top, heroK, W };
}

// —— the pieces, in his sizes ——
/** A caps section label (OVERVIEW, FRIEND STREAKS), with a › to the whole list when there is one. */
let chevK = '';
/** The › of a section or a row: the app's chevron, pointing the way the language reads. */
const chevron = (L: Look) => iconArt(dir() === 'rtl' ? 'left' : 'right', 22, L.muted).then((k) => (chevK = k));
const label = (L: Look, s: string, more?: string) => row({ gap: 8, al: 'c', minH: 32 },
  tx(s.toLocaleUpperCase(locale()), 15, L.muted, { wt: 900, ls: 0.8, grow: 1, ln: 1 }),
  more ? colN({ w: 44, h: 32, al: 'e', jc: 'c', tap: more, label: s }, img(chevK, 22)) : null);
const section = (k: string, ...kids: (N | null | false | undefined)[]) => colN({ k, gap: 12, p: [SEC, 0, 0, 0] }, ...kids);
/** A control's outline: light like his (#E5E5E5) but still 3:1 against the page for the foot. */
const lineOf = (L: Look) => mix(L.outline, L.line, 0.35), footOf = (L: Look) => mix(L.outline, L.line, 0.6);
/** A bordered tile (his OVERVIEW boxes): an icon, the number big, its name under it. */
const tile = (L: Look, k: string, ic: N | null, value: string, sub: string, o: Partial<N> & { eye?: string } = {}) => {
  const { eye, ...n } = o;
  return row({ k, grow: 1, gap: 10, al: 'c', p: [12, eye ? 30 : 12, 12, 12], r: 16, bg: L.card, bd: [2, L.line], minH: 64, ...n },
    ic ? colN({ w: 28, h: 28, al: 'c', jc: 'c' }, ic) : null,
    colN({ grow: 1, gap: 0 }, tx(value, 18, L.text, { wt: 900, ln: 1 }), tx(sub, 13, L.muted, { wt: 700, ln: 2, lh: 16 })),
    // hidden from others (your own page): a small crossed eye in the corner, the tile itself as bright as the rest
    eye ? img(eye, 18, 18, { abs: [10, 10, null, null] }) : null);
};
/** A crossed eye (24 × 24): a stat others do not see. */
const EYE_OFF = '<g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/><path d="M4 3.5l16.5 17"/></g>';
/** Two tiles a row, the last one alone keeping its half. */
const pairs = (rows: N[], k: string): N[] => {
  const out: N[] = [];
  for (let i = 0; i < rows.length; i += 2) out.push(row({ k: `${k}${i}`, gap: 12, al: 's' }, rows[i], rows[i + 1] ?? colN({ k: 'sp', grow: 1 })));
  return out;
};
/** His chunky button (ADD FRIENDS, FOLLOW): 46 dp, 14 dp corners, a 2 dp outline and a 4 dp foot; filled for the main act. */
const wideBtn = (L: Look, k: string, text: string, tap: string, o: { primary?: boolean; icon?: string; c?: string } = {}) => {
  // text on the theme's accent in its own ink (dark on the bright night accent: white there read at about 2:1)
  const fill = o.c ?? L.accent, ink = fill === L.accent ? L.ink : '#ffffffff';
  return row({ k, grow: 1, h: 46, r: 14, gap: 8, al: 'c', jc: 'c', p: [0, 12, 0, 12], tap, label: text,
    ...(o.primary ? { bg: fill, edge: [4, mix(fill, '#ff000000', 0.7)] as [number, string] } : { bg: L.card, bd: [2, lineOf(L)] as [number, string], edge: [4, footOf(L)] as [number, string] }) },
    o.icon ? img(o.icon, 20) : null,
    tx(text.toLocaleUpperCase(locale()), 15, o.primary ? ink : L.text, { wt: 900, ls: 0.8, ln: 1 }));
};
/** The square beside it (his QR button): 50 × 46, the same outline and foot. */
const squareBtn = (L: Look, k: string, icon: string, tap: string, text: string) =>
  colN({ k, w: 50, h: 46, r: 14, al: 'c', jc: 'c', bg: L.card, bd: [2, lineOf(L)], edge: [4, footOf(L)], tap, label: text }, img(icon, 24));
/** A small pill in the identity line (Follows you, Friends, the lamp). */
const pill = (L: Look, s: string, c = L.muted, bg = alpha(L.text, L.dark ? 0.1 : 0.06)) =>
  row({ p: [3, 10, 3, 10], r: 99, bg, fit: true }, tx(s, 12, c, { wt: 800, ln: 1 }));

/** The profile's pieces: [band with the character, …sections]. */
async function profileKids(tp: Taps, L: Look, p: Profile, o: { mine: boolean; guest?: boolean; heroK: string; W: number; change: (next: Profile) => void; refresh: () => void; paint: () => void; actor?: (id: string) => StageActor | undefined }): Promise<N[]> {
  const pid = p.pid!;
  const tier = p.tier ?? 0;
  const tc = tcOf(tier);
  const fig = p.private ? null : o.mine ? myFigureCode() : p.figure ?? null;
  // Your own band always holds a character: the app's own until you make yours (QA 2026-12-07: an empty teal circle).
  const code = fig ?? (o.mine && !p.private ? await import('../../ui/figure').then((m) => m.encode(m.DEFAULT)) : null);
  const slot = o.mine ? 'me' : pid;
  const name = p.name ?? rt('rk.private');
  const out: N[] = [];
  await chevron(L);

  // —— the hero: the character standing large in the middle of their own room, cropped round them (Marwan 24 Dec, "the
  // character in the middle … that place to be the room itself … when it's pressed it opens the whole room"; no profile
  // picture, as Duolingo's). A tap opens the whole room; yours has Dress up at hand. A player keeping private: the banner
  // and the plain avatar disc. Earned frames stay where small avatars show (boards, friends, Ranks). ——
  const band = !p.private && code ? await roomBand(p, o.mine, slot, o.W, o.paint) : null;
  const room = band?.k ?? '';
  const openRoom = tp.on(() => {
    haptic(6);
    if (o.mine) { location.hash = '#/me/room'; return; }
    void import('../../ui/room').then((m) => m.openVisit({ name: p.name, figure: p.figure ?? null, room: p.room ?? null, badges: p.badges?.top }));
  });
  let heroKids: (N | null)[];
  if (code && room) {
    const [doorK, shirtK] = await Promise.all([iconArt(dir() === 'rtl' ? 'left' : 'right', 16, '#ffffffff'), o.mine ? iconArt('shirt', 20, '#ffffffff') : Promise.resolve('')]);
    const chip = (k: string, text: string, ic: string, tap: string, end: boolean) => row({ k, abs: [12, end ? 12 : null, null, end ? null : 12], h: 32, r: 16,
      p: [0, end ? 14 : 10, 0, end ? 10 : 14], gap: 6, al: 'c', fit: true, bg: '#73000000', tap, label: text },
      end ? img(ic, 20) : null, tx(text, 13, '#ffffffff', { wt: 800, ln: 1 }), end ? null : img(ic, 16));
    const at: [number, null, null, number] = [ROOM_H - BIG_H - 6, null, null, (o.W - BIG_W) / 2];
    const still = await standStill(`pf-${slot}`, code, o.actor);
    heroKids = [
      // the room's own wall and floor until its picture is in, never an empty band (rig 2026-12-25: Me after a cold start)
      colN({ abs: [0, null, null, 0], w: o.W, h: ROOM_H, bg: band!.wall }),
      colN({ abs: [band!.floorY, null, null, 0], w: o.W, h: ROOM_H - band!.floorY, bg: band!.floor }),
      img(room, o.W, ROOM_H, { abs: [0, null, null, 0], rtl: false }),
      colN({ abs: [ROOM_H - 30, null, null, (o.W - 150) / 2], w: 150, h: 28, r: -1, bg: '#2e000000' }),
      // The character is the biggest thing here (Marwan 24 Dec: the character in the middle, the costume easy to read).
      // Their still picture stands in their place until the phone's own character is ready to stand there.
      still ? img(still, BIG_W, Math.round(BIG_W * 1.31), { k: 'still', abs: at }) : null,
      { ...tp.actor(`pf-${slot}`, code, BIG_W, BIG_H), abs: at },
      chip('rmc', o.mine ? mpt('mp.room') : ft('fr.visit'), doorK, openRoom, false),
      o.mine ? chip('dress', rt('room.edit'), shirtK, tp.on(() => { haptic(8); dressUp(o.paint); }), true) : null,
    ];
  } else {
    const { avatar } = await import('../../ui/rankAvatars');
    const k0 = await drawn(`pav4:${p.private ? 'x' : `${p.avatar ?? 0}:${p.frame ?? 0}`}:${tier}`, () => avatar(p.private ? null : p.avatar ?? 0, tier, 120, p.frame ?? 0, null), 168, 168, true);
    heroKids = [img(o.heroK, o.W, BAND, { abs: [0, null, null, 0] }),
      code ? { ...tp.actor(`pf-${slot}`, code, FIG_W, FIG_H), abs: [BAND - FIG_H - 6, null, null, null] }
        : img(steady(`av:${slot}`, k0, o.paint), 168, 168, { anim: 'bob', abs: [BAND - 168 - 10, null, null, null] })];
  }
  const bandH = code && room ? ROOM_H : BAND;

  // —— identity: flag, league, when they joined; their pills ——
  const flagK = !p.private && p.flag ? await imageArt(`flags/${p.flag.toLowerCase()}.svg`, 22, 16) : '';
  const bits: string[] = [];
  if (p.tier !== undefined && !o.guest) bits.push(rt(`rk.tier.${tierOf(p.tier)}` as RankKey));
  const made = o.mine ? account()?.created : undefined;
  if (made) { const d = new Date(made); if (!isNaN(+d)) bits.push(ft('fr.since', { date: d.toLocaleDateString(locale(), { month: 'long', year: 'numeric' }) })); }
  const fw = p.follow;
  const pills: (N | null)[] = [
    p.relation === 'friend' ? pill(L, `✓ ${ft('fr.friends')}`, L.dark ? '#ff7ff0c8' : '#ff0e6b58', L.dark ? '#247ff0c8' : '#1f12806a') : null,
    !o.mine && fw?.back ? pill(L, ft('fr.followsYou')) : null,
    p.lamp && !p.private ? pill(L, rt(`rk.lamp${p.lamp}` as RankKey), L.text, alpha('#ffffc83d', 0.22)) : null,
    (p.dv || (o.mine && (await import('../../data/devoted')).isDevoted())) && !p.private ? await import('./devotedTag').then((m) => m.memberBadge(L, false, o.mine ? undefined : p.dvm ?? 0)) : null,
  ];
  const who = flagK || bits.length || pills.some(Boolean) ? row({ k: 'who', gap: 8, al: 'c', wrap: true },
    flagK ? img(flagK, 22, 16, { r: 3 }) : null,
    bits.length ? tx(bits.join(SEP()).toLocaleUpperCase(locale()), 13, L.muted, { wt: 800, ls: 0.6, ln: 2 }) : null, ...pills) : null;
  out.push(colN({ k: 'hero', id: 'gdMe' },
    colN({ h: bandH, ...(code && room ? { tap: openRoom, label: o.mine ? mpt('mp.room') : ft('fr.visit') } : {}) }, ...heroKids),
    who ? colN({ k: 'whobox', jc: 'c', p: [20, SIDE, 0, SIDE] }, who) : null));

  const kids: (N | null)[] = [];
  // —— three plain counts: level, following, followers ——
  const signIn = () => void import('../../ui/account').then((m) => m.openAccount());
  const list = (which: 'followers' | 'following') => tp.on(() => { if (o.guest) signIn(); else void import('../../ui/friends').then((m) => m.openFollowList(pid, which, name, () => {})); });
  const count = (k: string, n: string, sub: string, tap?: string) => colN({ k, grow: 1, gap: 1, tap, label: tap ? `${n} ${sub}` : undefined },
    tx(n, 17, L.text, { wt: 900, ln: 1 }), tx(sub, 13, L.muted, { wt: 700, ln: 1 }));
  const lv = p.xp != null ? levelProgress(p.xp).level : null;
  kids.push(row({ k: 'counts', gap: 8, al: 's', p: [14, 0, 0, 0] },
    lv != null ? count('lv', num(lv), ft('fr.level')) : null,
    fw ? count('fing', num(fw.following), ft('fr.followingN'), list('following')) : null,
    fw ? count('fol', num(fw.followers), ft('fr.followers'), list('followers')) : null));
  // the way to the next level, small (yours opens the level page)
  if (p.xp != null && lv != null && lv < 50) {
    const { p: f, need } = levelProgress(p.xp), left = ft('fr.levelNext', { n: num(need) });
    kids.push(row({ k: 'lvbar', gap: 10, al: 'c', p: [10, 0, 0, 0], ...(o.mine && !o.guest ? { tap: tp.on(() => { location.hash = '#/me/level'; }), label: left } : {}) },
      colN({ grow: 1 }, bar(L, f, '#ff6c5ce7', 8)), tx(left, 13, L.muted, { wt: 700, ln: 1 })));
  }

  // —— the buttons: yours ADD FRIENDS + edit; theirs FOLLOW + the friend act ——
  const acts: N[] = [];
  if (o.mine && !o.guest) {
    const [usK, penK, qrK] = await Promise.all([iconArt('users', 20, L.text), iconArt('pen', 22, L.text), svgArt('qr', QR_ICON, 24, 24, L.text)]);
    acts.push(wideBtn(L, 'addf', ft('fr.addFriends'), tp.on(() => {
      haptic(8);
      void (async () => {
        try { await shareInvite(pid); }
        catch (e) { toast((e as Error).message); }
      })();
    }), { icon: usK }), squareBtn(L, 'qr', qrK, tp.on(() => { haptic(6); qrSheet(pid, name); }), ft('fr.qr')),
    squareBtn(L, 'edit', penK, tp.on(() => { haptic(6); editSheet(p, o.change); }), ft('fr.edit')));
  } else if (!o.mine && !o.guest) {
    const go = (next: Profile, fn: () => Promise<unknown>, done?: (r: unknown) => void) => tp.on(() => {
      haptic(10);
      const was = p;
      o.change(next);
      void fn().then((r) => { done?.(r); o.refresh(); }).catch((e) => { toast((e as Error).message); o.change(was); });
    });
    const accent = mix(tc, '#ff000000', 0.85);
    if (fw) acts.push(fw.on ? wideBtn(L, 'follow', `✓ ${ft('fr.followingBtn')}`, go({ ...p, follow: { ...fw, on: false, followers: Math.max(0, fw.followers - 1) } }, () => unfollowPlayer(pid)))
      : wideBtn(L, 'follow', fw.back ? ft('fr.followBack') : `＋ ${ft('fr.follow')}`, go({ ...p, follow: { ...fw, on: true, followers: fw.followers + 1 } }, () => followPlayer(pid)), { primary: true, c: L.accent ?? accent }));
    if (p.relation === 'none') acts.push(squareBtn(L, 'ask', await iconArt('users', 24, L.text), go({ ...p, relation: 'sent' }, () => askFriend(pid), (r) => toast(r === 'friend' ? ft('fr.joined') : ft('fr.sent'))), ft('fr.add')));
    else if (p.relation === 'sent') acts.push(squareBtn(L, 'ask', await iconArt('clock', 24, L.muted), go({ ...p, relation: 'none' }, () => removeFriend(pid)), `${ft('fr.sent')}${SEP()}${ft('fr.cancel')}`));
    else if (p.relation === 'friend') acts.push(
      squareBtn(L, 'gift', await iconArt('gift', 24, L.text), tp.on(() => void import('../../ui/giftSend').then((m) => m.openGiftSheet(pid, name))), ft('fr.gift')),
      squareBtn(L, 'duel', await iconArt('swords', 24, L.text), tp.on(() => void import('./social').then((m) => m.challengePickerNative({ pid, name }, o.refresh))), (await import('../../i18n/challenges')).clt('cl.challenge')));
    if (p.relation === 'asked') kids.push(row({ k: 'asked', gap: 12, p: [16, 0, 0, 0] },
      wideBtn(L, 'acc', ft('fr.accept'), go({ ...p, relation: 'friend' }, () => answerFriend(pid, true), () => toast(ft('fr.joined'))), { primary: true }),
      wideBtn(L, 'dec', ft('fr.decline'), go({ ...p, relation: 'none' }, () => answerFriend(pid, false)))));
  }
  if (acts.length) kids.push(row({ k: 'acts', gap: 12, p: [16, 0, 0, 0] }, ...acts));

  // —— a guest: what an account adds ——
  if (o.guest && !account()) {
    kids.push(colN({ k: 'signin-s', p: [SEC, 0, 0, 0] }, await signInHero(tp, L, { k: 'signin', title: t('me.profTitle'), sub: t('me.profSub'), label: t('acc.signInToSync'), tap: tp.on(signIn), code: myFigureCode() })));
  }
  // —— yours without a character yet: the way to make one ——
  if (o.mine && !fig && !p.private) {
    kids.push(row({ k: 'make', p: [16, 0, 0, 0] }, wideBtn(L, 'mk', mpt('mp.roomMake'), tp.on(() => { haptic(8); void import('../../ui/figureBuilder').then((m) => m.openBuilder({ figure: null, wins: 0 }, () => o.change({ ...p }))); }), { primary: true })));
  }

  // —— WEARING NOW / IN THEIR ROOM: their look as a shop window (profileLook.ts) ——
  if (code && fig && !p.private && !o.guest) kids.push(...await import('./profileLook').then((m) => m.lookKids(tp, L, p, code, { mine: o.mine, name, paint: o.paint }, label, section)));

  // —— the friend streak (theirs, when friends) ——
  const { flame } = await import('../../ui/flame');
  if (p.friend) {
    const f = p.friend, both = f.meToday && f.themToday;
    const fl = await drawn(`fflame:${both ? 2 : f.streak ? 1 : 0}`, () => flame(both ? 2 : f.streak ? 1 : 0, 28, true), 28, 28);
    kids.push(section('fstreak', tile(L, 'fs', img(fl, 28), f.streak ? ft('fr.streak', { n: f.streak }) : ft('fr.streak0'),
      both ? ft('fr.both') : f.themToday ? ft('fr.you') : f.meToday ? ft('fr.them', { name }) : ft('fr.neither'))));
  }

  // —— OVERVIEW: bordered tiles two a row ——
  const shown = o.mine && !o.guest ? myShow() : 63;
  const { ptsIcon } = await import('../../ui/ranks');
  const [xpK, flK, cupK, bookK, earK, emK] = await Promise.all([
    drawn('ptsIcon:26', () => ptsIcon() as unknown as HTMLElement, 26, 26),
    drawn('miniflame:26', () => flame(1, 26, true), 26, 26),
    iconArt('trophy', 26, '#ffffc83d'), iconArt('book', 24, '#ff1cb0f6'), iconArt('listen', 24, '#ffce82ff'),
    p.tier !== undefined && !o.guest ? import('../../ui/rankMoment').then((m) => drawn(`rk:em:${tier}:28`, () => m.tierEmblem(tier) as unknown as HTMLElement, 28, 28)) : Promise.resolve('')]);
  // hidden from others (your own page): the crossed eye, tapping it opens what others see
  const eyeK = o.mine && !o.guest && (shown & 63) !== 63 ? await svgArt('eyeoff', EYE_OFF, 18, 18, L.muted) : '';
  const dim = (k: ShowKey): Partial<N> & { eye?: string } => (eyeK && !(shown & SHOW[k]) ? { eye: eyeK, tap: tp.on(() => { haptic(6); editSheet(p, o.change); }), label: ft('fr.mine') } : {});
  const ov: N[] = [];
  if (p.streak !== undefined) ov.push(tile(L, 'streak', img(flK, 26), num(p.streak), ft('fr.flame'), dim('streak')));
  if (p.xp != null) ov.push(tile(L, 'total', img(xpK, 26), num(p.xp), ft('fr.total')));
  if (emK) ov.push(tile(L, 'league', img(emK, 28), rt(`rk.tier.${tierOf(tier)}` as RankKey), rt('rk.tLeague')));
  if (p.trophies !== undefined) ov.push(tile(L, 'trophies', img(cupK, 26), num(p.trophies), ft('fr.trophies'), dim('trophies')));
  if (p.week !== undefined) ov.push(tile(L, 'week', img(xpK, 26), num(p.week), ft('fr.week'), dim('week')));
  if (p.pages !== undefined) ov.push(tile(L, 'pages', img(bookK, 24), num(p.pages), ft('fr.pages'), dim('pages')));
  if (p.listen !== undefined) ov.push(tile(L, 'listen', img(earK, 24), num(p.listen), ft('fr.listen'), dim('listen')));
  if (ov.length) kids.push(section('overview', label(L, ft('fr.overview')), ...pairs(ov, 'ov')));

  // —— FRIEND STREAKS (yours): friends as discs with the days you kept together, then a ＋ to invite ——
  if (o.mine && !o.guest) {
    const fr = (peekKept<Friends>('friends')?.friends ?? []).slice().sort((a, b) => b.streak - a.streak).slice(0, 4);
    const { avatar } = await import('../../ui/rankAvatars');
    const [onK, offK, plusK] = await Promise.all([drawn('fflame:1:14', () => flame(1, 14, true), 14, 14), drawn('fflame:0:14', () => flame(0, 14, true), 14, 14), iconArt('plus', 24, L.muted)]);
    const disc = async (f: (typeof fr)[number], i: number) => {
      const k = await drawnLater(`pfr:${f.avatar ?? 0}:${f.tier ?? 0}:${f.figure ?? ''}`, () => avatar(f.avatar ?? 0, f.tier ?? 0, 56, 0, f.figure ?? null), 56, 56, true);
      return colN({ k: `f${i}`, grow: 1, al: 'c', gap: 4, tap: tp.on(() => void openNativeProfile({ ...f, score: 0, me: false } as Row)), label: f.name ?? '' },
        img(k, 56, 56) ?? colN({ w: 56, h: 56, r: 28, bg: L.soft }),
        row({ gap: 3, al: 'c', fit: true }, img(f.streak ? onK : offK, 14), tx(num(f.streak), 13, f.streak ? '#ffff9600' : L.muted, { wt: 900, ln: 1 })));
    };
    const discs = await Promise.all(fr.map(disc));
    const add = colN({ k: 'fadd', grow: 1, al: 'c', gap: 4, tap: tp.on(() => { location.hash = '#/news'; }), label: ft('fr.addFriends') },
      colN({ w: 56, h: 56, r: 28, bd: [2, lineOf(L)], al: 'c', jc: 'c' }, img(plusK, 24)), tx(' ', 13, L.muted));
    kids.push(section('frs', label(L, ft('fr.frStreaks'), tp.on(() => { location.hash = '#/news'; })),
      row({ gap: 4, al: 's' }, ...discs, add, ...Array.from({ length: Math.max(0, 4 - discs.length) }, (_, j) => colN({ k: `fe${j}`, grow: 1 })))));
  }

  // —— BADGES: his ACHIEVEMENTS, big, four a row ——
  const defs = (p.badges?.top ?? []).map((id) => BADGES.find((x) => x.id === id)).filter((x): x is NonNullable<typeof x> => !!x);
  if (defs.length) {
    const { awardImg } = await import('./awardPic');
    const arts = await Promise.all(defs.slice(0, 8).map((d) => awardImg(d, true, 72, true)));
    const cells = arts.map((n, i) => colN({ k: `b${i}`, grow: 1, al: 'c' }, n ?? colN({ w: 72, h: 72 })));
    const rows: N[] = [];
    for (let i = 0; i < cells.length; i += 4) rows.push(row({ k: `br${i}`, gap: 4 }, ...cells.slice(i, i + 4), ...Array.from({ length: Math.max(0, 4 - cells.slice(i, i + 4).length) }, (_, j) => colN({ k: `be${j}`, grow: 1 }))));
    kids.push(section('badges', label(L, ft('fr.badges') + (p.badges && p.badges.n > defs.length ? `${SEP()}${ft('fr.badgesN', { n: p.badges.n })}` : ''),
      o.mine ? tp.on(() => { location.hash = '#/me/badges'; }) : undefined), ...rows));
  }
  // —— MONTH BADGES (yours): the Hijri months won, this month's on its way ——
  if (o.mine) {
    const mb = await import('../../data/monthBadge');
    const won = mb.monthsWon(), now = mb.monthNow();
    const shelf = [...(now && !now.won ? [{ m: now, locked: true }] : []), ...won.slice(0, 4).map((m) => ({ m, locked: false }))].slice(0, 4);
    if (shelf.length) {
      const { monthBadgeEl } = await import('../../ui/monthBadge');
      const cells = await Promise.all(shelf.map(async ({ m, locked }, i) => colN({ k: `m${i}`, grow: 1, al: 'c', gap: 4 },
        img(await drawn(`hm:${m.month}:72:${locked ? 1 : 0}`, () => monthBadgeEl(m.month, 72, locked), 72, 72), 72, 72),
        tx(mb.monthName(m.year, m.month), 12, L.text, { wt: 800, ln: 1, ta: 'c' }),
        tx(locked ? `${Math.min(m.done, m.target)} / ${m.target}` : String(m.year), 11, L.muted, { wt: 700, ln: 1, ta: 'c' }))));
      kids.push(section('months', label(L, t('hm.months'), tp.on(() => { location.hash = '#/me/stats'; })),
        row({ gap: 4, al: 's' }, ...cells, ...Array.from({ length: Math.max(0, 4 - cells.length) }, (_, j) => colN({ k: `me${j}`, grow: 1 })))));
    }
  }
  // —— TROPHIES ——
  if (p.cups?.length) {
    const { trophy } = await import('../../ui/rankAvatars');
    const arts = await Promise.all(p.cups.slice(0, 8).map((pl) => drawnLater(`cup:${pl}:44`, () => trophy(pl, 44) as unknown as HTMLElement, 44, 44)));
    kids.push(section('cups', label(L, ft('fr.trophies')), row({ gap: 10, wrap: true }, ...arts.map((k, i) => img(k, 44, 44, { k: `c${i}` }) ?? colN({ w: 44, h: 44, k: `c${i}` })))));
  }
  // —— yours: the hadith level (met, understood, by heart, lived of the Forty), once a hadith was met ——
  if (o.mine) { const lvRow = await levelRow(tp, L, o.paint); if (lvRow) kids.push(lvRow); }
  out.push(colN({ k: 'secs', gap: 0, p: [0, SIDE, 0, SIDE] }, ...kids));
  return out;
}

/** The profile's hero picture: the person's room, wider than the screen and cut round the middle, so the character standing
 *  in front of it stays the focus (their seat and shelves at the sides, the window above). Without the room's own seated
 *  character; a room with nothing bought yet still has its wall, floor, window and the starter pieces. */
async function roomBand(p: Profile, mine: boolean, slot: string, W: number, paint: () => void): Promise<{ k: string; wall: string; floor: string; floorY: number }> {
  const room = await import('../../ui/room');
  const visit = mine ? undefined : { figure: p.figure ?? null, room: p.room ?? null, badges: p.badges?.top, best: p.streak };
  const RW = Math.round(W * 1.5), RH = Math.round(RW * 0.625);
  // Kept by what it shows of the time (its sky, the season, the day), never the hour: the phone keeps pictures between
  // starts, so Me opened an hour later shows the room at once. First in the queue: it is the page's biggest picture and
  // was drawn last, behind everything drawn ahead (rig 2026-12-25: the room stayed empty 30 s after a cold start at 6x).
  const k = await drawn(`proomh2:${W}:${slot}:${JSON.stringify([mine ? localStorage.getItem('roomLook') : p.room ?? null, p.badges?.top ?? [], p.streak ?? 0, room.roomTime()])}`, () => {
    const box = document.createElement('div');
    box.style.cssText = `position:relative;width:${W}px;height:${ROOM_H}px;overflow:hidden`;
    const pic = room.roomPicture(RW, visit, false);
    if (pic) {
      // The empty shelves' hints and the best-streak frame belong to the room itself: here they would sit behind the head.
      pic.scene.querySelectorAll('.rm-empty, .rm-frame').forEach((e) => e.remove());
      Object.assign(pic.scene.style, { position: 'absolute', left: `${-(RW - W) / 2}px`, top: `${-(RH - ROOM_H) * 0.55}px`, borderRadius: '0', boxShadow: 'none' });
      box.append(pic.scene);
    }
    return box;
  }, W, ROOM_H, true);
  // The scene's floor starts at 146 of its 200 (room.ts backSvg), the scene placed as above.
  const night = room.roomSky() === 'night';
  return { k: steady(`room:${slot}`, k, paint), wall: night ? '#ff3b3466' : '#fff3e2c7', floor: night ? '#ff5b4a7a' : '#ffc99a6a',
    floorY: Math.round(-(RH - ROOM_H) * 0.55 + RH * 0.73) };
}
// Characters the phone stood up already (slot + code): no still picture under them again.
const stood = new Set<string>(), standing = new Set<string>();
/** A still picture of the character standing in their place, until the phone's own character is ready there: on a slow
 *  phone its pieces take many seconds after a cold start, and the profile stood empty meanwhile (rig 2026-12-25, 6x: up to
 *  ~25 s; Family's people do the same, peopleParts.ts living()). '' once it stands. */
async function standStill(id: string, code: string, actorOf?: (id: string) => StageActor | undefined): Promise<string> {
  const key = `${id}|${code}`;
  if (!actorOf || stood.has(key)) return '';
  const still = await figPic(code, BIG_W, undefined, true);
  if (still && !standing.has(key)) {
    standing.add(key);
    void (async () => {
      const end = performance.now() + 60_000;
      let a: StageActor | undefined;
      while (!(a = actorOf(id)) && performance.now() < end) await new Promise((r) => { setTimeout(r, 150); });
      await a?.ready;
      standing.delete(key);
      if (a) { stood.add(key); dispatchEvent(new Event('kit-art')); }
    })();
  }
  return still;
}
function dressUp(paint: () => void) {
  void import('../../ui/figureBuilder').then((b) => {
    let code: string | null = null;
    try { code = localStorage.getItem('rankFigure') || null; } catch { /* ignore */ }
    b.openBuilder({ figure: code, wins: 0 }, () => paint());
  });
}

/** Your own "Edit profile": your flag and what others see (it lived on the page; his profile keeps editing behind a button). */
/** His QR button's mark: three finder squares and a few modules. */
const QR_ICON = '<g fill="none" stroke="currentColor" stroke-width="2"><rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.4"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1.4"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1.4"/></g><g fill="currentColor"><rect x="5.75" y="5.75" width="2" height="2" rx=".4"/><rect x="16.25" y="5.75" width="2" height="2" rx=".4"/><rect x="5.75" y="16.25" width="2" height="2" rx=".4"/><rect x="13.5" y="13.5" width="3" height="3" rx=".6"/><rect x="17.5" y="17.5" width="3" height="3" rx=".6"/><rect x="18" y="13.5" width="2.5" height="2.5" rx=".6"/><rect x="13.5" y="18" width="2.5" height="2.5" rx=".6"/></g>';
/** The player's friend invite code (stable on the server), kept on this phone per account so the QR shows at once. */
const INVITE = 'rankInvite';
const keptInvite = (pid: string): string | null => { try { const v = JSON.parse(localStorage.getItem(INVITE) ?? 'null') as { p?: string; c?: string } | null; return v && v.p === pid && v.c ? v.c : null; } catch { return null; } };
async function inviteCode(pid: string): Promise<string> {
  const k = keptInvite(pid);
  if (k) return k;
  const c = await friendInvite();
  try { localStorage.setItem(INVITE, JSON.stringify({ p: pid, c })); } catch { /* ignore */ }
  return c;
}
async function shareInvite(pid: string) {
  const c = await inviteCode(pid);
  const { share } = await import('../../ui/ranks');
  await share(ft('fr.invite'), ft('fr.inviteText'), friendInviteLink(c));
}
/** His QR button (Duolingo's profile, screens upgrade 2026-12-24): your friend link as a QR code a friend scans with the
 *  phone's own camera; it opens the app (or its store page) on #/rf/{code}, which makes you friends. Dark modules on a white
 *  card in both themes, so any camera reads it. Shown at once from the code kept on this phone; the first time it asks. */
function qrSheet(pid: string, name: string) {
  let code = keptInvite(pid), failed = false;
  const sh = nativeSheet(async (tp, L, close) => {
    const { head } = await import('./dialogs');
    const Z = Math.min(248, innerWidth - 2 * SIDE - 56);
    let qr: N | null = null;
    if (code) {
      const link = friendInviteLink(code), QR = await import('qrcode');
      const svg = await QR.toString(link, { type: 'svg', errorCorrectionLevel: 'M', margin: 0, color: { dark: '#1b2329', light: '#ffffff' } });
      const k = await drawn(`qr:${code}:${Z}`, () => {
        const b = document.createElement('span');
        b.style.cssText = `display:block;width:${Z}px;height:${Z}px`;
        b.innerHTML = svg;
        const e = b.firstElementChild as SVGElement | null;
        e?.setAttribute('width', String(Z)); e?.setAttribute('height', String(Z)); e?.setAttribute('shape-rendering', 'crispEdges');
        return b;
      }, Z, Z, true);
      qr = img(k, Z);
    }
    const qrCard = colN({ k: 'qrc', al: 'c', gap: 14, p: [22, 22, 18, 22], r: 24, bg: '#ffffffff', bd: L.dark ? undefined : [2, L.line], edge: [4, L.dark ? '#ffc9d2d8' : L.line] },
      qr ?? colN({ w: Z, h: Z, al: 'c', jc: 'c', p: [0, 16, 0, 16] }, tx(ft(failed ? 'fr.qrOffline' : 'fr.qrWait'), 15, '#ff6f7b84', { wt: 700, ta: 'c', lh: 21 })),
      colN({ al: 'c', gap: 2 }, tx(name, 18, '#ff1b2329', { wt: 900, ta: 'c', ln: 1 }), tx(ft('fr.qrScan'), 13, '#ff6f7b84', { wt: 700, ta: 'c' })));
    return colN({ gap: 0, p: [0, 0, 24 + safe().b, 0] }, await head(tp, L, ft('fr.qr'), close),
      colN({ gap: 18, p: [8, SIDE, 0, SIDE], al: 'c' }, qrCard,
        tx(ft('fr.qrSub'), 15, L.muted, { wt: 600, lh: 21, ta: 'c' }),
        row({ k: 'qrs', self: 's' }, wideBtn(L, 'share', ft('fr.shareLink'), tp.on(() => { haptic(8); void shareInvite(pid).catch((e) => toast((e as Error).message)); }), { primary: true }))));
  });
  if (!code) void inviteCode(pid).then((c) => { code = c; void sh.update(); }).catch(() => { failed = true; void sh.update(); });
}

function editSheet(p0: Profile, change: (next: Profile) => void) {
  let p = p0;
  const sh = nativeSheet(async (tp, L, close) => {
    const { head } = await import('./dialogs');
    const bits = myShow();
    const tc = tcOf(p.tier ?? 0);
    const keys: [ShowKey, string][] = [['week', ft('fr.weekXp')], ['streak', ft('fr.flame')], ['trophies', ft('fr.trophies')], ['pages', ft('fr.pages')], ['listen', ft('fr.listen')], ['badges', ft('fr.badges')]];
    const code = p.flag ?? myFlag();
    const fl = await import('../../ui/flag');
    const flagPic = code ? img(await imageArt(`flags/${code.toLowerCase()}.svg`, 22, 16), 22, 16, { r: 3 }) : img(await iconArt('flag', 20, L.text), 20);
    const flagRow = row({ k: 'flag', gap: 12, al: 'c', p: [12, 14, 12, 14], r: 16, bg: L.card, bd: [2, L.line], label: ft('fr.flagPick'),
      tap: tp.on(() => fl.pickFlag(code ?? '', { title: ft('fr.flagPick'), sub: ft('fr.flagSub'), none: ft('fr.flagNone'), search: ft('fr.flagSearch') },
        async (c) => { const r = await import('../../together/ranks'); await r.setFlag(c); p = { ...p, flag: c || null }; change(p); void sh.update(); })) },
      flagPic, tx(code ? fl.countryName(code.toUpperCase()) : ft('fr.flagAdd'), 16, L.text, { wt: 800, grow: 1, ln: 1 }), img(await chevron(L), 22));
    // on = filled in the league's colour with a white tick disc; off = an outline, dimmed, struck through.
    const sw = keys.map(([k, text]) => {
      const on = !!(bits & SHOW[k]);
      const tick = colN({ w: 16, h: 16, r: 8, al: 'c', jc: 'c', ...(on ? { bg: '#ffffffff' } : { bd: [2, L.text] as [number, string] }) }, on ? tx('✓', 11, tc, { wt: 900 }) : null);
      const word = on ? tx(text, 14, '#ffffffff', { wt: 800 }) : colN({ fit: true }, tx(text, 14, L.text, { wt: 800 }), colN({ abs: [9, 0, null, 0], h: 1.5, bg: L.text }));
      return colN({ k: `sh:${k}`, p: [8, 14, 8, 14], r: 99, fit: true, al: 'c', jc: 'c', label: text, tap: tp.on(() => { haptic(6); void sendProfile(bits ^ SHOW[k], true); change({ ...p }); void sh.update(); }),
        ...(on ? { bg: tc, edge: [3, mix(tc, '#ff000000', 0.55)] as [number, string] } : { op: 0.62, bd: [1.5, alpha(L.text, 0.35)] as [number, string] }) },
      row({ gap: 6, al: 'c', fit: true }, tick, word));
    });
    return colN({ gap: 0, p: [0, 0, 24 + safe().b, 0] }, await head(tp, L, ft('fr.edit'), close),
      colN({ gap: 14, p: [8, SIDE, 0, SIDE] }, flagRow, label(L, ft('fr.mine')), tx(ft('fr.mineSub'), 14, L.muted, { wt: 600, lh: 20 }), row({ gap: 8, wrap: true }, ...sw)));
  });
}

// The hadith level row: the phone's own progress in the Forty (data/hadithLevel.ts), so only your own profile shows it.
// Its code and the Forty's map load in the background when the Me tab opens; no paint waits for them.
type LevelMods = [typeof import('../../data/hadithLevel'), import('../../data/courses').Unit[]];
let levelMods: LevelMods | null = null, levelLoad: Promise<LevelMods> | null = null;
export const warmLevel = () => (levelLoad ??= Promise.all([import('../../data/hadithLevel'),
  import('../../data/courses').then((c) => c.courseMap('arbain')).then((m) => m.levels.flatMap((l) => l.units))])
  .then((m) => (levelMods = m)));
async function levelRow(tp: Taps, L: Look, paint: () => void): Promise<N | null> {
  if (!levelMods) { void warmLevel().then(paint, () => { levelLoad = null; }); return null; }
  const v = levelMods[0].hadithLevel(levelMods[1]);
  if (!v.met) return null;
  // the same bordered tiles as OVERVIEW, the number in its stage's colour; two by two, so a long stage name never breaks
  // mid-word (QA run 368)
  const t2 = (k: string, text: string, n: number, c: string) => row({ k, grow: 1, p: [12, 12, 12, 12], r: 16, bg: L.card, bd: [2, L.line], minH: 64 },
    colN({ grow: 1, gap: 0 }, tx(num(n), 18, c, { wt: 900, ln: 1 }), tx(text, 13, L.muted, { wt: 700, ln: 2, lh: 16 })));
  return section('hlevel', row({ al: 'c', gap: 8, tap: tp.on(() => { haptic(6); location.hash = '#/learn/cards'; }), label: ft('fr.hl.title') },
    colN({ grow: 1 }, label(L, ft('fr.hl.title'))), tx(ft('fr.hl.of', { n: v.total }), 12, L.muted, { wt: 700, ln: 1 })),
  row({ gap: 12 }, t2('m', ft('fr.hl.met'), v.met, L.text), t2('u', ft('fr.hl.understood'), v.understood, L.dark ? '#ff1cb0f6' : '#ff1480c0')),
  row({ gap: 12 }, t2('k', ft('fr.hl.kept'), v.kept, L.dark ? '#ff58cc02' : '#ff3f8a00'), t2('l', ft('fr.hl.lived'), v.lived, L.dark ? '#ffffc800' : '#ffb06000')));
}
/** A plain icon button on the band (his hanger and gear: no circle behind). */
const bandBtn = (key: string, tap: string, text: string): N => colN({ w: 44, h: 44, al: 'c', jc: 'c', tap, label: text }, img(key, 26));
/** A list row under the profile (Stats & badges, My library): bordered like the tiles, with a ›. */
const listRow = (L: Look, tp: Taps, k: string, text: string, hash: string) => row({ k, p: [16, 16, 16, 16], r: 16, bg: L.card, bd: [2, L.line], al: 'c', label: text, tap: tp.on(() => { haptic(6); location.hash = hash; }) },
  tx(text, 16, L.text, { wt: 900, grow: 1 }), img(chevK, 22));

// —— the Me tab ——
export function mount(root: HTMLElement): () => void {
  let prof: Profile | null = null, row0: Row | null = null, asked = 0;
  const load = async () => {
    const me = ++asked;
    if (!account()) { prof = null; row0 = null; scr.paint(); return; }
    const { myRankRow } = await import('../../together/ranks');
    const r = await myRankRow().catch(() => null);
    if (me !== asked) return;
    row0 = r;
    if (r?.pid) {
      prof = peekProfile(r.pid) ?? prof;
      scr.paint();
      try { const v = await rankProfile(r.pid, true); if (me === asked && v) { prof = v; scr.paint(); } } catch { /* the kept one stays */ }
    } else scr.paint();
  };
  const build = async (tp: Taps, L: Look): Promise<Built> => {
    // Signed in = the full page, even before Ranks knows the player (a new account just synced): the same page as
    // your own profile from Ranks, never the cut-down guest one (Marwan 2026-12-07).
    const guest = !account();
    const p: Profile = !guest && prof ? prof : guestProfile(row0, guest ? null : account()?.name ?? null);
    // His profile's top: the name as the title, the wardrobe (his hanger) and settings as plain icons, on the banner.
    const ink = BAN_INK;
    const [shirtK, gearK] = await Promise.all([iconArt('shirt', 26, ink), iconArt('gear', 26, ink)]);
    const { top, heroK, W } = await bannerTop(p.tier ?? 0, 'me', () => scr.paint(),
      tx(p.name ?? ft('fr.you2'), 22, ink, { wt: 900, grow: 1, ln: 1 }),
      guest ? null : bandBtn(shirtK, tp.on(() => { haptic(6); location.hash = '#/me/wardrobe'; }), mpt('mp.wardrobe')),
      bandBtn(gearK, tp.on(() => { location.hash = '#/me/settings'; }), t('me.settings')));
    const kids = await profileKids(tp, L, p, { mine: true, guest, heroK, W, change: (next) => { prof = next; scr.paint(); }, refresh: () => void load(), paint: () => scr.paint(), actor: (id) => scr.actor(id) });
    const fam = guest ? null : await (await import('./familyCard')).familyCard(tp, L); // Family (13 and up), behind its switch
    // right under your name, before numbers and settings: a cheer waiting is seen without scrolling
    if (fam) kids.splice(1, 0, colN({ k: 'famBox', p: [14, SIDE, 0, SIDE] }, fam));
    if (!guest) kids.push(colN({ k: 'more', gap: 12, p: [SEC, SIDE, 0, SIDE] }, listRow(L, tp, 'stats', mpt('mp.stats'), '#/me/stats'), listRow(L, tp, 'lib', mpt('mp.lib'), '#/me/library')));
    return { top, bg: L.bg, body: colN({ gap: 0, p: [0, 0, 140, 0] }, ...kids) };
  };
  void warmLevel().catch(() => {});
  const scr = surface('me', root, build, ['journey-changed', 'sync-arrived', 'theme-changed', 'notifs-changed', 'rank-cache', 'my-look', 'room-look', 'garden-changed', 'cards-changed', 'fam-changed']);
  void load();
  // The room and the wardrobe drawn while the phone is idle, so their doors open at once (Marwan 2026-12-07).
  void import('../../quiet').then((q) => q.whenQuiet(() => {
    void import('./room').then((m) => m.warmRoom(look()));
    void import('./mePages').then((m) => { m.warmWardrobe(look()); void m.warmBadges(look()); });
    void import('./notifications').then((m) => m.warmNotifs());
  }, 1500, 8000));
  // Ranks learned who this player is (its league came in): ask again, so the page fills with the real profile.
  const onRank = () => { if (account() && !row0?.pid) void load(); };
  window.addEventListener('rank-cache', onRank);
  const onAcc = () => void load();
  window.addEventListener('account-changed', onAcc);
  import('../../cloud/auth').then((m) => { off = m.onAccount(onAcc); }).catch(() => {});
  let off: (() => void) | null = null;
  return () => { off?.(); window.removeEventListener('account-changed', onAcc); window.removeEventListener('rank-cache', onRank); scr.gone(); };
}
function guestProfile(r: Row | null, acct: string | null = null): Profile {
  const all = stats('all');
  const got = badgeStates().filter((b) => b.earned).sort((a, b) => b.def.step - a.def.step);
  return { name: r?.name ?? (acct ? acct.split(' ')[0] : null) ?? ft('fr.you2'), me: true, pid: r?.pid ?? 'guest', xp: myXp(), avatar: r?.avatar ?? 0, frame: r?.frame ?? 0, figure: myFigureCode(), flag: myFlag() || null,
    relation: 'me', show: 63, bestTier: 0, streak: streak().days, pages: stats('week').pages, listen: Math.floor(all.listen / 60),
    follow: { on: false, back: false, followers: 0, following: 0 }, badges: { top: got.slice(0, 8).map((b) => b.def.id), n: got.length } } as Profile;
}

// —— another player's page, over the screen ——
let openPage: (() => void) | null = null;
/** A player's profile as its own surface over the screen; back (‹ or the phone's) closes it. */
export function openNativeProfile(r: Row, onChange: () => void = () => {}) {
  // Your own row opens your own page, the Me tab: one profile, never a second, shorter copy (Marwan 2026-12-07).
  if (r.me) { location.hash = '#/me'; return; }
  if (!r.pid) return;
  openPage?.();
  const pid = r.pid;
  let p: Profile = peekProfile(pid) ?? ({ ...r, relation: r.me ? 'me' : 'none', show: 63, bestTier: 0 } as Profile);
  const host = document.createElement('div');
  host.className = 'screen nui-host';
  document.body.append(host);
  const close = () => { if (pushed) history.back(); else done(); };
  const build = async (tp: Taps, L: Look): Promise<Built> => {
    const ink = BAN_INK;
    const back = await iconArt('back', 24, ink);
    const { top, heroK, W } = await bannerTop(p.tier ?? 0, pid, () => scr.paint(), bandBtn(back, tp.on(close), t('common.close')),
      tx(p.name ?? rt('rk.private'), 20, ink, { wt: 900, grow: 1, ln: 1 }),
      colN({ w: 44, h: 44, al: 'c', jc: 'c', tap: tp.on(() => void import('./social').then((m) => m.playerMenuNative({
        pid, name: p.name ?? null, friend: p.relation === 'friend', blocked: !!p.blocked,
        onChange: () => { onChange(); void refresh(); },
        onBlocked: () => { p = { ...p, blocked: true }; scr.paint(); onChange(); },
      }))), label: ft('fr.more') }, tx('⋯', 24, ink, { wt: 900 })));
    if (p.blocked) return { top, body: colN({ gap: 14, p: [6, 16, 60, 16] }, card(L, { k: 'blocked' }, tx(ft('fr.blocked'), 15, L.muted, { wt: 700 }))) };
    const kids = await profileKids(tp, L, p, { mine: false, heroK, W, change: (n) => { p = n; scr.paint(); }, refresh: () => { onChange(); void refresh(); }, paint: () => scr.paint(), actor: (id) => scr.actor(id) });
    return { top, bg: L.bg, body: colN({ gap: 0, p: [0, 0, 60, 0] }, ...kids) };
  };
  const scr = surface('profile', host, build, ['theme-changed', 'rank-cache', 'my-look']);
  const refresh = async () => { try { const v = await rankProfile(pid, true); if (v) { p = v; scr.paint(); } } catch { /* kept */ } };
  void refresh();
  let pushed = false;
  try { history.pushState({ frPage: pid }, ''); pushed = true; } catch { /* ignore */ }
  const onPop = () => { pushed = false; done(); };
  window.addEventListener('popstate', onPop);
  const onHash = () => done();
  window.addEventListener('hashchange', onHash);
  function done() { window.removeEventListener('popstate', onPop); window.removeEventListener('hashchange', onHash); scr.gone(); host.remove(); if (openPage === done) openPage = null; }
  openPage = done;
}
export { ui, look };
