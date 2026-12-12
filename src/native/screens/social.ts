// What opens from a player's profile, built by the phone's kit from the Ranks data (docs/native.md): the follower /
// following lists, the challenge picker (race or together), the player menu (remove friend, report, block / unblock)
// with the report page, the gift sheet with its "Send this gift?" question, and the flag picker with its search field.
import { colN, row, type N } from '../nativeUi';
import { nativeSheet } from '../kit';
import { overlay } from './overlay';
import { alpha, avDrawn, avImg, chip, drawn, iconArt, imageArt, img, mix, tx, type Look, type Taps, lightStarK } from './base';
import { dir, t, locale } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { ft, type FriendKey } from '../../i18n/friends';
import { rt } from '../../i18n/ranks';
import { haptic, toast } from '../../ui/dom';
import type { Row } from '../../together/ranks';

const num = (n: number) => n.toLocaleString();
const closeX = (tp: Taps, L: Look, close: () => void) =>
  row({ w: 36, h: 36, r: 18, jc: 'c', al: 'c', tap: tp.on(close), label: t('common.close') }, tx('✕', 16, L.muted, { wt: 900 }));
const title = (tp: Taps, L: Look, s: string, close: () => void) => row({ gap: 8 }, tx(s, 20, L.text, { wt: 900, grow: 1, ln: 2 }), closeX(tp, L, close));
const btn = (L: Look, label: string, tap: string | undefined, o: { bg?: string; c?: string; quiet?: boolean } = {}): N => {
  const bg = o.bg ?? (o.quiet ? L.soft : L.accent);
  return row({ grow: 1, p: [13, 14, 13, 14], r: 16, jc: 'c', al: 'c', bg, bd: [1.5, o.quiet ? L.line : bg], edge: [4, o.quiet ? L.line : mix('#ff000000', bg, 0.25)], tap, label, op: tap ? 1 : 0.45 },
    tx(label, 15, o.c ?? (o.quiet ? L.text : L.ink), { wt: 900 }));
};

/** A yes / no question as a sheet; true on yes. */
export function askNative(q: string, what: string, note: string, yes: string, no: string, danger = false): Promise<boolean> {
  return new Promise((done) => {
    let ok = false;
    nativeSheet((tp, L, close) => colN({ gap: 12 },
      title(tp, L, q, close),
      what ? tx(what, 17, L.text, { wt: 900, ta: 'c' }) : null,
      note ? tx(note, 13, L.muted) : null,
      row({ gap: 10 }, btn(L, no, tp.on(close), { quiet: true }),
        btn(L, yes, tp.on(() => { ok = true; haptic(12); close(); }), danger ? { bg: '#ffe5484d', c: '#ffffffff' } : {}))),
    () => done(ok));
  });
}

// ---------- followers / following ----------

export function followListNative(pid: string, kind: 'followers' | 'following', name: string, onChange: () => void) {
  haptic(6);
  void Promise.all([import('../../together/ranks'), import('../../ui/rankAvatars')]).then(([rk, ra]) => {
    let rows: import('../../together/ranks').Follower[] | null = null, failed = '';
    const mineList = rk.peekProfile(pid)?.relation === 'me';
    const busy = new Set<string>();
    const sh = nativeSheet(async (tp, L, close) => {
      const head = title(tp, L, kind === 'followers' ? ft('fr.followers') : ft('fr.followingN'), close);
      if (!rows) return colN({ gap: 12 }, head, tx(failed || '…', 14, L.muted));
      if (!rows.length) return colN({ gap: 12 }, head, tx(kind === 'followers' ? ft('fr.noFollowers', { name }) : ft('fr.noFollowing', { name }), 14, L.muted));
      const avs = await Promise.all(rows.map((r) => avDrawn(`fav:${r.avatar ?? 0}:${r.tier ?? 0}:${r.frame ?? 0}:${r.figure ?? ''}`, () => ra.avatar(r.avatar ?? 0, r.tier ?? 0, 40, r.frame ?? 0, r.figure), 40)));
      const flags = await Promise.all(rows.map((r) => (r.flag ? imageArt(`flags/${r.flag.toLowerCase()}.svg`, 16, 12) : Promise.resolve(''))));
      const act = (fn: () => Promise<unknown>, id: string, after: () => void) => tp.on(() => {
        if (busy.has(id)) return;
        busy.add(id); haptic(10); void sh.update();
        void fn().then(() => { after(); onChange(); }, (e) => toast((e as Error).message)).finally(() => { busy.delete(id); void sh.update(); });
      });
      return colN({ gap: 4 }, head, ...rows.map((r, i) => row({ gap: 10, p: [8, 0, 8, 0], k: r.pid ?? String(i) },
        row({ gap: 10, grow: 1, tap: r.pid ? tp.on(() => { close(); void import('../../ui/friends').then((m) => m.openProfile({ ...r, score: 0 } as Row, onChange)); }) : undefined, label: r.name ?? rt('rk.private') },
          avImg(avs[i], 40), img(flags[i], 16, 12), tx(r.name ?? rt('rk.private'), 15, L.text, { wt: 800, grow: 1, ln: 1 })),
        r.me || !r.pid ? null : r.on
          ? chip(L, `✓ ${ft('fr.followingBtn')}`, act(() => rk.unfollowPlayer(r.pid!), r.pid, () => { r.on = false; }))
          : chip(L, kind === 'followers' && mineList ? ft('fr.followBack') : ft('fr.follow'), act(() => rk.followPlayer(r.pid!), r.pid, () => { r.on = true; }), true),
        mineList && kind === 'followers' && r.pid
          ? row({ w: 32, h: 32, r: 16, jc: 'c', al: 'c', tap: act(() => rk.dropFollower(r.pid!), `d${r.pid}`, () => { rows = rows!.filter((x) => x !== r); }), label: ft('fr.removeFollower') }, tx('✕', 14, L.muted, { wt: 900 }))
          : null)));
    });
    void rk.followList(pid, kind).then((r) => { rows = r; void sh.update(); }, (e) => { failed = (e as Error).message; void sh.update(); });
  });
}

// ---------- challenge picker ----------

export function challengePickerNative(friend: { pid: string; name: string }, after?: () => void) {
  haptic(6);
  void Promise.all([import('../../ui/challenges'), import('../../i18n/challenges'), import('../../together/ranks'), import('../../i18n')]).then(async ([cm, ci, rk, i18]) => {
    // One challenge waits for an answer at a time (the server holds to it too): say so before picking a kind
    // (asked afresh first when the kept list says one waits, as it may have been answered since).
    const kept = rk.peekKept<import('../../together/ranks').Challenge[]>('challenges');
    if (rk.waitingChallenge(kept) && rk.waitingChallenge(await rk.myChallenges(true).catch(() => kept))) {
      toast(i18.localMsg('You have a challenge waiting for an answer'));
      return;
    }
    let team = false;
    // eslint-disable-next-line prefer-const
    let sh: { update(): Promise<void> } | null = null;
    const COL: Record<string, string> = { read: '#ff6c5ce7', pages: '#ff12a594', listen: '#ff1c7ed6', lessons: '#ff4caf2a', adhkar: '#fff59f00', dhikr: '#ffe64980' };
    sh = nativeSheet(async (tp, L, close) => {
      const icons = await Promise.all(rk.CHALLENGE_KINDS.map((k) => iconArt(cm.ICON[k], 22, '#ffffffff')));
      return colN({ gap: 12 },
        title(tp, L, team ? ci.clt('tq.pickTitle', { name: friend.name }) : ci.clt('cl.pickTitle', { name: friend.name }), close),
        row({ gap: 8 }, chip(L, ci.clt('tq.race'), tp.on(() => { team = false; haptic(6); void sh?.update(); }), !team), chip(L, ci.clt('tq.team'), tp.on(() => { team = true; haptic(6); void sh?.update(); }), team)),
        tx(team ? ci.clt('tq.pickSub') : ci.clt('cl.pickSub'), 13, L.muted),
        ...rk.CHALLENGE_KINDS.map((k, i) => row({ gap: 12, p: [12, 14, 12, 14], r: 18, bg: L.card, bd: [1.5, L.line], edge: [3, L.line], k,
          tap: tp.on(async () => {
            haptic(10); close();
            try {
              if (team) await rk.teamWithFriend(friend.pid, k, cm.TEAM_GOAL[k]); else await rk.challengeFriend(friend.pid, k);
              toast(ci.clt(team ? 'tq.sent' : 'cl.sent', { name: friend.name }));
              after?.();
            } catch (e) { toast((e as Error).message); }
          }), label: ci.clt(`cl.k.${k}` as import('../../i18n/challenges').ChallengeKey) },
        colN({ w: 42, h: 42, r: 21, al: 'c', jc: 'c', bg: COL[k] ?? L.accent }, img(icons[i], 22)),
        colN({ grow: 1, gap: 2 }, tx(ci.clt(`cl.k.${k}` as import('../../i18n/challenges').ChallengeKey), 15, L.text, { wt: 900 }),
          tx(team ? ci.clt('tq.goal', { n: num(cm.TEAM_GOAL[k]), u: cm.unit(k) }) : ci.clt(`cl.d.${k}` as import('../../i18n/challenges').ChallengeKey), 12.5, L.muted)))),
        tx(ci.clt('cl.trust'), 12, L.muted));
    });
  });
}

// ---------- the player menu: remove friend, report, block ----------

export function playerMenuNative(o: { pid: string; name: string | null; friend: boolean; blocked: boolean; onChange: () => void; onBlocked: () => void }) {
  haptic(6);
  const who = o.name ?? ft('fr.thisPlayer');
  void import('../../together/ranks').then((rk) => {
    nativeSheet(async (tp, L, close) => {
      const [xK, flagK, lockK] = await Promise.all([iconArt('close', 20, L.text), iconArt('flag', 20, L.text), iconArt('lock', 20, '#ffe5484d')]);
      const item = (k: string, label: string, fn: () => void, c = L.text) => row({ gap: 12, p: [14, 14, 14, 14], tap: tp.on(() => { close(); fn(); }), label }, img(k, 20), tx(label, 15, c, { wt: 800, grow: 1 }));
      return colN({ gap: 8 }, title(tp, L, who, close),
        colN({ r: 18, bg: L.soft, bd: [1.5, L.line] },
          o.friend ? item(xK, ft('fr.remove'), () => void rk.removeFriend(o.pid).then(o.onChange, (e) => toast((e as Error).message))) : null,
          item(flagK, ft('fr.report'), () => reportPlayerNative(o.pid, who, o.onBlocked)),
          o.blocked
            ? item(lockK, ft('fr.unblock'), () => void rk.unblockPlayer(o.pid).then(() => { toast(ft('fr.unblocked')); o.onChange(); }, (e) => toast((e as Error).message)))
            : item(lockK, ft('fr.block'), () => void askBlock(o.pid, who, o.onBlocked), '#ffe5484d')));
    });
  });
}
async function askBlock(pid: string, who: string, onBlocked: () => void) {
  if (!(await askNative(ft('fr.block'), '', ft('fr.blockAsk', { name: who }), ft('fr.block'), t('common.cancel'), true))) return;
  const rk = await import('../../together/ranks');
  try { await rk.blockPlayer(pid); toast(ft('fr.blockedToast')); onBlocked(); } catch (e) { toast((e as Error).message); }
}
export function reportPlayerNative(pid: string, who: string, onBlocked: () => void) {
  let why: import('../../together/ranks').ReportWhy | null = null, note = '', first = true, sent = false, busy = false;
  const pg = overlay('preport', async (tp, L, close) => {
    const back = await iconArt('back', 24, L.text);
    const top = row({ p: [10, 12, 8, 12], gap: 6, bg: L.bg },
      colN({ w: 42, h: 42, al: 'c', jc: 'c', r: 21, tap: tp.on(close), label: t('common.close') }, img(back, 24)),
      tx(sent ? ft('fr.reportThanks') : ft('fr.reportTitle'), 22, L.text, { wt: 900, grow: 1, ln: 1 }));
    if (sent) {
      return { top, body: colN({ p: [8, 16, 60, 16], gap: 14 }, tx(ft('fr.reportNext'), 15, L.text),
        row({ gap: 10 }, btn(L, ft('fr.alsoBlock'), tp.on(() => { close(); void askBlock(pid, who, onBlocked); }), { quiet: true }), btn(L, t('common.close'), tp.on(close)))) };
    }
    const focus = first;
    first = false;
    return { top,
      body: colN({ p: [4, 16, 120, 16], gap: 14 },
        tx(ft('fr.reportSub'), 14, L.muted),
        row({ gap: 8, wrap: true }, ...(['name', 'character', 'spam', 'other'] as const).map((r) => chip(L, ft(`fr.why.${r}` as FriendKey), tp.on(() => { why = r; haptic(6); pg.paint(); }), why === r))),
        colN({ id: 'f:note', h: 110, r: 14, bg: L.card, bd: [1.5, L.line] }),
        btn(L, ft('fr.reportSend'), why && !busy ? tp.on(async () => {
          busy = true; pg.paint();
          try { const rk = await import('../../together/ranks'); await rk.reportPlayer(pid, why!, note); sent = true; } catch (e) { toast((e as Error).message); }
          busy = false; pg.paint();
        }) : undefined)),
      fields: [{ id: 'f:note', c: L.text, hc: L.muted, z: 16, lines: 4, rtl: dir() === 'rtl', hint: ft('fr.reportNote'), value: focus ? note : undefined }] };
  }, { onField: (_f, v) => { note = v.slice(0, 500); } });
}

// ---------- sending a gift ----------

export function giftSheetNative(pid: string, name: string) {
  haptic(6);
  void Promise.all([import('../../together/lightGifts'), import('../../data/garden'), import('../../i18n/shop'), import('../../i18n/news'), import('../../ui/lightChip')])
    .then(([lg, gd, sh, nw, lc]) => {
      let busy = 0;
      const s = nativeSheet(async (tp, L, close) => {
        const left = gd.wallet();
        const [starK, giftK, bagK] = await Promise.all([lightStarK(24), iconArt('gift', 24, L.accent), iconArt('bag', 18, L.text)]);
        const amt = (n: number) => {
          const short = left < n;
          return colN({ grow: 1, al: 'c', gap: 6, p: [12, 4, 12, 4], r: 18, bg: L.card, bd: [1.5, L.line], edge: [3, L.line], op: short || busy === n ? 0.45 : 1, k: `g${n}`,
            tap: short || busy ? undefined : tp.on(async () => {
              if (!(await askNative(nw.nwt('nw.giftQ', { name }), `✦ ${n}`, nw.nwt('nw.giftNote'), nw.nwt('nw.giftYes'), nw.nwt('nw.cancel')))) return;
              busy = n; void s.update();
              try {
                const now = await lg.giftLight(pid, n);
                haptic(20);
                void import('../../ui/sfx').then((m) => { m.sfx.pop(0, true); m.sfx.shimmer(); });
                toast(sh.sht(now ? 'sh.giftSent' : 'sh.giftQueued', { name }));
                close();
              } catch (e) {
                if ((e as Error).message === 'need') toast(sh.sht('sh.need', { n: n - gd.wallet() }), { action: { label: sh.sht('sh.earn'), on: () => { close(); location.hash = '#/goals'; } } });
                else toast((e as Error).message);
                busy = 0; void s.update();
              }
            }), label: `${n}` },
          img(giftK, 24), row({ gap: 3, fit: true }, img(starK, 16), tx(num(n), 15, L.text, { wt: 900 })));
        };
        return colN({ gap: 12 },
          title(tp, L, sh.sht('sh.giftTo', { name }), close),
          row({ gap: 4, fit: true }, tx(sh.sht('sh.giftSub'), 13, L.muted), img(starK, 14), tx(num(left), 13, L.text, { wt: 900 })),
          row({ gap: 8, al: 'x' }, ...lg.GIFT_LIGHT.map(amt)),
          row({ gap: 8, p: [10, 14, 10, 14], r: 99, fit: true, bg: L.soft, bd: [1.5, L.line], tap: tp.on(() => { close(); void import('../../ui/shop').then((m) => m.openShop({ giftTo: { pid, name } })); }), label: sh.sht('sh.giftPiece') },
            img(bagK, 18), tx(sh.sht('sh.giftPiece'), 14, L.text, { wt: 800 })),
          tx(sh.sht('sh.giftNote'), 12, L.muted));
      });
    });
}

// ---------- the flag picker ----------

export function flagPickerNative(current: string, labels: { title: string; sub: string; none: string; search: string }, save: (code: string) => Promise<void>) {
  haptic(6);
  void import('../../ui/flag').then((fl) => {
    const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
    const all = fl.COUNTRIES.map((c) => ({ c, n: fl.countryName(c) })).sort((a, b) => a.n.localeCompare(b.n, locale()));
    const region = fl.phoneRegion();
    const flags = new Map<string, string>();
    let q = '', first = true, loading = false;
    const want: string[] = [];
    async function load() {
      if (loading) return;
      loading = true;
      let n = 0;
      while (want.length) {
        const c = want.shift()!;
        if (flags.has(c)) continue;
        flags.set(c, await imageArt(`flags/${c.toLowerCase()}.svg`, 24, 18).catch(() => ''));
        if (++n % 24 === 0) pg.paint();
      }
      loading = false;
      pg.paint();
    }
    const pg = overlay('flags', async (tp, L, close) => {
      const back = await iconArt('back', 24, L.text);
      const f = fold(q.trim());
      const hits = f ? all.filter((x) => fold(x.n).includes(f) || x.c.toLowerCase() === f) : all;
      const top1 = !f && region ? all.find((x) => x.c === region) : undefined;
      const list = [...(f ? [] : [{ c: '', n: labels.none }]), ...(top1 ? [top1] : []), ...hits.filter((x) => x !== top1)];
      for (const x of list) if (x.c && !flags.has(x.c) && !want.includes(x.c)) want.push(x.c);
      void load();
      const rowOf = (x: { c: string; n: string }) => row({ gap: 12, p: [12, 14, 12, 14], k: x.c || 'none', bg: x.c === current ? alpha(L.accent, 0.12) : undefined,
        tap: tp.on(() => { haptic(10); current = x.c; void save(x.c).then(() => close(), (e) => toast((e as Error).message)); }), label: x.n },
      x.c ? (img(flags.get(x.c) ?? '', 24, 18) ?? colN({ w: 24, h: 18, r: 3, bg: L.soft })) : colN({ w: 24, h: 18, r: 3, bd: [1.5, L.line] }),
      tx(x.n, 15, L.text, { wt: 800, grow: 1, ln: 1 }), x.c === current ? tx('✓', 16, L.accent, { wt: 900 }) : null);
      const focus = first;
      first = false;
      return {
        top: colN({ bg: L.bg, p: [10, 12, 10, 12], gap: 8 },
          row({ gap: 6 }, colN({ w: 42, h: 42, al: 'c', jc: 'c', r: 21, tap: tp.on(close), label: t('common.close') }, img(back, 24)),
            tx(labels.title, 22, L.text, { wt: 900, grow: 1, ln: 1 })),
          tx(labels.sub, 13, L.muted)),
        body: colN({ p: [4, 16, 80, 16], gap: 10 }, colN({ id: 'f:flag', h: 46, r: 14, bg: L.card, bd: [1.5, L.line] }), colN({ r: 18, bg: L.card, bd: [1.5, L.line] }, ...list.map(rowOf))),
        fields: [{ id: 'f:flag', c: L.text, hc: L.muted, z: 16, enter: 'search', rtl: dir() === 'rtl', hint: labels.search, focus: false, value: focus ? q : undefined }],
      };
    }, { onField: (_f, v) => { q = v; pg.paint(); } });
  });
}
