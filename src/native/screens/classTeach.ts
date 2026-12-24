// Monaya Class, the teacher's side (docs/class.md): #/class (my class, or make one) and #/class/{who} (one student), drawn by
// the phone's kit from src/together/cls.ts. Made for a lesson: it opens on who needs the teacher first, a recitation is
// marked with one tap, the next portion is ready, and everything works with no internet.
import { colN, row, type N } from '../nativeUi';
import { nativeSheet } from '../kit';
import { SEP, alpha, bar, card, chip, iconArt, img, mix, signInHero, surface, tx, type Built, type Look, type Taps } from './base';
import { overlay } from './overlay';
import { ask, ayahsOf, btn, cap, dayFull, dayWord, dueWord, editRange, green, head, letterDisc, link, loadSurahs, nameOf, orange, pickLine, pill, red, shapes, shareText, today, weekDots, what, type RangeEdit } from './classParts';
import { account, onAccount } from '../../cloud/auth';
import { cl, type ClassKey } from '../../i18n/classroom';
import { dir, t } from '../../i18n';
import { AGAIN_LINES, CHEER_LINES, GOOD_LINES, act, classClose, classCreate, classErrorKey, classHistory, classInvite, classKept, classLink, classLinkUrl, classRename, classReopen, curClass, flush, loadLens, newId, newKept, openClasses, refreshClass, refreshRoster, roster, setCurClass, undoHeard, waiting, wordsOf } from '../../together/cls';
import { playerRow, lengthText } from './classRecs';
import { recAudio, stopPlay } from '../../together/clsRec';
import { FREE_SEATS, dayNum, heardToday, holds, localKey, need, nextDue, nextNew, openedToday, planNow, reviews, sorted, type ClassInfo, type ClassKind, type ClassRec, type Hearing, type Person, type Portion, type Roster } from '../../data/classPlan';
import { myFigureCode } from '../../ui/actor';
import { haptic, toast } from '../../ui/dom';
import { isIOS } from '../../native';

const nav = (h: string) => { location.hash = h; };
const LINE_WORDS = 8.6; // a line of the Madinah mushaf, in words
const linesOf = (s: number, a: number, b: number) => { let n = 0; for (let i = a; i <= b; i++) n += wordsOf(s, i); return Math.max(1, Math.round(n / LINE_WORDS)); };
const lineText = (h: { good: boolean; line: number | null }) => (h.line === null ? '' : cl(`${h.good ? 'cl.g' : 'cl.a'}${Math.min(h.line, (h.good ? GOOD_LINES : AGAIN_LINES) - 1)}` as ClassKey));
const dayOf = (iso: string) => dayNum(localKey(Date.parse(iso)));
const openPlan = () => void import('./classBuy').then((m) => m.openPlan());
const failed = (e: unknown) => toast(cl(classErrorKey(e) as ClassKey));

// ---------------------------------------------------------------- marks

/** What a teacher heard, marked. */
function mark(c: ClassInfo, p: Person, r: { kind: ClassKind; s: number; a: number; b: number }, good: boolean, por: Portion | null, rec: number | null = null) {
  haptic(good ? 14 : 8);
  open.id = newId();
  act(c.id, { t: 'heard', id: open.id, who: p.who, kind: r.kind, s: r.s, a: r.a, b: r.b, good, line: null, rec, por: por?.id ?? null, at: Date.now() });
}
/** The hearing whose lines and undo are open (the last one marked). */
const open = { id: '' };
const setPortion = (c: ClassInfo, p: Person, r: RangeEdit, id = newId()) => act(c.id, { t: 'portion', id, who: p.who, kind: r.kind, s: r.s, a: r.a, b: r.b, due: r.due, at: Date.now() });

/** The next portion offered: after the last one, as much as this student has been taking, due at the next lesson. */
function offer(p: Person, kind: ClassKind): RangeEdit | null {
  if (kind === 'review') { const v = reviews(p, wordsOf)[0]; return v ? { kind, s: v.s, a: v.a, b: v.b, due: nextDue(p) } : null; }
  const n = nextNew(p, ayahsOf, wordsOf);
  return n && { kind, ...n, due: nextDue(p) };
}
function openSet(c: ClassInfo, p: Person, was?: Portion) {
  const start: RangeEdit = was ? { kind: was.kind, s: was.s, a: was.a, b: was.b, due: was.due } : offer(p, 'new') ?? { kind: 'new', s: 114, a: 1, b: 6, due: nextDue(p) };
  editRange({ title: cl('cl.setTitle'), sub: p.name, start, due: true, lines: linesOf, other: (k) => { const o = p.portions.find((x) => x.kind === k); return o ? { ...o } : offer(p, k); },
    acts: [{ label: cl('cl.set'), k: 'go', go: (r) => setPortion(c, p, r, was && was.kind === r.kind ? was.id : p.portions.find((x) => x.kind === r.kind)?.id ?? newId()) }] });
}
function openHear(c: ClassInfo, p: Person, start: RangeEdit, por: Portion | null) {
  editRange({ title: cl('cl.hearOther'), sub: p.name, start, due: false, lines: linesOf, other: (k) => offer(p, k),
    acts: [{ label: cl('cl.again'), k: 'again', go: (r) => mark(c, p, r, false, por) }, { label: cl('cl.good'), k: 'go', go: (r) => mark(c, p, r, true, por) }] });
}

// ---------------------------------------------------------------- the parents' message

function parentText(c: ClassInfo, p: Person): string {
  const last = p.heard[0] ? dayOf(p.heard[0].at) : today();
  const rows = p.heard.filter((h) => dayOf(h.at) === last).reverse().map((h) => `${h.good ? '✓' : '↻'} ${what(h)}: ${cl(h.good ? 'cl.mGood' : 'cl.mAgain')}${h.line === null ? '' : `. ${lineText(h)}`}`);
  const next = p.portions.map((x) => cl(x.kind === 'new' ? 'cl.pNext' : 'cl.pReview', { what: what(x) + (x.due ? `${SEP()}${dueWord(x.due)}` : '') }));
  const rev = p.portions.some((x) => x.kind === 'review') ? [] : reviews(p, wordsOf).slice(0, 2).map((v) => what(v));
  return [cl('cl.pToday', { name: p.name, day: dayFull(last) }), ...(rows.length ? rows : [cl('cl.pNone')]), '', ...next, ...(rev.length ? [cl('cl.pReview', { what: rev.join(SEP()) })] : []), '', cl('cl.pFrom', { teacher: c.by, class: c.name })]
    .join('\n').replace(/\n{3,}/g, '\n\n');
}

// ---------------------------------------------------------------- pages over the class

function openInvite(cid: string) {
  const c0 = openClasses().find((x) => x.id === cid);
  if (!c0) return;
  if (dayOf(c0.code_until) <= today()) void classInvite(cid).then(() => sh.update()).catch(() => {});
  const sh = nativeSheet(async (tp, L, close) => {
    const c = openClasses().find((x) => x.id === cid) ?? c0, sk = await iconArt('share', 20, L.ink);
    return colN({ gap: 12, p: [6, 20, 26, 20] },
      tx(c.name, 21, L.text, { wt: 900, ta: 'c' }),
      colN({ r: 20, p: [16, 14, 16, 14], gap: 4, al: 'c', bg: mix(green(L), L.card, L.dark ? 0.12 : 0.08), bd: [2, mix(green(L), L.card, 0.4)], edge: [4, mix(green(L), L.card, 0.4)] },
        cap(L, cl('cl.code')), { ...tx(`${c.code.slice(0, 3)} ${c.code.slice(3)}`, 44, L.text, { wt: 900, ls: 3, ta: 'c' }), rtl: false },
        tx(cl('cl.codeUntil', { day: dayWord(dayOf(c.code_until)) }), 14, L.muted, { wt: 700, ta: 'c' })),
      tx(cl('cl.codeSub'), 15, L.muted, { wt: 500, ta: 'c' }),
      btn(L, cl('cl.sendLink'), tp.on(() => { haptic(10); void shareText(cl('cl.linkText', { name: c.name, code: c.code, link: classLinkUrl(c) })); }), 'go', {}, img(sk, 20)),
      row({ jc: 'c' }, link(L, cl('cl.newCode'), tp.on(() => { close(); void ask(cl('cl.newCode'), cl('cl.newCodeSub'), cl('cl.newCode'), false).then((y) => { if (y) void classInvite(cid, true).then(() => openInvite(cid)).catch(failed); }); }))));
  });
}

function openAdd(cid: string) {
  let name = '', send = true, note = '', full = false, at = -1e9;
  const added: string[] = [];
  const add = (raw: string) => {
    const r = roster(cid);
    if (!r) return;
    note = ''; full = false;
    let seats = r.plan.seats - r.plan.used;
    for (const one of raw.split(/[,،\n]+/).map((x) => x.replace(/\s+/g, ' ').trim().slice(0, 24)).filter(Boolean)) {
      // The same name again right after it was added is the keyboard sending it twice, not a second student.
      if (added.includes(one) && performance.now() - at < 1500) continue;
      if (roster(cid)!.people.some((p) => p.name.toLowerCase() === one.toLowerCase())) { note = cl('cl.sameName', { name: one }); name = one; send = true; return; }
      if (seats-- <= 0) { note = cl('cl.full', { n: r.plan.seats }); full = r.plan.selling; return; }
      act(cid, { t: 'kept', who: newKept(), name: one, at: Date.now() });
      added.unshift(one); at = performance.now();
    }
    name = ''; send = true; haptic(10);
  };
  const pg = overlay('class-add', async (tp, L, close) => {
    const [plus, ck] = await Promise.all([iconArt('plus', 22, L.ink), iconArt('check', 18, green(L))]);
    const s = send; send = false;
    return { top: await head(tp, L, cl('cl.addTitle'), '', () => close()),
      body: colN({ p: [16, 16, 130, 16], gap: 14 },
        row({ gap: 8, al: 'c' }, colN({ id: 'f:name', grow: 1, h: 52, r: 14, bg: L.card, bd: [1.5, L.outline] }),
          colN({ w: 52, h: 52, r: 14, fit: true, al: 'c', jc: 'c', bg: L.accent, edge: [4, mix(L.accent, '#ff000000', 0.72)], label: cl('cl.addKept'), tap: tp.on(() => { add(name); pg.paint(); }) }, img(plus, 22))),
        note ? tx(note, 15, orange(L), { wt: 700 }) : tx(cl('cl.addHint'), 14, L.muted, { wt: 600 }),
        full ? btn(L, cl('cl.pl.see'), tp.on(() => { haptic(8); openPlan(); }), 'grey') : null,
        added.length ? card(L, { gap: 0, p: [6, 14, 6, 14] }, ...added.map((n, i) => row({ k: `${n}${added.length - i}`, h: 46, gap: 10, al: 'c', anim: i ? undefined : 'pop' }, letterDisc(n, n, 30), tx(n, 17, L.text, { wt: 800, grow: 1, ln: 1 }), img(ck, 18)))) : null,
        tx(cl('cl.addNote'), 14, L.muted, { wt: 500 })),
      dock: colN({ p: [10, 16, 16, 16], bg: L.bg }, btn(L, cl('cl.done'), tp.on(() => { if (name.trim()) add(name); if (note) { pg.paint(); return; } haptic(8); close(); }), added.length || name.trim() ? 'go' : 'grey')),
      fields: [{ id: 'f:name', hint: cl('cl.addPh'), c: L.text, hc: L.muted, z: 18, pad: 14, enter: 'done', focus: true, rtl: dir() === 'rtl', ...(s ? { value: name } : {}) }] };
  }, { onField: (_f, v, submit) => { const was = !!name.trim(); name = v; if (submit || /[,،\n]/.test(v)) { add(v); pg.paint(); } else if (was !== !!v.trim()) pg.paint(); } });
}

/** One line of text asked on a page of its own (a name). */
function openName(title: string, value: string, done: (v: string) => void) {
  let v = value, first = true, saveNow = () => {};
  overlay('class-name', async (tp, L, close) => {
    const s = first; first = false;
    const save = () => { const x = v.replace(/\s+/g, ' ').trim().slice(0, 24); if (!x) { toast(cl('cl.e.name')); return; } haptic(10); close(() => done(x)); };
    saveNow = save;
    return { top: await head(tp, L, title, '', () => close()), body: colN({ p: [16, 16, 40, 16], gap: 14 }, colN({ id: 'f:v', h: 52, r: 14, bg: L.card, bd: [1.5, L.outline] }), btn(L, cl('cl.save'), tp.on(save))),
      fields: [{ id: 'f:v', c: L.text, hc: L.muted, z: 18, pad: 14, enter: 'done', focus: true, rtl: dir() === 'rtl', ...(s ? { value } : {}) }] };
  }, { onField: (_f, x, submit) => { v = x; if (submit) saveNow(); } });
}

function openSettings(cid: string) {
  const c0 = openClasses().find((x) => x.id === cid);
  if (!c0) return;
  let name = c0.name, by = c0.by, first = true, busy = false;
  const pg = overlay('class-set', async (tp, L, close) => {
    const c = openClasses().find((x) => x.id === cid) ?? c0, r = roster(cid), all = classKept()?.teach ?? [];
    const right = await iconArt('right', 18, L.muted), s = first; first = false;
    const dirty = name.trim() !== c.name || by.trim() !== c.by;
    const f = (id: string, label: string) => colN({ gap: 6 }, tx(label, 14, L.muted, { wt: 800 }), colN({ id, h: 50, r: 14, bg: L.card, bd: [1.5, L.outline] }));
    const door = (k: string, label: string, sub: string, go: () => void, c1 = L.text) => row({ k, minH: 52, p: [8, 2, 8, 2], gap: 10, al: 'c', tap: tp.on(() => { haptic(6); go(); }), label }, colN({ grow: 1, gap: 1 }, tx(label, 17, c1, { wt: 800 }), sub ? tx(sub, 14, L.muted, { wt: 600 }) : null), img(right, 18));
    const save = () => { if (busy) return; busy = true; pg.paint(); void classRename(cid, name, by).then(() => { toast(cl('cl.saved')); }).catch(failed).finally(() => { busy = false; pg.paint(); }); };
    const others = all.filter((x) => x.id !== cid);
    return { top: await head(tp, L, c.name, '', () => close()),
      body: colN({ p: [16, 16, 60, 16], gap: 18 },
        colN({ gap: 12 }, f('f:name', cl('cl.name')), f('f:by', cl('cl.by')), dirty ? btn(L, cl('cl.save'), tp.on(save), 'go', { op: busy ? 0.6 : 1 }) : null),
        card(L, { gap: 0, p: [4, 14, 4, 14] }, door('inv', cl('cl.invite'), cl('cl.inviteSub'), () => openInvite(cid)), door('add', cl('cl.addKept'), cl('cl.addKeptSub'), () => openAdd(cid)),
          r?.plan.selling ? door('plan', cl('cl.pl.title'), cl('cl.pl.used', { a: r.plan.used, b: r.plan.seats }), openPlan) : null),
        r?.gone.length ? colN({ gap: 8 }, cap(L, cl('cl.gone'), L.muted), card(L, { gap: 0, p: [4, 14, 4, 14] }, ...r.gone.map((g) => row({ k: g.who, minH: 52, gap: 10, al: 'c' }, letterDisc(g.who, g.name, 32, 0.6),
          tx(g.name, 17, L.text, { wt: 800, grow: 1, ln: 1 }), g.by === 'student' ? tx(cl('cl.goneLeft'), 14, L.muted, { wt: 600, fit: true }) : chip(L, cl('cl.putBack'), tp.on(() => { haptic(10); act(cid, { t: 'back', who: g.who }); })))))) : null,
        colN({ gap: 8 }, cap(L, cl('cl.classes'), L.muted), card(L, { gap: 0, p: [4, 14, 4, 14] },
          ...others.map((x) => (x.closed_at
            ? row({ k: x.id, minH: 56, gap: 10, al: 'c' }, colN({ grow: 1, gap: 1 }, tx(x.name, 17, L.muted, { wt: 800, ln: 1 }), tx(cl('cl.closed', { day: dayWord(dayOf(x.closed_at) + 30) }), 14, L.muted, { wt: 600 })),
              chip(L, cl('cl.reopen'), tp.on(() => { void classReopen(x.id).then(() => close()).catch(failed); })))
            : door(x.id, x.name, '', () => { setCurClass(x.id); close(); }))),
          openClasses().length < 3 ? door('new', cl('cl.newClass'), '', () => close(() => nav('#/class/new'))) : null)),
        tx(cl('cl.kids'), 14, L.muted, { wt: 500 }),
        row({ jc: 'c' }, link(L, cl('cl.close'), tp.on(() => { void ask(cl('cl.closeAsk', { name: c.name }), cl('cl.closeSub'), cl('cl.close')).then((y) => { if (y) void classClose(cid).then(() => close()).catch(failed); }); }), red(L)))),
      fields: [{ id: 'f:name', value: s ? name : undefined }, { id: 'f:by', value: s ? by : undefined }].map((x) => ({ ...x, c: L.text, hc: L.muted, z: 17, pad: 14, enter: 'done' as const, rtl: dir() === 'rtl' })) };
  }, { events: ['class-changed'], onField: (id, v, submit) => { const d = name.trim() !== c0.name || by.trim() !== c0.by; if (id === 'f:name') name = v.slice(0, 40); else by = v.slice(0, 40); if (submit || d !== (name.trim() !== c0.name || by.trim() !== c0.by)) pg.paint(); } });
}

/** What can be done with one student: the name, the phone they joined with, off the class. */
function openEdit(c: ClassInfo, p: Person) {
  const others = roster(c.id)?.people.filter((x) => x.joined) ?? [];
  nativeSheet((tp, L, close) => colN({ gap: 10, p: [6, 20, 26, 20] }, tx(p.name, 21, L.text, { wt: 900, ta: 'c' }),
    btn(L, cl('cl.rename'), tp.on(() => { close(); openName(cl('cl.rename'), p.name, (v) => act(c.id, { t: 'name', who: p.who, name: v })); }), 'grey'),
    !p.joined && others.length ? btn(L, cl('cl.link'), tp.on(() => { close(); pickLine(cl('cl.linkPick'), '', others.map((x) => x.name), (i) => {
      void ask(cl('cl.link'), cl('cl.linkSub', { name: others[i].name }), others[i].name, false).then((y) => { if (y) void classLink(c.id, p.who, others[i].who).then(() => { toast(cl('cl.linked', { name: others[i].name })); nav(`#/class/${others[i].who}`); }).catch(failed); });
    }); }), 'grey') : null,
    btn(L, cl('cl.drop'), tp.on(() => { close(); void ask(cl('cl.dropAsk', { name: p.name }), cl('cl.dropSub'), cl('cl.dropYes')).then((y) => { if (!y) return; act(c.id, { t: 'drop', who: p.who }); toast(cl('cl.dropped', { name: p.name })); nav('#/class'); }); }), 'again')));
}

// ---------------------------------------------------------------- #/class and #/class/{who}

let by: 'need' | 'name' | 'rec' = 'need';

export function mount(root: HTMLElement, at = ''): () => void {
  const who = /^(k[a-z0-9]{10}|[a-z0-9]{8})$/.test(at) ? at : '';
  let form = at === 'new', err = '', busy = false, adult = false, name = '', teacher = '', past: Hearing[] | null = null, more = false, first = true, early = '';
  let stop: (() => void) | null = null;

  const build = async (tp: Taps, L: Look): Promise<Built> => {
    if (!account()) return hello(tp, L);
    const st = classKept();
    if (st === undefined) return { top: await head(tp, L, cl('cl.title'), '', () => nav('#/me')), body: err ? colN({ p: [40, 20, 120, 20], gap: 16 }, tx(err, 17, L.text, { wt: 700, ta: 'c' }), btn(L, cl('cl.check'), tp.on(load), 'grey')) : shapes(L) };
    const c = curClass();
    if (form || !c) return make(tp, L, !!c);
    const r = roster(c.id);
    if (!r) return { top: await head(tp, L, c.name, '', () => nav('#/me')), body: err ? tx(err, 17, L.text, { wt: 700, ta: 'c', p: [40, 20, 20, 20] }) : shapes(L) };
    if (who) { const p = r.people.find((x) => x.who === who); if (p) return student(tp, L, c, r, p); }
    return home(tp, L, c, r);
  };

  // —— signed out, or no class yet ——
  async function hello(tp: Taps, L: Look): Promise<Built> {
    const open = () => { try { sessionStorage.setItem('classAfter', '#/class'); } catch { /* private window */ } void import('../../ui/account').then((m) => m.openAccount()); };
    return { top: await head(tp, L, cl('cl.title'), '', () => history.back()), body: colN({ p: [16, 16, 120, 16], gap: 14 },
      await signInHero(tp, L, { k: 'cl-in', title: cl('cl.introTitle'), sub: cl('cl.signInSub'), label: cl('cl.signIn'), tap: tp.on(open), code: myFigureCode(), dark: L.dark }), await points(L)) };
  }
  const points = async (L: Look): Promise<N> => {
    const ks = await Promise.all((['check', 'pen', 'user', 'share'] as const).map((i) => iconArt(i, 20, green(L))));
    return card(L, { gap: 14, p: [16, 16, 16, 16] }, ...(['cl.i1', 'cl.i2', 'cl.i3', 'cl.i4'] as const).map((k, i) => row({ gap: 12, al: 's' }, img(ks[i], 20), tx(cl(k), 16, L.text, { wt: 600, grow: 1 }))));
  };
  async function make(tp: Taps, L: Look, has: boolean): Promise<Built> {
    const ck = await iconArt('check', 18, L.ink), closed = (classKept()?.teach ?? []).filter((x) => x.closed_at), s = first;
    first = false;
    if (s && !teacher) teacher = '';
    const f = (id: string, label: string) => colN({ gap: 6 }, tx(label, 14, L.muted, { wt: 800 }), colN({ id, h: 52, r: 14, bg: L.card, bd: [1.5, L.outline] }));
    const go = () => {
      if (busy) return;
      if (!name.trim() || !teacher.trim()) { toast(cl('cl.e.name')); return; }
      if (!adult) { toast(cl('cl.adultNeed')); return; }
      haptic(12); busy = true; scr.paint();
      void classCreate(name, teacher).then((c) => { form = false; if (c) { setCurClass(c.id); void refreshRoster(c.id).catch(() => {}); } if (at === 'new') nav('#/class'); }).catch(failed).finally(() => { busy = false; scr.paint(); });
    };
    return { top: await head(tp, L, has ? cl('cl.newClass') : cl('cl.title'), '', () => (has ? nav('#/class') : history.length > 1 ? history.back() : nav('#/me'))),
      body: colN({ p: [16, 16, 60, 16], gap: 16 },
        has ? null : colN({ gap: 6, p: [2, 2, 0, 2] }, tx(cl('cl.introTitle'), 25, L.text, { wt: 900 }), tx(cl('cl.introSub'), 16, L.muted, { wt: 600 })),
        closed.length && !has ? card(L, {}, ...closed.map((x) => row({ k: x.id, gap: 10, al: 'c' }, colN({ grow: 1 }, tx(x.name, 17, L.text, { wt: 800 }), tx(cl('cl.closed', { day: dayWord(dayOf(x.closed_at!) + 30) }), 14, L.muted, { wt: 600 })),
          chip(L, cl('cl.reopen'), tp.on(() => { void classReopen(x.id).then(() => scr.paint()).catch(failed); }))))) : null,
        f('f:name', cl('cl.name')), f('f:by', cl('cl.by')),
        row({ gap: 12, al: 'c', minH: 48, tap: tp.on(() => { adult = !adult; haptic(6); scr.paint(); }), label: cl('cl.adult') },
          colN({ w: 28, h: 28, r: 8, fit: true, al: 'c', jc: 'c', bg: adult ? L.accent : L.card, bd: [2, adult ? L.accent : L.outline] }, adult ? img(ck, 18) : null), tx(cl('cl.adult'), 16, L.text, { wt: 700, grow: 1 })),
        btn(L, cl('cl.make'), tp.on(go), 'go', { op: busy ? 0.6 : 1 }),
        has ? null : await points(L),
        has || classKept()?.study ? null : row({ jc: 'c' }, link(L, cl('cl.imStudent'), tp.on(() => nav('#/class/join')), green(L)))),
      fields: [{ id: 'f:name', hint: cl('cl.namePh') }, { id: 'f:by', hint: cl('cl.byPh') }].map((x) => ({ ...x, c: L.text, hc: alpha(L.muted, 0.75), z: 18, pad: 14, enter: 'done' as const, rtl: dir() === 'rtl' })) };
  }

  // —— my class ——
  async function home(tp: Taps, L: Look, c: ClassInfo, r: Roster): Promise<Built> {
    const top = await head(tp, L, cl('cl.title'), c.name, () => nav('#/me'), { icon: 'plus', label: cl('cl.addTitle'), go: () => addSheet(c) }, { icon: 'gear', label: t('me.settings'), go: () => openSettings(c.id) });
    const live = r.people.filter((p) => !p.paused), n = live.length;
    if (!r.people.length) {
      return { top, body: colN({ p: [28, 16, 120, 16], gap: 16 }, tx(cl('cl.emptyTitle'), 25, L.text, { wt: 900 }), tx(cl('cl.emptySub'), 16, L.muted, { wt: 600 }), ...addCards(tp, L, c)) };
    }
    const now = live.filter((p) => heardToday(p)).length;
    // Between lessons the card says how the last one went, so it never shows a class "at 0" all week.
    const last = now ? today() : Math.max(-1, ...live.map((p) => (p.heard[0] ? dayOf(p.heard[0].at) : -1)));
    const did = now || last < 0 ? now : live.filter((p) => p.heard.some((h) => dayOf(h.at) === last)).length;
    const sharing = live.filter((p) => p.days !== null), opened = sharing.filter((p) => openedToday(p)).length;
    const G = green(L), recs = live.reduce((x, p) => x + p.recs.filter((q) => q.new).length, 0), wait = waiting(c.id);
    if (by === 'rec' && !recs) by = 'need';
    const list = sorted(r, by === 'name' ? 'name' : 'need', wordsOf).filter((p) => by !== 'rec' || p.recs.some((q) => q.new));
    const sumup = colN({ k: 'today', r: 20, p: [14, 16, 16, 16], gap: 8, bg: mix(G, L.card, L.dark ? 0.12 : 0.08), bd: [2, mix(G, L.card, 0.42)], edge: [4, mix(G, L.card, 0.42)] },
      cap(L, last < 0 || now ? cl('cl.today') : cl('cl.lastLesson', { day: dayWord(last) })),
      row({ gap: 8, al: 'e' }, tx(cl('cl.ofN', { a: did, b: n }), 32, L.text, { wt: 900, fit: true, lh: 38 }), tx(cl('cl.heard'), 16, L.muted, { wt: 700, grow: 1, lh: 26 })),
      bar(L, n ? did / n : 0, G, 12),
      now ? null : tx(cl('cl.start1'), 14, L.muted, { wt: 600 }),
      sharing.length ? tx(cl('cl.openedToday', { a: opened, b: sharing.length }), 14, L.muted, { wt: 600 }) : null);
    const sort = (k: typeof by, label: string) => chip(L, label, tp.on(() => { by = k; haptic(6); scr.paint(); }), by === k, { k: `by${k}` });
    const [ck, gk, rt] = await Promise.all([iconArt('check', 16, G), iconArt('check', 15, L.muted), iconArt('right', 18, L.muted)]);
    // The plan, only when it asks something of the teacher: students over it, a payment that failed, a free month in its last week.
    const pl = r.plan.selling ? planNow(r.plan) : null, over = r.plan.used - r.plan.seats, ends = pl?.trial ? dayOf(r.plan.trial_until!) : 0;
    const say = !pl ? '' : over > 0 ? cl('cl.pl.paused', { n: over }) : pl.unpaid ? cl('cl.pl.pay', { store: cl(isIOS() ? 'cl.pl.apple' : 'cl.pl.play') }) : pl.trial && r.plan.used > FREE_SEATS && ends - today() <= 7 ? cl('cl.pl.trial', { day: dayWord(ends) }) : '';
    const planLine = say ? card(L, { k: 'plan', gap: 0, p: [12, 14, 12, 16], tap: tp.on(() => { haptic(6); openPlan(); }), label: `${say} ${cl('cl.pl.see')}` },
      row({ gap: 10, al: 'c' }, colN({ grow: 1, gap: 2 }, tx(say, 15, over > 0 || pl!.unpaid ? orange(L) : L.text, { wt: 800 }), tx(cl('cl.pl.see'), 15, G, { wt: 900 })), img(rt, 18))) : null;
    return { top, body: colN({ p: [14, 0, 40, 0], gap: 14 },
      colN({ p: [0, 16, 0, 16], gap: 12 }, planLine, sumup, row({ gap: 8, wrap: true }, sort('need', cl('cl.needFirst')), sort('name', cl('cl.az')), recs ? sort('rec', cl('cl.recN', { n: recs })) : null)),
      wait ? tx(cl('cl.wait', { n: wait }), 14, L.muted, { wt: 700, p: [0, 16, 0, 16] }) : null,
      colN({ gap: 0 }, ...list.map((p) => studentRow(tp, L, p, !!now, ck, gk)))) };
  }
  function studentRow(tp: Taps, L: Look, p: Person, lesson: boolean, ck: string, gk: string): N {
    const G = green(L), nd = need(p, wordsOf), done = heardToday(p), por = p.portions.find((x) => x.kind === 'new') ?? p.portions[0];
    const hot = ['rec', 'ready', 'late', 'none', 'quiet'].includes(nd.k), why = nd.k === 'paused' ? cl('cl.r.paused') : hot || nd.k === 'review' ? cl(`cl.r.${nd.k}` as ClassKey, { n: nd.n }) : '';
    const line = por ? (p.joined && p.share && por.kind === 'new' && por.prog ? `${nameOf(por.s)} ${por.prog}/${por.b - por.a + 1}` : what(por)) : nd.k === 'none' ? '' : cl('cl.r.none');
    const lastDay = p.heard[0] ? dayOf(p.heard[0].at) : -1;
    return colN({ k: p.who }, row({ p: [11, 16, 11, 16], gap: 12, al: 'c', tap: tp.on(() => { haptic(6); nav(`#/class/${p.who}`); }), label: [p.name, line, why].filter(Boolean).join(', '), op: p.paused ? 0.5 : 1 },
      letterDisc(p.who, p.name, 48),
      colN({ grow: 1, gap: 3 },
        row({ gap: 6, al: 'c' }, hot && !done ? colN({ w: 10, h: 10, r: 5, bg: red(L), fit: true }) : null, tx(p.name, 18, L.text, { wt: 900, grow: 1, ln: 1 })),
        line ? tx(line, 15, L.muted, { wt: 700, ln: 1 }) : null,
        why && !done ? tx(why, 14, nd.k === 'rec' || nd.k === 'ready' ? G : hot ? orange(L) : L.muted, { wt: hot ? 800 : 700, ln: 1 }) : null,
        weekDots(L, p.days ?? p.hdays, 11)),
      done ? row({ gap: 4, al: 'c', fit: true }, img(ck, 16), tx(cl('cl.r.today'), 15, G, { wt: 900 }))
        : lesson || lastDay < 0 ? tx(lesson ? cl('cl.r.notYet') : '', 15, orange(L), { wt: 800, fit: true })
          : row({ gap: 4, al: 'c', fit: true }, img(gk, 15), tx(dayWord(lastDay, true), 15, L.muted, { wt: 800 }))),
    colN({ h: 1, bg: L.line }));
  }
  const addCards = (tp: Taps, L: Look, c: ClassInfo, close = () => {}) => [
    btn(L, cl('cl.addKept'), tp.on(() => { haptic(8); close(); openAdd(c.id); }), 'go', { k: 'ad' }), tx(cl('cl.addKeptSub'), 14, L.muted, { wt: 600, ta: 'c' }),
    btn(L, cl('cl.invite'), tp.on(() => { haptic(8); close(); openInvite(c.id); }), 'grey', { k: 'iv' }), tx(cl('cl.inviteSub'), 14, L.muted, { wt: 600, ta: 'c' })];
  const addSheet = (c: ClassInfo) => void nativeSheet((tp, L, close) => colN({ gap: 10, p: [6, 20, 26, 20] }, tx(cl('cl.addTitle'), 21, L.text, { wt: 900, ta: 'c' }), ...addCards(tp, L, c, close)));

  // —— one student ——
  async function student(tp: Taps, L: Look, c: ClassInfo, r: Roster, p: Person): Promise<Built> {
    const G = green(L), O = orange(L), now = today();
    const [ck, ag, sh] = await Promise.all([iconArt('check', 20, L.ink), iconArt('reset', 20, O), iconArt('share', 18, L.text)]);
    const todays = p.heard.filter((h) => dayOf(h.at) === now), older = past ?? p.heard.filter((h) => dayOf(h.at) !== now);
    const goodAgain = (go: (good: boolean) => void, small = false) => row({ gap: 10 },
      btn(L, cl('cl.again'), tp.on(() => go(false)), 'again', { grow: 1, k: 'ag', ...(small ? { minH: 44, p: [8, 12, 8, 12] } : {}) }, img(ag, 20)),
      btn(L, cl('cl.good'), tp.on(() => go(true)), 'go', { grow: 1, k: 'gd', ...(small ? { minH: 44, p: [8, 12, 8, 12] } : {}) }, img(ck, 20)));

    const heardCard = todays.length ? card(L, { k: 'heard', gap: 4, p: [12, 14, 10, 14] }, cap(L, cl('cl.heardCap')), ...todays.map((h) => {
      const on = open.id === h.id, n = h.good ? GOOD_LINES : AGAIN_LINES;
      return colN({ k: h.id, gap: 8 },
        row({ minH: 46, gap: 10, al: 'c', tap: tp.on(() => { open.id = on ? '' : h.id; haptic(6); scr.paint(); }), label: what(h) },
          colN({ w: 26, h: 26, r: 13, fit: true, al: 'c', jc: 'c', bg: h.good ? L.accent : mix(O, L.card, 0.22), anim: on ? 'pop' : undefined }, img(h.good ? ck : ag, 16)),
          colN({ grow: 1 }, tx(what(h), 17, L.text, { wt: 800, ln: 1 }), h.line === null && !on ? null : h.line === null ? null : tx(lineText(h), 14, L.muted, { wt: 600, ln: 1 })),
          on ? chip(L, cl('cl.undo'), tp.on(() => { haptic(8); undoHeard(c.id, h.id); open.id = ''; })) : tx(cl(h.good ? 'cl.mGood' : 'cl.mAgain'), 15, h.good ? G : O, { wt: 900, fit: true })),
        on ? colN({ gap: 8, p: [0, 0, 8, 0] }, tx(cl(h.good ? 'cl.sayGood' : 'cl.sayAgain', { name: p.name }), 14, L.muted, { wt: 700 }),
          row({ gap: 8, wrap: true }, ...Array.from({ length: n }, (_, i) => chip(L, cl(`${h.good ? 'cl.g' : 'cl.a'}${i}` as ClassKey), tp.on(() => { haptic(8); act(c.id, { t: 'line', id: h.id, line: h.line === i ? null : i }); if (h.line !== i) { open.id = ''; scr.paint(); } }), h.line === i, { k: `ln${i}` })))) : null);
    })) : null;

    // A recording sent to the teacher: played and marked where the portion stands; one of another portion has its own card.
    const isNew = (q: ClassRec) => q.new, forPor = (x: Portion) => p.recs.filter((q) => isNew(q) && q.por === x.id);
    const play = async (q: ClassRec) => playerRow(tp, L, { id: q.id, secs: q.secs, name: what(q), get: () => recAudio(q) }, [dayOf(q.at) === now ? cl('cl.today') : dayWord(dayOf(q.at)), lengthText(q.secs)].join(SEP()), innerWidth - 68);
    const players = new Map(await Promise.all(p.recs.filter(isNew).map(async (q) => [q.id, await play(q)] as const)));
    const strays = p.recs.filter((q) => isNew(q) && !p.portions.some((x) => x.id === q.por)).map((q) => card(L, { k: `rec${q.id}`, gap: 12, p: [14, 16, 16, 16] }, cap(L, cl('cl.newRec')), tx(what(q), 24, L.text, { wt: 900 }), players.get(q.id)!,
      goodAgain((good) => { stopPlay(); mark(c, p, { kind: 'review', s: q.s, a: q.a, b: q.b }, good, null, q.id); })));
    const heardRecs = p.recs.filter((q) => !q.new).slice(0, 3);
    const recsCard = heardRecs.length ? card(L, { k: 'recs', gap: 12, p: [14, 16, 14, 16] }, cap(L, cl('cl.recs')), ...(await Promise.all(heardRecs.map(async (q) => colN({ k: `o${q.id}`, gap: 8 }, tx(what(q), 17, L.text, { wt: 800, ln: 1 }), await play(q))))), tx(cl('cl.recGone'), 14, L.muted, { wt: 600 })) : null;

    const portion = (x: Portion) => {
      const [rec] = forPor(x);
      // Set just now for another day: no Good or Again right under the thumb that set it.
      const later = !rec && x.due !== null && dayNum(x.due) > now && dayOf(x.at) === now && !x.ready && early !== x.id;
      const late = x.due !== null && dayNum(x.due) < now, again = todays.find((h) => h.por === x.id), len = x.b - x.a + 1;
      return card(L, { k: x.kind, gap: 10, p: [14, 16, 16, 16] },
        row({ gap: 8, al: 'c' }, tx([cl(x.kind === 'new' ? 'cl.capNew' : 'cl.capReview'), x.due ? dueWord(x.due) : ''].filter(Boolean).join(SEP()), 14, late ? O : G, { wt: 900, grow: 1, ln: 2 }), link(L, cl('cl.nextChange'), tp.on(() => { haptic(6); openSet(c, p, x); }))),
        tx(what(x), 24, L.text, { wt: 900 }),
        rec ? pill(cl('cl.newRec'), G, L) : x.ready ? pill(cl('cl.r.ready'), G, L) : null,
        ...forPor(x).map((q) => players.get(q.id)!),
        p.joined && p.share && x.kind === 'new' ? colN({ gap: 6 }, bar(L, x.prog / len, G, 10), tx(cl('cl.learned', { a: x.prog, b: len }), 14, L.muted, { wt: 700 })) : null,
        ...(later && !again ? [row({ jc: 'c' }, link(L, cl('cl.hearNow'), tp.on(() => { haptic(6); early = x.id; scr.paint(); })))] : [
        again ? tx(cl('cl.hearAgain'), 14, L.muted, { wt: 700 }) : null,
        goodAgain((good) => { stopPlay(); mark(c, p, x, good, x, rec?.id ?? null); }, !!again && !rec),
        row({ jc: 'c' }, link(L, cl('cl.part'), tp.on(() => { haptic(6); openHear(c, p, { kind: x.kind, s: x.s, a: x.a, b: Math.max(x.a, Math.round((x.a + x.b) / 2)), due: null }, x); })))]));
    };
    const off = p.portions.some((x) => x.kind === 'new') ? null : offer(p, 'new');
    const offerCard = p.portions.some((x) => x.kind === 'new') ? null : off ? card(L, { k: 'next', gap: 10, p: [14, 16, 16, 16] }, cap(L, cl('cl.next')), tx(what(off), 24, L.text, { wt: 900 }),
      tx([off.due ? dueWord(off.due) : '', linesOf(off.s, off.a, off.b) <= 1 ? cl('cl.words1') : cl('cl.words', { n: linesOf(off.s, off.a, off.b) })].filter(Boolean).join(SEP()), 14, L.muted, { wt: 700 }),
      row({ gap: 10 }, btn(L, cl('cl.nextChange'), tp.on(() => { haptic(6); openSet(c, p); }), 'grey', { grow: 1 }), btn(L, cl('cl.nextSet'), tp.on(() => { haptic(12); setPortion(c, p, off); }), 'go', { grow: 1 })))
      : card(L, { k: 'none', gap: 12, p: [14, 16, 16, 16] }, tx(cl('cl.noPortion'), 20, L.text, { wt: 900 }), btn(L, cl('cl.set'), tp.on(() => { haptic(8); openSet(c, p); })));

    const rv = reviews(p, wordsOf), show = more ? rv : rv.slice(0, 3);
    const reviewCard = rv.length ? card(L, { k: 'rv', gap: 4, p: [14, 14, 10, 16] }, cap(L, cl('cl.dueReviews')), ...show.map((v) => row({ k: `${v.s}:${v.a}`, minH: 56, gap: 8, al: 'c' },
      colN({ grow: 1, gap: 1 }, tx(what(v), 17, L.text, { wt: 800, ln: 1 }), tx(v.weak ? cl('cl.weak') : cl('cl.lastGood', { day: dayWord(v.last) }), 14, v.weak ? O : L.muted, { wt: 700, ln: 1 })),
      ...[false, true].map((good) => colN({ k: String(good), w: 46, h: 44, r: 14, fit: true, al: 'c', jc: 'c', bg: good ? L.accent : mix(O, L.card, L.dark ? 0.2 : 0.12), edge: [3, good ? mix(L.accent, '#ff000000', 0.72) : mix(O, L.card, 0.55)], label: `${what(v)}, ${cl(good ? 'cl.good' : 'cl.again')}`, tap: tp.on(() => { mark(c, p, { kind: 'review', ...v }, good, null); toast(`${what(v)}: ${cl(good ? 'cl.mGood' : 'cl.mAgain')}`); }) }, img(good ? ck : ag, 20))))),
    rv.length > show.length ? row({ jc: 'c' }, link(L, cl('cl.moreReviews', { n: rv.length - show.length }), tp.on(() => { more = true; haptic(6); scr.paint(); }))) : null) : null;

    const h = holds(p, ayahsOf), app = p.note?.kept?.length ?? 0;
    // Juz 'Amma held whole is said as one; a long list is cut to what fits a glance.
    const amma = h.full.filter((s) => s >= 78).length === 37, one = (s: string) => s.replace(/ /g, '\u00a0');
    const all = [...h.part.map((x) => one(what(x))), ...(amma ? [one(cl('cl.juzAmma'))] : []), ...h.full.filter((s) => !amma || s < 78).map((s) => one(nameOf(s)))];
    const names = all.length > 16 ? [...all.slice(0, 15), one(cl('cl.moreReviews', { n: all.length - 15 }))] : all;
    const weekCard = card(L, { k: 'wk', gap: 10, p: [14, 16, 14, 16] }, row({ al: 'c', gap: 8 }, { ...cap(L, cl('cl.week')), grow: 1 }, tx(cl(p.days === null ? 'cl.weekKept' : 'cl.weekJoined'), 13, L.muted, { wt: 700, fit: true })), weekDots(L, p.days ?? p.hdays, 26, true),
      p.joined && !p.share ? tx(cl('cl.noShare', { name: p.name }), 14, L.muted, { wt: 600 }) : null);
    const heldCard = card(L, { k: 'hd', gap: 8, p: [14, 16, 14, 16] }, row({ al: 'c', gap: 8 }, { ...cap(L, cl('cl.held')), grow: 1 }, h.full.length ? tx(cl('cl.heldN', { n: h.full.length }), 14, L.muted, { wt: 800, fit: true }) : null),
      names.length ? tx(names.join(SEP()), 16, L.text, { wt: 700 }) : tx(cl('cl.heldNone'), 15, L.muted, { wt: 600 }), app ? tx(cl('cl.heldApp', { n: app }), 14, L.muted, { wt: 700 }) : null);
    const pastCard = older.length ? card(L, { k: 'ps', gap: 2, p: [14, 16, 10, 16] }, cap(L, cl('cl.past')), ...older.slice(0, past ? 60 : 5).map((x) => row({ k: x.id, minH: 44, gap: 10, al: 'c' },
      colN({ grow: 1 }, tx(what(x), 16, L.text, { wt: 700, ln: 1 }), tx([dayWord(dayOf(x.at)), lineText(x)].filter(Boolean).join(SEP()), 13, L.muted, { wt: 600, ln: 2 })), tx(cl(x.good ? 'cl.mGood' : 'cl.mAgain'), 14, x.good ? G : O, { wt: 800, fit: true }))),
    !past && (older.length > 5 || p.heard.length >= 8) ? row({ jc: 'c' }, link(L, cl('cl.more'), tp.on(() => { void classHistory(c.id, p.who).then((l) => { past = l.filter((x) => dayOf(x.at) !== now); scr.paint(); }).catch(failed); }))) : null) : null;

    const next = sorted(r, 'need', wordsOf).find((x) => x.who !== p.who && !x.paused && !heardToday(x));
    return { top: await head(tp, L, p.name, c.name, () => nav('#/class'), { icon: 'pen', label: cl('cl.rename'), go: () => openEdit(c, p) }),
      body: colN({ p: [14, 16, 30, 16], gap: 12 },
        p.paused ? card(L, { k: 'pz', gap: 10, p: [14, 16, 16, 16] }, tx(cl('cl.w.paused', { name: p.name, n: r.plan.seats }), 16, O, { wt: 800 }), r.plan.selling ? btn(L, cl('cl.pl.see'), tp.on(() => { haptic(8); openPlan(); }), 'grey') : null) : null,
        // Paused: nothing to mark (the server would refuse it), everything kept stays to read.
        ...(p.paused ? [heardCard] : [heardCard, ...strays, ...p.portions.map(portion), offerCard, reviewCard]),
        p.paused ? null : btn(L, cl('cl.hearOther'), tp.on(() => { haptic(6); const l = p.last?.[0]; openHear(c, p, { kind: 'review', s: l?.s ?? 114, a: l?.a ?? 1, b: l?.b ?? 6, due: null }, null); }), 'grey', { k: 'ho' }),
        recsCard, weekCard, heldCard, pastCard,
        p.heard.length ? btn(L, cl('cl.parent'), tp.on(() => { haptic(8); void shareText(parentText(c, p)); }), 'grey', { k: 'pa' }, img(sh, 18)) : null,
        p.joined ? btn(L, cl('cl.cheer'), tp.on(() => { haptic(6); pickLine(cl('cl.cheerTitle', { name: p.name }), '', Array.from({ length: CHEER_LINES }, (_, i) => cl(`cl.ch${i}` as ClassKey)), (i) => { act(c.id, { t: 'cheer', id: newId(), who: p.who, line: i, at: Date.now() }); toast(cl('cl.cheered', { name: p.name })); }); }), 'grey', { k: 'ch' }) : null),
      dock: colN({ p: [10, 16, 14, 16], bg: L.bg }, next ? btn(L, cl('cl.nextStudent', { name: next.name }), tp.on(() => { haptic(8); history.replaceState(history.state, '', `#/class/${next.who}`); dispatchEvent(new HashChangeEvent('hashchange')); }), todays.length ? 'go' : 'grey') : btn(L, cl('cl.done'), tp.on(() => { haptic(8); nav('#/class'); }), todays.length ? 'go' : 'grey')) };
  }

  const scr = surface(who ? `class-${who}` : 'class', root, build, ['theme-changed', 'class-changed', 'class-play'], (f, v) => { if (f === 'f:name') name = v.slice(0, 40); else if (f === 'f:by') teacher = v.slice(0, 40); });
  function load() {
    err = '';
    if (!account()) return;
    void (async () => {
      try { await refreshClass(); const c = curClass(); if (c) await refreshRoster(c.id); } catch (e) { if (classKept() === undefined || (curClass() && !roster(curClass()!.id))) err = cl(classErrorKey(e) as ClassKey); }
      scr.paint();
    })();
  }
  void loadSurahs().then(() => scr.paint());
  void loadLens().then(() => scr.paint()).catch(() => {});
  let was = account()?.id ?? null;
  stop = onAccount((a) => { if ((a?.id ?? null) === was) return; was = a?.id ?? null; scr.paint(); load(); });
  load();
  return () => { stop?.(); stopPlay(); scr.gone(); void flush(); };
}
