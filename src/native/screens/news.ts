// News built by the phone (docs/native.md): today's shared ayah, friend asks, new followers, friends with their streaks,
// the milestone feed (friends, people you follow, readers near you) with one MashaAllah each, your own news, people you
// follow, invite rewards and the invite. From the Ranks answers kept on the phone first, then the server's; every button
// calls the same functions as the web page.
import { LIGHT_STAR } from '../../ui/lanternArt';
import { colN, row, txt, type N } from '../nativeUi';
import { argb, cssBox, tok } from '../tokens';
import { rewardPalette } from '../../ui/theme';
import '../../ui/news.css';
import { avDrawn, avImg, backBar, meCard, mix, Taps, alpha, card, chip, drawn, iconArt, iconBtn, imageArt, img, look, surface, drawnLater, svgArt, topBar, tx, signInHero, type Built, type Look } from './base';
import {
  answerFriend, cheerFeat, claimInvite, featsFeed, featsNear, followPlayer, friendInvite, friendInviteLink, markFollowersSeen,
  myFlag, myFollows, myFriends, myInvites, newFollowers, nudgedToday, sendNudge, setFlag, type Feats, type Follows, type Friends, type Invites,
  type NearFeat, type Row,
} from '../../together/ranks';
import { account, onAccount } from '../../cloud/auth';
import { loadMeta, type SurahMeta } from '../../data/quran';
import { unreadCount } from '../../data/notifs';
import { todaysAyah } from '../../data/daily';
import { ft } from '../../i18n/friends';
import { nwt } from '../../i18n/news';
import { rt } from '../../i18n/ranks';
import { dyt } from '../../i18n/daily';
import { errMsg, t } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { haptic, toast } from '../../ui/dom';

const STAR = '<path d="M12 2.5l2.8 6.1 6.7.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.7-.8z" fill="currentColor"/>';
type Who = { pid?: string | null; private?: boolean; avatar?: number | null; tier?: number | null; frame?: number | null; figure?: string | null };

interface Data { friends: Friends; inv: Invites | null; feats: Feats | null; near: NearFeat[] | null; follows: Follows | null; meta: SurahMeta[] | null }
async function load(fresh: boolean): Promise<Data> {
  // Nothing kept and no connection: an empty page (the invite, the feed's own empty line), never placeholder cards that
  // wait for ever (QA 2026-12-07, offline News).
  const [friends, inv, feats, meta, follows, near] = await Promise.all([myFriends(fresh).catch((e): Friends => { if (fresh) throw e; return { friends: [], asks: [], sent: [] }; }), myInvites(fresh).catch(() => null), featsFeed(fresh).catch(() => null),
    loadMeta().catch(() => null), myFollows(fresh).catch(() => null), featsNear(fresh).catch(() => null),
    import('../../data/courses').then((c) => c.topics()).catch(() => null)]); // course names for "finished unit 5 of …"
  return { friends, inv, feats, meta, follows, near };
}

export function mount(root: HTMLElement): () => void {
  let data: Data | null = null;
  let filter: 'all' | 'friend' | 'follow' | 'near' = 'all';
  /** Shown at once by a tap, before the server has it. */
  const gone = new Set<string>();
  const cheered = new Map<number, number>();
  const followed = new Set<string>();
  let fx: typeof import('../../ui/friends') | null = null;
  let ayah: import('../../ui/ayahCards').Shown | null = null;
  const prof = (w: Who & { name?: string | null; week?: number; score?: number }) => () => {
    if (w.pid) void import('../../ui/friends').then((m) => m.openProfile({ ...w, score: w.score ?? w.week ?? 0 } as Row, () => void refresh()));
  };
  const av = async (w: Who, size = 44) => {
    const { avatar } = await import('../../ui/rankAvatars');
    const key = `nav:${w.private ? 'x' : `${w.avatar ?? 0}:${w.frame ?? 0}:${w.figure ?? ''}`}:${w.tier ?? 0}:${size}`;
    // Never awaited (Marwan 2026-12-05: a tap waited for every picture of the screen): a picture still being drawn
    // keeps its place as a soft disc and comes in by itself.
    return drawnLater(`${key}:dk`, () => avatar(w.private ? null : w.avatar ?? 0, w.tier ?? 0, size, w.frame ?? 0, w.private ? null : w.figure), Math.round(size * 1.5), Math.round(size * 1.5));
  };
  const avP = (L: Look, k: string, size: number) => avImg(k, size) ?? colN({ w: size, h: size, r: size / 2, bg: alpha(L.text, 0.08) });
  const fixed = (k: string, w: number, h: number, o: Partial<N> = {}) => colN({ w, h, fit: true }, k ? img(k, w, h, o) : null);
  const h3 = (L: Look, s: string) => tx(s, 17, L.text, { wt: 900 });

  const build = async (tp: Taps, L: Look): Promise<Built> => {
    const [backK, bellK, starK, newsK] = await Promise.all([iconArt('back', 22, L.text), iconArt('bell', 22, L.text), svgArt('lstar18', LIGHT_STAR, 18, 18, '#ffffc83d'), iconArt('news', 30, '#ffffffff')]);
    const shK = await iconArt('share', 18, '#ffffffff');
    const n = unreadCount();
    const top = backBar(L, backK, tp.on(() => { haptic(6); if (history.length > 1) history.back(); else location.hash = '#/ranks'; }), t('common.close'), nwt('nw.title'),
      iconBtn(bellK, tp.on(() => { location.hash = '#/notifications'; }), nwt('nw.title'), n));
    const kids: (N | null)[] = [
      // `.nw-hero`: the page's banner (its gradient, the icon on a glass tile, the line in white).
      (() => { const hb = cssBox('nw-hero'), ib = cssBox('nw-hero-ic');
        return row({ ...hb, gap: 12, al: 'c', p: hb.p ?? [14, 16, 14, 16], r: hb.r ?? 22 },
          colN({ w: 52, h: 52, r: ib.r ?? 16, bg: ib.bg ?? '#33ffffff', al: 'c', jc: 'c' }, img(newsK, 30)),
          tx(nwt('nw.sub'), 16, '#ffffffff', { wt: 800, grow: 1, lh: 21 })); })(),
    ];
    // —— today's ayah, the same for everyone ——
    if (ayah) {
      const a = ayah;
      // `.me-card.ayc.ayc-news`: a soft wash of the theme's colour from the top, an edge in it; the sparkle kicker, the
      // ayah in the Hafs font (22–28 px), the translation at .86, the reference bold and the Share pill.
      const ac = L.accent, spK = await iconArt('sparkle', 16, ac);
      kids.push(colN({ k: 'ayah', gap: 0, p: [16, 16, 12, 16], r: cssBox('me-card').r ?? 22, edge: [4, mix(ac, L.line, 0.24)],
        g: { a: 170, s: [[0, mix(ac, L.card, 0.12)], [0.62, L.card], [1, L.card]] } },
        row({ gap: 6, al: 'c' }, img(spK, 16), tx(dyt('dy.newsHead'), tok('fs-s', 'n') || 14, ac, { wt: 800 })),
        colN({ p: [6, 0, 8, 0] }, txt(a.ar, { z: Math.round(Math.min(28, Math.max(22, innerWidth * 0.06))), c: L.text, f: 'q', ta: 'c', lh: Math.round(Math.min(28, Math.max(22, innerWidth * 0.06)) * 2), rtl: true })),
        colN({ p: [0, 0, 8, 0] }, tx(a.tr, tok('fs-m', 'n') || 16, alpha(L.text, 0.86), { wt: 400, lh: 25 })),
        row({ gap: 10, al: 'c' }, tx(a.ref, tok('fs-s', 'n') || 14, L.text, { wt: 800, grow: 1 }),
          row({ gap: 6, al: 'c', fit: true, p: [8, 14, 8, 14], minH: 40, r: 99, bg: ac, edge: [3, mix(ac, '#ff000000', 0.6)], tap: tp.on(() => { haptic(); void import('../../ui/ayahCards').then((m) => m.shareAyah(a)); }), label: dyt('dy.share') },
            img(shK, 18), tx(dyt('dy.share'), 16, L.ink, { wt: 800 })))));
    }
    if (!account()) {
      kids.push(await signInHero(tp, L, { k: 'out', title: nwt('nw.signIn'), label: rt('rk.signIn'), tap: tp.on(() => void import('../../ui/account').then((m) => m.openAccount())), code: (await import('../../ui/actor')).myFigureCode() }));
      return { top, body: colN({ gap: 14, p: [8, 32, 120, 32] }, ...kids) };
    }
    // Until what the phone kept is read (a moment): the banner and today's ayah only, no placeholder cards.
    if (!data) return { top, body: colN({ gap: 12, p: [8, 32, 120, 32] }, ...kids) };
    const d = data;
    // —— friend asks ——
    const asks = d.friends.asks.filter((a) => a.pid && !gone.has(a.pid));
    if (asks.length) {
      const rows = await Promise.all(asks.map(async (a) => row({ gap: 10, k: `ask:${a.pid}` },
        avP(L, await av(a, 40), 40), tx(ft('fr.asked', { name: a.name ?? rt('rk.private') }), 14, L.text, { wt: 700, grow: 1 }),
        chip(L, ft('fr.accept'), tp.on(() => answer(a.pid!, true)), true),
        chip(L, '✕', tp.on(() => answer(a.pid!, false))))));
      kids.push(card(L, { k: 'asks' }, h3(L, ft('fr.asks')), ...rows));
    }
    // —— new followers ——
    const nf = d.follows ? newFollowers(d.follows).slice(0, 6) : [];
    if (nf.length) {
      const rows = await Promise.all(nf.map(async (f) => {
        const on = followed.has(f.pid!);
        return row({ gap: 10, k: `nf:${f.pid}` },
          row({ gap: 10, grow: 1, tap: tp.on(prof(f)) }, avP(L, await av(f, 40), 40), tx(ft('fr.followedYou', { name: f.name ?? rt('rk.private') }), 14, L.text, { wt: 700, grow: 1 })),
          chip(L, on ? ft('fr.followingBtn') : ft('fr.followBack'), on ? '' : tp.on(() => follow(f.pid!)), !on));
      }));
      kids.push(card(L, { k: 'nf' }, h3(L, ft('fr.newFollowers')), ...rows));
    }
    // —— friends ——
    const fr = d.friends.friends;
    if (fr.length) {
      const { flame } = await import('../../ui/flame');
      const { myFigureCode } = await import('../../ui/actor');
      const P = rewardPalette(), n1 = argb(P.n1), n2 = argb(P.n2), n3 = argb(P.n3);
      const fl = await Promise.all(([0, 1, 2] as const).map((tier) => drawnLater(`nflame:${tier}`, () => flame(tier, 16, true) as HTMLElement, 18, 18)));
      const big = await Promise.all(([0, 1, 2] as const).map((tier) => drawnLater(`nflame96:${tier}`, () => flame(tier, 80, true) as HTMLElement, 84, 92)));
      const chL = fx ? (await import('../../i18n/challenges')).clt('cl.challenge') : '⚔';
      const swK = await iconArt('swords', 18, L.text), bellK = await iconArt('bell', 18, L.ink);
      const me = myFigureCode();
      const { figureSvg, parse } = await import('../../ui/figure');
      const still = (code: string) => drawnLater(`nwfig:${code}`, () => { const e = document.createElement('span'); e.style.cssText = 'display:block;width:58px;height:76px'; const g = parse(code); e.innerHTML = g ? figureSvg(g, { still: true }) : ''; (e.firstElementChild as HTMLElement | null)?.setAttribute('style', 'width:100%;height:100%;display:block'); return e; }, 58, 76);
      // `.fr-card-wrap`: the card (the pair of characters in the friend streak's flame, the name, the streak in the theme's
      // neon, today's state) with the Challenge chip at its lower end corner.
      const cards = await Promise.all(fr.map(async (f) => {
        const on = f.meToday && f.themToday;
        const name = f.name ?? rt('rk.private');
        const state = on ? ft('fr.both') : f.themToday ? ft('fr.you') : f.meToday ? ft('fr.them', { name }) : ft('fr.neither');
        const them = f.private ? null : f.figure ?? null;
        // The pair as still pictures in the card (they scroll and press with it, and come at once from the kept picture);
        // the flame lit in full while the friend streak lives (a dimmed one read as an empty flame, Marwan 2026-12-05).
        const pair = me && them
          ? colN({ w: 128, h: 96, r: 14, clip: true, ...(on ? { bg: mix(n3, L.card, 0.16) } : {}) },
            colN({ abs: [4, 0, null, 0], al: 'c' }, fixed(big[on ? 2 : f.streak ? 1 : 0], 84, 92)),
            row({ abs: [null, 0, 0, 0], jc: 'c', al: 'e', gap: 0 }, fixed(await still(me), 58, 76), fixed(await still(them), 58, 76)))
          : row({ w: 128, h: 96, jc: 'c', al: 'c', gap: 4 }, avP(L, await av({ avatar: null, figure: me }, 44), 44), avP(L, await av(f, 44), 44));
        const flag = !f.private && f.flag ? await imageArt(`flags/${f.flag.toLowerCase()}.svg`, 17, 13) : '';
        return colN({ k: `fr:${f.pid}` },
          row({ gap: 12, al: 'c', p: [8, 12, 52, 8], r: 18, bg: on ? mix(n2, L.card, 0.14) : L.card, edge: [3, on ? alpha(n1, 0.45) : alpha(L.text, 0.1)], tap: tp.on(prof(f)), label: name },
            pair,
            colN({ grow: 1, gap: 2 },
              row({ gap: 4, al: 'c' }, flag ? img(flag, 17, 13) : null, tx(name, 17, L.text, { wt: 900, ln: 1 })),
              f.live ? row({ gap: 5, al: 'c' }, colN({ w: 8, h: 8, r: 4, bg: '#ff2fb344' }), tx(ft(f.live === 'listen' ? 'fn.listening' : 'fn.reading'), 12, '#ff2fb344', { wt: 800 })) : null,
              row({ gap: 3, al: 'c' }, fixed(fl[on ? 2 : f.streak ? 1 : 0], 18, 18), tx(f.streak ? ft('fr.streak', { n: f.streak }) : ft('fr.streak0'), 15, n1, { wt: 800 })),
              tx(state, 13, L.muted, { wt: 400 }))),
          // Nudge (Duolingo's, our way): only while the friend has not earned XP today; once a day, then "Nudged".
          row({ abs: [null, 12, 12, null], fit: true, gap: 8 },
            f.themToday ? null : nudgedToday(f.pid ?? '')
              ? chip(L, '✓ ' + ft('fr.nudgedChip'), tp.on(() => haptic(4)), false, { p: [4, 14, 4, 14], minH: 34, op: 0.7 })
              : chip(L, ft('fr.nudge'), tp.on(() => { haptic(10); void sendNudge(f.pid ?? '').then(() => { toast(ft('fr.nudgeSent', { name })); void refresh(); }).catch((e) => toast(errMsg(e))); }), true, { p: [4, 14, 4, 14], minH: 34 }, bellK),
            chip(L, chL, tp.on(() => fx?.challenge(f.pid, name, () => void refresh())), false, { p: [4, 14, 4, 14], minH: 34 }, swK)));
      }));
      kids.push(colN({ gap: 10, k: 'friends' }, tx(nwt('nw.friends'), tok('fs-h2', 'n') || 20, L.text, { wt: 900 }), ...cards));
    } else kids.push(await (await import('./emptyNote')).emptyNote(tp, L, { k: 'fr-empty', line: ft('fr.empty'), icon: 'users' }));
    // —— the feed ——
    kids.push(...await feed(tp, L, d));
    // —— people you follow ——
    const fol = (d.follows?.following ?? []).filter((x) => !x.friend).slice(0, 30);
    if (fol.length) {
      const rows = await Promise.all(fol.map(async (x) => row({ gap: 10, k: `fo:${x.pid}`, tap: tp.on(prof(x)) },
        avP(L, await av(x, 40), 40),
        colN({ grow: 1 }, tx(x.name ?? rt('rk.private'), 14, L.text, { wt: 800, ln: 1 }),
          x.live ? tx(ft(x.live === 'listen' ? 'fn.listening' : 'fn.reading'), 12, '#ff2fb344', { wt: 800 }) : null),
        tx(`${x.week} ${rt('rk.ptsShort')}`, 13, L.muted, { wt: 800 }))));
      kids.push(card(L, { k: 'fol' }, h3(L, ft('fr.followingTitle')), ...rows));
    }
    // —— invite rewards ——
    const inv = d.inv;
    if (inv) {
      const rows: N[] = [];
      const one = (label: string, days: number, pid: string | null) => row({ gap: 10, k: `iv:${pid ?? 'by'}` }, tx(label, 14, L.text, { wt: 700, grow: 1 }),
        days >= inv.days ? chip(L, ft('fr.ivClaim', { n: inv.light }), tp.on(() => void claimInvite(pid).then((n) => { if (n) { haptic(20); toast(ft('fr.ivDone', { n })); } void refresh(); }, (e) => toast((e as Error).message))), true) : null);
      const by = inv.invitedBy;
      if (by && !by.claimed) rows.push(one(ft('fr.ivBy', { name: by.name ?? ft('fr.ivSomeone'), n: by.days }), by.days, null));
      if (inv.rewarded < inv.cap) for (const f of inv.friends) if (!f.claimed) rows.push(one(ft('fr.ivFriend', { name: f.name ?? ft('fr.ivSomeone'), n: f.days }), f.days, f.pid));
      if (rows.length) kids.push(card(L, { k: 'iv' }, h3(L, ft('fr.ivTitle')), ...rows));
    }
    // —— invite ——
    kids.push(row({ k: 'invite', gap: 12, al: 'c', p: [12, 12, 12, 12], r: 18, bd: [2, alpha(L.accent, 0.45)], label: ft('fr.invite'),
      tap: tp.on(async () => {
        try {
          const code = await friendInvite();
          const { share } = await import('../../ui/ranks');
          await share(ft('fr.invite'), ft('fr.inviteText'), friendInviteLink(code));
        } catch (e) { toast((e as Error).message); }
      }) },
      // `.fr-invite`: a dashed accent outline (drawn solid here), the ＋ on an accent disc, the title and the line under it.
      colN({ w: 40, h: 40, r: 20, bg: L.accent, al: 'c', jc: 'c' }, tx('＋', 22, '#ffffffff', { wt: 900 })),
      colN({ grow: 1, gap: 2 }, tx(ft('fr.invite'), 17, L.text, { wt: 900 }), tx(ft('fr.inviteSub'), 15, L.muted, { wt: 400, lh: 22 }))));
    kids.push(tx(ft('fr.help'), 14, L.muted, { wt: 400, lh: 20 }));
    return { top, body: colN({ gap: 18, p: [8, 32, 120, 32] }, ...kids) };
  };

  async function feed(tp: Taps, L: Look, d: Data): Promise<N[]> {
    if (!fx) return [];
    const m = fx;
    const all = [...(d.feats?.friends ?? []).map((f) => ({ ...f, scope: 'friend' as const })), ...(d.near ?? [])]
      .sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
    const shown = all.filter((f) => filter === 'all' || f.scope === filter).slice(0, 30);
    const chips = row({ gap: 8, wrap: true }, ...(['all', 'friend', 'follow', 'near'] as const).map((k) => chip(L,
      k === 'all' ? nwt('nw.fAll') : k === 'friend' ? nwt('nw.fFriends') : k === 'follow' ? nwt('nw.fFollowing') : nwt('nw.fNear'),
      tp.on(() => { if (filter === k) return; haptic(6); filter = k; m.setFeedFilter(k); scr.paint(); }), filter === k)));
    const flag = myFlag();
    const taps = shown.map((f) => ({ p: tp.on(prof(f)), c: tp.on(() => cheer(f.id, f.cheers ?? 0)) }));
    const rows = await Promise.all(shown.map(async (f, i) => {
      const done = cheered.get(f.id) ?? (f.cheered ? f.cheers ?? 1 : 0);
      const tag = f.scope === 'friend' ? nwt('nw.tagFriend') : f.scope === 'follow' ? nwt('nw.tagFollow') : nwt('nw.tagNear');
      const art = await drawnLater(`nfeat:${f.kind}:${f.n ?? ''}`, () => m.featArt(f, 22), 24, 24);
      return row({ k: `fe:${f.id}`, gap: 10, p: [12, 12, 12, 12], r: 18, bg: L.card, bd: [1.5, L.line], edge: [3, L.line] },
        colN({ tap: taps[i].p, fit: true }, avP(L, await av(f, 44), 44)),
        colN({ grow: 1, gap: 3 },
          row({ gap: 6 }, tx(f.name ?? rt('rk.private'), 14, L.text, { wt: 900, ln: 1 }),
            row({ p: [2, 8, 2, 8], r: 99, bg: alpha(L.accent, 0.14), fit: true }, tx(tag, 11, L.accent, { wt: 900 }))),
          row({ gap: 6 }, fixed(art, 24, 24), tx(`${m.featLabel(f, d.meta)} · ${m.ago(f.at)}`, 13, L.muted, { wt: 700, grow: 1 }))),
        done ? chip(L, ft('fn.cheered', { n: done }), '', true) : chip(L, ft('fn.cheer'), taps[i].c));
    }));
    const empty = !rows.length ? [tx(filter === 'near' ? (flag ? nwt('nw.noneNear', { place: (await import('../../ui/flag')).countryName(flag) }) : nwt('nw.noneNearNoFlag')) : nwt('nw.none'), 14, L.muted, { wt: 400 }),
      filter === 'near' && !flag ? chip(L, nwt('nw.setFlag'), tp.on(() => void import('../../ui/flag').then((fl) => fl.pickFlag('', { title: ft('fr.flagPick'), sub: ft('fr.flagSub'), none: ft('fr.flagNone'), search: ft('fr.flagSearch') },
        async (c) => { await setFlag(c); toast(nwt('nw.flagSet')); void refresh(); })))) : null] : [];
    const mine = await Promise.all((d.feats?.mine ?? []).slice(0, 3).map(async (f) => {
      const by = (f.by ?? []).map((x) => x || ft('fn.someone'));
      const art = await drawnLater(`nfeat:${f.kind}:${f.n ?? ''}:40`, () => m.featArt(f, 40), 42, 42);
      return row({ k: `mine:${f.id}`, gap: 12 }, fixed(art, 42, 42), colN({ grow: 1 }, tx(m.featLabel(f, d.meta), 14, L.text, { wt: 900 }),
        tx(by.length > 1 ? ft('fn.by2', { name: by[by.length - 1], n: by.length - 1 }) : ft('fn.by1', { name: by[0] ?? ft('fn.someone') }), 13, L.muted, { wt: 600 })));
    }));
    return [colN({ k: 'feed', gap: 10 }, tx(ft('fn.title'), 20, L.text, { wt: 900 }), chips, ...rows, ...empty.filter(Boolean) as N[],
      mine.length ? tx(ft('fn.mine'), 16, L.text, { wt: 900 }) : null, ...mine)];
  }

  function answer(pid: string, ok: boolean) {
    gone.add(pid);
    haptic(10);
    if (ok) toast(ft('fr.joined'));
    scr.paint();
    void answerFriend(pid, ok).then(() => void refresh(), (e) => { gone.delete(pid); scr.paint(); toast((e as Error).message); });
  }
  function follow(pid: string) {
    followed.add(pid);
    haptic(10);
    scr.paint();
    void followPlayer(pid).then(() => void refresh(), (e) => { followed.delete(pid); scr.paint(); toast((e as Error).message); });
  }
  function cheer(id: number, had: number) {
    cheered.set(id, had + 1);
    haptic(14);
    void import('../../ui/sfx').then((m) => m.sfx.pop?.()).catch(() => {});
    scr.paint();
    void cheerFeat(id).then((n) => { cheered.set(id, n); scr.paint(); }, (e) => { cheered.delete(id); scr.paint(); toast((e as Error).message); });
  }
  let busy = false;
  async function refresh(fresh = true) {
    if (busy || !account()) { scr.paint(); return; }
    busy = true;
    try { data = await load(fresh); } catch { /* kept */ } finally { busy = false; }
    scr.paint();
  }

  const scr = surface('news', root, build, ['theme-changed', 'rank-cache', 'notifs-changed', 'my-look']);
  void (async () => {
    const [m, ac, meta, d] = await Promise.all([import('../../ui/friends'), import('../../ui/ayahCards'), loadMeta(), todaysAyah()]);
    fx = m;
    filter = m.feedFilter;
    ayah = await ac.shown(meta, d.s, d.from, d.to, dyt('dy.todaySub')).catch(() => null);
    scr.paint();
    if (account()) { await refresh(false); void refresh(true); }
    const dd = data as Data | null;
    if (dd?.follows) markFollowersSeen(dd.follows);
  })();
  addEventListener('news-refresh', onNews);
  function onNews() { void refresh(); }
  let who = account()?.id ?? null;
  const off = onAccount((a) => { if ((a?.id ?? null) === who) return; who = a?.id ?? null; data = null; void refresh(); });
  try { localStorage.setItem('newsSeen', String(Date.now())); } catch { /* ignore */ }
  setTimeout(() => void import('../../ui/friends').then((m) => m.friendsShown()), 600);
  return () => { removeEventListener('news-refresh', onNews); off(); scr.gone(); };
}
export { look };
