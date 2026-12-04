// News built by the phone (docs/native.md): today's shared ayah, friend asks, new followers, friends with their streaks,
// the milestone feed (friends, people you follow, readers near you) with one MashaAllah each, your own news, people you
// follow, invite rewards and the invite. From the Ranks answers kept on the phone first, then the server's; every button
// calls the same functions as the web page.
import { colN, row, txt, type N } from '../nativeUi';
import { cssBox } from '../tokens';
import '../../ui/news.css';
import { backBar, meCard, mix, Taps, alpha, card, chip, drawn, iconArt, iconBtn, img, look, surface, svgArt, topBar, tx, type Built, type Look } from './base';
import {
  answerFriend, cheerFeat, claimInvite, featsFeed, featsNear, followPlayer, friendInvite, friendInviteLink, markFollowersSeen,
  myFlag, myFollows, myFriends, myInvites, newFollowers, setFlag, type Feats, type Follows, type Friends, type Invites,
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
import { t } from '../../i18n';
import { haptic, toast } from '../../ui/dom';

const STAR = '<path d="M12 2.5l2.8 6.1 6.7.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.7-.8z" fill="currentColor"/>';
type Who = { pid?: string | null; private?: boolean; avatar?: number | null; tier?: number | null; frame?: number | null; figure?: string | null };

interface Data { friends: Friends; inv: Invites | null; feats: Feats | null; near: NearFeat[] | null; follows: Follows | null; meta: SurahMeta[] | null }
async function load(fresh: boolean): Promise<Data> {
  const [friends, inv, feats, meta, follows, near] = await Promise.all([myFriends(fresh), myInvites(fresh).catch(() => null), featsFeed(fresh).catch(() => null),
    loadMeta().catch(() => null), myFollows(fresh).catch(() => null), featsNear(fresh).catch(() => null)]);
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
    return drawn(key, () => avatar(w.private ? null : w.avatar ?? 0, w.tier ?? 0, size, w.frame ?? 0, w.private ? null : w.figure), size, size);
  };
  const h3 = (L: Look, s: string) => tx(s, 17, L.text, { wt: 900 });

  const build = async (tp: Taps, L: Look): Promise<Built> => {
    const [backK, bellK, starK, newsK] = await Promise.all([iconArt('back', 22, L.text), iconArt('bell', 22, L.text), svgArt('star', STAR, 18, 18, '#ffffc83d'), iconArt('news', 30, '#ffffffff')]);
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
      kids.push(card(L, { k: 'ayah' },
        row({ gap: 6 }, img(starK, 18), tx(dyt('dy.newsHead'), 13, L.accent, { wt: 900 })),
        txt(a.ar, { z: 24, c: L.text, f: 'q', ta: 'c', lh: 46, rtl: true }),
        tx(a.tr, 15, L.text, { wt: 600, lh: 22 }),
        row({ gap: 8 }, tx(a.ref, 13, L.muted, { wt: 900, grow: 1 }),
          // `.ayc-share`: a filled pill in the card's colour with the share icon.
          row({ gap: 6, al: 'c', fit: true, p: [9, 16, 9, 14], r: 99, bg: L.accent, edge: [3, mix('#ff000000', L.accent, 0.4)], tap: tp.on(() => { haptic(); void import('../../ui/ayahCards').then((m) => m.shareAyah(a)); }), label: dyt('dy.share') },
            img(shK, 18), tx(dyt('dy.share'), 16, '#ffffffff', { wt: 900 })))));
    }
    if (!account()) {
      const bb = cssBox('primary brand-btn');
      kids.push(meCard(L, { k: 'out', al: 'c', gap: 12, p: [20, 20, 20, 20] }, tx(nwt('nw.signIn'), 17, L.text, { wt: 700, ta: 'c' }),
        colN({ ...bb, p: [12, 18, 12, 18], r: bb.r ?? 14, fit: true, al: 'c', tap: tp.on(() => void import('../../ui/account').then((m) => m.openAccount())), label: rt('rk.signIn') },
          tx(rt('rk.signIn'), 16, '#ffffffff', { wt: 900 }))));
      return { top, body: colN({ gap: 14, p: [6, 16, 120, 16] }, ...kids) };
    }
    if (!data) {
      for (let i = 0; i < 4; i++) kids.push(row({ k: `sk${i}`, h: 64, r: 18, bg: alpha(L.text, L.dark ? 0.06 : 0.04) }));
      return { top, body: colN({ gap: 12, p: [6, 16, 120, 16] }, ...kids) };
    }
    const d = data;
    // —— friend asks ——
    const asks = d.friends.asks.filter((a) => a.pid && !gone.has(a.pid));
    if (asks.length) {
      const rows = await Promise.all(asks.map(async (a) => row({ gap: 10, k: `ask:${a.pid}` },
        img(await av(a, 40), 40), tx(ft('fr.asked', { name: a.name ?? rt('rk.private') }), 14, L.text, { wt: 700, grow: 1 }),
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
          row({ gap: 10, grow: 1, tap: tp.on(prof(f)) }, img(await av(f, 40), 40), tx(ft('fr.followedYou', { name: f.name ?? rt('rk.private') }), 14, L.text, { wt: 700, grow: 1 })),
          chip(L, on ? ft('fr.followingBtn') : ft('fr.followBack'), on ? '' : tp.on(() => follow(f.pid!)), !on));
      }));
      kids.push(card(L, { k: 'nf' }, h3(L, ft('fr.newFollowers')), ...rows));
    }
    // —— friends ——
    const fr = d.friends.friends;
    if (fr.length) {
      const { flame } = await import('../../ui/flame');
      const fl = await Promise.all(([0, 1, 2] as const).map((tier) => drawn(`nflame:${tier}`, () => flame(tier, 18, true) as HTMLElement, 20, 20)));
      const chL = fx ? (await import('../../i18n/challenges')).clt('cl.challenge') : '⚔';
      const cards = await Promise.all(fr.map(async (f) => {
        const on = f.meToday && f.themToday;
        const name = f.name ?? rt('rk.private');
        const state = on ? ft('fr.both') : f.themToday ? ft('fr.you') : f.meToday ? ft('fr.them', { name }) : ft('fr.neither');
        return row({ k: `fr:${f.pid}`, gap: 12, p: [12, 12, 12, 12], r: 18, bg: on ? alpha(L.accent, 0.12) : L.soft, bd: [1.5, on ? L.accent : L.line], tap: tp.on(prof(f)), label: name },
          img(await av(f, 48), 48),
          colN({ grow: 1, gap: 2 },
            tx(name, 15, L.text, { wt: 900, ln: 1 }),
            f.live ? tx(ft(f.live === 'listen' ? 'fn.listening' : 'fn.reading'), 12, '#ff2fb344', { wt: 800 }) : null,
            row({ gap: 4 }, img(fl[on ? 2 : f.streak ? 1 : 0], 20), tx(f.streak ? ft('fr.streak', { n: f.streak }) : ft('fr.streak0'), 13, L.text, { wt: 800 })),
            tx(state, 12, L.muted, { wt: 600 })),
          chip(L, chL, tp.on(() => fx?.challenge(f.pid, name, () => void refresh()))));
      }));
      kids.push(colN({ gap: 10, k: 'friends' }, h3(L, nwt('nw.friends')), ...cards));
    } else kids.push(tx(ft('fr.empty'), 14, L.muted, { wt: 600 }));
    // —— the feed ——
    kids.push(...await feed(tp, L, d));
    // —— people you follow ——
    const fol = (d.follows?.following ?? []).filter((x) => !x.friend).slice(0, 30);
    if (fol.length) {
      const rows = await Promise.all(fol.map(async (x) => row({ gap: 10, k: `fo:${x.pid}`, tap: tp.on(prof(x)) },
        img(await av(x, 40), 40),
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
    kids.push(row({ k: 'invite', gap: 12, p: [14, 14, 14, 14], r: 20, bg: L.accent, edge: [4, alpha('#ff000000', 0.25)], label: ft('fr.invite'),
      tap: tp.on(async () => {
        try {
          const code = await friendInvite();
          const { share } = await import('../../ui/ranks');
          await share(ft('fr.invite'), ft('fr.inviteText'), friendInviteLink(code));
        } catch (e) { toast((e as Error).message); }
      }) },
      tx('＋', 24, L.ink, { wt: 900 }),
      colN({ grow: 1 }, tx(ft('fr.invite'), 16, L.ink, { wt: 900 }), tx(ft('fr.inviteSub'), 13, L.ink, { wt: 600 }))));
    kids.push(tx(ft('fr.help'), 12, L.muted, { wt: 600 }));
    return { top, body: colN({ gap: 14, p: [6, 16, 120, 16] }, ...kids) };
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
    const rows = await Promise.all(shown.map(async (f) => {
      const done = cheered.get(f.id) ?? (f.cheered ? f.cheers ?? 1 : 0);
      const tag = f.scope === 'friend' ? nwt('nw.tagFriend') : f.scope === 'follow' ? nwt('nw.tagFollow') : nwt('nw.tagNear');
      const art = await drawn(`nfeat:${f.kind}:${f.n ?? ''}`, () => m.featArt(f, 22), 24, 24).catch(() => '');
      return row({ k: `fe:${f.id}`, gap: 10, p: [12, 12, 12, 12], r: 18, bg: L.card, bd: [1.5, L.line], edge: [3, L.line] },
        colN({ tap: tp.on(prof(f)), fit: true }, img(await av(f, 44), 44)),
        colN({ grow: 1, gap: 3 },
          row({ gap: 6 }, tx(f.name ?? rt('rk.private'), 14, L.text, { wt: 900, ln: 1 }),
            row({ p: [2, 8, 2, 8], r: 99, bg: alpha(L.accent, 0.14), fit: true }, tx(tag, 11, L.accent, { wt: 900 }))),
          row({ gap: 6 }, img(art, 24), tx(`${m.featLabel(f, d.meta)} · ${m.ago(f.at)}`, 13, L.muted, { wt: 700, grow: 1 }))),
        done ? chip(L, ft('fn.cheered', { n: done }), '', true) : chip(L, ft('fn.cheer'), tp.on(() => cheer(f.id, f.cheers ?? 0))));
    }));
    const empty = !rows.length ? [tx(filter === 'near' ? (flag ? nwt('nw.noneNear', { place: (await import('../../ui/flag')).countryName(flag) }) : nwt('nw.noneNearNoFlag')) : nwt('nw.none'), 14, L.muted, { wt: 600 }),
      filter === 'near' && !flag ? chip(L, nwt('nw.setFlag'), tp.on(() => void import('../../ui/flag').then((fl) => fl.pickFlag('', { title: ft('fr.flagPick'), sub: ft('fr.flagSub'), none: ft('fr.flagNone'), search: ft('fr.flagSearch') },
        async (c) => { await setFlag(c); toast(nwt('nw.flagSet')); void refresh(); })))) : null] : [];
    const mine = await Promise.all((d.feats?.mine ?? []).slice(0, 3).map(async (f) => {
      const by = (f.by ?? []).map((x) => x || ft('fn.someone'));
      const art = await drawn(`nfeat:${f.kind}:${f.n ?? ''}:40`, () => m.featArt(f, 40), 42, 42).catch(() => '');
      return row({ k: `mine:${f.id}`, gap: 12 }, img(art, 42), colN({ grow: 1 }, tx(m.featLabel(f, d.meta), 14, L.text, { wt: 900 }),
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
