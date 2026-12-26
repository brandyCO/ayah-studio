// The small pages and sheets that open from anywhere, built by the phone's kit from the app's own data (docs/native.md,
// no web page behind): theme colours, account, send feedback, report a problem, prayer times by city, your stickers.
// Their logic stays with the app (theme.ts, auth.ts, feedback.ts, report.ts, citySearch's list, stickers.ts); only the
// screens are written here.
import { colN, row, sendArt, type N } from '../nativeUi';
import { nativeSheet } from '../kit';
import { overlay } from './overlay';
import { alpha, chip, drawn, iconArt, img, mix, tx, type Look, type Taps } from './base';
import { dir, errMsg, lang, t, tOr, type Key } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { fe } from '../../i18n/front';
import { rt } from '../../i18n/ranks';
import { haptic, toast } from '../../ui/dom';
import { THEMES, setTheme, themeId } from '../../ui/theme';
import { openLegal, type LegalPage } from '../../legal';
import { TERMS_LIVE } from '../../cloud/config';
import { appleLogo } from '../../ui/appleLogo';

const A = (c: string) => (c.length === 7 ? `#ff${c.slice(1)}` : c);
const later = (fn: () => unknown) => () => { haptic(6); void fn(); };
/** A big button the width of the page: filled in the accent, or quiet. */
export const bigBtn = (L: Look, label: string, tap: string | undefined, o: { on?: boolean; off?: boolean; bg?: string; c?: string; pre?: N | null } = {}): N => {
  const bg = o.bg ?? (o.on === false ? L.soft : L.accent);
  return row({ p: [14, 16, 14, 16], r: 16, jc: 'c', al: 'c', gap: 8, bg, op: o.off ? 0.45 : 1, tap: o.off ? undefined : tap, label,
    bd: [1.5, o.on === false ? L.line : bg], edge: [4, o.on === false ? L.line : mix('#ff000000', bg, 0.25)] },
  o.pre ?? null, tx(label, 16, o.c ?? (o.on === false ? L.text : L.ink), { wt: 900 }));
};
/** A page's top bar: back, then the title. */
export async function head(tp: Taps, L: Look, title: string, close: () => void): Promise<N> {
  const backK = await iconArt('back', 24, L.text);
  return row({ p: [10, 12, 8, 12], gap: 6, bg: L.bg },
    colN({ w: 42, h: 42, al: 'c', jc: 'c', r: 21, tap: tp.on(() => { haptic(6); close(); }), label: t('common.close') }, img(backK, 24)),
    tx(title, 22, L.text, { wt: 900, grow: 1, ln: 1 }));
}
/** The box a text field is placed over. */
export const box = (L: Look, id: string, h: number): N => colN({ id, h, r: 14, bg: L.card, bd: [1.5, L.line] });
export const fieldStyle = (L: Look) => ({ c: L.text, hc: L.muted, z: 16, rtl: dir() === 'rtl' });

// ---------- theme colours ----------

export function openThemeNative() {
  haptic(6);
  const sh = nativeSheet(async (tp, L, close) => {
    const cur = THEMES.find((x) => x.id === themeId()) ?? THEMES[0];
    const grad = (c: string[], a = 135) => ({ a, s: c.map((x, i) => [c.length > 1 ? i / (c.length - 1) : 0, A(x)] as [number, string]) });
    const tile = (x: typeof THEMES[number]) => {
      const on = x.id === cur.id, name = tOr(`theme.${x.id}`, x.name);
      return colN({ grow: 1, al: 'c', gap: 6, p: [6, 4, 8, 4], r: 18, bg: on ? alpha(A(x.neon[0]), 0.14) : L.soft, bd: [on ? 2.5 : 1.5, on ? A(x.neon[0]) : L.line],
        tap: tp.on(() => { haptic(8); setTheme(x.id); toast(t('theme.applied', { name })); void sh.update(); }), label: name, k: x.id },
      colN({ w: Math.floor((innerWidth - 48) / 3) - 12, h: 52, r: 14, g: grad(x.neon), bg: A(x.neon[0]), al: 'c', jc: 'c' },
        colN({ w: 34, h: 12, r: 6, g: grad(x.fill, 45), bg: A(x.fill[0]), bd: [1.5, '#99ffffff'] })),
      tx(name, 12, L.text, { wt: 800, ta: 'c', ln: 2 }));
    };
    const rows: N[] = [];
    for (let i = 0; i < THEMES.length; i += 3) {
      const part = THEMES.slice(i, i + 3).map(tile);
      while (part.length < 3) part.push(colN({ grow: 1 }));
      rows.push(row({ gap: 8, al: 'x' }, ...part));
    }
    return colN({ gap: 12 },
      row({ gap: 8 }, tx(t('theme.title'), 20, L.text, { wt: 900, grow: 1 }),
        row({ w: 36, h: 36, r: 18, jc: 'c', al: 'c', tap: tp.on(close), label: t('common.close') }, tx('✕', 16, L.muted, { wt: 900 }))),
      tx(t('theme.note'), 13, L.muted),
      // the live preview: the name, a button and a progress bar in the theme's colours
      colN({ gap: 10, p: [14, 14, 14, 14], r: 18, bg: L.soft, al: 'c' },
        tx('monaya', 24, A(cur.neon[0]), { wt: 900 }),
        row({ p: [10, 22, 10, 22], r: 14, fit: true, g: grad(cur.fill, 90), bg: A(cur.fill[0]), edge: [3, mix('#ff000000', A(cur.fill[0]), 0.3)] },
          tx(t('theme.sample'), 15, '#ffffffff', { wt: 900 })),
        row({ h: 10, r: 5, bg: alpha(L.text, 0.1), clip: true, al: 's' }, colN({ h: 10, r: 5, pw: 0.62, g: grad(cur.neon, 90), bg: A(cur.neon[0]) }))),
      ...rows);
  });
}

// ---------- account ----------

export function openAccountNative() {
  haptic(6);
  void Promise.all([import('../../cloud/auth'), import('../../cloud/sync'), import('../../ui/account')]).then(([au, sy, ac]) => {
    let asking = false, busy = false;

    const sh = nativeSheet(async (tp, L, close) => {
      const a = au.account();
      const x = row({ w: 36, h: 36, r: 18, jc: 'c', al: 'c', tap: tp.on(close), label: t('common.close') }, tx('✕', 16, L.muted, { wt: 900 }));
      const title = row({ gap: 8 }, tx(t('acc.title'), 20, L.text, { wt: 900, grow: 1 }), x);
      // Privacy · Terms of use, side by side under the buttons (store rules: both a tap away where people sign in).
      const legal = (page: LegalPage, k: Key) => row({ p: [6, 0, 6, 0], tap: tp.on(() => openLegal(page)), label: t(k) }, tx(t(k), 13, L.accent, { wt: 800 }));
      const link = row({ gap: 22, al: 'c' }, legal('privacy', 'acc.privacy'), TERMS_LIVE ? legal('terms', 'acc.terms') : null);
      if (!a) {
        const signIn = (how: 'apple' | 'google') => tp.on(async () => {
          if (busy) return;
          busy = true; void sh.update();
          try { await au.signIn(how); } catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            if (!/cancel|1001/i.test(msg)) toast(t('acc.signInFailed', { msg: errMsg(err) }));
          } finally { busy = false; void sh.update(); }
        });
        const [appleK, gK] = await Promise.all([
          au.appleSignInAvailable() ? drawn('acc-apple', () => { const g = appleLogo(); g.setAttribute('fill', '#ffffff'); g.setAttribute('width', '18'); g.setAttribute('height', '18'); return g; }, 18, 18) : Promise.resolve(''),
          iconArt('user', 18, L.text)]);
        return colN({ gap: 12 }, title,
          tx(t('acc.why'), 15, L.text),
          tx(t('acc.without'), 13, L.muted),
          au.signInAvailable()
            ? colN({ gap: 10 },
              au.appleSignInAvailable() ? bigBtn(L, t('acc.apple'), signIn('apple'), { bg: '#ff111111', c: '#ffffffff', off: busy, pre: img(appleK, 18) }) : null,
              au.googleSignInAvailable() ? bigBtn(L, t('acc.google'), signIn('google'), { on: false, off: busy, pre: img(gK, 18) }) : null)
            : tx(t('acc.soon'), 13, L.muted),
          link);
      }
      if (asking) {
        return colN({ gap: 12 }, title, tx(t('acc.deleteAsk'), 15, L.text),
          row({ gap: 10 },
            colN({ grow: 1 }, bigBtn(L, t('common.cancel'), tp.on(() => { asking = false; void sh.update(); }), { on: false })),
            colN({ grow: 1 }, bigBtn(L, t('acc.delete'), tp.on(async () => {
              try { await au.deleteAccount(); toast(t('acc.deleted')); close(); } catch (e) {
                toast(t('acc.deleteFailed', { msg: e instanceof Error ? e.message : String(e) })); asking = false; void sh.update();
              }
            }), { bg: '#ffe5484d', c: '#ffffffff' }))));
      }
      const [syncK, dlK, outK] = await Promise.all([iconArt('sync', 20, L.text), iconArt('download', 20, L.text), iconArt('reply', 20, L.text)]);
      const item = (k: string, label: string, tap: string, c = L.text) => row({ gap: 12, p: [14, 14, 14, 14], tap, label },
        k ? img(k, 20) : tx('✕', 16, c, { wt: 900 }), tx(label, 15, c, { wt: 800, grow: 1 }));
      const status = ac.statusText(sy.syncStatus());
      return colN({ gap: 12 }, title,
        row({ gap: 12 },
          colN({ w: 52, h: 52, r: 26, al: 'c', jc: 'c', bg: L.accent }, tx(a.name.slice(0, 1).toUpperCase(), 22, L.ink, { wt: 900 })),
          colN({ grow: 1, gap: 2 }, tx(a.name, 17, L.text, { wt: 900 }), tx(a.email ?? '', 13, L.muted))),
        status ? tx(status, 13, L.muted) : null,
        colN({ r: 18, bg: L.soft, bd: [1.5, L.line] },
          item(syncK, t('acc.syncNow'), tp.on(() => { haptic(6); void sy.syncNow(); })),
          colN({ h: 1, bg: L.line }),
          item(dlK, t('acc.export'), tp.on(() => { haptic(6); void ac.exportData().catch((e) => toast(t('acc.exportFailed', { msg: e instanceof Error ? e.message : String(e) }))); })),
          colN({ h: 1, bg: L.line }),
          item(outK, t('acc.signOut'), tp.on(() => { haptic(6); void au.signOut().then(() => toast(t('acc.signedOut'))); })),
          colN({ h: 1, bg: L.line }),
          item('', t('acc.deleteMenu'), tp.on(() => { haptic(6); asking = true; void sh.update(); }), '#ffe5484d')),
        link);
    }, () => { offA(); offS(); });
    const offA = au.onAccount(() => void sh.update());
    const offS = sy.onSyncStatus(() => void sh.update());
  });
}

// ---------- send feedback ----------

export function openFeedbackNative(from = location.hash, opts: import('../../ui/feedback').FeedbackOpts = {}) {
  haptic(6);
  void import('../../ui/feedback').then(async (fb) => {
    let kind: import('../../ui/feedback').Kind | null = opts.kind ?? null;
    let words = '', mail = '', first = true, sending = false;
    let shot: import('../../ui/feedback').Shot | null = opts.shot ?? null, shotK = '', shotW = 0, shotH = 0;
    if (shot) {
      // A picture of the screen taken when the phone was shaken (src/ui/shakeReport.ts).
      const k = 132 / Math.max(opts.shotW ?? 1, opts.shotH ?? 1);
      shotW = Math.round((opts.shotW ?? 1) * k); shotH = Math.round((opts.shotH ?? 1) * k);
      try { shotK = await sendArt(`fb-shot:${Date.now()}`, fb.toB64(shot.data), shotW, shotH); } catch { /* the picture still goes with the report */ }
    }
    const pickShot = async () => {
      try {
        const { Ui } = await import('../nativeUi');
        const r = await Ui.pickImage({ max: 1600 });
        if (!r.b64) return;
        shot = { data: fb.fromB64(r.b64), type: 'image/jpeg', name: 'screenshot.jpg' };
        const k = 132 / Math.max(r.w ?? 1, r.h ?? 1);
        shotW = Math.round((r.w ?? 1) * k); shotH = Math.round((r.h ?? 1) * k);
        shotK = await sendArt(`fb-shot:${Date.now()}`, r.b64, shotW, shotH);
        pg.paint();
      } catch { toast(fe('fb.badPic')); }
    };
    const send = async (close: () => void) => {
      if (!kind || !words.trim() || sending) return;
      const m = mail.trim();
      if (m && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m)) { toast(fe('fb.badMail')); return; }
      sending = true; pg.paint();
      const r = await fb.sendFeedback(kind, words, m, from, shot);
      sending = false;
      if (r === 'sent' || r === 'later') { close(); haptic(14); openThanksNative(r === 'later'); return; }
      pg.paint(); toast(fe('fb.fail'));
    };
    const COL: Record<string, string> = { idea: '#fff59f00', problem: '#ffe5484d', love: '#ffe64980', other: '#ff6c5ce7' };
    const pg = overlay('feedback', async (tp, L, close) => {
      const icons = await Promise.all(fb.KINDS.map((k) => iconArt(k.ic, 22, kind === k.id ? '#ffffffff' : COL[k.id])));
      const plusK = await iconArt('plus', 18, L.accent);
      const kinds = row({ gap: 8, al: 'x' }, ...fb.KINDS.map((k, i) => {
        const on = kind === k.id;
        return colN({ grow: 1, al: 'c', gap: 6, p: [10, 4, 10, 4], r: 16, bg: on ? COL[k.id] : L.card, bd: [1.5, on ? COL[k.id] : L.line], edge: [3, on ? mix('#ff000000', COL[k.id], 0.25) : L.line],
          tap: tp.on(() => { haptic(6); kind = k.id; pg.paint(); }), label: fe(`fb.k.${k.id}` as 'fb.k.idea') },
        img(icons[i], 22), tx(fe(`fb.k.${k.id}` as 'fb.k.idea'), 12.5, on ? '#ffffffff' : L.text, { wt: 900, ta: 'c' }));
      }));
      const shotRow = shot
        ? row({ gap: 12 }, img(shotK, shotW, shotH, { r: 10 }) ?? colN({ w: 60, h: 60 }),
          colN({ gap: 8 }, chip(L, fe('fb.shotChange'), tp.on(() => void pickShot())),
            chip(L, fe('fb.shotRemove'), tp.on(() => { shot = null; shotK = ''; pg.paint(); }))))
        : row({ gap: 8, p: [12, 14, 12, 14], r: 14, bd: [1.5, L.line], tap: tp.on(() => void pickShot()), label: fe('fb.shot') },
          img(plusK, 18), tx(fe('fb.shot'), 14, L.accent, { wt: 800 }));
      const ready = !!kind && !!words.trim() && !sending;
      const body = colN({ p: [4, 16, 120, 16], gap: 14 },
        tx(fe('fb.intro'), 14, L.muted),
        kinds,
        colN({ gap: 4 }, box(L, 'f:fb', 150), tx(`${words.length} / ${fb.MAX}`, 11.5, L.muted, { ta: 'e' })),
        shotRow,
        box(L, 'f:mail', 48),
        tx(fe('fb.with2'), 12, L.muted),
        bigBtn(L, sending ? fe('fb.sending') : fe('fb.send'), tp.on(() => void send(close)), { off: !ready }));
      const focus = first;
      first = false;
      const st = fieldStyle(L);
      return { top: await head(tp, L, fe('fb.title'), close), body,
        fields: [
          { id: 'f:fb', ...st, lines: 6, hint: fe('fb.ph'), value: focus ? words : undefined, focus: false },
          { id: 'f:mail', ...st, email: true, enter: 'done', hint: fe('fb.email'), value: focus ? mail : undefined },
        ] };
    }, { onField: (fid, v) => {
      if (fid === 'f:fb') { const was = !!words.trim(); words = v.slice(0, fb.MAX); if (was !== !!words.trim() || words.length % 25 === 0) pg.paint(); }
      else if (fid === 'f:mail') mail = v.slice(0, 120);
    } });
    void import('../../errors').then((m) => void m.sentry()); // load it while the message is written
  });
}

/** After a shake (src/ui/shakeReport.ts): "Something not right?" with the picture of the screen it took, Report a
 *  problem (opens Send feedback with that picture at once: it is already on the phone), Not now, and a quiet way to turn
 *  shaking off. A shake nobody meant costs one tap. */
export function openShakeAskNative(o: { b64?: string; w: number; h: number; go: () => void; off: () => void }) {
  haptic(10);
  let shotK = '';
  const k = 150 / Math.max(o.w || 1, o.h || 1), W = Math.round((o.w || 1) * k), H = Math.round((o.h || 1) * k);
  const sh = nativeSheet(async (tp, L, close) => {
    const flagK = await iconArt('flag', 26, '#ffffffff');
    // The picture's place is kept from the first frame, so nothing jumps when it arrives.
    const pic = o.b64
      ? colN({ w: W + 4, h: H + 4, r: 16, bg: L.soft, bd: [2, L.line], clip: true, al: 'c', jc: 'c' }, shotK ? colN({ anim: 'pop' }, img(shotK, W, H)) : null)
      : colN({ w: 64, h: 64, r: 32, bg: '#ffe5484d', al: 'c', jc: 'c', anim: 'pop', edge: [4, mix('#ff000000', '#ffe5484d', 0.25)] }, img(flagK, 26));
    return colN({ gap: 14, al: 'c', p: [6, 4, 4, 4] },
      pic,
      tx(fe('fb.shakeQ'), 22, L.text, { wt: 900, ta: 'c' }),
      tx(fe('fb.shakeSub'), 14.5, L.muted, { ta: 'c', lh: 21 }),
      colN({ gap: 10, w: Math.min(innerWidth, 640) - 44 },
        bigBtn(L, fe('fb.shakeGo'), tp.on(() => { haptic(8); close(); o.go(); }), { bg: '#ffe5484d', c: '#ffffffff' }),
        bigBtn(L, fe('fb.shakeNo'), tp.on(() => { haptic(6); close(); }), { on: false })),
      row({ p: [6, 10, 2, 10], tap: tp.on(() => { haptic(6); close(); o.off(); }), label: fe('fb.shakeOff') },
        tx(fe('fb.shakeOff'), 13.5, L.muted, { wt: 800, ta: 'c' })));
  });
  // The sheet is up at once; the picture joins it a moment later.
  if (o.b64) {
    const art = sendArt(`shake-ask:${Date.now()}`, o.b64, W, H).catch(() => '');
    void Promise.all([art, new Promise((r) => setTimeout(r, 420))]).then(([key]) => { if (key) { shotK = key; void sh.update(); } });
  }
}

/** The thank-you once a report or feedback has gone (or is kept until the phone is online): the person's own character
 *  cheering, a clear line on what happens next, Done. */
export function openThanksNative(later = false) {
  void (async () => {
    const f = await import('../../ui/figure');
    const code = (() => { try { return localStorage.getItem('rankFigure'); } catch { return null; } })();
    const fig = f.parse(code) ?? f.DEFAULT;
    const W = 130, Hh = 146;
    const me = await drawn(`fb-ty:${code ?? 'd'}`, () => {
      const d = document.createElement('div'); d.style.cssText = `width:${W}px;height:${Hh}px`;
      d.innerHTML = f.figureSvg(fig, { still: true, cheer: true });
      const g = d.firstElementChild as SVGElement | null; g?.setAttribute('width', String(W)); g?.setAttribute('height', String(Hh));
      return d;
    }, W, Hh).catch(() => '');
    const checkK = await iconArt('check', 20, '#ffffffff');
    nativeSheet(async (tp, L, close) => colN({ gap: 12, al: 'c', p: [6, 4, 4, 4] },
      me ? colN({ al: 'c', anim: 'pop' }, img(me, W, Hh)) : null,
      row({ gap: 8, al: 'c' },
        colN({ w: 30, h: 30, r: 15, bg: L.accent, al: 'c', jc: 'c', anim: 'pop' }, img(checkK, 20)),
        tx(fe('fb.tyTitle'), 24, L.text, { wt: 900 })),
      tx(fe(later ? 'fb.tyLater' : 'fb.tyBody'), 15, L.muted, { ta: 'c', lh: 22 }),
      colN({ w: Math.min(innerWidth, 640) - 44, p: [6, 0, 0, 0] }, bigBtn(L, fe('fb.tyDone'), tp.on(() => { haptic(6); close(); })))));
  })();
}

/** Reminders, asked in context (design guidelines 2026-12-22: after a good moment, with the reason, never as the app
 *  opens): the person's own character with a thumbs up, why the notes help, Yes please / Not now. */
/** Our reminders ask (ui/nudges.ts askNotes; when, in data/notesAsk.ts). Duolingo's sheet as in Marwan's screenshot 01:
 *  the user's own character, one bold line saying why now, one sentence, one bright button and a quiet text button
 *  under it (never two equal buttons). `bell`: the bell badge (not on the "open settings" ask). */
export function openNotesAskNative(o: { title: string; body: string; yes: string; no: string; bell?: boolean; onYes: () => void; onNo?: () => void }) {
  void (async () => {
    const f = await import('../../ui/figure');
    const code = (() => { try { return localStorage.getItem('rankFigure'); } catch { return null; } })();
    const fig = f.parse(code) ?? f.DEFAULT;
    const W = 120, Hh = 134;
    const me = await drawn(`notes-ask:${code ?? 'd'}`, () => {
      const d = document.createElement('div'); d.style.cssText = `width:${W}px;height:${Hh}px`;
      d.innerHTML = f.figureSvg(fig, { still: true, pose: 'thumb' });
      const g = d.firstElementChild as SVGElement | null; g?.setAttribute('width', String(W)); g?.setAttribute('height', String(Hh));
      return d;
    }, W, Hh).catch(() => '');
    const bellK = o.bell === false ? '' : await iconArt('bell', 18, '#ffffffff');
    let answered = false;
    nativeSheet(async (tp, L, close) => colN({ gap: 12, p: [6, 4, 4, 4] },
      me ? colN({ w: 150, h: Hh + 6, self: 'c', anim: 'pop' },
        colN({ abs: [16, null, null, 0], w: 150, h: 124, r: 62, bg: alpha(L.accent, L.dark ? 0.12 : 0.1) }),
        colN({ abs: [6, null, null, 15], w: W, h: Hh }, img(me, W, Hh)),
        bellK ? colN({ abs: [10, 6, null, null], w: 34, h: 34, r: 17, bg: L.accent, al: 'c', jc: 'c', anim: 'pop' }, img(bellK, 18)) : null) : null,
      tx(o.title, 22, L.text, { wt: 900, ta: 'c' }),
      tx(o.body, 15, L.muted, { ta: 'c', lh: 22 }),
      colN({ gap: 4, p: [6, 0, 0, 0] },
        bigBtn(L, o.yes, tp.on(() => { haptic(8); answered = true; close(); o.onYes(); })),
        colN({ minH: 48, al: 'c', jc: 'c', tap: tp.on(() => { haptic(6); answered = true; close(); o.onNo?.(); }), label: o.no },
          tx(o.no.toUpperCase(), 15, L.accent, { wt: 900, ls: 0.6, ta: 'c' })))),
      () => { if (!answered) o.onNo?.(); });
  })();
}

/** An earned badge (Me → badges, tapped once claimed): the badge large, its name, what it took and the day, and Share
 *  (ui/badgeShare.ts: the 1080 × 1350 card with the user's character). Duolingo lets an achievement be shared the same way. */
export function openBadgeNative(o: { def?: import('../../data/badges').BadgeDef; tier: string; icon: string; name: string; goal: string; when: string; share: string; close: string; onShare: () => void }) {
  void (async () => {
    const { badgePic } = await import('../../ui/badge');
    const { awardPic } = await import('../../ui/badgeShare');
    // The family's drawn award (awardSet.ts) in its taller shape when there is one, else the medal.
    const [src, ar] = o.def ? awardPic(o.def, document.documentElement.classList.contains('dark')) : [badgePic(o.tier as never, o.icon as never, true), 1];
    const Z = 168, ZW = Math.round(ar < 1 ? Z * ar * 1.1 : Z), ZH = Math.round(ar < 1 ? Z * 1.1 : Z);
    const pic = await drawn(`badge-sheet:${o.def?.id ?? o.tier}:${o.icon}:${ar}`, () => {
      const d = document.createElement('div'); d.style.cssText = `width:${ZW}px;height:${ZH}px`;
      d.innerHTML = `<img src="${src}" width="${ZW}" height="${ZH}" alt="">`;
      return d;
    }, ZW, ZH).catch(() => '');
    nativeSheet(async (tp, L, close) => colN({ gap: 10, p: [6, 4, 4, 4] },
      pic ? colN({ w: ZW, h: ZH, self: 'c', anim: 'pop' }, img(pic, ZW, ZH)) : null,
      tx(o.name, 22, L.text, { wt: 900, ta: 'c' }),
      tx(o.goal, 15, L.muted, { ta: 'c', lh: 21 }),
      tx(o.when, 13, L.muted, { ta: 'c', wt: 700 }),
      colN({ gap: 4, p: [8, 0, 0, 0] },
        bigBtn(L, o.share, tp.on(() => { haptic(8); o.onShare(); })),
        colN({ minH: 48, al: 'c', jc: 'c', tap: tp.on(() => { haptic(6); close(); }), label: o.close },
          tx(o.close.toUpperCase(), 15, L.accent, { wt: 900, ls: 0.6, ta: 'c' })))));
  })();
}

/** The widget offer after a reminders yes (ui/widgetOffer.ts): a little home screen holding the user's real streak
 *  widget, their character beside it pointing at it (always on its left, whatever the language), a bold line, one
 *  sentence, a bright button and a quiet text button. */
export function openWidgetOfferNative(o: { title: string; body: string; yes: string; no: string; onYes: () => void }) {
  void (async () => {
    const f = await import('../../ui/figure');
    const { preview } = await import('./widgetsPage');
    const code = (() => { try { return localStorage.getItem('rankFigure'); } catch { return null; } })();
    const fig = f.parse(code) ?? f.DEFAULT;
    const W = 96, Hh = 108;
    const me = await drawn(`widget-offer:${code ?? 'd'}`, () => {
      const d = document.createElement('div'); d.style.cssText = `width:${W}px;height:${Hh}px`;
      d.innerHTML = f.figureSvg(fig, { still: true, pose: 'point' });
      const g = d.firstElementChild as SVGElement | null; g?.setAttribute('width', String(W)); g?.setAttribute('height', String(Hh));
      return d;
    }, W, Hh).catch(() => '');
    const card = await preview('streak', true);
    nativeSheet(async (tp, L, close) => {
      const icon = (k: number) => colN({ w: 30, h: 30, r: 9, bg: alpha(WHITE_S, 0.18 + 0.06 * (k % 2)) });
      const home = colN({ w: 184, h: 168, r: 26, p: [14, 14, 12, 14], gap: 10, clip: true, bd: [1, alpha(L.accent, 0.35)],
        g: { a: 150, s: [[0, mix(L.accent, '#ff0b1e18', 0.55)], [1, '#ff07130f']] } },
        card, row({ gap: 9, jc: 'c' }, icon(0), icon(1), icon(2), icon(3)));
      return colN({ gap: 12, p: [6, 4, 4, 4] },
        row({ rtl: false, gap: 2, al: 'e', jc: 'c', anim: 'pop' }, me ? colN({ w: W, h: Hh + 4 },
          colN({ abs: [24, null, null, 0], w: W, h: 84, r: 42, bg: alpha(L.accent, L.dark ? 0.12 : 0.1) }),
          img(me, W, Hh)) : null, home),
        tx(o.title, 22, L.text, { wt: 900, ta: 'c' }),
        tx(o.body, 15, L.muted, { ta: 'c', lh: 22 }),
        colN({ gap: 4, p: [6, 0, 0, 0] },
          bigBtn(L, o.yes, tp.on(() => { haptic(8); close(); o.onYes(); })),
          colN({ minH: 48, al: 'c', jc: 'c', tap: tp.on(() => { haptic(6); close(); }), label: o.no },
            tx(o.no.toUpperCase(), 15, L.accent, { wt: 900, ls: 0.6, ta: 'c' }))));
    });
  })();
}
const WHITE_S = '#ffffffff';

/** The Fajr chest's sheet (ui/fajrChest.ts): found (locked, two answers) or open (ready). Duolingo's Night Owl sheet:
 *  the chest large, a bold line, one sentence with the times, a bright button and a quiet text button under it. */
export function openFajrChestNative(o: { state: 'locked' | 'ready'; light: number; title: string; body: string; yes: string; no: string; onYes: () => void; onNo?: () => void }) {
  void (async () => {
    const { chest, chestTier } = await import('../../ui/chest');
    const Z = 132;
    const art = await drawn(`fajr-chest2:${chestTier(o.light)}:${o.state}`, () => { const e = chest(o.light, o.state, ''); e.querySelectorAll('.ck-aura, .ck-amt').forEach((a) => a.remove()); e.style.width = e.style.height = `${Z}px`; return e; }, Z, Z).catch(() => '');
    const moon = await iconArt('crescent', 18, '#ffffffff');
    let answered = false;
    nativeSheet(async (tp, L, close) => colN({ gap: 12, p: [6, 4, 4, 4] },
      art ? colN({ w: Z, h: Z, self: 'c', anim: o.state === 'ready' ? 'bob' : 'pop' }, img(art, Z, Z),
        colN({ abs: [2, -6, null, null], w: 34, h: 34, r: 17, bg: L.accent, bd: [3, L.card], al: 'c', jc: 'c' }, img(moon, 18))) : null,
      tx(o.title, 22, L.text, { wt: 900, ta: 'c' }),
      tx(o.body, 15, L.muted, { ta: 'c', lh: 22 }),
      row({ self: 'c', gap: 6, al: 'c', jc: 'c', p: [2, 12, 2, 12], r: 999, bg: alpha(L.accent, 0.14) }, tx(`+${o.light} ✦`, 15, L.accent, { wt: 900 })),
      colN({ gap: 4, p: [6, 0, 0, 0] },
        bigBtn(L, o.yes, tp.on(() => { haptic(8); answered = true; close(); o.onYes(); })),
        colN({ minH: 48, al: 'c', jc: 'c', tap: tp.on(() => { haptic(6); answered = true; close(); o.onNo?.(); }), label: o.no },
          tx(o.no.toUpperCase(), 15, L.accent, { wt: 900, ls: 0.6, ta: 'c' })))),
      () => { if (!answered) o.onNo?.(); });
  })();
}

// ---------- report a problem ----------

export function openReportNative(context: import('../../ui/report').ReportContext = {}, opts: { listening?: boolean; summary?: string; kind?: import('../../ui/report').ReportKind } = {}) {
  haptic(6);
  void import('../../ui/report').then((rp) => {
    let kind = opts.kind ?? null, note = '', first = true;
    const kinds = rp.KINDS.filter((k) => (k.only ? opts.kind === k.id : opts.listening || !k.listen || k.id === 'text'));
    const pg = overlay('report', async (tp, L, close) => {
      const body = colN({ p: [4, 16, 120, 16], gap: 14 },
        tx(t('rp.what'), 14, L.muted),
        row({ gap: 8, wrap: true }, ...kinds.map((k) => chip(L, t(`rp.k.${k.id as Exclude<typeof k.id, 'course'>}`), tp.on(() => { haptic(6); kind = k.id; pg.paint(); }), kind === k.id))),
        box(L, 'f:note', 110),
        tx(opts.summary ? t('rp.with', { what: opts.summary }) : t('rp.withApp'), 12, L.muted),
        bigBtn(L, t('rp.send'), tp.on(async () => {
          if (!kind) return;
          const k = kind;
          close();
          toast((await rp.submitReport(k, note, context)) ? t('rp.thanks') : t('rp.later'));
        }), { off: !kind }));
      const focus = first;
      first = false;
      return { top: await head(tp, L, t('rp.title'), close), body,
        fields: [{ id: 'f:note', ...fieldStyle(L), lines: 4, hint: t('rp.note'), value: focus ? note : undefined }] };
    }, { onField: (_fid, v) => { note = v.slice(0, 500); } });
  });
}

// ---------- prayer times by city ----------

export function openCityNative() {
  haptic(6);
  void Promise.all([import('../../data/cities'), import('../../data/prayer')]).then(([cs, pr]) => {
    const fold = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ًͯ-ْٰ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه');
    let q = '', first = true;
    const name = (c: typeof cs.CITIES[number]) => (lang() === 'ar' ? c.ar : c.en);
    const pg = overlay('city', async (tp, L, close) => {
      const f = fold(q.trim());
      const hits = f ? cs.CITIES.filter((c) => fold(c.en).includes(f) || fold(c.ar).includes(f)).slice(0, 8) : [];
      const pinK = await iconArt('globe', 20, L.accent).catch(() => '');
      const body = colN({ p: [4, 16, 120, 16], gap: 12 },
        box(L, 'f:city', 50),
        f && !hits.length ? tx(t('pr.cityNone'), 14, L.muted) : null,
        hits.length ? colN({ r: 18, bg: L.card, bd: [1.5, L.line] }, ...hits.flatMap((c, i) => [
          i ? colN({ h: 1, bg: L.line }) : null,
          row({ gap: 12, p: [14, 14, 14, 14], tap: tp.on(() => {
            pr.setPrayerSettings({ ...pr.prayerSettings(), lat: c.lat, lng: c.lng });
            haptic(10); toast(t('pr.citySet', { name: name(c) })); close();
          }), label: name(c) }, pinK ? img(pinK, 20) : null, tx(name(c), 16, L.text, { wt: 800, grow: 1 }))])) : null);
      const focus = first;
      first = false;
      return { top: await head(tp, L, t('pr.city'), close), body,
        fields: [{ id: 'f:city', ...fieldStyle(L), hint: t('pr.cityPh'), enter: 'search', focus, value: focus ? q : undefined }] };
    }, { onField: (_fid, v) => { q = v; pg.paint(); } });
  });
}

// ---------- your stickers ----------

export function openStickersNative(code: string) {
  haptic(6);
  void import('../../ui/stickers').then((st) => {
    const S = Math.min(104, Math.floor((innerWidth - 32 - 20) / 3));
    const pics: (HTMLCanvasElement | null)[] = st.SET.map(() => null);
    const keys: string[] = st.SET.map(() => '');
    let open = true;
    const sh = nativeSheet((tp, L, close) => {
      const cell = (i: number) => {
        const [, phrase, id] = st.SET[i];
        const c = pics[i];
        return colN({ grow: 1, h: S, al: 'c', jc: 'c', r: 18, bg: L.soft, bd: [1.5, L.line], k: id,
          tap: c ? tp.on(() => { haptic(8); void st.shareSticker(c, id); }) : undefined, label: phrase },
        keys[i] ? img(keys[i], S - 8) : tx('…', 18, L.muted, { wt: 900 }));
      };
      const rows: N[] = [];
      for (let i = 0; i < st.SET.length; i += 3) {
        const part = [i, i + 1, i + 2].filter((j) => j < st.SET.length).map(cell);
        while (part.length < 3) part.push(colN({ grow: 1 }));
        rows.push(row({ gap: 10 }, ...part));
      }
      return colN({ gap: 12 },
        row({ gap: 8 }, tx(rt('st.title'), 20, L.text, { wt: 900, grow: 1 }),
          row({ w: 36, h: 36, r: 18, jc: 'c', al: 'c', tap: tp.on(close), label: t('common.close') }, tx('✕', 16, L.muted, { wt: 900 }))),
        tx(rt('st.sub'), 13, L.muted),
        ...rows);
    }, () => { open = false; });
    // drawn one at a time, each shown as soon as it is made
    void (async () => {
      for (let i = 0; i < st.SET.length && open; i++) {
        const [pose, phrase, id] = st.SET[i];
        try {
          const c = await st.sticker(code, pose, phrase);
          pics[i] = c;
          keys[i] = await sendArt(`stk:${code}:${id}`, c.toDataURL('image/png').split(',')[1], S - 8, S - 8);
          if (open) await sh.update();
        } catch { /* left empty */ }
        await new Promise((r) => setTimeout(r, 30));
      }
    })();
  });
}

// ---------- one line of text (the web's small input sheets: a board's name, its goal) ----------

/** A page with a line of explanation, one field and its button (plus an optional second action), as the web's
 *  `sheet(title, sub, input, chips)`. `go` / `alt` return true when the page can close. */
export function askTextNative(o: { title: string; sub: string; hint?: string; value?: string; max: number; num?: boolean;
  go: string; onGo: (v: string) => Promise<boolean>; alt?: { label: string; run: () => Promise<boolean> } }) {
  haptic(6);
  let v = o.value ?? '', first = true;
  const pg = overlay('ask', async (tp, L, close) => {
    const run = (f: () => Promise<boolean>) => tp.on(async () => { try { if (await f()) close(); } catch (e) { toast(errMsg(e)); } });
    const body = colN({ p: [4, 16, 120, 16], gap: 14 },
      tx(o.sub, 14, L.muted, { wt: 500 }),
      box(L, 'f:ask', 50),
      row({ gap: 8, al: 'c' }, colN({ grow: 1 }, bigBtn(L, o.go, run(() => o.onGo(v.trim())))),
        o.alt ? chip(L, o.alt.label, run(o.alt.run)) : null));
    const focus = first;
    first = false;
    return { top: await head(tp, L, o.title, close), body,
      fields: [{ id: 'f:ask', ...fieldStyle(L), hint: o.hint, num: o.num, enter: 'done', focus, value: focus ? v : undefined }] };
  }, { onField: (_f, s) => { v = s.slice(0, o.max); } });
  return pg;
}
