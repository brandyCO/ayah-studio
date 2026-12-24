// Monaya Class, the teacher's side (docs/class.md): #/class (my class, or make one) and #/class/{who} (one student), drawn by
// the phone's kit from src/together/cls.ts. Made for a lesson: it opens on who needs the teacher first, a recitation is
// marked with one tap, the next portion is ready, and everything works with no internet.
import { colN, row, type N } from '../nativeUi';
import { nativeSheet } from '../kit';
import { SEP, alpha, card, chip, iconArt, img, mix, signInHero, surface, tx, type Built, type Look, type Taps } from './base';
import { overlay } from './overlay';
import { GO, ask, ayahsOf, btn, cap, dayFull, dayWord, dueWord, editRange, green, head, letterDisc, link, loadSurahs, nameOf, noticeOffer, noticeRow, onward, orange, pickLine, pill, red, shapes, shareText, today, what, type RangeEdit } from './classParts';
import { BODIES, Living, WHITE, classSky, coin, face, faceOf, figOf, foot, hue, markCoin, meet, newLook, paper, portionCard, sky, skyTop, stand, starCard, wayOf, weekStars } from './classLook';
import { account, onAccount } from '../../cloud/auth';
import { cl, type ClassKey } from '../../i18n/classroom';
import { dir, t } from '../../i18n';
import { AGAIN_LINES, CHEER_LINES, GOOD_LINES, act, classClose, classCreate, classErrorKey, classHistory, classInvite, classKept, classLink, classLinkUrl, classRename, classReopen, curClass, flush, loadLens, newId, newKept, openClasses, refreshClass, refreshRoster, roster, setCurClass, undoHeard, waiting, wordsOf } from '../../together/cls';
import { playerRow, lengthText } from './classRecs';
import { recAudio, stopPlay } from '../../together/clsRec';
import { FREE_SEATS, dayNum, heardToday, holds, localKey, need, nextDue, nextNew, openedToday, planNow, reviews, sorted, type ClassInfo, type ClassKind, type ClassRec, type Hearing, type Person, type Portion, type Roster } from '../../data/classPlan';
import { myFigureCode } from '../../ui/actor';
import type { Attitude } from '../../ui/attitudes';
import { haptic, toast } from '../../ui/dom';
import { isIOS } from '../../native';
import { whenQuiet } from '../../quiet';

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
  if (good && !heardToday(p)) bornNow.add(open.id);
  act(c.id, { t: 'heard', id: open.id, who: p.who, kind: r.kind, s: r.s, a: r.a, b: r.b, good, line: null, rec, por: por?.id ?? null, at: Date.now() });
}
/** The hearing whose lines and undo are open (the last one marked). */
const open = { id: '' };
/** Goods that lit a star while the app has been open: it comes alive once. */
const bornNow = new Set<string>();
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
/** One portion for the whole class, or for the few picked: those with none yet are picked to begin with. */
function openGive(c: ClassInfo, r: Roster) {
  const all = sorted(r, 'name', wordsOf).filter((p) => !p.paused), none = all.filter((p) => !p.portions.some((x) => x.kind === 'new'));
  if (!all.length) return;
  const on = new Set(none.map((p) => p.who)), like = none.find((p) => offer(p, 'new')) ?? all.find((p) => offer(p, 'new'));
  const start: RangeEdit = (like && offer(like, 'new')) ?? { kind: 'new', s: 114, a: 1, b: 6, due: nextDue(all[0]) };
  editRange({ title: cl('cl.give'), sub: c.name, start, due: true, lines: linesOf,
    who: { all: [...none, ...all.filter((p) => !none.includes(p))].map((p) => ({ who: p.who, name: p.name, fig: figOf(p) })), on, say: (k) => { const n = all.filter((p) => on.has(p.who) && p.portions.some((x) => x.kind === k)).length; return n ? cl('cl.giveHas', { n }) : ''; } },
    acts: [{ label: cl('cl.give'), k: 'go', go: (e) => {
      const at = Date.now();
      act(c.id, ...all.filter((p) => on.has(p.who)).map((p) => ({ t: 'portion' as const, id: p.portions.find((x) => x.kind === e.kind)?.id ?? newId(), who: p.who, kind: e.kind, s: e.s, a: e.a, b: e.b, due: e.due, at })));
      toast(cl('cl.gaveN', { n: on.size, what: what(e) }), { brief: true });
    } }] });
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
    const c = openClasses().find((x) => x.id === cid) ?? c0, sk = await iconArt('share', 20, '#ffffffff');
    return colN({ gap: 12, p: [6, 20, 26, 20] },
      tx(c.name, 21, L.text, { wt: 900, ta: 'c' }),
      colN({ r: 20, p: [16, 14, 16, 14], gap: 4, al: 'c', bg: '#ff2c3880', edge: [5, '#ff171e4c'] },
        cap(L, cl('cl.code'), '#ffffe08a'), { ...tx(`${c.code.slice(0, 3)} ${c.code.slice(3)}`, 44, WHITE, { wt: 900, ls: 3, ta: 'c' }), rtl: false },
        tx(cl('cl.codeUntil', { day: dayWord(dayOf(c.code_until)) }), 14, alpha(WHITE, 0.88), { wt: 700, ta: 'c' })),
      tx(cl('cl.codeSub'), 15, L.muted, { wt: 500, ta: 'c' }),
      btn(L, cl('cl.sendLink'), tp.on(() => { haptic(10); void shareText(cl('cl.linkText', { name: c.name, code: c.code, link: classLinkUrl(c) })); }), 'go', {}, img(sk, 20)),
      row({ jc: 'c' }, link(L, cl('cl.newCode'), tp.on(() => { close(); void ask(cl('cl.newCode'), cl('cl.newCodeSub'), cl('cl.newCode'), false).then((y) => { if (y) void classInvite(cid, true).then(() => openInvite(cid)).catch(failed); }); }))));
  });
}

/** The kind of character given to the next name added (null: none picked yet, a letter is shown). */
let kind: number | null = null;
const KINDS: Record<number, ClassKey> = { 0: 'cl.man', 1: 'cl.woman', 2: 'cl.boy', 3: 'cl.girl' };
/** How the four stand, and the looks to choose from: each differently, all with their face well in sight. */
const WAYS: Record<number, Attitude> = { 0: 'kind', 1: 'thankful', 2: 'cheerful', 3: 'curious' }, LOOKS: Attitude[] = ['curious', 'kind', 'eager', 'thinking', 'cheerful', 'proud', 'thankful', 'curious'];
const samples = new Map<number, string>();
const sample = (b: number) => { if (!samples.has(b)) samples.set(b, newLook(b, [...samples.values()])); return samples.get(b)!; };
/** Boy, girl, man, woman: the four as faces to tap. */
async function kindRow(tp: Taps, L: Look, now: number | null, pick: (b: number) => void): Promise<N> {
  const G = green(L), pics = await Promise.all(BODIES.map((b) => faceOf('', '', sample(b), 56, 1, WAYS[b])));
  return row({ jc: 'b', al: 's' }, ...BODIES.map((b, i) => colN({ k: `kd${b}`, grow: 1, gap: 6, al: 'c', tap: tp.on(() => { haptic(6); pick(b); }), label: cl(KINDS[b]) },
    colN({ w: 66, h: 66, r: 33, al: 'c', jc: 'c', fit: true, bd: [3, now === b ? G : '#00000000'] }, pics[i]), tx(cl(KINDS[b]), 14, now === b ? L.text : L.muted, { wt: now === b ? 900 : 700, ta: 'c', ln: 1 }))));
}
function openLook(c: ClassInfo, p: Person) {
  let body = Number.parseInt(p.look?.[2] ?? '', 36), looks: string[] = [];
  if (!(body in KINDS)) body = BODIES[0];
  const fill = () => { looks = []; while (looks.length < 8) looks.push(newLook(body, looks)); };
  fill();
  const sh = nativeSheet(async (tp, L, close) => {
    const D = Math.min(70, Math.floor((innerWidth - 40 - 30) / 4)), pics = await Promise.all(looks.map((x, i) => faceOf('', '', x, D, 1, LOOKS[i])));
    return colN({ gap: 16, p: [6, 20, 26, 20] }, tx(cl('cl.look'), 21, L.text, { wt: 900, ta: 'c' }), await kindRow(tp, L, body, (b) => { body = b; fill(); sh.update(); }),
      ...[0, 4].map((i) => row({ k: `lk${i}`, jc: 'b' }, ...pics.slice(i, i + 4).map((n, j) => colN({ k: looks[i + j], w: D, h: D, r: D / 2, fit: true, anim: 'pop', tap: tp.on(() => { haptic(10); act(c.id, { t: 'look', who: p.who, look: looks[i + j] }); close(); }), label: `${cl('cl.look')} ${i + j + 1}` }, n)))),
      btn(L, cl('cl.lookMore'), tp.on(() => { haptic(6); fill(); sh.update(); }), 'grey'));
  });
}

function openAdd(cid: string) {
  let name = '', send = true, note = '', full = false, at = -1e9;
  const added: string[] = [], looks = new Map<string, { who: string; look: string }>();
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
      const look = kind === null ? undefined : newLook(kind, roster(cid)!.people.map((p) => p.look));
      const who = newKept();
      if (look) looks.set(one, { who, look });
      act(cid, { t: 'kept', who, name: one, look, at: Date.now() });
      added.unshift(one); at = performance.now();
    }
    name = ''; send = true; haptic(10);
  };
  const pg = overlay('class-add', async (tp, L, close) => {
    const [plus, ck] = await Promise.all([iconArt('plus', 22, name.trim() ? '#ffffffff' : L.text), iconArt('check', 18, green(L))]);
    const s = send, typed = !!name.trim(),  faces = await Promise.all(added.map((n) => faceOf(looks.get(n)?.who ?? n, n, looks.get(n)?.look ?? null, 40))); send = false;
    return { top: await head(tp, L, cl('cl.addTitle'), '', () => close()),
      body: colN({ p: [16, 16, 24, 16], gap: 14 },
        row({ gap: 8, al: 'c' }, colN({ id: 'f:name', grow: 1, h: 52, r: 14, bg: L.card, bd: [1.5, L.outline] }),
          colN({ w: 52, h: 52, r: 14, fit: true, al: 'c', jc: 'c', ...(typed ? { bg: GO[0], edge: [4, GO[1]] as [number, string] } : { bg: L.card, bd: [2, L.outline] as [number, string], edge: [4, L.outline] as [number, string] }), label: cl('cl.addKept'), tap: tp.on(() => { add(name); pg.paint(); }) }, img(plus, 22))),
        colN({ gap: 10 }, tx(cl('cl.lookAsk'), 14, L.muted, { wt: 800 }), await kindRow(tp, L, kind, (b) => { kind = kind === b ? null : b; pg.paint(); })),
        note ? tx(note, 15, orange(L), { wt: 700 }) : tx(cl('cl.addHint'), 14, L.muted, { wt: 600 }),
        full ? btn(L, cl('cl.pl.see'), tp.on(() => { haptic(8); openPlan(); }), 'grey') : null,
        added.length ? card(L, { gap: 0, p: [6, 14, 6, 14] }, ...added.map((n, i) => row({ k: `${n}${added.length - i}`, h: 56, gap: 12, al: 'c', anim: i ? undefined : 'pop' }, faces[i], tx(n, 17, L.text, { wt: 800, grow: 1, ln: 1 }), img(ck, 18)))) : null,
        tx(cl('cl.addNote'), 14, L.muted, { wt: 500 })),
      dock: foot({ p: [10, 16, 16, 16], bg: L.bg }, btn(L, cl('cl.done'), tp.on(() => { if (name.trim()) add(name); if (note) { pg.paint(); return; } haptic(8); close(); }), added.length && !typed ? 'go' : 'grey')),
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
  let name = c0.name, by = c0.by, first = true, busy = false, soon = 0;
  const pg = overlay('class-set', async (tp, L, close) => {
    const c = openClasses().find((x) => x.id === cid) ?? c0, r = roster(cid), all = classKept()?.teach ?? [];
    const right = await onward(18, L.muted), me = myFigureCode(), s = first; first = false;
    const dirty = name.trim() !== c.name || by.trim() !== c.by;
    const f = (id: string, label: string) => colN({ gap: 6 }, tx(label, 14, L.muted, { wt: 800 }), colN({ id, h: 50, r: 14, bg: L.card, bd: [1.5, L.outline] }));
    const door = (k: string, label: string, sub: string, go: () => void, c1 = L.text) => row({ k, minH: 52, p: [8, 2, 8, 2], gap: 10, al: 'c', tap: tp.on(() => { haptic(6); go(); }), label }, colN({ grow: 1, gap: 1 }, tx(label, 17, c1, { wt: 800 }), sub ? tx(sub, 14, L.muted, { wt: 600 }) : null), img(right, 18));
    const save = () => { if (busy) return; busy = true; pg.paint(); void classRename(cid, name, by).then(() => { toast(cl('cl.saved'), { brief: true }); }).catch(failed).finally(() => { busy = false; pg.paint(); }); };
    const others = all.filter((x) => x.id !== cid);
    return { top: await head(tp, L, c.name, '', () => close()),
      body: colN({ p: [16, 16, 60, 16], gap: 18 },
        // the class as a student meets it, with the names as they are being written
        await classSky('seen', name.trim() || c.name, by.trim() || c.by, await stand(me, 'salam')),
        colN({ gap: 12 }, f('f:name', cl('cl.name')), f('f:by', cl('cl.by')), dirty ? btn(L, cl('cl.save'), tp.on(save), 'go', { op: busy ? 0.6 : 1 }) : null),
        card(L, { gap: 0, p: [4, 14, 4, 14] }, door('inv', cl('cl.invite'), cl('cl.inviteSub'), () => openInvite(cid)), door('add', cl('cl.addKept'), cl('cl.addKeptSub'), () => openAdd(cid)),
          await noticeRow(tp, L, 'teach', () => pg.paint()), r?.plan.selling ? door('plan', cl('cl.pl.title'), cl('cl.pl.used', { a: r.plan.used, b: r.plan.seats }), openPlan) : null),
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
  }, { events: ['class-changed'], onField: (id, v, submit) => { if (id === 'f:name') name = v.slice(0, 40); else by = v.slice(0, 40); clearTimeout(soon); soon = window.setTimeout(() => pg.paint(), submit ? 0 : 250); } });
}

/** What can be done with one student: the name, the phone they joined with, off the class. */
function openEdit(c: ClassInfo, p: Person) {
  const others = roster(c.id)?.people.filter((x) => x.joined) ?? [];
  nativeSheet((tp, L, close) => colN({ gap: 10, p: [6, 20, 26, 20] }, tx(p.name, 21, L.text, { wt: 900, ta: 'c' }),
    btn(L, cl('cl.rename'), tp.on(() => { close(); openName(cl('cl.rename'), p.name, (v) => act(c.id, { t: 'name', who: p.who, name: v })); }), 'grey'),
    !p.joined ? btn(L, cl('cl.look'), tp.on(() => { close(); openLook(c, p); }), 'grey') : null,
    !p.joined && others.length ? btn(L, cl('cl.link'), tp.on(() => { close(); pickLine(cl('cl.linkPick'), '', others.map((x) => x.name), (i) => {
      void ask(cl('cl.link'), cl('cl.linkSub', { name: others[i].name }), others[i].name, false).then((y) => { if (y) void classLink(c.id, p.who, others[i].who).then(() => { toast(cl('cl.linked', { name: others[i].name }), { brief: true }); nav(`#/class/${others[i].who}`); }).catch(failed); });
    }); }), 'grey') : null,
    btn(L, cl('cl.drop'), tp.on(() => { close(); void ask(cl('cl.dropAsk', { name: p.name }), cl('cl.dropSub'), cl('cl.dropYes')).then((y) => { if (!y) return; act(c.id, { t: 'drop', who: p.who }); toast(cl('cl.dropped', { name: p.name }), { brief: true }); nav('#/class'); }); }), 'again')));
}

// ---------------------------------------------------------------- #/class and #/class/{who}

let by: 'need' | 'name' = 'need';
/** Stars of each class's sky already seen alight, so only a new one comes alive. */
const starsSeen = new Map<string, number>();
/** Classes whose "everyone was heard" was already shown with a smile today. */
const gladOn = new Set<string>();

export function mount(root: HTMLElement, at = ''): () => void {
  const who = /^(k[a-z0-9]{10}|[a-z0-9]{8})$/.test(at) ? at : '';
  let form = at === 'new', err = '', busy = false, adult = false, name = '', teacher = '', past: Hearing[] | null = null, more = false, allToday = false, allHeld = false, first = true, early = '';
  let stop: (() => void) | null = null;
  /** The teacher on their class, the student on their page: still, until there is something to be glad about. */
  const mine = new Living('cl-me', () => scr), theirs = new Living('st-me', () => scr);

  const build = async (tp: Taps, L: Look): Promise<Built> => {
    if (!account()) return hello(tp, L);
    const st = classKept();
    if (st === undefined) return { top: await head(tp, L, cl('cl.title'), '', () => nav('#/me')), body: err ? colN({ p: [40, 20, 120, 20], gap: 16 }, tx(err, 17, L.text, { wt: 700, ta: 'c' }), btn(L, cl('cl.check'), tp.on(load), 'grey')) : shapes(L) };
    const c = curClass();
    if (form || !c) return make(tp, L, !!c);
    const r = roster(c.id);
    if (r) meet(r.people, (p) => need(p, wordsOf).k === 'late');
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
  const filled = () => !!name.trim() && !!teacher.trim() && adult;
  async function make(tp: Taps, L: Look, has: boolean): Promise<Built> {
    const ck = await iconArt('check', 18, '#ffffffff'), closed = (classKept()?.teach ?? []).filter((x) => x.closed_at), s = first;
    first = false;
    if (s && !teacher) teacher = curClass()?.by ?? ''; // another class of the same teacher's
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
        has ? null : await classSky('intro', cl('cl.introTitle'), cl('cl.introSub'), await stand(myFigureCode(), 'kind')),
        closed.length && !has ? card(L, {}, ...closed.map((x) => row({ k: x.id, gap: 10, al: 'c' }, colN({ grow: 1 }, tx(x.name, 17, L.text, { wt: 800 }), tx(cl('cl.closed', { day: dayWord(dayOf(x.closed_at!) + 30) }), 14, L.muted, { wt: 600 })),
          chip(L, cl('cl.reopen'), tp.on(() => { void classReopen(x.id).then(() => scr.paint()).catch(failed); }))))) : null,
        f('f:name', cl('cl.name')), f('f:by', cl('cl.by')),
        row({ gap: 12, al: 'c', minH: 48, tap: tp.on(() => { adult = !adult; haptic(6); scr.paint(); }), label: cl('cl.adult') },
          colN({ w: 28, h: 28, r: 8, fit: true, al: 'c', jc: 'c', bg: adult ? GO[0] : L.card, bd: [2, adult ? GO[0] : L.outline] }, adult ? img(ck, 18) : null), tx(cl('cl.adult'), 16, L.text, { wt: 700, grow: 1 })),
        btn(L, cl('cl.make'), tp.on(go), filled() ? 'go' : 'grey', { op: busy ? 0.6 : 1 }),
        has ? null : await points(L),
        has || classKept()?.study ? null : row({ jc: 'c' }, link(L, cl('cl.imStudent'), tp.on(() => nav('#/class/join')), green(L)))),
      fields: [{ id: 'f:name', hint: cl('cl.namePh') }, { id: 'f:by', hint: cl('cl.byPh'), ...(s && teacher ? { value: teacher } : {}) }].map((x) => ({ ...x, c: L.text, hc: alpha(L.muted, 0.75), z: 18, pad: 14, enter: 'done' as const, rtl: dir() === 'rtl' })) };
  }

  // —— my class ——
  async function home(tp: Taps, L: Look, c: ClassInfo, r: Roster): Promise<Built> {
    const top = await head(tp, L, cl('cl.title'), c.name, () => nav('#/me'), { icon: 'plus', label: cl('cl.addTitle'), go: () => addSheet(c) }, { icon: 'gear', label: t('me.settings'), go: () => openSettings(c.id) });
    const live = r.people.filter((p) => !p.paused), n = live.length;
    if (!r.people.length) {
      return { top, body: colN({ p: [14, 16, 120, 16], gap: 16 }, await classSky('empty', cl('cl.emptyTitle'), cl('cl.emptySub'), await stand(myFigureCode(), 'salam'), 0), ...addCards(tp, L, c)) };
    }
    const now = live.filter((p) => heardToday(p)).length;
    // Between lessons the card says how the last one went, so it never shows a class "at 0" all week.
    const last = now ? today() : Math.max(-1, ...live.map((p) => (p.heard[0] ? dayOf(p.heard[0].at) : -1)));
    const did = now || last < 0 ? now : live.filter((p) => p.heard.some((h) => dayOf(h.at) === last)).length;
    const sharing = live.filter((p) => p.days !== null), opened = sharing.filter((p) => openedToday(p)).length;
    const G = green(L), wait = waiting(c.id), list = sorted(r, by, wordsOf);
    const all = n > 0 && now === n && !r.people.some((x) => ['rec', 'ready'].includes(need(x, wordsOf).k)); // a new recording is still theirs to hear
    const rt = await onward(18, L.muted);

    // The class's evening: a point of light for each student, a star once they are heard.
    const SW = Math.max(280, Math.round(innerWidth - 32)), me = myFigureCode(), SH = me ? skyTop(n) + 116 : 130, dim = alpha(WHITE, 0.85);
    const key = `${c.id}:${last}`, was = starsSeen.get(key), born = now && was !== undefined && did > was ? `${key}:${did}` : undefined;
    starsSeen.set(key, did);
    const sumup = await sky({ W: SW, H: SH, n, lit: did, born }, { k: 'today', p: [0, 10, 0, 16] },
      row({ gap: 10, al: 'e' },
        colN({ grow: 1, gap: 0, p: [skyTop(n), 0, 18, 0] }, tx(last < 0 || now ? cl('cl.today') : cl('cl.lastLesson', { day: dayWord(last) }), 15, dim, { wt: 800 }),
          all ? tx(cl('cl.allHeard'), 24, WHITE, { wt: 900 }) : row({ gap: 7, al: 'e' }, tx(cl('cl.ofN', { a: did, b: n }), 32, WHITE, { wt: 900, fit: true, lh: 38 }), tx(cl('cl.heard'), 16, dim, { wt: 800, grow: 1, lh: 26 })),
          now ? null : tx(cl('cl.start1'), 14, dim, { wt: 700 }),
          now && opened ? tx(cl('cl.openedToday', { a: opened, b: sharing.length }), 14, dim, { wt: 700 }) : null),
        await mine.at(tp, me, all ? 'thankful' : 'kind')));
    if (all) glad(c.id);

    const giveTo = tp.on(() => { haptic(8); openGive(c, r); });
    // The plan, only when it asks something of the teacher: students over it, a payment that failed, a free month in its last week.
    const pl = r.plan.selling ? planNow(r.plan) : null, over = r.plan.used - r.plan.seats, ends = pl?.trial ? dayOf(r.plan.trial_until!) : 0;
    const say = !pl ? '' : over > 0 ? cl('cl.pl.paused', { n: over }) : pl.unpaid ? cl('cl.pl.pay', { store: cl(isIOS() ? 'cl.pl.apple' : 'cl.pl.play') }) : pl.trial && r.plan.used > FREE_SEATS && ends - today() <= 7 ? cl('cl.pl.trial', { day: dayWord(ends) }) : '';
    const planLine = say ? card(L, { k: 'plan', gap: 0, p: [12, 14, 12, 16], tap: tp.on(() => { haptic(6); openPlan(); }), label: `${say} ${cl('cl.pl.see')}` },
      row({ gap: 10, al: 'c' }, colN({ grow: 1, gap: 2 }, tx(say, 15, over > 0 || pl!.unpaid ? orange(L) : L.text, { wt: 800 }), tx(cl('cl.pl.see'), 15, G, { wt: 900 })), img(rt, 18))) : null;

    // Who waits for the teacher, who is still to be heard, who has nothing to learn yet (faces with one button under them), who
    // has been heard: a heading each, so no row has to look like an alarm.
    const part = (p: Person) => { const k = need(p, wordsOf).k; return k === 'paused' ? 4 : heardToday(p) && k !== 'rec' ? 3 : k === 'rec' || k === 'ready' || k === 'late' ? 0 : p.portions.length ? 1 : 2; };
    const names: ClassKey[] = ['cl.secNeed', 'cl.secRest', 'cl.r.none', 'cl.heardCap', 'cl.r.paused'], groups = by === 'need' ? names.map((_, i) => list.filter((p) => part(p) === i)) : [list];
    const flip = link(L, cl(by === 'need' ? 'cl.az' : 'cl.needFirst'), tp.on(() => { by = by === 'need' ? 'name' : 'need'; haptic(6); scr.paint(); }), L.muted, { k: 'flip' });
    const rows: N[] = [];
    for (const [i, g] of groups.entries()) {
      if (!g.length) continue;
      const faces = by === 'need' && i === 2, each = await Promise.all(g.map((p) => (faces ? studentFace(tp, L, p) : studentRow(tp, L, c, p))));
      rows.push(colN({ k: `sec${i}`, gap: 4 }, row({ al: 'c', minH: 40, p: [0, 4, 0, 4], gap: 8 }, tx(cl(by === 'need' ? names[i] : 'cl.nStudents', { n: r.people.length }), 18, L.text, { wt: 900, ln: 1, grow: 1 }), rows.length || r.people.length < 4 ? null : flip),
        faces ? card(L, { gap: 14, p: [14, 12, 16, 12] }, row({ wrap: true, gap: 0 }, ...each), btn(L, cl('cl.give'), giveTo))
          : card(L, { gap: 0, p: [2, 0, 2, 0], clip: true }, ...each.flatMap((x, j) => (j ? [colN({ k: `ln${j}`, h: 2, p: [0, 0, 0, 76] }, colN({ h: 2, bg: L.line })), x] : [x])))));
    }
    // Everyone has something to learn (or the list is by name): giving one to several at once stays a tap away at the end.
    if (by === 'name' || !groups[2].length) rows.push(btn(L, cl('cl.give'), giveTo, 'grey', { k: 'give' }));
    const offer = r.people.some((p) => p.recs.length) ? await noticeOffer(tp, L, cl('cl.nt.tellRec'), () => scr.paint()) : null;
    return { top, before: mine.step, body: colN({ p: [14, 16, 60, 16], gap: 16 }, n - now < 2 ? mine.wait(tp, me) : null, planLine, sumup, wait ? tx(cl('cl.wait', { n: wait }), 14, L.muted, { wt: 700 }) : null, ...rows, offer) };
  }
  function glad(cid: string) {
    const k = `${cid}:${today()}`;
    if (gladOn.has(k)) return;
    gladOn.add(k);
    mine.wake((a) => a.happy(), 600);
  }
  async function studentFace(tp: Taps, L: Look, p: Person): Promise<N> {
    const w = Math.floor((innerWidth - 32 - 24) / 4);
    return colN({ k: p.who, w, fit: true, gap: 6, al: 'c', p: [2, 2, 8, 2], tap: tp.on(() => { haptic(6); nav(`#/class/${p.who}`); }), label: `${p.name}, ${cl('cl.r.none')}` }, await face(p, 60), tx(p.name, 15, L.text, { wt: 800, ln: 1, ta: 'c' }));
  }
  async function studentRow(tp: Taps, L: Look, c: ClassInfo, p: Person): Promise<N> {
    const G = green(L), nd = need(p, wordsOf), rec = nd.k === 'rec' ? p.recs.find((x) => x.new) : undefined, done = rec ? undefined : p.heard.find((h) => dayOf(h.at) === today());
    // What the row is about: the recitation that waits, else the portion they are on.
    const por = (nd.k === 'ready' && p.portions.find((x) => x.ready)) || p.portions.find((x) => x.kind === 'new') || p.portions[0];
    const why = nd.k === 'paused' || nd.k === 'rec' || nd.k === 'ready' || nd.k === 'late' || nd.k === 'quiet' ? cl(`cl.r.${nd.k}` as ClassKey, { n: nd.n }) : '';
    const len = por ? por.b - por.a + 1 : 0, line = rec ? what(rec) : por ? what(por) + (p.joined && p.share && por.kind === 'new' && por.prog ? SEP() + cl('cl.ofN', { a: por.prog, b: len }) : '') : cl('cl.r.none');
    const lastDay = p.heard[0] ? dayOf(p.heard[0].at) : -1;
    const end = done ? await markCoin(done.good, 38) : nd.k === 'late' ? pill(why, orange(L), L) : lastDay >= 0 && !rec ? tx(today() - lastDay < 7 ? cl('cl.last', { day: dayWord(lastDay, true) }) : cl('cl.ago', { n: today() - lastDay }), 14, L.muted, { wt: 700, fit: true }) : null;
    return row({ k: p.who, minH: 72, p: [9, 14, 9, 12], gap: 12, al: 'c', tap: tp.on(() => { haptic(6); nav(`#/class/${p.who}`); }), label: [p.name, line, why].filter(Boolean).join(', '), op: p.paused ? 0.55 : 1 },
      await face(p, 52),
      colN({ grow: 1, gap: 2 }, tx(p.name, 18, L.text, { wt: 900, ln: 1 }), tx(line, 15, L.muted, { wt: 700, ln: 1 }),
        nd.k === 'rec' || nd.k === 'ready' ? row({ p: [4, 0, 0, 0] }, pill(why, G, L)) : null),
      end);
  }
  const addCards = (tp: Taps, L: Look, c: ClassInfo, close = () => {}) => [
    btn(L, cl('cl.addKept'), tp.on(() => { haptic(8); close(); openAdd(c.id); }), 'go', { k: 'ad' }), tx(cl('cl.addKeptSub'), 14, L.muted, { wt: 600, ta: 'c' }),
    btn(L, cl('cl.invite'), tp.on(() => { haptic(8); close(); openInvite(c.id); }), 'grey', { k: 'iv' }), tx(cl('cl.inviteSub'), 14, L.muted, { wt: 600, ta: 'c' })];
  const addSheet = (c: ClassInfo) => void nativeSheet((tp, L, close) => colN({ gap: 10, p: [6, 20, 26, 20] }, tx(cl('cl.addTitle'), 21, L.text, { wt: 900, ta: 'c' }), ...addCards(tp, L, c, close)));

  // —— one student ——
  let drawnAhead = '';
  async function student(tp: Taps, L: Look, c: ClassInfo, r: Roster, p: Person): Promise<Built> {
    const G = green(L), O = orange(L), now = today();
    const [ck, ckG, ag, sh] = await Promise.all([iconArt('check', 20, '#ffffffff'), iconArt('check', 20, G), iconArt('reset', 20, O), iconArt('share', 18, L.text)]);
    const todays = p.heard.filter((h) => dayOf(h.at) === now), older = past ?? p.heard.filter((h) => dayOf(h.at) !== now);
    // Their character says it with the teacher: glad for a Good, a hand held out for an Again.
    const said = (good: boolean) => theirs.wake((a) => (good ? a.happy() : a.encourage()), 250);
    const goodAgain = (go0: (good: boolean) => void, small = false, go = (good: boolean) => { go0(good); said(good); }) => row({ gap: 10 },
      btn(L, cl('cl.again'), tp.on(() => go(false)), 'again', { grow: 1, k: 'ag', ...(small ? { minH: 44, p: [8, 12, 8, 12] } : {}) }, img(ag, 20)),
      btn(L, cl('cl.good'), tp.on(() => go(true)), 'go', { grow: 1, k: 'gd', ...(small ? { minH: 44, p: [8, 12, 8, 12] } : {}) }, img(ck, 20)));

    // Heard today. A Good is its own small moment: the student's star lights in the class's evening, their character glad under
    // it, and a kind word can go with it; anything else heard today waits in rows below.
    const words = (h: Hearing) => { const n = h.good ? GOOD_LINES : AGAIN_LINES; return colN({ k: 'wd', gap: 8 },
      row({ al: 'c', gap: 8, p: [0, 14, 0, 0] }, tx(cl(h.good ? 'cl.sayGood' : 'cl.sayAgain', { name: p.name }), 14, L.muted, { wt: 800, grow: 1 }), link(L, cl('cl.undo'), tp.on(() => { haptic(8); undoHeard(c.id, h.id); open.id = ''; }))),
      row({ id: `say${h.id}`, hs: true, gap: 8, p: [0, 14, 4, 0] }, ...Array.from({ length: n }, (_, i) => chip(L, cl(`${h.good ? 'cl.g' : 'cl.a'}${i}` as ClassKey), tp.on(() => { haptic(8); act(c.id, { t: 'line', id: h.id, line: h.line === i ? null : i }); if (h.line !== i) { open.id = ''; scr.paint(); } }), h.line === i, { k: `ln${i}` })))); };
    const flip = (h: Hearing) => tp.on(() => { open.id = open.id === h.id ? '' : h.id; haptic(6); scr.paint(); });
    const heardRow = async (h: Hearing) => { const on = open.id === h.id; return colN({ k: h.id, gap: 6 },
      row({ minH: 46, gap: 12, al: 'c', p: [0, 14, 0, 0], tap: flip(h), label: what(h) }, await markCoin(h.good, 36),
        colN({ grow: 1 }, tx(what(h), 17, L.text, { wt: 800, ln: 1 }), h.line === null || on ? null : tx(lineText(h), 14, L.muted, { wt: 600, ln: 1 })), tx(cl(h.good ? 'cl.mGood' : 'cl.mAgain'), 15, h.good ? G : O, { wt: 900, fit: true })),
      on ? words(h) : null); };
    const top0 = todays[0], shine = !!top0?.good, others = shine ? todays.slice(1) : todays, fold = others.length > 2 && !allToday && !others.some((h) => h.id === open.id);
    const otherRows = fold ? [row({ k: 'td', jc: 'c' }, link(L, cl('cl.moreReviews', { n: others.length }), tp.on(() => { allToday = true; haptic(6); scr.paint(); })))] : await Promise.all(others.map(heardRow));
    const live = r.people.filter((x) => !x.paused), litN = live.filter((x) => heardToday(x)).length, on0 = !!top0 && open.id === top0.id;

    // A recording sent to the teacher: played and marked where the portion stands; one of another portion has its own card.
    const isNew = (q: ClassRec) => q.new, forPor = (x: Portion) => p.recs.filter((q) => isNew(q) && q.por === x.id), rank = (x: Portion) => (forPor(x).length ? 0 : x.ready ? 1 : 2);
    const play = async (q: ClassRec) => playerRow(tp, L, { id: q.id, secs: q.secs, name: what(q), get: () => recAudio(q) }, [dayOf(q.at) === now ? cl('cl.today') : dayWord(dayOf(q.at)), lengthText(q.secs)].join(SEP()), innerWidth - 68);
    const players = new Map(await Promise.all(p.recs.filter(isNew).map(async (q) => [q.id, await play(q)] as const)));
    // The student's character stands on the first portion of the page.
    const fig = figOf(p);
    let stands = false;
    const actorN = async (way = wayOf(p.who)) => { if (!fig || stands) return null; stands = true; return theirs.at(tp, fig, way); };
    const openAt = (x: { s: number; a: number }) => ({ label: cl('cl.openAt'), tap: tp.on(() => { haptic(6); nav(`#/s/${x.s}/${x.a}`); }) });
    const sizeOf = (x: { s: number; a: number; b: number }) => { const n = linesOf(x.s, x.a, x.b); return n <= 1 ? cl('cl.words1') : cl('cl.words', { n }); };
    const heardCard = !top0 ? null : shine ? await starCard(L, { k: 'heard', n: live.length, lit: litN, born: bornNow.has(top0.id) ? `b${todays[todays.length - 1].id}` : undefined,
      kicker: cl('cl.mGood'), title: what(top0), line: top0.line !== null ? lineText(top0) : todays.length === 1 ? cl('cl.star') : '', who: await actorN('proud'), tap: on0 ? undefined : flip(top0) }, on0 ? words(top0) : null, ...otherRows)
      : card(L, { k: 'heard', gap: 4, p: [14, 0, 10, 14] }, cap(L, cl('cl.heardCap')), ...otherRows);
    const strays = await Promise.all(p.recs.filter((q) => isNew(q) && !p.portions.some((x) => x.id === q.por)).map(async (q) => portionCard(L, `rec${q.id}`, { s: q.s, kicker: cl('cl.newRec'), title: what(q), who: await actorN(), book: openAt(q) }, players.get(q.id)!,
      goodAgain((good) => { stopPlay(); mark(c, p, { kind: 'review', s: q.s, a: q.a, b: q.b }, good, null, q.id); }))));
    const heardRecs = p.recs.filter((q) => !q.new).slice(0, 3);
    const recsCard = heardRecs.length ? card(L, { k: 'recs', gap: 12, p: [14, 16, 14, 16] }, cap(L, cl('cl.recs')), ...(await Promise.all(heardRecs.map(async (q) => colN({ k: `o${q.id}`, gap: 8 }, tx(what(q), 17, L.text, { wt: 800, ln: 1 }), await play(q))))), tx(cl('cl.recGone'), 14, L.muted, { wt: 600 })) : null;

    const portion = async (x: Portion) => {
      const [rec] = forPor(x);
      // Set just now for another day: no Good or Again right under the thumb that set it.
      const later = !rec && x.due !== null && dayNum(x.due) > now && dayOf(x.at) === now && !x.ready && early !== x.id;
      const again = todays.find((h) => h.por === x.id), len = x.b - x.a + 1;
      const change = link(L, cl('cl.nextChange'), tp.on(() => { haptic(6); openSet(c, p, x); }));
      return portionCard(L, x.kind, { s: x.s, kicker: [cl(x.kind === 'new' ? 'cl.capNew' : 'cl.capReview'), x.due ? dueWord(x.due) : ''].filter(Boolean).join(SEP()), title: what(x), line: sizeOf(x),
        pill: rec ? cl('cl.newRec') : x.ready ? cl('cl.r.ready') : '', prog: p.joined && p.share && x.kind === 'new' ? { a: x.prog, b: len, say: cl('cl.learned', { a: x.prog, b: len }) } : null, who: await actorN(), book: openAt(x) },
      ...forPor(x).map((q) => players.get(q.id)!),
      ...(later && !again ? [row({ jc: 'c', gap: 24 }, link(L, cl('cl.hearNow'), tp.on(() => { haptic(6); early = x.id; scr.paint(); }), G), change)] : [
        again ? tx(cl('cl.hearAgain'), 14, L.muted, { wt: 700 }) : null,
        goodAgain((good) => { stopPlay(); mark(c, p, x, good, x, rec?.id ?? null); }, !!again && !rec),
        row({ jc: 'c', gap: 28 }, link(L, cl('cl.part'), tp.on(() => { haptic(6); openHear(c, p, { kind: x.kind, s: x.s, a: x.a, b: Math.max(x.a, Math.round((x.a + x.b) / 2)), due: null }, x); })), change)]));
    };
    // What waits for the teacher first: a recording to hear, then one ready to recite.
    const ports = [...p.portions].sort((x, y) => rank(x) - rank(y)), portions = await Promise.all(ports.map(portion));
    const has = p.portions.some((x) => x.kind === 'new'), off = has ? null : offer(p, 'new');
    const offerCard = has ? null : off ? await portionCard(L, 'next', { s: off.s, kicker: [cl('cl.next'), off.due ? dueWord(off.due) : ''].filter(Boolean).join(SEP()), title: what(off), line: sizeOf(off), who: await actorN(), book: openAt(off) },
      row({ gap: 10 }, btn(L, cl('cl.nextChange'), tp.on(() => { haptic(6); openSet(c, p); }), 'grey', { grow: 1 }), btn(L, cl('cl.nextSet'), tp.on(() => { haptic(12); setPortion(c, p, off); }), 'go', { grow: 1 })))
      : card(L, { k: 'none', bg: fig ? paper(L) : L.card, gap: 12, p: [14, 16, 16, 16], al: 'x' }, row({ gap: 12, al: 'c' }, tx(cl('cl.noPortion'), 20, L.text, { wt: 900, grow: 1 }), await actorN()), btn(L, cl('cl.set'), tp.on(() => { haptic(8); openSet(c, p); })));

    // Reviews one at a time, the one that waited longest first; the rest only when asked for.
    const rv = reviews(p, wordsOf), show = more ? rv : rv.slice(0, 1);
    const else1 = link(L, cl('cl.hearOther'), tp.on(() => { haptic(6); const l = p.last?.[0]; openHear(c, p, { kind: 'review', s: l?.s ?? 114, a: l?.a ?? 1, b: l?.b ?? 6, due: null }, null); }), L.muted, { k: 'ho' });
    const reviewCard = rv.length ? card(L, { k: 'rv', gap: 6, p: [14, 14, 6, 14] },
      row({ al: 'c', gap: 8, minH: 32 }, { ...cap(L, cl('cl.dueReviews')), grow: 1 }, rv.length > 1 && !more ? link(L, cl('cl.moreReviews', { n: rv.length - 1 }), tp.on(() => { more = true; haptic(6); scr.paint(); }), L.muted, { minH: 32 }) : null),
      ...show.map((v) => row({ k: `${v.s}:${v.a}`, minH: 62, gap: 12, al: 'c', anim: more ? undefined : 'up_in' },
        coin(46, hue(v.s).c, hue(v.s).e, tx(String(v.s), 15, WHITE, { wt: 900, ln: 1, ta: 'c' })),
        colN({ grow: 1, gap: 1 }, tx(what(v), 18, L.text, { wt: 900, ln: 1 }), tx(v.weak ? cl('cl.weak') : cl('cl.lastGood', { day: dayWord(v.last) }), 14, v.weak ? O : L.muted, { wt: 700, ln: 2 })),
        ...[false, true].map((good) => colN({ k: String(good), w: 48, h: 46, r: 14, fit: true, al: 'c', jc: 'c', bg: L.card, bd: [2, L.line], edge: [4, L.line], label: `${what(v)}, ${cl(good ? 'cl.good' : 'cl.again')}`, tap: tp.on(() => { mark(c, p, { kind: 'review', ...v }, good, null); said(good); toast(`${what(v)}: ${cl(good ? 'cl.mGood' : 'cl.mAgain')}`); }) }, img(good ? ckG : ag, 20))))),
      row({ jc: 'c' }, else1)) : row({ jc: 'c' }, else1);

    const weekCard = card(L, { k: 'wk', gap: 12, p: [14, 14, 12, 14] }, row({ al: 'c', gap: 8 }, { ...cap(L, cl('cl.week')), grow: 1 }, tx(cl(p.days === null ? 'cl.weekKept' : 'cl.weekJoined'), 13, L.muted, { wt: 700, fit: true })), await weekStars(L, p.days ?? p.hdays),
      p.joined && !p.share ? tx(cl('cl.noShare', { name: p.name }), 14, L.muted, { wt: 600 }) : null);

    // What they hold by heart as coins in the surahs' colours: a part of one pale with its ayat on it, Juz 'Amma held whole
    // as one gold coin, and only what fits a glance until asked for more.
    const h = holds(p, ayahsOf), app = p.note?.kept?.length ?? 0, amma = h.full.filter((s) => s >= 78).length === 37;
    const cells = [...h.part.map((x) => ({ k: `${x.s}:${x.a}`, s: x.s, on: false, say: `${x.a}–${x.b}`, name: nameOf(x.s) })), ...(amma ? [{ k: 'amma', s: 0, on: true, say: '37', name: cl('cl.juzAmma') }] : []),
      ...h.full.filter((s) => !amma || s < 78).map((s) => ({ k: `f${s}`, s, on: true, say: String(s), name: nameOf(s) }))];
    const IN = innerWidth - 32 - 28, per = Math.max(3, Math.floor(IN / 80)), CW = Math.floor(IN / per), fits = per * 2, cut = !allHeld && cells.length > fits;
    const heldCard = card(L, { k: 'hd', gap: cut ? 2 : 12, p: [14, 14, cut ? 4 : 14, 14] }, row({ al: 'c', gap: 8, p: [0, 0, cut ? 10 : 0, 0] }, { ...cap(L, cl('cl.held')), grow: 1 }, h.full.length ? tx(cl('cl.heldN', { n: h.full.length }), 14, L.muted, { wt: 800, fit: true }) : null),
      cells.length ? row({ wrap: true, gap: 0 }, ...(cut ? cells.slice(0, fits) : cells).map((x) => {
        const t = x.s ? hue(x.s) : { c: '#ffffc83d', e: '#ffd99a12' };
        return colN({ k: x.k, w: CW, gap: 5, al: 'c', fit: true, p: [0, 1, 10, 1] }, coin(48, x.on ? t.c : mix(t.c, L.card, 0.24), x.on ? t.e : mix(t.c, L.card, 0.5), tx(x.say, x.on ? 16 : 13, x.on ? (x.s ? WHITE : '#ff7a4a00') : L.text, { wt: 900, ln: 1, ta: 'c' })), tx(x.name, 13, L.muted, { wt: 700, ln: 1, ta: 'c' }));
      })) : tx(cl('cl.heldNone'), 15, L.muted, { wt: 600 }),
      cut ? row({ jc: 'c' }, link(L, cl('cl.moreReviews', { n: cells.length - fits }), tp.on(() => { allHeld = true; haptic(6); scr.paint(); }))) : null,
      app ? tx(cl('cl.heldApp', { n: app }), 14, L.muted, { wt: 700 }) : null);
    const pastCard = older.length ? card(L, { k: 'ps', gap: 2, p: [14, 14, 10, 14] }, cap(L, cl('cl.past')), ...await Promise.all(older.slice(0, past ? 60 : 3).map(async (x) => row({ k: x.id, minH: 52, gap: 12, al: 'c', label: `${what(x)}, ${cl(x.good ? 'cl.mGood' : 'cl.mAgain')}` },
      await markCoin(x.good, 32), colN({ grow: 1 }, tx(what(x), 16, L.text, { wt: 800, ln: 1 }), lineText(x) ? tx(lineText(x), 14, L.muted, { wt: 600, ln: 2 }) : null), tx(dayWord(dayOf(x.at), true), 14, L.muted, { wt: 700, fit: true })))),
    !past && (older.length > 3 || p.heard.length >= 8) ? row({ jc: 'c' }, link(L, cl('cl.more'), tp.on(() => { void classHistory(c.id, p.who).then((l) => { past = l.filter((x) => dayOf(x.at) !== now); scr.paint(); }).catch(failed); }))) : null) : null;

    // The evening a Good brings is drawn while the student recites, so it is there with the tap.
    const first = shine ? undefined : ports[0], ahead = first ? `${first.id}:${litN}:${live.length}:${fig}` : '';
    if (first && ahead !== drawnAhead) { drawnAhead = ahead; whenQuiet(() => { void starCard(L, { k: 'pre', n: live.length, lit: heardToday(p) ? litN : litN + 1, born: 'pre', kicker: '', title: what(first), line: cl('cl.star'), who: null }); void stand(fig, 'proud'); }, 700, 5000); }

    // Next is the green button once this one is heard and has their next portion; until then that is what is left to do.
    // (a recording still to hear: its Good is the page's one green button)
    const doneHere = todays.length > 0 && (has || !off) && !p.recs.some((x) => x.new);
    const next = sorted(r, 'need', wordsOf).find((x) => x.who !== p.who && !x.paused && !heardToday(x));
    return { top: await head(tp, L, p.name, c.name, () => nav('#/class'), { icon: 'pen', label: cl('cl.rename'), go: () => openEdit(c, p) }),
      before: theirs.step, body: colN({ p: [14, 16, 24, 16], gap: 16 }, theirs.wait(tp, fig),
        p.paused ? card(L, { k: 'pz', gap: 10, p: [14, 16, 16, 16] }, tx(cl('cl.w.paused', { name: p.name, n: r.plan.seats }), 16, O, { wt: 800 }), r.plan.selling ? btn(L, cl('cl.pl.see'), tp.on(() => { haptic(8); openPlan(); }), 'grey') : null) : null,
        // Paused: nothing to mark (the server would refuse it), everything kept stays to read.
        ...(p.paused ? [heardCard] : [heardCard, ...strays, ...portions, offerCard, reviewCard]),
        recsCard, weekCard, heldCard, pastCard,
        p.heard.length ? btn(L, cl('cl.parent'), tp.on(() => { haptic(8); void shareText(parentText(c, p)); }), 'grey', { k: 'pa' }, img(sh, 18)) : null,
        p.joined ? btn(L, cl('cl.cheer'), tp.on(() => { haptic(6); pickLine(cl('cl.cheerTitle', { name: p.name }), '', Array.from({ length: CHEER_LINES }, (_, i) => cl(`cl.ch${i}` as ClassKey)), (i) => { act(c.id, { t: 'cheer', id: newId(), who: p.who, line: i, at: Date.now() }); toast(cl('cl.cheered', { name: p.name }), { brief: true }); }); }), 'grey', { k: 'ch' }) : null),
      dock: foot({ p: [10, 16, 14, 16], bg: L.bg }, next ? btn(L, cl('cl.nextStudent', { name: next.name }), tp.on(() => { haptic(8); history.replaceState(history.state, '', `#/class/${next.who}`); dispatchEvent(new HashChangeEvent('hashchange')); }), doneHere ? 'go' : 'grey', {}, await face(next, 32)) : btn(L, cl('cl.done'), tp.on(() => { haptic(8); nav('#/class'); }), doneHere ? 'go' : 'grey')) };
  }

  const scr = surface(who ? `class-${who}` : 'class', root, build, ['theme-changed', 'class-changed', 'class-play'], (f, v) => { const was = filled(); if (f === 'f:name') name = v.slice(0, 40); else if (f === 'f:by') teacher = v.slice(0, 40); if (was !== filled()) scr.paint(); });
  function load() {
    const had = err;
    err = '';
    if (!account()) return;
    void (async () => {
      try { await refreshClass(); const c = curClass(); if (c) await refreshRoster(c.id); } catch (e) { if (classKept() === undefined || (curClass() && !roster(curClass()!.id))) err = cl(classErrorKey(e) as ClassKey); }
      if (err !== had) scr.paint(); // what is new came with 'class-changed'
    })();
  }
  void loadSurahs().then((y) => { if (y) scr.paint(); });
  void loadLens().then((y) => { if (y) scr.paint(); }).catch(() => {});
  let was = account()?.id ?? null;
  stop = onAccount((a) => { if ((a?.id ?? null) === was) return; was = a?.id ?? null; scr.paint(); load(); });
  load();
  return () => { stop?.(); stopPlay(); scr.gone(); void flush(); };
}
