// Monaya Class, the student's side (13 and up; docs/class.md): #/class/join and #/cj/{token} (join with a code or a link) and
// #/class/study (what the teacher set, what they said, leaving), drawn by the phone's kit from src/together/cls.ts. What the
// teacher will see is said before joining; there is no writing to each other, only fixed lines.
import { colN, row, type N } from '../nativeUi';
import { nativeSheet } from '../kit';
import { alpha, card, chip, iconArt, img, signInHero, surface, tx, type Built, type Look, type Taps } from './base';
import { GO, ask, btn, cap, dayWord, green, head, link, loadSurahs, noticeOffer, noticeRow, orange, pickLine, pill, shapes, switchRow, today, what } from './classParts';
import { Living, classSky, foot, markCoin, paper, person, stand, starCard } from './classLook';
import type { Attitude } from '../../ui/attitudes';
import { cheerLine, portionCard, said } from './classCards';
import { myRecs } from './classRecs';
import { loadWaiting, stopPlay, tidyRecs, waitingRead } from '../../together/clsRec';
import { account, onAccount } from '../../cloud/auth';
import { cl, type ClassKey } from '../../i18n/classroom';
import { dir, t } from '../../i18n';
import { classErrorKey, classJoin, classKept, classLeave, classPreview, classReport, refreshClass, studySeen, studyShare, type AgeBand, type ClassPreview } from '../../together/cls';
import { dayNum, localKey, type Hearing } from '../../data/classPlan';
import { myFigureCode } from '../../ui/actor';
import { haptic, toast } from '../../ui/dom';
import { lastRead } from '../../ui/prefs';

const nav = (h: string) => { location.hash = h; };
const failed = (e: unknown) => toast(cl(classErrorKey(e) as ClassKey));
const dayOf = (iso: string) => dayNum(localKey(Date.parse(iso)));
/** Arabic and Persian digits typed or pasted, and everything that is not a digit. */
const digits = (s: string) => s.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660)).replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x6f0)).replace(/\D/g, '').slice(0, 6);

export function mount(root: HTMLElement, at = 'study'): () => void {
  return at === 'study' ? study(root) : join(root, at.startsWith('t:') ? at.slice(2) : '');
}

// ---------------------------------------------------------------- joining

function join(root: HTMLElement, token: string): () => void {
  let code = '', name = (account()?.name ?? '').split(' ')[0].slice(0, 24), age: AgeBand | null = null, eu = false, share: boolean | null = null;
  let found: ClassPreview | null = null, why = '', busy = false, first = true, asked = '';

  async function find(p: string) {
    if (!p || busy || !account()) return;
    busy = true; asked = p; why = ''; scr.paint();
    try {
      const r = await classPreview(p);
      if (r.error) { why = cl(`cl.x.${r.error}` as ClassKey); haptic(8); } else { found = r; first = true; haptic(12); }
    } catch (e) { why = cl(classErrorKey(e) as ClassKey); }
    busy = false; scr.paint();
  }
  async function go() {
    if (busy || !found) return;
    if (!name.trim()) { why = cl('cl.x.name'); haptic(8); scr.paint(); return; }
    if (!age) { why = cl('cl.x.age'); haptic(8); scr.paint(); return; }
    if (share === null) { why = cl('cl.x.share'); haptic(8); scr.paint(); return; }
    busy = true; why = ''; scr.paint();
    try {
      const bad = await classJoin(token || code, name, age, age === '13-15' && eu, share);
      if (bad) { why = cl((/^(code|tries|name|own|already|full)$/.test(bad) ? `cl.x.${bad}` : 'cl.e.other') as ClassKey); haptic(8); }
      else { haptic(14); toast(cl('cl.joined'), { brief: true }); location.replace('#/class/study'); return; }
    } catch (e) { why = cl(classErrorKey(e) as ClassKey); }
    busy = false; scr.paint();
  }

  const build = async (tp: Taps, L: Look): Promise<Built> => {
    const top = await head(tp, L, cl('cl.join'), '', () => (found && !token ? (found = null, why = '', first = true, scr.paint()) : history.length > 1 ? history.back() : nav('#/goals')));
    if (!account()) {
      const open = () => { try { sessionStorage.setItem('classAfter', location.hash); } catch { /* private window */ } void import('../../ui/account').then((m) => m.openAccount()); };
      return { top, body: colN({ p: [16, 16, 120, 16], gap: 14 },
        await signInHero(tp, L, { k: 'cj-in', title: cl('cl.join'), sub: cl('cl.studentIn'), label: cl('cl.joinSignIn'), tap: tp.on(open), code: myFigureCode(), dark: L.dark }), await sees(L), tx(cl('cl.young'), 14, L.muted, { wt: 600, ta: 'c' })) };
    }
    const fig = myFigureCode(), me = await stand(fig, 'salam');
    const mine = classKept()?.study;
    if (mine) {
      return { top, body: colN({ p: [24, 16, 120, 16], gap: 14 }, await classSky('cls', mine.name, mine.teacher, me), tx(cl('cl.x.already'), 16, L.muted, { wt: 600, ta: 'c' }), btn(L, cl('cl.set.mine'), tp.on(() => location.replace('#/class/study')))) };
    }
    const s = first; first = false;
    if (!found) {
      if (token && (busy || !why)) return { top, body: shapes(L) };
      return { top, body: colN({ p: [20, 16, 60, 16], gap: 14 },
        row({ gap: 12, al: 'e' }, tx(cl('cl.enterCode'), 24, L.text, { wt: 900, grow: 1, self: 'c' }), me),
        colN({ id: 'f:code', h: 68, r: 18, bg: L.card, bd: [2, why ? orange(L) : L.outline] }),
        why ? tx(why, 15, orange(L), { wt: 700 }) : null,
        btn(L, cl('cl.check'), tp.on(() => void find(code)), code.length === 6 ? 'go' : 'grey', { op: busy ? 0.6 : 1 }),
        tx(cl('cl.young'), 14, L.muted, { wt: 600 })),
      fields: [{ id: 'f:code', num: true, hint: '000 000', c: L.text, hc: alpha(L.muted, 0.45), z: 32, pad: 18, enter: 'go', focus: true, ...(s ? { value: code } : {}) }] };
    }
    if (found.mine || found.full) {
      return { top, body: colN({ p: [24, 16, 120, 16], gap: 14 }, await classSky('cls', found.name, found.teacher, me), tx(cl(found.mine ? 'cl.x.own' : 'cl.x.full'), 16, L.muted, { wt: 600, ta: 'c' }), found.mine ? btn(L, cl('cl.set.mine'), tp.on(() => nav('#/class'))) : null) };
    }
    const ck = await iconArt('check', 18, '#ffffffff');
    const tick = (k: string, on: boolean, label: string, flip: () => void) => row({ k, gap: 12, al: 'c', minH: 48, tap: tp.on(() => { flip(); haptic(6); scr.paint(); }), label },
      colN({ w: 28, h: 28, r: 8, fit: true, al: 'c', jc: 'c', bg: on ? GO[0] : L.card, bd: [2, on ? GO[0] : L.outline] }, on ? img(ck, 18) : null), tx(label, 16, L.text, { wt: 700, grow: 1 }));
    return { top, body: colN({ p: [16, 16, 24, 16], gap: 16 }, await classSky('cls', found.name, found.teacher, me),
      colN({ gap: 6 }, tx(cl('cl.yourName'), 14, L.muted, { wt: 800 }), colN({ id: 'f:name', h: 52, r: 14, bg: L.card, bd: [1.5, L.outline] })),
      colN({ gap: 8 }, tx(cl('cl.age'), 14, L.muted, { wt: 800 }),
        row({ gap: 8, wrap: true }, ...(['13-15', '16-17', '18+'] as AgeBand[]).map((x, i) => chip(L, cl((['cl.a13', 'cl.a16', 'cl.a18'] as const)[i]), tp.on(() => { age = x; why = ''; haptic(6); scr.paint(); }), age === x, { k: x }))),
        token ? tx(cl('cl.young'), 14, L.muted, { wt: 600 }) : null),
      age === '13-15' ? tick('eu', eu, cl('cl.eu'), () => { eu = !eu; }) : null,
      // Asked, never chosen for them (students from 13 on).
      await sees(L, cl('cl.shareAsk'), share === false, row({ gap: 8, wrap: true }, ...([true, false] as const).map((x) => chip(L, cl(x ? 'cl.shareYes' : 'cl.shareNo'), tp.on(() => { share = x; why = ''; haptic(6); scr.paint(); }), share === x, { k: `s${x}` }))))),
    dock: foot({ p: [10, 16, 16, 16], gap: 8, bg: L.bg }, why ? tx(why, 15, orange(L), { wt: 700, ta: 'c' }) : null, btn(L, cl('cl.joinBtn'), tp.on(() => void go()), name.trim() && age && share !== null ? 'go' : 'grey', { op: busy ? 0.6 : 1 })),
    fields: [{ id: 'f:name', c: L.text, hc: L.muted, z: 18, pad: 14, enter: 'done', rtl: dir() === 'rtl', ...(s ? { value: name } : {}) }] };
  };

  const scr = surface('class-join', root, build, ['theme-changed', 'class-changed'], (f, v, submit) => {
    if (f === 'f:name') { const was = !!name.trim(); name = v.slice(0, 24); if (was !== !!name.trim()) scr.paint(); return; }
    const was = code; code = digits(v);
    if (code.length === 6 && (submit || (code !== was && code !== asked))) void find(code);
    else if (was.length === 6 !== (code.length === 6) || (why && code !== asked)) { why = ''; scr.paint(); }
  });
  const load = () => { if (!account()) return; void refreshClass().catch(() => {}).then(() => scr.paint()); if (token && !found) void find(token); };
  let was = account()?.id ?? null;
  const stop = onAccount((a) => { if ((a?.id ?? null) === was) return; was = a?.id ?? null; try { sessionStorage.removeItem('classAfter'); } catch { /* private window */ } if (!name) name = (a?.name ?? '').split(' ')[0].slice(0, 24); scr.paint(); load(); });
  load();
  return () => { stop(); scr.gone(); };
}
/** What a teacher sees of a student, said before joining and in the class's settings (`off`: not shared). */
async function sees(L: Look, title = cl('cl.sees'), off = false, choice: N | null = null): Promise<N> {
  const ck = await iconArt('check', 18, green(L));
  return card(L, { k: 'sees', gap: 10, p: [16, 16, 16, 16] }, tx(title, 18, L.text, { wt: 900 }),
    colN({ gap: 10, op: off ? 0.4 : 1 }, ...(['cl.s1', 'cl.s2', 'cl.s3', 'cl.s4'] as const).map((k) => row({ gap: 10, al: 's' }, img(ck, 18), tx(cl(k), 16, L.text, { wt: 600, grow: 1 })))),
    choice, tx(cl(off ? 'cl.shareLater' : 'cl.seesNot'), 14, L.muted, { wt: 600 }));
}

// ---------------------------------------------------------------- the student's class

function study(root: HTMLElement): () => void {
  let err = '';
  /** Their own character: still, until the teacher said something. */
  const mine = new Living('cs-me', () => scr);
  /** What was new when the page opened stays on top until it is left. */
  const fresh = new Set<string>();

  const build = async (tp: Taps, L: Look): Promise<Built> => {
    const back = () => (history.length > 1 ? history.back() : nav('#/goals'));
    const kept = classKept(), st = kept?.study;
    if (!account() || (kept && !st)) { queueMicrotask(() => location.replace('#/class/join')); return { top: await head(tp, L, cl('cl.join'), '', back), body: shapes(L) }; }
    if (!st) return { top: await head(tp, L, cl('cl.fromTeacher'), '', back), body: err ? colN({ p: [40, 20, 120, 20], gap: 16 }, tx(err, 17, L.text, { wt: 700, ta: 'c' }), btn(L, t('common.reload'), tp.on(load), 'grey')) : shapes(L) };
    // Just started: what is still on this phone is known before the card says anything about it.
    if (!waitingRead()) await Promise.race([loadWaiting(), new Promise((r) => setTimeout(r, 800))]);
    const top = await head(tp, L, st.name, st.teacher, back, { icon: 'gear', label: t('me.settings'), go: () => openMine() });
    const O = orange(L), fig = myFigureCode();
    for (const x of [...st.heard, ...st.cheers]) if (!x.seen) fresh.add(x.id);
    const heard = st.heard.filter((x) => fresh.has(x.id)).slice(0, 4), cheers = st.cheers.filter((x) => fresh.has(x.id)).slice(0, 2);
    // Their character stands once: on what the teacher said, else on the portion.
    let stands = false;
    const me = async (way: Attitude = 'eager'): Promise<N | null> => { if (!fig || stands) return null; stands = true; return mine.at(tp, fig, way); };
    const line = async (h: Hearing, day = false) => row({ k: h.id, minH: 52, gap: 12, al: 'c', p: [0, 14, 0, 0] }, await markCoin(h.good, 34),
      colN({ grow: 1, gap: 1 }, tx(what(h), 17, L.text, { wt: 800, ln: 1 }), tx(said(h), 14, L.muted, { wt: 700, ln: 2 })), day ? tx(dayOf(h.at) === today() ? cl('cl.today') : dayWord(dayOf(h.at), true), 14, L.muted, { wt: 700, fit: true }) : null);
    // What the teacher said since the last look. A Good or a kind word lights the evening: a star for each Good so far, the
    // newest one coming alive. "Revise it" alone stays a plain card, the character holding out a hand.
    const goods = st.heard.filter((x) => x.good), star = heard.find((x) => x.good), word = cheers[0], rest = [...heard.filter((x) => x !== star), ...(star ? cheers : cheers.slice(1))];
    const more = await Promise.all(rest.map((x) => ('good' in x ? line(x, true) : row({ k: x.id, minH: 44, al: 'c', p: [0, 14, 0, 0] }, tx(cheerLine(x.line), 17, L.text, { wt: 800, grow: 1 })))));
    const stars = Math.min(14, goods.length), news = star || word ? await starCard(L, { k: 'news', n: stars, lit: stars, born: star && star === goods[0] ? `n${star.id}` : undefined,
      kicker: star ? cl('cl.said', { teacher: st.teacher }) : st.teacher, title: star ? said(star) : cheerLine(word.line), line: star ? what(star) : '', who: await me('proud') }, ...more)
      : heard.length ? card(L, { k: 'news', bg: paper(L), gap: 4, p: [14, 0, 0, 16] }, row({ gap: 8, al: 'e', p: [0, 10, 0, 0] }, colN({ grow: 1, gap: 4, self: 'c', p: [0, 0, 12, 0] }, cap(L, cl('cl.said', { teacher: st.teacher })), tx(said(heard[0]), 22, L.text, { wt: 900 }), tx(what(heard[0]), 16, O, { wt: 800 })), await me('calm')), ...more.slice(1)) : null;
    const old = st.heard.filter((x) => !fresh.has(x.id)).slice(0, 12);
    const past = old.length ? card(L, { k: 'past', gap: 2, p: [14, 0, 10, 14] }, cap(L, cl('cl.past')), ...await Promise.all(old.map((h) => line(h, true)))) : null;
    const own = await myRecs(tp, L, innerWidth - 68), recs = own.length ? card(L, { k: 'recs', gap: 2, p: [14, 12, 12, 16] }, cap(L, cl('cl.myRecs')), ...own, tx(cl('cl.recGone'), 14, L.muted, { wt: 600, p: [6, 0, 0, 0] })) : null;
    const por = [...st.portions].sort((a, b) => (a.kind === 'new' ? 0 : 1) - (b.kind === 'new' ? 0 : 1));
    // The green button is on the first portion the teacher does not know is ready.
    const next = Math.max(0, por.findIndex((p) => !p.ready));
    return { top, before: mine.step, body: colN({ p: [14, 16, 60, 16], gap: 16 }, heard.length || cheers.length ? mine.wait(tp, fig) : null, news,
      ...(por.length ? await Promise.all(por.map(async (p, i) => portionCard(tp, L, p, { k: p.id, quiet: i !== next, who: await me() }))) : [colN({ k: 'none', gap: 14, al: 'c', p: [20, 12, 12, 12] }, stands ? null : await person(fig, 'curious', 170), tx(cl('cl.noPortionS', { teacher: st.teacher }), 18, L.text, { wt: 800, ta: 'c' }), btn(L, t('tab.read'), tp.on(() => nav(lastRead())), 'go', { w: 220 }), await noticeOffer(tp, L, cl('cl.nt.tellPor'), () => scr.paint()))]),
      st.share ? null : row({ jc: 'c' }, pill(cl('cl.shareOff'), L.muted, L)), recs, past) };
  };

  const scr = surface('class-study', root, build, ['theme-changed', 'class-changed', 'class-play']);
  function load() {
    const had = err;
    err = '';
    if (account()) void refreshClass().catch((e) => { if (classKept() === undefined) err = cl(classErrorKey(e) as ClassKey); }).then(() => { if (err !== had) scr.paint(); setTimeout(seen, 1800); });
  }
  let cheered = false;
  function seen() {
    const st = classKept()?.study;
    if (!st || !root.isConnected || document.hidden) return;
    const ids = [...st.heard, ...st.cheers].filter((x) => !x.seen).map((x) => x.id), good = st.cheers.some((x) => !x.seen) || st.heard.some((x) => !x.seen && x.good);
    if (ids.length && !cheered) { cheered = true; mine.wake((a) => (good ? a.happy() : a.encourage())); }
    if (ids.length) { ids.forEach((i) => fresh.add(i)); studySeen(ids); }
  }
  void loadSurahs().then((y) => { if (y) scr.paint(); });
  void loadWaiting();
  let was = account()?.id ?? null;
  const stop = onAccount((a) => { if ((a?.id ?? null) === was) return; was = a?.id ?? null; scr.paint(); load(); });
  load();
  return () => { stop(); stopPlay(); scr.gone(); };
}

/** The class from the student's side: what the teacher sees, sharing, reporting, leaving. */
function openMine() {
  const sh = nativeSheet(async (tp, L, close) => {
    const st = classKept()?.study;
    if (!st) return colN({ h: 40 });
    const on = st.share, red = L.dark ? '#ffff6b6b' : '#ffc8322f';
    return colN({ gap: 12, p: [6, 20, 24, 20] }, tx(st.name, 21, L.text, { wt: 900, ta: 'c' }), await sees(L, cl('cl.sees'), !on),
      switchRow(L, on, cl('cl.share'), '', tp.on(() => { haptic(8); studyShare(!on); sh.update(); })),
      await noticeRow(tp, L, 'study', () => sh.update()),
      row({ jc: 'b', gap: 12 }, link(L, cl('cl.report'), tp.on(() => { close(); pickLine(cl('cl.report'), cl('cl.reportSub'), [cl('cl.rp.name'), cl('cl.rp.person'), cl('cl.rp.other')], (i) => {
        void classReport((['name', 'person', 'other'] as const)[i]).then(() => toast(cl('cl.reported'), { brief: true })).catch(failed); }); })),
      link(L, cl('cl.leave'), tp.on(() => { close(); void ask(cl('cl.leaveAsk', { name: st.name }), cl('cl.leaveSub'), cl('cl.leave')).then((y) => { if (y) void classLeave().then(() => { tidyRecs(true); nav('#/goals'); }).catch(failed); }); }), red)));
  });
}
