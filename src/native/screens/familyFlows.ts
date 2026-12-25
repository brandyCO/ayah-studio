// Family (13 and up): making one, joining one (a 6-digit code or the link `#/fj/{token}`), the invite page, each person's
// own sharing choice, and the settings. Every page here is a page over the board (overlay.ts); the family itself is in
// together/fam.ts. Sharing is never on by itself: it is asked once, plainly, right after joining, and "Not now" is as easy.
import { colN, row, type N } from '../nativeUi';
import { iconArt, img, mix, svgArt, tx, SEP, type Built, type Look, type Taps } from './base';
import { overlay } from './overlay';
import { fieldStyle } from './dialogs';
import { nativeSheet } from '../kit';
import {
  box, choice, codeBoxes, codeShown, disc, dockOf, figPic, GO, good, groupBand, INFO, lineOf, mainBtn, objArt, part, personRow, pickChip, plainBtn, rowsBox, say, SIDE, STOP,
  switchN, textBtn, tickArt, VIOLET, type Stander,
} from './peopleParts';
import { archBack, bandBar, failed, firstName, flameK, GHOST2, PLACES } from './familyNative';
import { account, onAccount } from '../../cloud/auth';
import { allowNotifications } from '../../ui/widgets';
import { isNative } from '../../native';
import {
  accountLook, famClose, famCreate, famJoin, introduceMe, famKept, famLeave, famPreview, famRemove, famRename, famRenew, famSetPush, famSetShare, refreshFam, type AgeBand, type FamPreview, familyOn } from '../../together/fam';
import { shareableLink } from '../../native';
import { FOLK } from '../../ui/pathFolk';
import { DEFAULT, encode, normalize, parse } from '../../ui/figure';
import { myFigureCode } from '../../ui/nowArt';
import { haptic, toast } from '../../ui/dom';
import { streak } from '../../data/journey';
import { t } from '../../i18n';
import { fyt } from '../../i18n/family';

const WHITE = '#ffffffff';
/** Behind a character in light mode: a white robe loses its outline on a pure white card. */
const PAPER = '#fffaf6ee';
const mine = () => myFigureCode() ?? encode({ ...DEFAULT, hold: 0 });
const blue = (L: Look) => (L.dark ? '#ff5cc8ff' : '#ff1482bd');
const myName = () => firstName(account()?.name ?? fyt('fy.you'));
const pad = { p: [20, SIDE, 28, SIDE] as [number, number, number, number], gap: 20 };
const title = (L: Look, s: string, sub?: string): N => colN({ gap: 6 }, tx(s, 26, L.text, { wt: 900, lh: 32 }), sub ? tx(sub, 16, L.muted, { wt: 700, lh: 23 }) : null);
/** A plain page's bar: back and nothing else (the page's own title is large, below). */
export async function plainBar(tp: Taps, L: Look, back: () => void, end: N | null = null): Promise<N> { const b = await bandBar(tp, '', back, end, L.bg); b.kids![0] = colN({ ...b.kids![0], kids: undefined }, img(await iconArt('back', 26, L.text), 26)); return b; }
/** The same with the page's name beside the arrow. */
export async function plainTitle(tp: Taps, L: Look, s: string, back: () => void): Promise<N> { const b = await plainBar(tp, L, back); b.kids![1] = tx(s, 22, L.text, { wt: 900, grow: 1, ln: 1 }); return b; }

// ---------- signed out: the account first, then on with what was asked ----------

function withAccount(then: () => void) {
  if (account()) { then(); return; }
  let off = () => {};
  const pg = overlay('fam-sign', async (tp, L, close): Promise<Built> => ({
    top: await bandBar(tp, '', () => close()), bg: L.bg,
    body: colN({ gap: 0 }, await groupBand(tp, L, [{ id: 'me', code: mine(), me: true }, { id: 'a', code: FOLK[1][0], off: true }, { id: 'b', code: FOLK[6][0], off: true }], { W: innerWidth, H: 240, c: VIOLET, ghost: FOLK[1][0], back: await archBack(innerWidth, 240), id: 'fam-sg', pg: () => pg }),
      colN({ p: [26, 24, 0, 24], gap: 8 }, tx(fyt('fy.signIn'), 24, L.text, { wt: 900, ta: 'c' }), tx(fyt('fy.signInSub'), 16, L.muted, { wt: 700, ta: 'c', lh: 23 }))),
    dock: dockOf(L, mainBtn(fyt('fy.signInBtn'), tp.on(say(() => void import('../../ui/account').then((m) => m.openAccount()))))),
  }), { events: ['theme-changed'], onClose: () => off() });
  off = onAccount((a) => { if (a) pg.close(then); });
}

// ---------- the age (three bands; only 13 to 15 is asked about where they live) ----------

interface AgeAsk { age: AgeBand | null; eu: boolean | null }
const AGES: [AgeBand, 'fy.a13' | 'fy.a16' | 'fy.a18'][] = [['13-15', 'fy.a13'], ['16-17', 'fy.a16'], ['18+', 'fy.a18']];
const ageDone = (a: AgeAsk) => !!a.age && (a.age !== '13-15' || a.eu !== null);
const askAge = (tp: Taps, L: Look, a: AgeAsk, paint: () => void): N => colN({ k: 'age', gap: 10 },
  colN({ gap: 3 }, tx(fyt('fy.age'), 19, L.text, { wt: 900 }), tx(fyt('fy.ageWhy'), 14, L.muted, { wt: 700, lh: 20 })),
  ...AGES.map(([id, k]) => choice(L, id, fyt(k), a.age === id, tp.on(say(() => { a.age = id; paint(); })))),
  a.age === '13-15' ? colN({ k: 'eu', gap: 10, p: [8, 0, 0, 0] }, tx(fyt('fy.eu'), 16, L.text, { wt: 700, lh: 22 }),
    row({ gap: 10 }, pickChip(L, fyt('fy.yes'), a.eu === true, tp.on(say(() => { a.eu = true; paint(); }))), pickChip(L, fyt('fy.no'), a.eu === false, tp.on(say(() => { a.eu = false; paint(); }))))) : null);

// ---------- a character, for someone who has none yet ----------

/** Four to start from (the app's own default man first): someone invited straight into the app stands in the family as a
 *  person, never as a shape. Kept like any character made in the builder, where everything can be changed. */
const LOOKS = [{ hold: 0 }, { body: 1, skin: 2, head: 4, headC: 3, outfit: 3, outC: 4, hold: 0 }, { body: 2, skin: 2, hair: 1, head: 0, outfit: 0, outC: 3, hold: 0 }, { body: 3, skin: 2, head: 4, headC: 6, outfit: 3, outC: 9, hold: 0 }]
  .map((f) => encode(normalize({ ...DEFAULT, ...f })));
interface LookAsk { code: string | null; /** none on this phone and none on the account */ ask: boolean }
function lookAsk(paint: () => void): LookAsk {
  const a: LookAsk = { code: myFigureCode(), ask: false };
  // Their own from another phone comes back; it is never replaced by one picked here.
  if (!a.code) void accountLook().catch(() => null).then((c) => { if (c && parse(c)) { wear(c); a.code = c; } else a.ask = true; paint(); });
  return a;
}
const wear = (c: string) => { try { localStorage.setItem('rankFigure', c); } catch { /* full */ } dispatchEvent(new Event('my-look')); };
async function askLook(tp: Taps, L: Look, a: LookAsk, paint: () => void): Promise<N | null> {
  if (!a.ask) return null;
  const pics = await Promise.all(LOOKS.map((c) => figPic(c, 60)));
  return colN({ k: 'look', gap: 10 }, colN({ gap: 3 }, tx(fyt('fy.lookQ'), 19, L.text, { wt: 900 }), tx(fyt('fy.lookSub'), 14, L.muted, { wt: 700, lh: 20 })),
    row({ gap: 8 }, ...LOOKS.map((c, i) => { const on = a.code === c; return colN({ k: `lk${i}`, grow: 1, h: 98, r: 14, al: 'c', jc: 'c', label: `${fyt('fy.lookQ')} ${i + 1}`, tap: tp.on(say(() => { a.code = c; paint(); })),
      bg: on ? mix(INFO[0], L.card, L.dark ? 0.2 : 0.13) : L.dark ? L.card : PAPER, bd: [2, on ? mix(INFO[0], L.card, 0.6) : lineOf(L)], edge: [4, on ? mix(INFO[0], L.card, 0.6) : lineOf(L)] }, img(pics[i], 60, 79)); })));
}
/** The look picked here is theirs from now on, on this phone first and with the account when it can be reached. */
const keepLook = (a: LookAsk) => { if (a.ask && a.code) { a.ask = false; wear(a.code); } };

// ---------- making a family ----------

export function create() {
  withAccount(() => {
    const age: AgeAsk = { age: null, eu: null }, lk = lookAsk(() => pg.paint());
    let name = fyt('fy.namePh'), first = true, busy = false;
    const pg = overlay('fam-make', async (tp, L, close): Promise<Built> => {
      const ok = !!name.trim() && ageDone(age) && !!lk.code;
      const go = async () => {
        if (busy) return;
        busy = true; pg.paint();
        try { await famCreate(name, age.age!, !!age.eu); keepLook(lk); void introduceMe(); haptic(14); close(() => shareChoice(invite)); } catch (e) { failed(e); } finally { busy = false; pg.paint(); }
      };
      const f = first; first = false;
      return { top: await plainBar(tp, L, () => close()), bg: L.bg,
        body: colN(pad, title(L, fyt('fy.makeTitle')),
          colN({ gap: 10 }, tx(fyt('fy.nameQ'), 19, L.text, { wt: 900 }), colN({ id: 'f:fname', h: 54, r: 14, bg: L.card, bd: [2, L.line] })),
          await askLook(tp, L, lk, () => pg.paint()), askAge(tp, L, age, () => pg.paint())),
        dock: dockOf(L, mainBtn(fyt('fy.makeBtn'), tp.on(say(() => void go())), { off: !ok || busy, L })),
        fields: [{ id: 'f:fname', ...fieldStyle(L), z: 18, hint: fyt('fy.namePh'), enter: 'done', value: f ? name : undefined }] };
    }, { events: ['theme-changed'], onField: (_f, v) => { const had = !!name.trim(); name = v.slice(0, 40); if (had !== !!name.trim()) pg.paint(); } });
  });
}

// ---------- joining one ----------

const INV = 'famInvite';
/** The link `#/fj/{token}`: kept while the person signs in, then the family's name and who made it. */
export function openInvite(token: string) {
  if (!familyOn()) return;
  if (!/^[A-Za-z0-9]{16}$/.test(token)) { toast(fyt('fy.e.code')); return; }
  try { sessionStorage.setItem(INV, token); } catch { /* private window */ }
  join(token);
}
/** An invite opened before signing in (the page may have been left for it). */
export function resumeInvite() {
  try { const t = sessionStorage.getItem(INV); if (t && account()) { sessionStorage.removeItem(INV); join(t); } } catch { /* private window */ }
}

export function join(token = '') {
  withAccount(() => {
    try { sessionStorage.removeItem(INV); } catch { /* private window */ }
    const age: AgeAsk = { age: null, eu: null }, lk = lookAsk(() => pg.paint());
    let code = '', seen: FamPreview | null = null, bad = '', busy = false, first = true;
    const look = async (p: string) => {
      busy = true; bad = ''; pg.paint();
      try {
        const r = await famPreview(p);
        if (!r) bad = fyt('fy.e.code');
        else if (r.full) bad = fyt('fy.e.full');
        else { seen = r; haptic(14); (document.activeElement as HTMLElement | null)?.blur(); }
      } catch (e) { const { famErrorKey } = await import('../../together/fam'); bad = fyt(famErrorKey(e) as 'fy.e.other'); } finally { busy = false; pg.paint(); }
    };
    const pg = overlay('fam-join', async (tp, L, close): Promise<Built> => {
      if (seen) {
        const s = seen, W = innerWidth, n = Math.max(1, Math.min(PLACES - 1, s.members));
        const go = async () => {
          if (busy) return;
          busy = true; pg.paint();
          try { await famJoin(token || code, age.age!, !!age.eu); keepLook(lk); void introduceMe(); haptic(14); close(() => { if (location.hash !== '#/me/family') location.hash = '#/me/family'; setTimeout(() => shareChoice(), 60); }); } catch (e) { failed(e); } finally { busy = false; pg.paint(); }
        };
        // The people already there as shapes (nobody's look is shown before joining), the one joining in front of them.
        const list: Stander[] = [{ id: 'me', code: lk.code, off: !lk.code, me: true }, ...Array.from({ length: n }, (_, i): Stander => ({ id: `m${i}`, code: FOLK[[1, 6, 5, 0, 3][i % 5]]?.[0] ?? FOLK[1][0], off: true }))];
        return { top: await bandBar(tp, '', () => { if (token) close(); else { seen = null; code = ''; first = true; pg.paint(); } }), bg: L.bg,
          body: colN({ gap: 0 }, await groupBand(tp, L, list, { W, H: 220, c: VIOLET, ghost: FOLK[1][0], back: await archBack(W, 220), id: 'fam-jn', pg: () => pg }),
            colN({ ...pad }, colN({ gap: 4 }, tx(fyt('fy.joinQ', { name: s.name }), 26, L.text, { wt: 900, lh: 32 }),
              tx([s.organiser ? fyt('fy.byOrg', { name: firstName(s.organiser) }) : '', fyt('fy.people', { n: s.members })].filter(Boolean).join(SEP()), 16, L.muted, { wt: 700 })), await askLook(tp, L, lk, () => pg.paint()), askAge(tp, L, age, () => pg.paint()))),
          dock: dockOf(L, mainBtn(fyt('fy.joinBtn'), tp.on(say(() => void go())), { off: busy || !ageDone(age) || !lk.code, L })) };
      }
      const f = first; first = false;
      return { top: await plainBar(tp, L, () => close()), bg: L.bg,
        body: colN(pad, title(L, fyt('fy.joinTitle'), fyt('fy.joinSub')), token ? null : codeBoxes(L, code, 6, innerWidth - 2 * SIDE, !!bad),
          bad ? tx(bad, 16, L.dark ? '#ffff7b7b' : '#ffd62f2f', { wt: 800, ta: 'c', lh: 22 }) : null),
        dock: token ? (bad ? dockOf(L, mainBtn(fyt('fy.retry'), tp.on(say(() => void look(token))))) : undefined) : dockOf(L, mainBtn(fyt('fy.continue'), tp.on(say(() => void look(code))), { off: busy || code.length < 6, L })),
        // The phone's own number field lies over the six boxes, unseen: the digits are the boxes'.
        fields: token ? [] : [{ id: 'code', num: true, c: '#00000000', hc: '#00000000', enter: 'go', focus: f, value: f ? '' : undefined }] };
    }, { events: ['theme-changed'], onField: (_f, v, submit) => {
      const d = v.replace(/[٠-٩۰-۹]/g, (c) => String((c.charCodeAt(0) & 15))).replace(/\D/g, '').slice(0, 6);
      if (d === code && !submit) return;
      const grew = d.length > code.length;
      code = d; bad = '';
      if (grew) haptic(4);
      if (d.length === 6 && !busy) void look(d); else pg.paint();
    } });
    if (token) void look(token);
  });
}

// ---------- the sharing choice ----------

/** What the family would see, shown as they will see it, and what they never see. Off until this is said yes to. */
export function shareChoice(then?: () => void) {
  let busy = false;
  const pg = overlay('fam-share', async (tp, L, close): Promise<Built> => {
    const done = () => close(then);
    const on = async () => {
      if (busy) return;
      busy = true; pg.paint();
      try { await famSetShare(true); haptic(14); done(); } catch (e) { failed(e); } finally { busy = false; pg.paint(); }
    };
    const n = streak().days;
    const [fl, tickK, lockK] = await Promise.all([flameK(n), tickArt(20, good(L)), objArt('lock', 26)]);
    const me = await personRow(L, { id: 'pv', name: myName(), code: mine(), tag: fyt('fy.you'), line: n ? fyt('fy.streak', { n }) : fyt('fy.newWeek'), icon: n ? fl : undefined, days: (famKept()?.members.find((m) => m.me)?.days) ?? 0 });
    const li = (k: string, ic: string, w: number, s: string) => row({ k, gap: 12, al: 's' }, colN({ w: 26, p: [1, 0, 0, 0], al: 'c', fit: true }, img(ic, w)), tx(s, 16, L.text, { wt: 700, grow: 1, lh: 23 }));
    return { top: await plainBar(tp, L, done), bg: L.bg,
      body: colN(pad, title(L, fyt('fy.shareTitle'), fyt('fy.shareSub')),
        colN({ gap: 10 }, tx(fyt('fy.seeHead'), 17, L.text, { wt: 900 }), rowsBox(L, 'pv', [me]),
          colN({ gap: 10, p: [6, 2, 0, 2] }, li('1', tickK, 20, fyt('fy.see1')), li('2', tickK, 20, fyt('fy.see2')), li('3', tickK, 20, fyt('fy.see3')))),
        colN({ gap: 10 }, tx(fyt('fy.neverHead'), 17, L.text, { wt: 900 }), colN({ gap: 10, p: [0, 2, 0, 2] }, li('4', lockK, 24, fyt('fy.never1')), li('5', lockK, 24, fyt('fy.never2')))),
        tx(fyt('fy.sameAll'), 15, L.muted, { wt: 700, lh: 21 })),
      dock: dockOf(L, mainBtn(fyt('fy.shareBtn'), tp.on(say(() => void on())), { off: busy, L }), textBtn(L, fyt('fy.notNow'), tp.on(say(done)))) };
  }, { events: ['theme-changed'] });
}

// ---------- the invite ----------

async function qrArt(url: string, size: number): Promise<string> {
  const { default: QR } = await import('qrcode');
  const m = QR.create(url, { errorCorrectionLevel: 'M' }).modules, n = m.size;
  let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (m.data[y * n + x]) d += `M${x} ${y}h1v1h-1z`;
  return svgArt(`fam-qr:${url}`, `<path d="${d}" fill="#17131f" shape-rendering="crispEdges"/>`, size, size, '#ff17131f', `0 0 ${n} ${n}`);
}
const hoursTo = (iso: string | null) => (iso ? Math.max(0, Math.ceil((Date.parse(iso) - Date.now()) / 36e5)) : 0);

export function invite() {
  let qr = false, busy = false;
  const pg = overlay('fam-invite', async (tp, L, close): Promise<Built> => {
    const st = famKept(), f = st?.family, h = hoursTo(f?.code_until ?? null), live = !!f?.code && h > 0 && !!f.token && hoursTo(f.token_until) > 0;
    const url = f?.token ? shareableLink(`#/fj/${f.token}`) : '';
    const renew = async () => {
      if (busy) return;
      busy = true; pg.paint();
      try { await famRenew(); haptic(14); } catch (e) { failed(e); } finally { busy = false; pg.paint(); }
    };
    const send = async () => {
      const text = fyt('fy.inviteText', { code: f?.code ?? '' });
      const { share } = await import('../../ui/ranks');
      await share(fyt('fy.inviteTitle'), text, url);
    };
    const left = PLACES - (st?.members.length ?? 0), W = innerWidth;
    const plusK = await iconArt('share', 22, WHITE), qrK = qr && live ? await qrArt(url, 216) : '';
    const people = st ? await groupBand(tp, L, [{ id: 'me', code: mine(), me: true }, ...(left > 0 ? [{ id: 'a', code: FOLK[1][0], add: true } as Stander] : []), ...(left > 1 ? [{ id: 'b', code: GHOST2, add: true } as Stander] : [])], { W, H: 210, c: VIOLET, ghost: FOLK[1][0], back: await archBack(W, 210), id: 'fam-iv', pg: () => pg }) : null;
    return { top: await bandBar(tp, '', () => close()), bg: L.bg,
      body: colN({ gap: 0 }, people, colN(pad, title(L, fyt('fy.inviteTitle'), left > 0 ? fyt('fy.inviteSub') : fyt('fy.e.full')),
        live && left > 0 ? box(L, { k: 'code', p: [16, 12, 16, 12], gap: 12 },
          qrK ? colN({ k: 'qr', gap: 10, al: 'c' }, colN({ self: 'c', p: [14, 14, 14, 14], r: 16, bg: WHITE, bd: [2, L.line] }, img(qrK, 216)), tx(fyt('fy.scan'), 15, L.muted, { wt: 700, ta: 'c' })) : null,
          codeShown(L, f!.code!), tx(fyt('fy.codeLeft', { n: h }), 15, L.muted, { wt: 700, ta: 'c' })) : null,
        live && left > 0 ? colN({ k: 'more', gap: 0 }, textBtn(L, qr ? fyt('fy.hideQr') : fyt('fy.showQr'), tp.on(say(() => { qr = !qr; pg.paint(); })), blue(L)),
          textBtn(L, fyt('fy.newCode'), tp.on(say(() => ask({ title: fyt('fy.newCode'), sub: fyt('fy.newWarn'), yes: fyt('fy.newCode'), run: renew }))))) : null)),
      dock: left > 0 ? dockOf(L, live ? mainBtn(fyt('fy.share'), tp.on(say(() => void send())), { icon: plusK }) : mainBtn(fyt('fy.newCode'), tp.on(say(() => void renew())), { off: busy, L })) : undefined };
  }, { events: ['fam-changed', 'theme-changed'] });
  void refreshFam().catch(() => {});
}

// ---------- asking before something that ends ----------

export function ask(o: { title: string; sub?: string; yes: string; run: () => Promise<unknown> | void; stop?: boolean }) {
  nativeSheet((tp, L, close) => colN({ p: [22, 20, 18, 20], gap: 14 },
    colN({ gap: 6 }, tx(o.title, 21, L.text, { wt: 900, ta: 'c', lh: 27 }), o.sub ? tx(o.sub, 16, L.muted, { wt: 700, ta: 'c', lh: 23 }) : null),
    mainBtn(o.yes, tp.on(say(() => { close(); void o.run(); })), { c: o.stop ? STOP : INFO }),
    textBtn(L, fyt('fy.notNow'), tp.on(say(close)))));
}

// ---------- settings ----------

export function settings() {
  let naming = false, name = '';
  const pg = overlay('fam-set', async (tp, L, close): Promise<Built> => {
    const st = famKept();
    if (!st) return { top: await plainBar(tp, L, () => close()), body: colN({}), bg: L.bg };
    const org = st.me.role === 'organiser', others = st.members.filter((m) => !m.me);
    const chevK = await iconArt('right', 20, L.muted), xK = await iconArt('close', 20, L.muted);
    const line = (k: string, text: string, tap: string, o: { sub?: string; end?: N | null; c?: string } = {}) => row({ k, gap: 12, al: 'c', p: [14, 14, 14, 14], minH: 58, tap, label: text },
      colN({ grow: 1, gap: 2 }, tx(text, 17, o.c ?? L.text, { wt: 800 }), o.sub ? tx(o.sub, 14, L.muted, { wt: 700, lh: 20 }) : null), o.end === undefined ? img(chevK, 20) : o.end);
    const sw = tp.on(say(() => {
      if (!st.me.share) { shareChoice(); return; }
      void famSetShare(false).then(() => toast(fyt('fy.shareOffToast'))).catch(failed);
    }));
    const push = st.me.report_push;
    const wait = (p: Promise<unknown>) => void p.catch(failed);
    // Asked for here, where the reason is plain (the note itself comes from the phone, famNotes.ts).
    const setPush = (v: 0 | 1 | 2) => wait((async () => {
      if (v && isNative() && !(await allowNotifications())) toast(t('rem.denied'));
      await famSetPush(v);
    })());
    const save = async () => { try { await famRename(name); naming = false; } catch (e) { failed(e); } pg.paint(); };
    const nm = naming;
    const people = await Promise.all(others.map(async (m) => row({ k: m.mid, gap: 12, al: 'c', p: [10, 8, 10, 14] }, await disc({ id: m.mid, name: m.name, code: m.figure }, 40),
      tx(m.name, 17, L.text, { wt: 800, grow: 1, ln: 1 }), colN({ w: 46, h: 46, r: 23, al: 'c', jc: 'c', fit: true, tap: tp.on(say(() => ask({ title: fyt('fy.removeQ', { name: firstName(m.name) }), yes: fyt('fy.remove'), stop: true, run: () => wait(famRemove(m.mid)) }))), label: `${fyt('fy.remove')}. ${m.name}` }, img(xK, 20)))));
    return { top: await plainBar(tp, L, () => close()), bg: L.bg,
      body: colN({ gap: 0, p: [4, 0, 32, 0] }, colN({ p: [8, SIDE, 0, SIDE] }, title(L, fyt('fy.settings'))),
        part(L, 'you', fyt('fy.yourData'), null, rowsBox(L, 'y', [line('sh', fyt('fy.shareRow'), sw, { sub: st.me.share ? fyt('fy.sameAll') : fyt('fy.shareRowOff'), end: switchN(L, st.me.share, sw, fyt('fy.shareRow')) })])),
        part(L, 'rep', fyt('fy.pushHead'), null, rowsBox(L, 'r', ([[1, 'fy.pushFri'], [2, 'fy.pushSat'], [0, 'fy.pushOff']] as const).map(([v, k]) => row({ k, gap: 12, al: 'c', p: [13, 14, 13, 14], minH: 54, tap: tp.on(say(() => setPush(v))), label: fyt(k) },
          tx(fyt(k), 17, L.text, { wt: 800, grow: 1 }), colN({ w: 24, h: 24, r: 12, fit: true, al: 'c', jc: 'c', bd: [push === v ? 7 : 2, push === v ? GO[0] : mix(L.outline, L.line, 0.5)] }))))),
        org ? part(L, 'fam', st.family.name, null, nm
          ? colN({ k: 'nm', gap: 12 }, colN({ id: 'f:fname', h: 54, r: 14, bg: L.card, bd: [2, L.line] }), mainBtn(fyt('fy.save'), tp.on(say(() => void save()))))
          : rowsBox(L, 'f', [line('rn', fyt('fy.rename'), tp.on(say(() => { naming = true; name = st.family.name; pg.paint(); }))), line('iv', fyt('fy.inviteBtn'), tp.on(say(invite)))])) : null,
        org && people.length ? part(L, 'ppl', fyt('fy.people2'), null, rowsBox(L, 'p', people)) : null,
        colN({ p: [28, SIDE, 0, SIDE], gap: 12 },
          org && others.length || !org ? plainBtn(L, fyt('fy.leave'), tp.on(say(() => leave(() => close()))), { c: L.dark ? '#ffff7b7b' : '#ffd62f2f' }) : null,
          org ? plainBtn(L, fyt('fy.closeFam'), tp.on(say(() => ask({ title: fyt('fy.closeFam'), sub: fyt('fy.closeQ'), yes: fyt('fy.closeFam'), stop: true, run: async () => { try { await famClose(); toast(fyt('fy.closed')); close(); } catch (e) { failed(e); } } }))), { c: L.dark ? '#ffff7b7b' : '#ffd62f2f', k: 'cl' }) : null)),
      fields: nm ? [{ id: 'f:fname', ...fieldStyle(L), z: 18, enter: 'done', focus: true, value: name }] : [] };
  }, { events: ['fam-changed', 'theme-changed'], onField: (_f, v, submit) => { name = v.slice(0, 40); if (submit) { (document.activeElement as HTMLElement | null)?.blur(); } } });

  function leave(done: () => void) {
    const st = famKept();
    if (!st) return;
    const others = st.members.filter((m) => !m.me), out = async (next?: string) => { try { await famLeave(next); toast(fyt('fy.left')); done(); } catch (e) { failed(e); } };
    if (st.me.role !== 'organiser' || !others.length) { ask({ title: fyt('fy.leave'), sub: fyt('fy.leaveQ', { name: st.family.name }), yes: fyt('fy.leave'), stop: true, run: () => out() }); return; }
    // The organiser says who looks after it next, so nobody's family ends because one person leaves.
    nativeSheet(async (tp, L, close) => colN({ p: [22, 16, 18, 16], gap: 14 }, colN({ gap: 6 }, tx(fyt('fy.next'), 21, L.text, { wt: 900, ta: 'c', lh: 27 }), tx(fyt('fy.leaveQ', { name: st.family.name }), 15, L.muted, { wt: 700, ta: 'c', lh: 21 })),
      rowsBox(L, 'nx', await Promise.all(others.map(async (m) => row({ k: m.mid, gap: 12, al: 'c', p: [10, 14, 10, 14], tap: tp.on(say(() => { close(); void out(m.mid); })), label: m.name }, await disc({ id: m.mid, name: m.name, code: m.figure }, 40), tx(m.name, 17, L.text, { wt: 800, grow: 1 }))))),
      textBtn(L, fyt('fy.notNow'), tp.on(say(close)))));
  }
}
