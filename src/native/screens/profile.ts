// Profiles built by the phone (docs/native.md): the Me tab (your own profile with your wardrobe, gifts and doors) and
// any player's page opened over a screen (sid `profile`). From the Ranks data kept on the phone, then the server's
// answer; Follow, Add friend, Accept, the "what others see" switches call the same functions as the web page.
import { colN, row, safe, type N } from '../nativeUi';
import '../../ui/friends.css';
import { cssBox } from '../tokens';
import { Taps, alpha, bar, card, drawn, drawnDone, drawnLater, drawnReady, iconArt, imageArt, iconBtn, img, look, mix, surface, svgArt, topBar, tx, ui, signInHero, type Built, type Look } from './base';
import { SHOW, answerFriend, askFriend, followPlayer, myFlag, myShow, peekProfile, rankProfile, removeFriend, sendProfile, tierOf, unfollowPlayer, type Profile, type Row, type ShowKey } from '../../together/ranks';
import { account } from '../../cloud/auth';
import { BADGES, badgeStates } from '../../data/badges';
import { streak, stats } from '../../data/journey';
import { levelLabel, levelProgress, myXp } from '../../data/xp';
import { wallet } from '../../data/garden';
import { ft } from '../../i18n/friends';
import { rt, type RankKey } from '../../i18n/ranks';
import { mpt } from '../../i18n/mePages';
import { nt } from '../../i18n/notifs';
import { t } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { myFigureCode } from '../../ui/actor';
import { haptic, toast } from '../../ui/dom';

const TIER_RING = ['#ffc47a4c', '#ffa9b0f2', '#ff5fcfc0', '#ffe891aa', '#fff2c14e'];
const num = (n: number) => n.toLocaleString();
const STAR = '<path d="M12 2.5l2.8 6.1 6.7.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.7-.8z" fill="currentColor"/>';

/** The profile's look (friends.css `.fr-dc`): a deep night tinted with the league's colour, glassy cards, white text. */
const tcOf = (tier: number) => TIER_RING[tier] ?? TIER_RING[0];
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
/** The profile's colours. Dark: as `.fr-dc` (deep night tinted with the league, glassy cards, white text). Light (QA run
 *  203: the cards stayed night navy on a light app): a pale sky of the league's colour, white cards, the app's own text. */
interface Pal { dark: boolean; text: string; muted: string; card: string; cardLine: string; soft: string; h3: string; chip: string; chipEdge: string; chipText: string; pill: string; bg: string; top: string; topBtn: string }
const DARK: Pal = { dark: true, text: '#ffffffff', muted: '#adffffff', card: '#6b0a0618', cardLine: '#14ffffff', soft: '#12ffffff', h3: '#99ffffff',
  chip: '#1affffff', chipEdge: '#59000000', chipText: '#ffffffff', pill: '#24ffffff', bg: '#ff0e0a1c', top: '#ff0f0a1f', topBtn: '#59000000' };
let PP: Pal = DARK;
const palOf = (L: Look): Pal => (L.dark ? DARK : { dark: false, text: L.text, muted: L.muted, card: '#ffffffff', cardLine: alpha(L.text, 0.09), soft: alpha(L.text, 0.05), h3: L.muted,
  chip: '#ffffffff', chipEdge: alpha(L.text, 0.16), chipText: L.text, pill: alpha(L.text, 0.07), bg: L.bg, top: L.bg, topBtn: alpha(L.text, 0.07) });
/** Sets the palette for this paint and gives the look the cards are laid out with. */
function profLook(L: Look): Look { PP = palOf(L); return { ...L, dark: PP.dark, text: PP.text, muted: PP.muted, card: PP.card, soft: PP.soft, line: PP.cardLine, bg: PP.bg }; }
/** The page behind the profile (`.fr-dc` background), top → bottom. */
export const profileSky = (tier: number, L?: Look): [number, string][] => {
  const P = L ? palOf(L) : PP;
  return [[0, skyTop(tier, P)], [0.7, P.bg], [1, P.bg]];
};
/** The sky's top: also the ring round the avatar, so the disc sits in the page's own colour. */
const skyTop = (tier: number, P: Pal = PP) => (P.dark ? mix('#ff120b26', tcOf(tier), 0.3) : mix(tcOf(tier), P.bg, 0.16));
/** `.fr-box`: a glass card with a hairline inside (light: a white card). */
const box = (o: Partial<N>, ...kids: (N | null | false | undefined)[]) => colN({ r: 18, p: [14, 14, 14, 14], gap: 10, bg: PP.card, bd: [1, PP.cardLine], ...o }, ...kids);
/** `.fr-box > h3`: a small spaced capital heading. */
const h3 = (s: string) => tx(s.toUpperCase(), 12, PP.h3, { wt: 900, ls: 1 });
/** `.fr-dc .chip` (on: the league's colour). */
// `.fr-dc .chip`: a glassy chip on the dark page (rgba(255,255,255,.1), a dark 3 px edge); `.on` in the league's colour.
// Laid out as the kit's own chip (a column centring one row), so the label always sits inside its pill.
const dchip = (label: string, tap: string, on = false, tc = '#ff6c5ce7', pre: N | null = null, o: Partial<N> = {}) =>
  colN({ p: [8, 14, 8, 14], r: 99, fit: true, al: 'c', jc: 'c', tap, label, bg: on ? tc : PP.chip, edge: [3, on ? mix(tc, '#ff000000', 0.55) : PP.chipEdge], ...(on || PP.dark ? {} : { bd: [1, PP.cardLine] as [number, string] }), ...o },
    pre ? row({ gap: 6, al: 'c', fit: true }, pre, tx(label, 14, on ? '#ffffffff' : PP.chipText, { wt: 800 })) : tx(label, 14, on ? '#ffffffff' : PP.chipText, { wt: 800 }));

/** The profile's own pieces: [hero, …cards]: banner + avatar, name, counts, level, actions, stats, room, badges, trophies, (yours) what others see. */
async function profileKids(tp: Taps, L0: Look, p: Profile, o: { mine: boolean; guest?: boolean; change: (next: Profile) => void; refresh: () => void; paint: () => void; buttons?: N | null }): Promise<N[]> {
  const L = profLook(L0);
  const pid = p.pid!;
  const tier = p.tier ?? 0;
  const tc = tcOf(tier), tcHex = '#' + tc.slice(3);
  const fig = p.private ? null : o.mine ? myFigureCode() : p.figure ?? null;
  // Your own disc always holds a character: the app's own until you make yours (QA 2026-12-07: an empty teal circle).
  const discFig = fig ?? (o.mine && !p.private ? await import('../../ui/figure').then((m) => m.encode(m.DEFAULT)) : null);
  const { avatar } = await import('../../ui/rankAvatars');
  const W = Math.round(innerWidth);
  const [avK0, banK0] = await Promise.all([
    // Drawn in a box with room round it: a laurel or a jewelled frame reaches past the disc (it was cut square, Marwan 2026-12-05).
    // first in the drawing queue: the screen's own face waited behind the room's and the wardrobe's pictures on a slow phone
    drawn(`pav3:${p.private ? 'x' : `${p.avatar ?? 0}:${p.frame ?? 0}`}:${tier}:${discFig ?? ''}`, () => avatar(p.private ? null : p.avatar ?? 0, tier, 112, p.frame ?? 0, discFig), 176, 176, true),
    // The page's own banner (`.fr-banner` with its khatam pattern) as a picture.
    drawnLater(`fban:${tier}:${W}`, () => {
      const d = document.createElement('div'); d.className = 'fr-page fr-dc fr-inline'; d.style.cssText = `--tc:${tcHex};width:${W}px;height:150px;margin:0;padding:0;background:none;display:block;border-radius:0`;
      // Its colours mixed here, not by the stylesheet's color-mix() (which WebView 109, QA's API 33, drops: a bare banner there).
      const c = (k: string, w: number) => '#' + mix(tc, k, w).slice(3);
      const b = document.createElement('div'); b.className = 'fr-banner';
      b.style.cssText = `height:150px;border-radius:0;background:radial-gradient(90% 120% at 85% 0%, ${c('#ffffffff', 0.75)} 0, transparent 55%), linear-gradient(160deg, ${c('#ff1b1040', 0.85)}, ${c('#ff120a30', 0.35)})`;
      const k = document.createElement('span'); k.className = 'fr-khatam'; b.append(k); d.append(b); return d;
    }, W, 150, true)]);
  const slot = o.mine ? 'me' : pid;
  const avK = steady(`av:${slot}`, avK0, o.paint), banK = steady(`ban:${slot}`, banK0, o.paint);
  const name = p.name ?? rt('rk.private');
  const out: N[] = [];
  // —— the hero: the banner, the avatar overlapping its foot in a ring of the page's colour ——
  const ringBg = skyTop(tier);
  out.push(colN({ k: 'hero', id: 'gdMe', h: 150 + 62 + 6 },
    banK ? { t: 'i', img: banK, abs: [0, 0, null, 0], h: 150 } : colN({ abs: [0, 0, null, 0], h: 150, g: { a: 160, s: [[0, mix(tc, '#ff1b1040', 0.85)], [1, mix(tc, '#ff120a30', 0.35)]] } }),
    colN({ abs: [150 - 62 - 6, null, null, 22], w: 136, h: 136, r: 68, bg: ringBg }),
    img(avK, 176, 176, { abs: [150 - 62 - 6 - 20, null, null, 2], anim: 'bob' }),
    o.buttons ? { ...o.buttons, abs: [10 + safe().t, 12, null, null] } : null));
  // —— name, flag, league, lamp, counts, level, actions ——
  const flagK = !p.private && p.flag ? await imageArt(`flags/${p.flag.toLowerCase()}.svg`, 24, 18) : '';
  const fw = p.follow;
  const tierText = PP.dark ? mix('#ffffffff', tc, 0.55) : mix(tc, '#ff000000', 0.62);
  const main: (N | null)[] = [
    // the flag first and the name taking the rest, so a long name wraps instead of running off the edge
    row({ gap: 8, al: 'c' }, flagK ? img(flagK, 24, 18) : null, tx(o.guest ? name : o.mine ? `${name} · ${ft('fr.you2')}` : name, 26, L.text, { wt: 900, ln: 2, lh: 30, grow: 1 })),
    row({ gap: 6, wrap: true },
      p.tier !== undefined && !o.guest ? row({ p: [3, 10, 3, 10], r: 99, bg: alpha(tc, 0.22), fit: true }, tx(rt(`rk.tier.${tierOf(p.tier)}` as RankKey), 12, tierText, { wt: 900 })) : null,
      p.lamp && !p.private ? row({ p: [3, 10, 3, 10], r: 99, bg: alpha('#ffffc83d', 0.22), fit: true }, tx(rt(`rk.lamp${p.lamp}` as RankKey), 12, L.text, { wt: 800 })) : null,
      (p.dv || (o.mine && (await import('../../data/devoted')).isDevoted())) && !p.private ? await import('./devotedTag').then((m) => m.memberBadge(L, false, o.mine ? undefined : p.dvm ?? 0)) : null),
  ];
  const count = (k: string, n: number, label: string, tap?: string) => colN({ k, al: 'c', p: [6, 22, 6, 22], r: 14, bg: PP.soft, fit: true, tap },
    tx(num(n), 18, L.text, { wt: 900 }), tx(label, 12, L.muted, { wt: 600 }));
  const signIn = () => void import('../../ui/account').then((m) => m.openAccount());
  if (fw) main.push(row({ gap: 8, wrap: true },
    count('fol', fw.followers, ft('fr.followers'), tp.on(() => { if (o.guest) signIn(); else void import('../../ui/friends').then((m) => m.openFollowList(pid, 'followers', name, () => {})); })),
    count('fing', fw.following, ft('fr.followingN'), tp.on(() => { if (o.guest) signIn(); else void import('../../ui/friends').then((m) => m.openFollowList(pid, 'following', name, () => {})); })),
    !o.mine && fw.back ? row({ p: [3, 10, 3, 10], r: 99, bg: PP.pill, fit: true }, tx(ft('fr.followsYou'), 12, L.muted, { wt: 800 })) : null));
  if (p.xp != null) {
    const { level, p: f, need } = levelProgress(p.xp);
    main.push(row({ gap: 10, al: 'c' }, row({ p: [3, 8, 3, 8], r: 99, bg: level >= 50 ? '#ffd9a520' : '#ff6c5ce7', fit: true }, tx(levelLabel(level), 12, '#ffffffff', { wt: 900 })),
      colN({ grow: 1 }, bar(L, f, '#ff6c5ce7', 8)), level >= 50 ? null : tx(ft('fr.levelNext', { n: num(need) }), 12, L.muted, { wt: 700 })));
  }
  if (!o.mine && !o.guest) {
    const acts: N[] = [];
    const go = (next: Profile, fn: () => Promise<unknown>, done?: (r: unknown) => void) => tp.on(() => {
      haptic(10);
      const was = p;
      o.change(next);
      void fn().then((r) => { done?.(r); o.refresh(); }).catch((e) => { toast((e as Error).message); o.change(was); });
    });
    if (fw) acts.push(fw.on ? dchip(`✓ ${ft('fr.followingBtn')}`, go({ ...p, follow: { ...fw, on: false, followers: Math.max(0, fw.followers - 1) } }, () => unfollowPlayer(pid)))
      : dchip(fw.back ? ft('fr.followBack') : `＋ ${ft('fr.follow')}`, go({ ...p, follow: { ...fw, on: true, followers: fw.followers + 1 } }, () => followPlayer(pid)), true, tc));
    if (p.relation === 'none') acts.push(dchip(ft('fr.add'), go({ ...p, relation: 'sent' }, () => askFriend(pid), (r) => toast(r === 'friend' ? ft('fr.joined') : ft('fr.sent')))));
    else if (p.relation === 'sent') acts.push(dchip(`${ft('fr.sent')} · ${ft('fr.cancel')}`, go({ ...p, relation: 'none' }, () => removeFriend(pid))));
    else if (p.relation === 'asked') acts.push(dchip(ft('fr.accept'), go({ ...p, relation: 'friend' }, () => answerFriend(pid, true), () => toast(ft('fr.joined'))), true, tc),
      dchip(ft('fr.decline'), go({ ...p, relation: 'none' }, () => answerFriend(pid, false))));
    else if (p.relation === 'friend') acts.push(row({ p: [8, 12, 8, 12], r: 99, bg: PP.dark ? '#247ff0c8' : '#1f12806a', fit: true }, tx(`✓ ${ft('fr.friends')}`, 14, PP.dark ? '#ff7ff0c8' : '#ff0e6b58', { wt: 900 })),
      dchip(ft('fr.gift'), tp.on(() => void import('../../ui/giftSend').then((m) => m.openGiftSheet(pid, name)))),
      dchip(`⚔ ${(await import('../../i18n/challenges')).clt('cl.challenge')}`, tp.on(() => void import('./social').then((m) => m.challengePickerNative({ pid, name }, o.refresh)))));
    if (acts.length) main.push(row({ gap: 8, wrap: true }, ...acts));
  }
  out.push(box({ k: 'main' }, ...main));
  // —— a guest: what an account adds (`.fr-connect`) ——
  if (o.guest && !account()) {
    out.push(await signInHero(tp, L, { k: 'signin', title: t('me.profTitle'), sub: t('me.profSub'), label: t('acc.signInToSync'), tap: tp.on(signIn), code: myFigureCode() }));
  }
  // —— the friend streak ——
  if (p.friend) {
    const f = p.friend, both = f.meToday && f.themToday;
    const { flame } = await import('../../ui/flame');
    const fl = await drawn(`fflame:${both ? 2 : f.streak ? 1 : 0}`, () => flame(both ? 2 : f.streak ? 1 : 0, 30, true), 30, 30);
    out.push(box({ k: 'fstreak' }, row({ gap: 10, al: 'c', p: [8, 10, 8, 10], r: 14, bg: PP.soft }, img(fl, 30),
      colN({ grow: 1, gap: 2 }, tx(f.streak ? ft('fr.streak', { n: f.streak }) : ft('fr.streak0'), 16, L.text, { wt: 900 }),
        tx(both ? ft('fr.both') : f.themToday ? ft('fr.you') : f.meToday ? ft('fr.them', { name }) : ft('fr.neither'), 12, L.muted, { wt: 700 })))));
  }
  // —— stats (`.fr-stat`: the number with its icon, the label under it) ——
  const bits = o.mine && !o.guest ? myShow() : 63;
  const { ptsIcon } = await import('../../ui/ranks');
  const [xpK, flK, cupK] = await Promise.all([
    drawn('ptsIcon:16', () => ptsIcon() as unknown as HTMLElement, 16, 16),
    import('../../ui/flame').then((m) => drawn('miniflame:16', () => m.flame(1, 16, true), 16, 16)),
    iconArt('trophy', 16, '#ffffc83d')]);
  const stat = (k: ShowKey | 'total', label: string, v: number | undefined, ic = ''): N | null => v === undefined ? null
    : colN({ k, grow: 1, al: 'c', gap: 2, p: [8, 6, 8, 6], r: 14, bg: PP.soft, op: k !== 'total' && !(bits & SHOW[k as ShowKey]) ? 0.4 : 1 },
      row({ gap: 4, al: 'c', fit: true }, ic ? img(ic, 16, 16) : null, tx(num(v), 17, L.text, { wt: 900 })), tx(label, 12, L.muted, { wt: 600, ta: 'c', ln: 2 }));
  const st = [stat('total', ft('fr.total'), p.xp ?? undefined, xpK), stat('week', ft('fr.week'), p.week, xpK), stat('streak', ft('fr.flame'), p.streak, flK), stat('trophies', ft('fr.trophies'), p.trophies, cupK),
    stat('pages', ft('fr.pages'), p.pages), stat('listen', ft('fr.listen'), p.listen)].filter((x): x is N => !!x);
  if (st.length) {
    const rows: N[] = [];
    for (let i = 0; i < st.length; i += 3) rows.push(row({ k: `sr${i}`, gap: 8 }, ...st.slice(i, i + 3), ...Array.from({ length: Math.max(0, 3 - st.slice(i, i + 3).length) }, (_, j) => colN({ k: `sp${j}`, grow: 1 }))));
    out.push(box({ k: 'stats', gap: 8 }, ...rows));
  }
  // —— yours without a character yet: the way to make one (its room comes with it) ——
  if (o.mine && !fig && !p.private) {
    out.push(box({ k: 'make', p: [14, 14, 14, 14] }, h3(mpt('mp.roomMake')),
      colN({ ...cssBox('primary brand-btn'), fit: false, minH: 48, p: [12, 16, 12, 16], r: 16, al: 'c', jc: 'c', label: mpt('mp.roomMake'),
        tap: tp.on(() => { haptic(8); void import('../../ui/figureBuilder').then((m) => m.openBuilder({ figure: null, wins: 0 }, () => o.change({ ...p }))); }) },
      tx(mpt('mp.roomMake'), 16, '#ffffffff', { wt: 900, ta: 'c' }))));
  }
  // —— the room: their room as a picture, their character in front of it ——
  if (!p.private && fig && !o.guest) {
    const room = await import('../../ui/room');
    const visit = o.mine ? undefined : { figure: p.figure ?? null, room: p.room ?? null, badges: p.badges?.top, best: p.streak };
    const W = Math.round(Math.min(innerWidth, 720) - 32 - 28), H = Math.round(W * 0.625);
    const rk = await drawnLater(`proom2:${W}:${o.mine ? 'me' : pid}:${JSON.stringify([p.figure, p.room ?? null, p.badges?.top ?? [], new Date().getHours()])}`,
      () => room.roomPicture(W, visit, true)?.scene ?? document.createElement('div'), W, H);
    const open = tp.on(() => { if (o.mine) location.hash = '#/me/room'; else room.openVisit({ name: p.name, figure: p.figure ?? null, room: p.room ?? null, badges: p.badges?.top }); });
    out.push(box({ k: 'room', p: [14, 14, 14, 14] }, h3(ft('fr.visit')),
      colN({ w: W, h: H, r: 16, clip: true, rtl: false, tap: open, label: ft('fr.visit'), bg: PP.soft }, img(rk, W, H))));
  }
  // —— badges and trophies ——
  const defs = (p.badges?.top ?? []).map((id) => BADGES.find((x) => x.id === id)).filter((x): x is NonNullable<typeof x> => !!x);
  if (defs.length) {
    const { badgeArt } = await import('../../ui/badge');
    const arts = await Promise.all(defs.slice(0, 8).map((d) => drawnLater(`bd:${d.tier}:${d.icon}:48`, () => badgeArt(d.tier, d.icon, true, 48), 48, 48)));
    out.push(box({ k: 'badges' }, h3(ft('fr.badges') + (p.badges && p.badges.n > defs.length ? ` · ${ft('fr.badgesN', { n: p.badges.n })}` : '')),
      row({ gap: 8, wrap: true }, ...arts.map((k, i) => img(k, 48, 48, { k: `b${i}` }) ?? colN({ w: 48, h: 48, k: `b${i}` })))));
  }
  if (p.cups?.length) {
    const { trophy } = await import('../../ui/rankAvatars');
    const arts = await Promise.all(p.cups.slice(0, 10).map((pl) => drawnLater(`cup:${pl}`, () => trophy(pl, 34) as unknown as HTMLElement, 34, 34)));
    out.push(box({ k: 'cups' }, h3(ft('fr.trophies')), row({ gap: 8, wrap: true }, ...arts.map((k, i) => img(k, 34, 34, { k: `c${i}` }) ?? colN({ w: 34, h: 34, k: `c${i}` })))));
  }
  // —— yours: the hadith level (met, understood, by heart, lived of the Forty), once a hadith was met ——
  if (o.mine) { const lv = await levelRow(tp, o.paint); if (lv) out.push(lv); }
  // —— yours: what others see ——
  if (o.mine && !o.guest) {
    const keys: [ShowKey, string][] = [['week', ft('fr.weekXp')], ['streak', ft('fr.flame')], ['trophies', ft('fr.trophies')], ['pages', ft('fr.pages')], ['listen', ft('fr.listen')], ['badges', ft('fr.badges')]];
    const code = p.flag ?? myFlag();
    out.push(box({ k: 'mine' }, h3(ft('fr.edit')),
      row({ gap: 8 }, dchip(code ? (await import('../../ui/flag')).countryName(code.toUpperCase()) : ft('fr.flagAdd'), tp.on(() => void import('../../ui/flag').then((m) => m.pickFlag(code ?? '', { title: ft('fr.flagPick'), sub: ft('fr.flagSub'), none: ft('fr.flagNone'), search: ft('fr.flagSearch') },
        async (c) => { const r = await import('../../together/ranks'); await r.setFlag(c); o.change({ ...p, flag: c || null }); }))), false, tc,
        code ? img(await imageArt(`flags/${code.toLowerCase()}.svg`, 16, 12), 16, 12) : img(await iconArt('flag', 16, PP.chipText), 16))),
      tx(ft('fr.mineSub'), 13, L.muted, { wt: 600 }),
      // `.fr-show`: on = filled in the league's colour with a white tick disc; off = an outline, dimmed, struck through.
      row({ gap: 8, wrap: true }, ...keys.map(([k, label]) => {
        const on = !!(bits & SHOW[k]);
        const off = PP.chipText; // the off chip's ink: white on the night, the app's text on light
        const tick = colN({ w: 16, h: 16, r: 8, al: 'c', jc: 'c', ...(on ? { bg: '#ffffffff' } : { bd: [2, off] as [number, string] }) },
          on ? tx('✓', 11, tc, { wt: 900 }) : null);
        const word = on ? tx(label, 14, '#ffffffff', { wt: 800 })
          : colN({ fit: true }, tx(label, 14, off, { wt: 800 }), colN({ abs: [9, 0, null, 0], h: 1.5, bg: off }));
        return colN({ k: `sh:${k}`, p: [8, 14, 8, 14], r: 99, fit: true, al: 'c', jc: 'c', label, tap: tp.on(() => { haptic(6); const b = bits ^ SHOW[k]; void sendProfile(b, true); o.change({ ...p }); }),
          ...(on ? { bg: tc, edge: [3, mix(tc, '#ff000000', 0.55)] as [number, string] } : { op: 0.62, bd: [1.5, PP.dark ? '#59ffffff' : alpha(PP.text, 0.35)] as [number, string] }) },
        row({ gap: 6, al: 'c', fit: true }, tick, word));
      }))));
  }
  return out;
}
// The hadith level row: the phone's own progress in the Forty (data/hadithLevel.ts), so only your own profile shows it.
// Its code and the Forty's map load in the background when the Me tab opens; no paint waits for them.
type LevelMods = [typeof import('../../data/hadithLevel'), import('../../data/courses').Unit[]];
let levelMods: LevelMods | null = null, levelLoad: Promise<LevelMods> | null = null;
export const warmLevel = () => (levelLoad ??= Promise.all([import('../../data/hadithLevel'),
  import('../../data/courses').then((c) => c.courseMap('arbain')).then((m) => m.levels.flatMap((l) => l.units))])
  .then((m) => (levelMods = m)));
async function levelRow(tp: Taps, paint: () => void): Promise<N | null> {
  if (!levelMods) { void warmLevel().then(paint, () => { levelLoad = null; }); return null; }
  const v = levelMods[0].hadithLevel(levelMods[1]);
  if (!v.met) return null;
  const tile = (k: string, label: string, n: number, c: string) => colN({ k, grow: 1, al: 'c', gap: 2, p: [8, 4, 8, 4], r: 14, bg: PP.soft },
    tx(num(n), 19, c, { wt: 900 }), tx(label, 12, PP.muted, { wt: 700, ta: 'c', ln: 2 }));
  return box({ k: 'hlevel', tap: tp.on(() => { haptic(6); location.hash = '#/learn/cards'; }), label: ft('fr.hl.title') },
    row({ al: 'c', gap: 8 }, colN({ grow: 1 }, h3(ft('fr.hl.title'))), tx(ft('fr.hl.of', { n: v.total }), 12, PP.muted, { wt: 700, ln: 1 })),
    // two by two, so a long stage name ("Understood", other languages longer) never breaks mid-word (QA run 368)
    row({ gap: 8 }, tile('m', ft('fr.hl.met'), v.met, PP.text), tile('u', ft('fr.hl.understood'), v.understood, PP.dark ? '#ff1cb0f6' : '#ff1480c0')),
    row({ gap: 8 }, tile('k', ft('fr.hl.kept'), v.kept, PP.dark ? '#ff58cc02' : '#ff3f8a00'), tile('l', ft('fr.hl.lived'), v.lived, PP.dark ? '#ffffc800' : '#ffb06000')));
}
/** A round dark button on the banner (`.fr-dc .fr-page-top .icon-btn`). */
const darkBtn = (key: string, tap: string, label: string, n = 0): N => colN({ w: 44, h: 44, r: 22, al: 'c', jc: 'c', bg: PP.topBtn, tap, label },
  img(key, 22), n ? colN({ abs: [-2, -2, null, null], bg: '#ffe5484d', r: 9, p: [1, 5, 1, 5], fit: true }, tx(n > 9 ? '9+' : String(n), 11, '#ffffffff', { wt: 900 })) : null);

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
    // Settings as a plain icon on the sky like Duolingo's profile, the same size as the top bar's (no circle behind it).
    const gearK = await iconArt('gear', 26, '#ffffffff');
    const buttons = row({ fit: true },
      colN({ w: 44, h: 44, al: 'c', jc: 'c', tap: tp.on(() => { location.hash = '#/me/settings'; }), label: t('me.settings') }, img(gearK, 26)));
    // Signed in = the full page, even before Ranks knows the player (a new account just synced): the same page as
    // your own profile from Ranks, never the cut-down guest one (Marwan 2026-12-07).
    const guest = !account();
    const p: Profile = !guest && prof ? prof : guestProfile(row0, guest ? null : account()?.name ?? null);
    // the same main top bar as every other tab: its colour, sizes and spacing (Marwan 2026-12-07: no gold band)
    const top = await (await import('./mainTop')).mainTopBar(tp, L, [], { devoted: true });
    const [hero, ...kids] = await profileKids(tp, L, p, { mine: true, guest, buttons, change: (next) => { prof = next; scr.paint(); }, refresh: () => void load(), paint: () => scr.paint() });
    const fam = guest ? null : await (await import('./familyCard')).familyCard(tp, L); // Family (13 and up), behind its switch
    if (fam) kids.splice(1, 0, fam); // right under your name, before numbers and settings: a cheer waiting is seen without scrolling
    // Doors: the wardrobe, stats & badges, the library.
    const door = (k: string, label: string, hash: string) => row({ k, p: [14, 16, 14, 16], r: 18, bg: PP.card, bd: [1, PP.cardLine], al: 'c', tap: tp.on(() => { haptic(6); location.hash = hash; }) },
      tx(label, 16, PP.text, { wt: 900, grow: 1 }), tx('›', 22, PP.muted, { wt: 900 }));
    if (!guest) kids.push(door('wd', mpt('mp.wardrobe'), '#/me/wardrobe'), door('stats', mpt('mp.stats'), '#/me/stats'), door('lib', mpt('mp.lib'), '#/me/library'));
    return { top, bg: PP.bg, sky: profileSky(p.tier ?? 0), body: colN({ gap: 0, p: [0, 0, 140, 0] }, hero, colN({ gap: 10, p: [0, 16, 0, 16] }, ...kids)) };
  };
  void warmLevel().catch(() => {});
  const scr = surface('me', root, build, ['journey-changed', 'sync-arrived', 'theme-changed', 'notifs-changed', 'rank-cache', 'my-look', 'room-look', 'garden-changed', 'cards-changed', 'fam-changed']);
  void load();
  // The room and the wardrobe drawn while the phone is idle, so their doors open at once (Marwan 2026-12-07).
  void import('../../quiet').then((q) => q.whenQuiet(() => {
    void import('./room').then((m) => m.warmRoom(look()));
    void import('./mePages').then((m) => m.warmWardrobe(look()));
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
    PP = palOf(L);
    const back = await iconArt('back', 22, PP.text);
    // `.fr-dc .fr-page-top`: dark round buttons on the page's own night.
    const top = row({ p: [10 + safe().t, 12, 8, 12], gap: 6, al: 'c', bg: PP.dark ? mix(PP.top, tcOf(p.tier ?? 0), 0.22) : skyTop(p.tier ?? 0) }, darkBtn(back, tp.on(close), t('common.close')),
      tx(r.me ? ft('fr.mine') : p.name ?? rt('rk.private'), 20, PP.text, { wt: 900, grow: 1, ln: 1 }),
      r.me ? null : row({ w: 42, h: 42, r: 21, jc: 'c', al: 'c', tap: tp.on(() => void import('./social').then((m) => m.playerMenuNative({
        pid, name: p.name ?? null, friend: p.relation === 'friend', blocked: !!p.blocked,
        onChange: () => { onChange(); void refresh(); },
        onBlocked: () => { p = { ...p, blocked: true }; scr.paint(); onChange(); },
      }))), label: ft('fr.more') }, tx('⋯', 22, PP.text, { wt: 900 })));
    if (p.blocked) return { top, body: colN({ gap: 14, p: [6, 16, 60, 16] }, card(L, { k: 'blocked' }, tx(ft('fr.blocked'), 15, L.muted, { wt: 700 }))) };
    const [hero, ...kids] = await profileKids(tp, L, p, { mine: !!r.me, change: (n) => { p = n; scr.paint(); }, refresh: () => { onChange(); void refresh(); }, paint: () => scr.paint() });
    return { top, bg: PP.bg, sky: profileSky(p.tier ?? 0), body: colN({ gap: 0, p: [0, 0, 60, 0] }, hero, colN({ gap: 10, p: [0, 16, 0, 16] }, ...kids)) };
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
