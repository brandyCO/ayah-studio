// The invite links on the phone (#/rb board, #/rc challenge, #/rf friend, #/bp bedtime pact, #/join circle): the web's
// `.rk-invite` cards (ui/ranks.ts, friends.ts, pact.ts, circles.ts) as one kit page, built from each invite's preview.
// A showcase card: who invited you (their character or avatar), what you are joining, one big button. Signed out: the
// invite is kept (the same sessionStorage keys as the web) and the account sheet opens; it is taken once signed in.
import { colN, row, type N } from '../nativeUi';
import { cssBox, cssText } from '../tokens';
import { drawnLater, avImg, alpha, backBar, iconArt, img, mix, surface, tx, type Built, type Look, type Taps } from './base';
import { account, onAccount } from '../../cloud/auth';
import { haptic, toast } from '../../ui/dom';
import { t, errMsg } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { rt } from '../../i18n/ranks';
import { ft } from '../../i18n/friends';
import { akt } from '../../i18n/adhkar';

type Kind = 'rb' | 'rc' | 'rf' | 'bp' | 'join';
interface Who { name?: string | null; private?: boolean; avatar?: number | null; tier?: number | null; frame?: number | null; figure?: string | null }
interface Model {
  title: string; sub: string; label: string; go: () => void | Promise<void>;
  from?: Who; mine?: Who | null; art: 'users' | 'swords' | 'moons' | 'friend' | 'circle'; colour: string; field?: boolean;
}
const VIOLET = '#ff6c5ce7', GOLD = '#ffffc533', NIGHT = '#ff2a2466', TEAL = '#ff12a594';
const PEND: Record<Kind, string> = { rb: 'pendingBoard', rc: 'pendingChallenge', rf: 'pendingFriend', bp: 'pendingPact', join: 'pendingJoin' };
const keep = (k: Kind, code: string) => { try { sessionStorage.setItem(PEND[k], code); } catch { /* ignore */ } };
const signIn = (k: Kind, code: string) => () => { keep(k, code); void import('../../ui/account').then((m) => m.openAccount()); };

const seen = new Map<string, Model>();
export function mount(root: HTMLElement, kind: Kind, code: string): () => void {
  let model: Model | null = null, err = '', busy = false, name = (account()?.name ?? '').split(' ')[0].slice(0, 40);
  const nav = (h: string) => { location.hash = h; };

  // An invitation opened before shows at once from what it said last time, then quietly checks again.
  const ck = `${kind}:${code}`;
  async function load() {
    err = ''; model = seen.get(ck) ?? null;
    if (model) scr.paint();
    try { model = await build0(); seen.set(ck, model); } catch (e) { if (!model) err = errMsg(e); }
    scr.paint();
  }
  const fail = (s: string): Model => ({ title: s, sub: '', label: rt('rk.open'), go: () => nav('#/ranks'), art: 'users', colour: VIOLET });

  async function build0(): Promise<Model> {
    if (kind === 'rb') {
      const rk = await import('../../together/ranks');
      const p = await rk.boardPreview(code);
      if (!p) return fail(rt('rk.badInvite'));
      const open = () => { try { sessionStorage.setItem('rankView', 'boards'); } catch { /* ignore */ } nav('#/ranks'); };
      return { title: p.name, sub: rt('rk.inviteSub', { n: p.members }), art: 'users', colour: VIOLET,
        label: p.joined ? rt('rk.open') : account() ? rt('rk.joinBoard') : rt('rk.signInJoin'),
        go: p.joined ? open : account() ? async () => { await rk.joinBoard(code); open(); } : signIn(kind, code) };
    }
    if (kind === 'rc') {
      const rk = await import('../../together/ranks');
      const p = await rk.challengePreview(code);
      if (!p) return fail(rt('rk.chBad'));
      const open = () => { try { sessionStorage.setItem('rankView', 'friends'); } catch { /* ignore */ } nav('#/ranks'); };
      const st: Who = { figure: (await import('../../ui/actor')).myFigureCode(), tier: p.from.tier ?? 0 };
      return { title: rt('rk.chInvite', { name: p.from.name ?? rt('rk.private') }), from: p.from, mine: st, art: 'swords', colour: VIOLET,
        sub: p.expired ? rt('rk.chExpired') : p.taken && !p.joined ? rt('rk.chTaken') : rt('rk.chInviteSub'),
        label: p.joined || p.mine || p.taken || p.expired ? rt('rk.open') : account() ? rt('rk.chAccept') : rt('rk.chSignIn'),
        go: p.joined || p.mine || p.taken || p.expired ? open : account() ? async () => { await rk.acceptChallenge(code); open(); } : signIn(kind, code) };
    }
    if (kind === 'rf') {
      const rk = await import('../../together/ranks');
      const p = await rk.friendInvitePreview(code);
      if (!p) return fail(ft('fr.linkBad'));
      const open = () => nav('#/news');
      return { title: ft('fr.linkTitle', { name: p.name }), from: p, art: 'friend', colour: TEAL,
        sub: p.mine ? ft('fr.yours') : p.friend ? ft('fr.already') : ft('fr.linkSub'),
        label: p.mine || p.friend ? ft('fr.open') : account() ? ft('fr.linkJoin') : ft('fr.linkSignIn'),
        go: p.mine || p.friend ? open : account() ? async () => { await rk.joinFriend(code); toast(ft('fr.joined')); open(); } : signIn(kind, code) };
    }
    if (kind === 'bp') {
      const pc = await import('../../together/pacts');
      const p = await pc.pactPreview(code);
      if (!p) return { ...fail(akt('bp.bad')), label: akt('bp.see'), go: () => nav('#/goals') };
      const done = () => nav('#/goals');
      return { title: akt('bp.inviteTitle', { name: p.from.name ?? rt('rk.private') }), from: p.from, art: 'moons', colour: NIGHT,
        sub: p.open || p.joined ? akt('bp.inviteSub') : akt('bp.closed'),
        label: p.joined || !p.open ? akt('bp.see') : account() ? akt('bp.join') : akt('bp.signIn'),
        go: p.joined || !p.open ? done : account() ? async () => { await pc.joinPact(code); done(); } : signIn(kind, code) };
    }
    // #/join/{code}: a family circle.
    const up = code.toUpperCase();
    if (!account()) {
      keep(kind, up);
      return { title: t('circ.invitedWhy'), sub: t('circ.noAccountNote'), label: t('circ.signIn'), art: 'circle', colour: TEAL,
        go: () => void import('../../ui/account').then((m) => m.openAccount()) };
    }
    const ci = await import('../../together/circles');
    let info: Awaited<ReturnType<typeof ci.previewCircle>>;
    try { info = await ci.previewCircle(up); } catch (e) {
      return { ...fail(navigator.onLine ? t('circ.inviteFailed', { msg: ci.errorText(e) }) : t('circ.inviteOffline')), label: t('circ.goToApp'), go: () => nav('#/') };
    }
    if (!info) return { ...fail(t('circ.inviteInvalid')), label: t('circ.goToApp'), go: () => nav('#/') };
    return { title: info.name, sub: t(info.members === 1 ? 'circ.member1' : 'circ.members', { n: info.members }), art: 'circle', colour: TEAL, field: true,
      label: t('circ.join'),
      go: async () => {
        if (!name.trim()) { toast(t('circ.writeName')); return; }
        const id = await ci.joinCircle(up, name);
        try { sessionStorage.setItem('openCircle', id); } catch { /* ignore */ }
        nav((await import('../../ui/prefs')).lastRead());
      } };
  }

  const av = async (w: Who, size: number) => {
    const { avatar } = await import('../../ui/rankAvatars');
    const key = `inv:${w.private ? 'x' : `${w.avatar ?? 0}:${w.frame ?? 0}:${w.figure ?? ''}`}:${w.tier ?? 0}:${size}`;
    // Never awaited: the card shows at once and the picture comes in by itself (Marwan 2026-12-05).
    return drawnLater(`${key}:dk`, () => avatar(w.private ? null : w.avatar ?? 0, w.tier ?? 0, size, w.frame ?? 0, w.private ? null : w.figure), Math.round(size * 1.5), Math.round(size * 1.5));
  };

  async function art(tp: Taps, L: Look, m: Model): Promise<N> {
    const disc = (k: string, n: number, bg: string, kids: (N | null)[]) => colN({ k, w: n, h: n, r: n / 2, al: 'c', jc: 'c', bg, edge: [4, '#33000000'] }, ...kids);
    if (m.art === 'friend' && m.from) {
      // As the web's `.fr-inv-fig`: the inviter's whole character (it gives the salam), else their framed avatar.
      return m.from.figure && !m.from.private ? colN({ w: 150, h: 170, al: 'c', jc: 'e', r: 75, bg: alpha('#ffffffff', 0.16) }, tp.actor('inv-fig', m.from.figure, 140, 166))
        : avImg(await av(m.from, 96), 96) ?? disc('a', 96, alpha('#ffffffff', 0.2), []);
    }
    if (m.art === 'swords') {
      const sw = await iconArt('swords', 24, '#ffffffff');
      return row({ gap: 12, al: 'c', jc: 'c' },
        m.mine ? avImg(await av(m.mine, 72), 72) : disc('me', 72, alpha('#ffffffff', 0.2), [tx('?', 30, '#ffffffff', { wt: 900 })]),
        colN({ w: 48, h: 48, r: 24, al: 'c', jc: 'c', bg: GOLD, edge: [4, '#ffc98f12'], anim: 'pulse' }, img(sw, 24)),
        m.from ? avImg(await av(m.from, 72), 72) : disc('them', 72, alpha('#ffffffff', 0.2), []));
    }
    if (m.art === 'moons') {
      // `.bp-invite-art`: seven crescents, one for each night of the pact, under the inviter's avatar.
      const mk = await iconArt('crescent', 22, GOLD);
      return colN({ gap: 12, al: 'c' }, m.from ? avImg(await av(m.from, 72), 72) : null,
        row({ gap: 6, jc: 'c' }, ...Array.from({ length: 7 }, (_, i) => colN({ k: `m${i}`, w: 34, h: 34, r: 17, al: 'c', jc: 'c', bg: '#1affffff', bd: [1.5, alpha(GOLD, 0.5)] }, img(mk, 22)))));
    }
    const ic = await iconArt(m.art === 'circle' ? 'users' : 'users', 44, '#ffffffff');
    return disc('ic', 96, alpha('#ffffffff', 0.22), [img(ic, 44)]);
  }

  const build = async (tp: Taps, L: Look): Promise<Built> => {
    const backK = await iconArt('back', 22, L.text);
    const title = kind === 'bp' ? akt('bp.title') : kind === 'join' ? t('circ.one') : rt('rk.title');
    const top = backBar(L, backK, tp.on(() => { haptic(6); if (history.length > 1) history.back(); else nav(kind === 'bp' ? '#/goals' : '#/ranks'); }), t('common.close'), title);
    const m = model;
    if (!m) {
      const kids: N[] = err ? [tx(err, 16, L.text, { wt: 600, ta: 'c' }), row({ ...cssBox('chip'), fit: true, p: [8, 14, 8, 14], tap: tp.on(() => void load()) }, tx(t('common.reload'), 15, L.text, { wt: 800 }))]
        : [colN({ k: 'sk1', w: 96, h: 96, r: 48, bg: alpha(L.text, 0.06) }), colN({ k: 'sk2', w: 220, h: 22, r: 11, bg: alpha(L.text, 0.06) }), colN({ k: 'sk3', w: 260, h: 16, r: 8, bg: alpha(L.text, 0.05) })];
      return { top, body: colN({ gap: 14, al: 'c', p: [40, 16, 120, 16] }, ...kids) };
    }
    const bb = cssBox('primary brand-btn'), bt = cssText('primary brand-btn');
    const c = m.colour;
    const hero = colN({ k: 'inv', gap: 14, al: 'c', p: [26, 18, 24, 18], r: 26, clip: true, sh: [8, 20, alpha(c, 0.35)],
      g: { a: 170, s: [[0, mix(c, '#ffffffff', 0.85)], [1, mix(c, '#ff07130f', 0.65)]] } },
      await art(tp, L, m),
      tx(m.title, 22, '#ffffffff', { wt: 900, ta: 'c', lh: 28 }),
      m.sub ? tx(m.sub, 15, '#e6ffffff', { wt: 500, ta: 'c', lh: 22 }) : null,
      m.field ? colN({ w: innerWidth - 68, gap: 6 }, tx(t('circ.yourName'), 13, '#e6ffffff', { wt: 800 }), colN({ id: 'f:name', h: 48, r: 14, bg: '#f2ffffff' })) : null,
      colN({ ...bb, fit: false, w: innerWidth - 68, minH: 52, p: [14, 18, 14, 18], r: bb.r ?? 16, al: 'c', jc: 'c', op: busy ? 0.6 : 1, label: m.label,
        tap: tp.on(async () => {
          if (busy) return;
          haptic(10); busy = true; scr.paint();
          try { await m.go(); } catch (e) { toast((e as Error).message); }
          busy = false; scr.paint();
        }) },
      tx(m.label, bt.z ?? 17, bt.c ?? '#ffffffff', { wt: 900, ta: 'c' })));
    return { top, body: colN({ gap: 14, p: [20, 16, 120, 16] }, hero),
      ...(m.field ? { fields: [{ id: 'f:name', value: name, c: '#ff1d1d1f', hc: '#ff8a8a8e', z: 16, pad: 12 }] } : {}) };
  };

  const scr = surface(`inv-${kind}`, root, build, ['theme-changed'], (fid, v) => { if (fid === 'f:name') name = v.slice(0, 40); });
  void load();
  if (kind === 'rf') setTimeout(() => scr.actor('inv-fig')?.salam?.(), 900);
  let who = account()?.id ?? null;
  const off = onAccount((a) => { if ((a?.id ?? null) === who) return; who = a?.id ?? null; void load(); });
  return () => { off(); scr.gone(); };
}
