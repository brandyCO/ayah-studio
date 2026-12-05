// Notifications built by the phone (docs/native.md): the kept log (src/data/notifs.ts) in tabs (All · Wins · Friends ·
// League · News) and by time, Claim all / Read all, select (Mark read, Delete, Undo), a letter for each one (its own page,
// sid `ntmail`) and the settings (sid `ntset`). Every button calls the same data functions as the web page.
import { LIGHT_STAR } from '../../ui/lanternArt';
import { colN, row, type N } from '../nativeUi';
import { Taps, alpha, card, chip, drawn, iconArt, iconBtn, img, look, mix, surface, svgArt, tx, type Built, type Look } from './base';
import { collectNotifs, deleteNotifs, GROUPS, markRead, notifPrefs, setNotifPrefs, undoDelete, visibleNotifs, type NEntry, type NGroup } from '../../data/notifs';
import { nt, type NotifKey } from '../../i18n/notifs';
import { locale, t } from '../../i18n';
import { isNative } from '../../native';
import { haptic, toast } from '../../ui/dom';
import { icon } from '../../ui/icons';
import '../../ui/notifications.css';
import { loadWords, viewOf, waitingKeys, type NView } from '../../ui/notifText';
import { myFigureCode } from '../../ui/actor';

type Tab = 'all' | NGroup;
const TAB_KEY: Record<Tab, NotifKey> = { all: 'nt.gAll', win: 'nt.gWin', friend: 'nt.gFriend', league: 'nt.gLeague', news: 'nt.gNews' };
const KICK: Record<NGroup, NotifKey> = { win: 'nt.kWin', friend: 'nt.kFriend', league: 'nt.kLeague', news: 'nt.kNews' };
const GC: Record<NGroup, string> = { win: '#fff59f00', friend: '#ffff6b4a', league: '#ff6c5ce7', news: '#ff12a594' };
// As the web's `.nt-act` / `.nt-all`: a solid pill in the group's colour with a darker 3D edge.
const act = (label: string, tap: string, bg: string, fg: string, z = 14, p: [number, number, number, number] = [8, 14, 8, 14], o: Partial<N> = {}) =>
  colN({ p, r: 99, fit: true, tap, label, al: 'c', jc: 'c', minH: 36, bg, edge: [3, mix('#ff000000', bg, 0.35)], ...o }, tx(label, z, fg, { wt: 900, ln: 1 }));
const STAR = '<path d="M12 2.5l2.8 6.1 6.7.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.7-.8z" fill="currentColor"/>';

export function mount(root: HTMLElement): () => void {
  collectNotifs(true);
  let tab: Tab = (() => { try { return (sessionStorage.getItem('notifTab') as Tab) || 'all'; } catch { return 'all'; } })();
  if (tab !== 'all' && !GROUPS.includes(tab)) tab = 'all';
  const fresh = new Set(visibleNotifs().filter((e) => !e.r).map((e) => e.k));
  let waiting = new Set<string>();
  let words: Awaited<ReturnType<typeof loadWords>> | null = null;
  let claims: typeof import('../../ui/claimAll') | null = null;
  let selecting = false, busy = false;
  const picked = new Set<string>();
  let undo: { gone: NEntry[]; until: number } | null = null;

  const rel = new Intl.RelativeTimeFormat(locale(), { numeric: 'auto', style: 'short' });
  const when = (at: string) => {
    const s = (Date.now() - Date.parse(at)) / 1000;
    if (s < 60) return rel.format(0, 'second');
    if (s < 3600) return rel.format(-Math.floor(s / 60), 'minute');
    if (s < 86400) return rel.format(-Math.floor(s / 3600), 'hour');
    if (s < 7 * 86400) return rel.format(-Math.floor(s / 86400), 'day');
    return new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short' }).format(new Date(at));
  };
  const bucket = (at: string): NotifKey => {
    const d = new Date(at), now = new Date();
    const mid = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    return d.getTime() >= mid ? 'nt.today' : d.getTime() >= mid - 6 * 864e5 ? 'nt.week' : 'nt.earlier';
  };
  const shown = () => visibleNotifs().filter((e) => tab === 'all' || e.g === tab);
  const chestK = async (tier: number) => {
    const { chestArt } = await import('../../ui/chest');
    return drawn(`ntchest:${tier}`, () => chestArt(tier as 0), 44, 40).catch(() => '');
  };

  // The web's envelope (`.nt-ic.nt-env`): sealed with its kind's icon, opened once read; pictured from the same CSS.
  const envK = (L: Look, g: string, open: boolean, ic: string) => drawn(`ntenv:${g}:${open ? 1 : 0}:${ic}:${L.dark ? 1 : 0}`, () => {
    const css = `#${g.slice(3)}`;
    const el = document.createElement('span');
    el.className = `nt-ic nt-env${open ? ' open' : ''}`; el.style.setProperty('--g', css);
    const flap = document.createElement('i'); flap.className = 'nt-flap';
    const seal = document.createElement('b'); seal.className = 'nt-seal'; seal.append(icon(ic, 14));
    el.append(flap, seal); return el;
  }, 48, 42).catch(() => '');

  const build = async (tp: Taps, L: Look): Promise<Built> => {
    if (!words || !claims) return { body: colN({ p: [40, 16, 40, 16] }) };
    const W = words;
    const [backK, closeK, checkK, gearK, starK] = await Promise.all([iconArt('back', 24, L.text), iconArt('close', 24, L.text), iconArt('check', 24, L.text),
      iconArt('gear', 24, L.text), svgArt('lstar16', LIGHT_STAR, 16, 16, '#ffffc83d')]);
    for (const e of visibleNotifs()) if (fresh.has(e.k) && viewOf(e, W, waiting).claimed) fresh.delete(e.k);
    const items = shown();
    const allOn = items.length > 0 && items.every((e) => picked.has(e.k));
    // —— top bar ——
    const top = selecting
      ? row({ p: [10, 12, 8, 12], gap: 6, bg: L.bg }, iconBtn(closeK, tp.on(() => { selecting = false; picked.clear(); scr.paint(); }), nt('nt.cancel')),
        tx(nt('nt.selected', { n: picked.size }), 19, L.text, { wt: 800, grow: 1, ln: 1 }),
        chip(L, allOn ? nt('nt.cancel') : nt('nt.selectAll'), tp.on(() => { haptic(6); if (allOn) picked.clear(); else items.forEach((e) => picked.add(e.k)); scr.paint(); })))
      : row({ p: [10, 12, 8, 12], gap: 6, bg: L.bg },
        iconBtn(backK, tp.on(() => { if (history.length > 1) history.back(); else location.hash = '#/me'; }), t('common.close')),
        tx(nt('nt.mail'), 19, L.text, { wt: 800, grow: 1, ln: 1 }),
        items.length ? iconBtn(checkK, tp.on(() => { haptic(6); selecting = true; scr.paint(); }), nt('nt.select')) : null,
        iconBtn(gearK, tp.on(openSettings), nt('nt.settings')));
    const kids: (N | null)[] = [];
    // —— tabs ——
    const p = notifPrefs();
    // As the web's `.nt-tabs`: one row scrolling sideways, the unread count a red pill beside the name.
    kids.push(row({ id: 'hs:nt-tabs', hs: true, gap: 8, k: 'tabs', p: [4, 2, 8, 2] } as Partial<N>, ...(['all', ...GROUPS.filter((g) => p.app[g])] as Tab[]).map((g) => {
      const n = visibleNotifs().filter((e) => fresh.has(e.k) && (g === 'all' || e.g === g)).length;
      const c = chip(L, nt(TAB_KEY[g]), tp.on(() => {
        if (g === tab) return; haptic(6); tab = g; try { sessionStorage.setItem('notifTab', g); } catch { /* ignore */ } picked.clear(); scr.paint();
      }), g === tab);
      if (n && c.kids?.[0]) c.kids = [row({ gap: 6, al: 'c', fit: true }, c.kids[0],
        colN({ minH: 18, h: 18, p: [0, 5, 0, 5], r: 9, bg: '#ffe5484d', al: 'c', jc: 'c', fit: true } as Partial<N>, tx(String(n), 11, '#ffffffff', { wt: 900 })))];
      return c;
    })));
    // —— Claim all / Read all ——
    const w = claims.waitingSummary();
    const unread = visibleNotifs().filter((e) => fresh.has(e.k)).length;
    if (!selecting && (w.n || unread)) {
      const claim = w.n > 0;
      const env = claim ? '' : await envK(L, '#ff' + L.accent.slice(3), false, 'bell');
      kids.push(row({ k: 'box', gap: 12, p: [12, 12, 12, 10], r: 20, bd: [2, claim ? mix('#fff59f00', L.line, 0.55) : L.line],
        bg: L.card, g: claim ? { a: 135, s: [[0, mix('#ffffc53d', L.card, 0.26)], [1, mix('#fff59f00', L.card, 0.1)]] } : undefined } as Partial<N>,
        colN({ w: 54, h: 48, al: 'c', jc: 'c' },
          claim ? img(await chestK(Math.max(2, w.light >= 100 ? 4 : w.light >= 50 ? 3 : 2)), 54, 48) : img(env, 48, 42),
          colN({ abs: [-8, null, null, -6], minH: 22, p: [0, 6, 0, 6], r: 11, bg: '#ffe5484d', bd: [2, L.card], al: 'c', jc: 'c' },
            tx(String(claim ? w.n : unread), 12, '#ffffffff', { wt: 900 }))),
        colN({ grow: 1, gap: 2 }, tx(claim ? nt('nt.waiting') : nt('nt.unread'), 15, L.text, { wt: 900 }),
          claim && w.light ? row({ gap: 4 }, img(starK, 18), tx(String(w.light), 18, L.dark ? '#ffffc53d' : '#ffc27c00', { wt: 900 })) : null),
        claim ? act(nt('nt.claimAll'), busy ? '' : tp.on(() => void claimAll(claim)), '#fff5a100', '#ff3a2500', 15, [12, 16, 12, 16], { g: { a: 180, s: [[0, '#ffffd35a'], [1, '#fff5a100']] }, edge: [3, '#ffb86e00'] })
          : act(nt('nt.readAll'), busy ? '' : tp.on(() => void claimAll(claim)), L.accent, L.ink, 15, [12, 16, 12, 16])));
    }
    // —— the list ——
    if (!items.length) {
      const code = myFigureCode();
      // As the web's `.nt-empty`: the character (or the bell in an accent disc) over one muted line, 56 px down.
      kids.push(colN({ k: 'empty', al: 'c', gap: 10, p: [56, 24, 56, 24] },
        code ? tp.actor('empty', code, 96, 116) : colN({ w: 72, h: 72, r: 36, bg: mix(L.accent, L.card, 0.12), al: 'c', jc: 'c' }, img(await iconArt('bell', 34, L.accent), 34)),
        tx(tab === 'all' ? nt('nt.empty') : nt('nt.emptyGroup'), 16, L.muted, { wt: 400, ta: 'c' })));
    } else {
      let last = '';
      for (const e of items) {
        const b = bucket(e.at);
        if (b !== last) { kids.push(tx(nt(b).toUpperCase(), 12, L.muted, { wt: 900, ls: 0.84, p: [last ? 6 : 0, 4, 0, 4], k: `h:${b}` })); last = b; }
        kids.push(await rowOf(tp, L, e, viewOf(e, W, waiting)));
      }
      if (!selecting) kids.push(tx(nt('nt.holdHint'), 13, L.muted, { wt: 600, ta: 'c', k: 'hint' }));
    }
    // —— dock: select actions, or Undo ——
    let dock: N | undefined;
    if (selecting) {
      dock = row({ p: [10, 16, 10, 16], gap: 10, bg: L.card, bd: [1.5, L.line], jc: 'c' },
        chip(L, nt('nt.markRead'), picked.size ? tp.on(() => { markRead([...picked]); picked.forEach((k) => fresh.delete(k)); selecting = false; picked.clear(); scr.paint(); }) : ''),
        chip(L, allOn ? nt('nt.deleteAll') : nt('nt.delete'), picked.size ? tp.on(() => remove([...picked])) : '', false, { bg: alpha('#ffe5484d', 0.12), bd: [1.5, '#ffe5484d'] }));
    } else if (undo && undo.until > Date.now()) {
      const u = undo;
      dock = row({ p: [12, 16, 12, 16], gap: 10, r: 16, bg: L.dark ? '#ff2a2f2d' : '#ff1f2328' },
        tx(u.gone.length > 1 ? nt('nt.deletedN', { n: u.gone.length }) : nt('nt.deleted1'), 14, '#ffffffff', { wt: 700, grow: 1 }),
        chip(L, nt('nt.undo'), tp.on(() => { undoDelete(u.gone); undo = null; scr.paint(); }), true));
    }
    return { top, body: colN({ gap: 10, p: [6, 16, 120, 16] }, ...kids), dock };
  };

  async function rowOf(tp: Taps, L: Look, e: NEntry, v: NView): Promise<N> {
    const on = picked.has(e.k);
    const unread = fresh.has(e.k);
    const gc = GC[e.g];
    const tile = v.reward
      ? img(await chestK(v.claimed ? 0 : 2), 48, 42)
      : img(await envK(L, gc, !unread, v.icon), 48, 42);
    const tap = tp.on(() => {
      if (selecting) { haptic(6); if (picked.has(e.k)) picked.delete(e.k); else picked.add(e.k); if (!picked.size) selecting = false; scr.paint(); return; }
      haptic(6); seen(e.k); openMail(e, v);
    });
    return row({ k: `n:${e.k}`, gap: 12, p: [12, 12, 12, 12], r: 18, tap, label: v.title,
      bg: on ? mix(L.accent, L.card, 0.12) : unread ? mix(gc, L.card, 0.08) : v.claimed ? mix(L.card, L.bg, 0.7) : L.card,
      bd: [1.5, on ? L.accent : unread ? mix(gc, L.line, 0.38) : L.line] },
      selecting ? colN({ w: 22, h: 22, r: 11, bg: on ? L.accent : L.soft, bd: [1.5, on ? L.accent : L.line], al: 'c', jc: 'c' },
        on ? img(await iconArt('check', 14, L.ink), 14) : null) : null,
      tile,
      colN({ grow: 1, gap: 2 },
        tx(v.title, 15, L.text, { wt: 800, ln: 2 }),
        v.sub ? tx(v.sub, 14, L.muted, { ln: 2 }) : null,
        tx(when(e.at), 12, L.muted, { op: 0.85 })),
      !selecting && v.act ? act(v.act, tp.on(() => { haptic(6); seen(e.k); v.go(); }), gc, e.g === 'win' ? '#ff1d1a10' : '#ffffffff')
        : !selecting && v.claimed ? tx(`✓ ${nt('nt.claimed')}`, 12, '#ff2fb344', { wt: 900 }) : null,
      unread ? colN({ w: 8, h: 8, r: 4, bg: gc, abs: v.act ? [8, 8, null, null] : [12, 12, null, null] }) : null);
  }

  function seen(k: string) { markRead([k]); if (fresh.delete(k)) scr.paint(); }
  function remove(keys: string[]) {
    if (!keys.length) return;
    haptic(14);
    const gone = deleteNotifs(keys);
    selecting = false; picked.clear();
    undo = { gone, until: Date.now() + 5000 };
    scr.paint();
    setTimeout(() => { if (undo?.gone === gone) { undo = null; scr.paint(); } }, 5100);
  }
  async function claimAll(claim: boolean) {
    if (busy || !claims) return;
    busy = true;
    haptic(14);
    scr.paint();
    try {
      if (claim) { const r = await claims.claimEverything(); if (r.later) toast(nt('nt.later')); }
    } catch (e) { toast((e as Error).message); }
    collectNotifs();
    markRead();
    fresh.clear();
    waiting = await waitingKeys(visibleNotifs());
    busy = false;
    scr.paint();
  }

  // —— a letter: its own page over the list ——
  let mailOff: (() => void) | null = null;
  function openMail(e: NEntry, v: NView) {
    mailOff?.();
    const host = document.createElement('div');
    host.className = 'screen nui-host';
    document.body.append(host);
    const claimed = !!(v.reward && v.claimed);
    const shut = () => { removeEventListener('hashchange', shut); s.gone(); host.remove(); if (mailOff === shut) mailOff = null; };
    addEventListener('hashchange', shut);
    const gc = GC[e.g];
    const s = surface('ntmail', host, async (tp, L) => {
      const code = myFigureCode();
      const icK = await iconArt(v.icon, 34, '#ffffffff');
      const body = colN({ p: [60, 20, 60, 20], gap: 0, al: 'c', jc: 'c', minH: innerHeight },
        colN({ r: 26, clip: true, bg: L.card, bd: [1.5, L.line], edge: [5, L.line], self: 's' },
          colN({ h: 96, al: 'c', jc: 'c', g: { a: 160, s: [[0, mix('#ffffffff', gc, 0.25)], [1, gc]] } },
            colN({ w: 64, h: 64, r: 32, al: 'c', jc: 'c', bg: alpha('#ff000000', 0.18) }, img(icK, 34))),
          colN({ p: [18, 20, 20, 20], gap: 8 },
            tx(nt(KICK[e.g]), 12, gc, { wt: 900, ls: 1 }),
            tx(v.title, 21, L.text, { wt: 900 }),
            v.sub && !claimed ? tx(v.sub, 15, L.muted, { wt: 600, lh: 21 }) : null,
            claimed ? colN({ gap: 6 }, tx(`✓ ${nt('nt.claimed')}`, 16, '#ff2fb344', { wt: 900 }), tx(nt('nt.claimedMsg'), 14, L.muted, { wt: 600 })) : null,
            tx(when(e.at), 12, L.muted, { wt: 700 }),
            row({ gap: 10, p: [8, 0, 0, 0] },
              claimed ? chip(L, nt('nt.close'), tp.on(shut), true)
                : chip(L, v.act ?? (v.reward ? nt('nt.claim') : nt('nt.see')), tp.on(() => { shut(); setTimeout(() => v.go(), 120); }), true),
              claimed ? null : chip(L, nt('nt.close'), tp.on(shut))))),
        code ? colN({ p: [14, 0, 0, 0] }, tp.actor('mailwho', code, 96, 116)) : null);
      return { body, bg: alpha('#ff000000', L.dark ? 0.7 : 0.45) };
    }, ['theme-changed']);
    mailOff = shut;
  }

  // —— settings: its own page ——
  function openSettings() {
    haptic(6);
    const host = document.createElement('div');
    host.className = 'screen nui-host';
    document.body.append(host);
    const native = isNative();
    const shut = () => { removeEventListener('hashchange', shut); s.gone(); host.remove(); scr.paint(); };
    addEventListener('hashchange', shut);
    const hour = (i: number) => new Intl.DateTimeFormat(locale(), { hour: 'numeric', minute: '2-digit' }).format(new Date(2020, 0, 1, i));
    const s = surface('ntset', host, async (tp, L) => {
      const p = notifPrefs();
      const save = () => { setNotifPrefs(p); s.paint(); };
      const backK = await iconArt('back', 24, L.text);
      const sw = (on: boolean, set: (v: boolean) => void, off = false) => row({ w: 52, h: 30, r: 15, p: [3, 3, 3, 3], jc: on ? 'e' : 's', fit: true,
        bg: off ? alpha(L.text, 0.08) : on ? L.accent : alpha(L.text, L.dark ? 0.2 : 0.14), tap: off ? '' : tp.on(() => { haptic(6); set(!on); save(); }) },
      colN({ w: 24, h: 24, r: 12, bg: '#ffffffff' }));
      const step = (v: number, set: (n: number) => void) => row({ gap: 6, fit: true },
        chip(L, '−', tp.on(() => { set((v + 23) % 24); save(); })), tx(hour(v), 14, L.text, { wt: 900 }), chip(L, '+', tp.on(() => { set((v + 1) % 24); save(); })));
      const top = row({ p: [10, 12, 8, 12], gap: 6, bg: L.bg }, iconBtn(backK, tp.on(shut), t('common.close')), tx(nt('nt.settings'), 22, L.text, { wt: 900, grow: 1 }));
      return { top, body: colN({ gap: 14, p: [6, 16, 80, 16] },
        card(L, { k: 'groups' },
          row({ gap: 10 }, colN({ grow: 1 }), tx(nt('nt.inApp'), 12, L.muted, { wt: 800, w: 60, ta: 'c' }), tx(nt('nt.phone'), 12, L.muted, { wt: 800, w: 60, ta: 'c' })),
          ...GROUPS.map((g) => row({ gap: 10, k: `g:${g}` }, tx(nt(TAB_KEY[g]), 15, L.text, { wt: 800, grow: 1 }),
            colN({ w: 60, al: 'c' }, sw(p.app[g], (v) => { p.app[g] = v; })),
            colN({ w: 60, al: 'c' }, sw(native && p.phone[g], (v) => { p.phone[g] = v; }, !native)))),
          tx(native ? nt('nt.phoneHint') : nt('nt.webPhone'), 12, L.muted, { wt: 600 })),
        card(L, { k: 'quiet' }, tx(nt('nt.quiet'), 15, L.text, { wt: 900 }),
          row({ gap: 10 }, tx(nt('nt.quietFrom'), 14, L.muted, { wt: 700, grow: 1 }), step(p.quiet[0], (n) => { p.quiet[0] = n; })),
          row({ gap: 10 }, tx(nt('nt.quietTo'), 14, L.muted, { wt: 700, grow: 1 }), step(p.quiet[1], (n) => { p.quiet[1] = n; }))),
        row({ k: 'rem', gap: 10, p: [14, 14, 14, 14], r: 18, bg: L.card, bd: [1.5, L.line], tap: tp.on(() => { shut(); location.hash = '#/me/settings'; }) },
          tx(nt('nt.reminders'), 15, L.text, { wt: 800, grow: 1 }), tx('›', 20, L.muted, { wt: 900 }))) };
    }, ['theme-changed']);
  }

  const scr = surface('notifications', root, build, ['theme-changed', 'my-look']);
  void (async () => {
    [words, claims] = await Promise.all([loadWords(), import('../../ui/claimAll')]);
    waiting = await waitingKeys(visibleNotifs());
    scr.paint();
  })();
  const readTimer = window.setTimeout(() => markRead(), 1200);
  const onChange = async () => {
    if (busy) return;
    const add = collectNotifs();
    if (add.length) { add.forEach((e) => fresh.add(e.k)); markRead(add.map((e) => e.k)); }
    waiting = await waitingKeys(visibleNotifs());
    if (!selecting) scr.paint();
  };
  const evs = ['journey-changed', 'rank-cache', 'sync-arrived', 'gifts-changed', 'notifs-changed'];
  evs.forEach((e) => window.addEventListener(e, onChange));
  return () => {
    clearTimeout(readTimer);
    evs.forEach((e) => window.removeEventListener(e, onChange));
    mailOff?.();
    scr.gone();
    markRead();
  };
}
export { look };
