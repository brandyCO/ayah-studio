// First steps as a conversation (owner request 2026-11-14, "a full page immersive experience with the character
// speaking"): after the tour, one full screen at a time. The character (the user's own, else the app's general one)
// stands in the page and speaks in a bubble, word by word; a question screen has it small beside its question and
// the answers below; one big Continue at the bottom. What brings you here → its answer → how much each day → the
// first goal. Saves exactly what the old sheets saved (`whyHere`, the pace, `tailor()`).
import { coverWhileOpen } from './coverPage';
import { claimToday, giftGrid } from './weekGifts';
import { giftsOn } from '../data/weekGift';
import { daysOpened } from '../data/reveal';
import './onboard.css';
import { choosePace, goals, needsPace, setGoals } from '../data/goals';
import { mark } from '../usage';
import { account, signInAvailable } from '../cloud/auth';
import { fe, type FrontKey } from '../i18n/front';
import { t } from '../i18n';
import '../i18n/late'; // the English strings outside the first page
import { markOnboarded, pathMode, setPathMode } from './prefs';
import { actor, myFigureCode, type Actor } from './actor';
import { h, haptic } from './dom';
import { DEFAULT, encode, normalize, parse } from './figure';
import { flame } from './flame';
import { goalText } from './goalName';
import { icon } from './icons';
import { sfx } from './sfx';
import { saveWhy, tailor, WHY_IC, WHYS, type Why } from './firstSteps';
import { stageOn } from '../native/stage';
import { stageActor, warmFeelings, type StageActor } from '../native/stageActor';
import { isNative, kitOn } from '../native';
import type { ObOpt, ObView } from '../native/screens/onboard';
import type { HifzGoalModel } from './hifzToday';
import { bandOf, setLearnerAge, type Age } from '../data/learner';
import { charState } from './charStates';

/** screens that ask something: the character thinks a moment after they show */
const ASKS = new Set<string>(['who', 'why', 'pages', 'tasbih', 'hifz', 'heard']);
type Screen = 'hi' | 'who' | 'few' | 'why' | 'react' | 'pages' | 'pagesSay' | 'tasbih' | 'tasbihSay' | 'hifz' | 'notes' | 'heard' | 'heardSay' | 'coming' | 'done';
const PAGES = [1, 2, 5, 10, 20] as const;
const PAGE_MIN: Record<number, number> = { 1: 2, 2: 3, 5: 8, 10: 15, 20: 30 };
const TASBIH = [33, 100, 300, 1000, 0] as const;
const TASBIH_MIN: Record<number, number> = { 33: 1, 100: 2, 300: 5, 1000: 15 };
const HEARD = ['instagram', 'tiktok', 'youtube', 'friend', 'store', 'masjid', 'search', 'other'] as const;
type Heard = (typeof HEARD)[number];
const HEARD_IC: Record<Heard, string> = { instagram: 'film', tiktok: 'film', youtube: 'play', friend: 'users', store: 'download', masjid: 'moon', search: 'search', other: 'sparkle' };
/** "How old is the learner?" (hadith method doc, "For every age: one path for everyone"): a neutral age screen, a number
 *  picker that hints nothing about what changes at any age; only the band is kept (data/learner.ts), never the number. */
const AGE_MIN = 3, AGE_MAX = 99, AGE_QUICK = [6, 9, 12, 15, 18, 30, 45, 60, 75];
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Shows the flow (once: nothing when both questions were answered before). The language is the phone's, or the
 *  one picked on the first screen (src/ui/firstScreen.ts), so it is not asked here (owner 2026-11-24). */
/** The first screen's character drawn ahead while the first screen is read (firstScreen.ts), so Get started opens on it
 *  at once (Marwan 2026-12-02: two lines on an empty screen before the character came). Its pictures stay with the
 *  phone, shared by the onboarding's own character of the same look and size. */
export function warmOnboarding() {
  if (!stageOn() || document.querySelector('.ob')) return;
  const code = myFigureCode() ?? encode(normalize({ ...DEFAULT, face: 0 }));
  const low = matchMedia('(max-height: 640px)').matches, vw = innerWidth / 100;
  const na = stageActor('ob-actor big', code, Math.min((low ? 36 : 56) * vw, low ? 140 : 230));
  if (!na) return;
  warmFeelings(na, ['wave']);
  void na.ready.then(() => setTimeout(() => na.hide(0, 0), 4000));
}

export function openOnboarding(preview = false) {
  if (document.querySelector('.ob')) return;
  // preview (Device check → Play onboarding): every screen, nothing saved, so a tester's goals and answers stay.
  // Picked up where it was left: every answer and the screen are kept as they go. Onboarding is required for every new
  // user (owner 2026-11-30; only "I already have an account" passes it), so it always reopens on the screen it was left
  // at, however long ago, until it is finished.
  const kept = preview ? null : keptProgress();
  const fresh = !!kept;
  let asked = false;
  try { asked = localStorage.getItem('whyHere') !== null; } catch { /* private */ }
  if (kept) asked = kept.asked;
  if (preview) asked = false;
  const pace = kept || preview ? true : needsPace();
  if (asked && !pace) return;
  // The hifz goal (owner 2026-11-30) comes after the daily goals, only for someone who picked Memorise (`shown()`).
  // The reminders ask right after the daily goals (24 Dec, Duolingo's place for it: the goal is set, so a daily reminder
  // has its reason). Phone only; passed over when the phone already allows notifications (`notesOff`).
  const goalsPart: Screen[] = ['pages', 'pagesSay', 'tasbih', 'tasbihSay', 'hifz', ...(isNative() ? ['notes' as Screen] : [])];
  let notesOff = !isNative();
  if (isNative() && !preview) void import('@capacitor/local-notifications').then((m) => m.LocalNotifications.checkPermissions())
    .then((p) => { if (p.display === 'granted') notesOff = true; }).catch(() => { notesOff = true; });
  // The first week's timeline (owner request 2026-11-24): only for someone new.
  const comingPart: Screen[] = daysOpened() <= 2 ? ['coming'] : [];
  const screens: Screen[] = kept?.screens.length ? kept.screens : asked ? ['hi', ...goalsPart, 'done']
    : pace ? ['hi', 'who', 'few', 'why', 'react', ...goalsPart, 'heard', 'heardSay', ...comingPart, 'done']
    : ['hi', 'who', 'why', 'react', 'heard', 'heardSay', ...comingPart];
  const picked = new Set<Why>(kept?.picked ?? []);
  let pagesN: number | null = kept?.pagesN ?? null;
  let tasbihN: number | null = kept?.tasbihN ?? null;
  /** How the character answers each screen, from the shared character states (charStates.ts): the same on the page and
   *  on the phone. A question: it thinks; an answer: it cheers for a big one, nods and hops for a small one. */
  const cueFor = (s: Screen, a: Actor | null | undefined) => {
    if (s === 'hi' || s === 'coming') charState(a, 'wave', { ms: s === 'hi' ? 2400 : 2000 });
    else if (s === 'react' || s === 'heardSay' || s === 'done') charState(a, 'cheer', { ms: s === 'done' ? 2200 : 1800 });
    else if (s === 'pagesSay') charState(a, (pagesN ?? 1) >= 5 ? 'cheer' : 'right', { ms: 2000, streak: 1 });
    else if (s === 'tasbihSay') charState(a, (tasbihN ?? 0) >= 300 ? 'cheer' : tasbihN ? 'right' : 'talk', { ms: 2000, streak: 1 });
    else if (s === 'few') charState(a, 'talk');
    else if (s === 'notes') charState(a, 'wave', { ms: 1800 });
    else charState(a, 'think');
  };
  let heard: Heard | null = kept?.heard ?? null;
  let age: Age | null = kept?.age ?? null;
  /** the number on the picker while this screen is open; only its band is ever kept */
  let ageN: number | null = null;
  const stepAge = (d: number) => { ageN = ageN === null ? 10 : Math.max(AGE_MIN, Math.min(AGE_MAX, ageN + d)); age = bandOf(ageN); };
  const setAge = (n: number) => { ageN = n; age = bandOf(n); };
  let i = fresh ? Math.min(Math.max(0, kept!.i), screens.length - 1) : 0;
  let ending = false;
  /** A screen this person sees: the hifz goal only for memorisers. */
  const shown = (s: Screen | undefined) => (s !== 'notes' || !notesOff) && (s !== 'hifz' || ([...picked].length ? [...picked] : whyNow()).includes('memorise'));
  /** The next screen this person sees from `k` in direction `dir`. */
  const step = (k: number, dir: number) => { let j = k + dir; while (j >= 0 && j < screens.length && !shown(screens[j])) j += dir; return j; };
  let hifzForm: { el: HTMLElement; promise: HTMLElement; save: () => void } | null = null;
  let nativeHifzSave: (() => void) | null = null;
  const persist = () => preview || keepProgress({ at: Date.now(), asked, screens, i, picked: [...picked], pagesN, tasbihN, heard, age });
  let typing = 0;

  const code = myFigureCode() ?? encode(normalize({ ...DEFAULT, face: 0 }));
  const bar = h('span', { class: 'ob-fill' });
  const back = h('button', { class: 'ob-back', 'aria-label': fe('ob.back') }, icon('back', 24));
  const skip = h('button', { class: 'ob-skip' }, fe('why.skip'));
  const stage = h('div', { class: 'ob-stage' });
  const go = h('button', { class: 'ob-go' }, fe('why.go'));
  const d = h('dialog', { class: 'ob', 'data-nt': 'fade', 'aria-label': fe('why.title') },
    h('div', { class: 'ob-sky', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')),
    h('header', { class: 'ob-top' }, back, h('span', { class: 'ob-bar', role: 'progressbar' }, bar), skip),
    stage,
    h('footer', { class: 'ob-foot' }, go)) as HTMLDialogElement;

  /** The bubble's words come in one by one; the character keeps still (gestures only, no talking mouth). */
  const say = (el: HTMLElement, text: string, a: Actor | null) => {
    window.clearTimeout(typing);
    const words = text.split(/(\s+)/);
    el.textContent = '';
    el.setAttribute('aria-label', text);
    if (reduced()) { el.textContent = text; return; }
    const spans = words.map((w) => h('span', { class: /\S/.test(w) ? 'ob-w' : '' }, w));
    el.append(...spans);
    let k = 0;
    const next = () => {
      while (k < spans.length && !spans[k].classList.contains('ob-w')) k++;
      if (k >= spans.length) return;
      spans[k++].classList.add('on');
      typing = window.setTimeout(next, 72);
    };
    typing = window.setTimeout(next, 260);
    // No talking mouth (owner 2026-11-30): the character only gestures while its words appear.
  };

  /** The character; `hold` puts something in its hands for this screen (2 the mushaf, 1 the masbaha). */
  const make = (big: boolean, hold?: number) => {
    const f = parse(code);
    const c = f && hold !== undefined ? encode(normalize({ ...f, hold })) : code;
    // Android draws the character itself when it can (src/native/stage.ts); the page keeps its place.
    if (!stageOn()) return actor(`ob-actor${big ? ' big' : ''}`, c);
    // Its width from onboard.css, so its pictures are drawn before its screen comes in.
    const low = matchMedia('(max-height: 640px)').matches, vw = innerWidth / 100;
    const na = stageActor(`ob-actor${big ? ' big' : ''}`, c, big ? Math.min((low ? 36 : 56) * vw, low ? 140 : 230) : low ? 76 : 96);
    warmFeelings(na, big ? ['wave', 'cheer'] : ['think']);
    return na;
  };
  /** The native character on screen now (it slides out with its page). */
  let onStage: StageActor | null = null;
  // The next screen's character is built in a quiet moment while this one is read, so Continue only slides
  // (building a character is the one heavy step of a screen on a slow phone).
  const ready = new Map<string, Actor | null>();
  const keyOf = (big: boolean, hold?: number) => `${big}|${hold ?? ''}`;
  const who = (big: boolean, hold?: number) => {
    const k = keyOf(big, hold);
    if (ready.has(k)) { const a = ready.get(k)!; ready.delete(k); return a; }
    return make(big, hold);
  };
  const castOf = (s: Screen): [boolean, number | undefined] => {
    const ask = s === 'who' || s === 'why' || s === 'pages' || s === 'tasbih' || s === 'hifz' || s === 'heard';
    return [!ask, s === 'pagesSay' ? 2 : s === 'tasbihSay' && tasbihN ? 1 : undefined];
  };
  let warmT = 0;
  const warmNext = () => {
    window.clearTimeout(warmT);
    const s = screens[step(i, 1)];
    if (!s) return;
    if (s === 'hifz') void import('./hifzToday');
    warmT = window.setTimeout(() => {
      const idle = (window as unknown as { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
      const run = () => {
        const [big, hold] = castOf(s);
        const k = keyOf(big, hold);
        if (!ready.has(k) && !ending) ready.set(k, make(big, hold));
        // The first number formatted loads the language's number rules (~90 ms on a slow phone): done here, not on a tap.
        goalText('pages', 2); fe('ob.min', { n: 2 });
      };
      if (idle) idle(run, { timeout: 1500 }); else run();
    }, 700);
  };
  /** One answer of several (a single choice): the row lights, the character hops. */
  const single = <T,>(vals: readonly T[], cur: () => T | null, set: (v: T) => void, row: (v: T) => (Node | string)[], cls: (v: T) => string, a: Actor | null) => {
    const opts = vals.map((v) => opt(cls(v), cur() === v, [...row(v), h('span', { class: 'ob-tick', 'aria-hidden': 'true' }, icon('check', 16))], () => {
      set(v);
      opts.forEach((o, k) => { const on = vals[k] === v; o.classList.toggle('on', on); o.setAttribute('aria-pressed', String(on)); });
      go.disabled = false;
      sfx.pop(1); charState(a, 'tap'); haptic(8);
    }));
    go.disabled = cur() === null;
    return h('div', { class: 'ob-list' }, ...opts);
  };

  const opt = (cls: string, on: boolean, kids: (Node | string)[], onclick: () => void) =>
    h('button', { class: `ob-opt ${cls}${on ? ' on' : ''}`, 'aria-pressed': String(on), onclick: () => { onclick(); persist(); warmNext(); } }, ...kids);

  let draw = domDraw;
  function domDraw(dir = 1) {
    if (!ending) persist();
    const s = screens[i];
    bar.style.width = `${Math.round(((i + 1) / screens.length) * 100)}%`;
    back.style.visibility = i ? 'visible' : 'hidden';
    skip.style.visibility = s === 'who' || s === 'why' || s === 'pages' || s === 'tasbih' || s === 'hifz' || s === 'heard' ? 'visible' : 'hidden';
    const bubble = h('p', { class: 'ob-say' });
    const [big, hold] = castOf(s);
    const ask = !big;
    const a = who(big, hold);
    const body: HTMLElement[] = [];
    let line = '';
    let flameEl: HTMLElement | null = null;
    go.textContent = fe('why.go');
    go.disabled = false;
    if (s === 'hi') line = fe('ob.hi');
    else if (s === 'few') line = fe('ob.few');
    else if (s === 'react') {
      line = picked.size > 1 ? fe('ob.many') : picked.size ? fe(`ob.${[...picked][0]}` as FrontKey) : fe('ob.none');

    }
    else if (s === 'why') {
      line = fe('why.title');
      go.disabled = !picked.size;
      body.push(h('p', { class: 'ob-hint' }, fe('ob.whyHint')), h('div', { class: 'ob-list' }, ...WHYS.map((w) => {
        const b = opt(`w-${w}`, picked.has(w), [
          h('span', { class: 'ob-ic', 'aria-hidden': 'true' }, icon(WHY_IC[w], 24)),
          h('span', { class: 'ob-txt' }, h('b', {}, fe(`why.${w}` as FrontKey)), h('small', {}, fe(`why.${w}Sub` as FrontKey))),
          h('span', { class: 'ob-tick', 'aria-hidden': 'true' }, icon('check', 16))], () => {
          if (picked.has(w)) picked.delete(w); else { picked.add(w); sfx.pop(picked.size); charState(a, 'tap'); }
          b.classList.toggle('on', picked.has(w));
          b.setAttribute('aria-pressed', String(picked.has(w)));
          go.disabled = !picked.size;
          haptic(8);
        });
        return b;
      })));
    } else if (s === 'pages') {
      line = fe('ob.pages');
      pagesN ??= ([...picked].length ? [...picked] : whyNow()).includes('memorise') ? 2 : 1;
      body.push(h('p', { class: 'ob-hint' }, fe('ob.pagesHint')), single(PAGES, () => pagesN, (v) => { pagesN = v; }, (v) => [
        h('span', { class: 'ob-ic ob-num', 'aria-hidden': 'true' }, String(v)),
        h('span', { class: 'ob-txt' }, h('b', {}, goalText('pages', v)), h('small', {}, fe('ob.min', { n: PAGE_MIN[v] }))),
        h('span', { class: 'ob-tag' }, fe(`ob.pn${v}` as FrontKey))], (v) => `n-${v}`, a));
    } else if (s === 'pagesSay') line = fe(`ob.p${pagesN ?? 1}` as FrontKey);
    else if (s === 'tasbih') {
      line = fe('ob.tasbih');
      body.push(h('p', { class: 'ob-hint' }, fe('ob.tasbihHint')), single(TASBIH, () => tasbihN, (v) => { tasbihN = v; }, (v) => [
        h('span', { class: 'ob-ic ob-num', 'aria-hidden': 'true' }, v ? String(v) : '–'),
        h('span', { class: 'ob-txt' }, h('b', {}, v ? fe('ob.times', { n: v }) : fe('ob.tasbihNone')), v ? h('small', {}, TASBIH_MIN[v] > 1 ? fe('ob.min', { n: TASBIH_MIN[v] }) : fe('ob.underMin')) : '')], (v) => `t-${v}`, a));
    } else if (s === 'tasbihSay') line = fe(`ob.t${tasbihN ?? 0}` as FrontKey);
    else if (s === 'hifz') {
      // The same three questions as Goals → Edit hifz goal, with the date that follows; its words load with it.
      const slot = h('div', { class: 'ob-hifz' }, h('span', { class: 'spinner', 'aria-hidden': 'true' }));
      body.push(slot);
      go.disabled = true;
      void import('./hifzToday').then(async (m) => {
        const f = await m.hifzGoalForm();
        if (!slot.isConnected) return;
        hifzForm = f;
        slot.replaceChildren(f.el, f.promise);
        say(bubble, m.hifzAskLine(), a);
        go.disabled = false;
      }, () => { go.disabled = false; });
    }
    else if (s === 'who') {
      line = fe('ob.who');
      const num = h('b', { class: 'ob-age-n', 'aria-live': 'polite' }, ageN === null ? '?' : String(ageN));
      const quick = AGE_QUICK.map((q) => h('button', { class: `ob-age-q${ageN === q ? ' on' : ''}`, type: 'button', 'aria-pressed': String(ageN === q), onclick: () => upd(() => setAge(q)) }, String(q)));
      const upd = (f: () => void) => {
        f(); num.textContent = String(ageN);
        quick.forEach((b, k) => { const on = AGE_QUICK[k] === ageN; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
        go.disabled = false; sfx.pop(1); charState(a, 'tap'); haptic(8); persist(); warmNext();
      };
      const step = (d: number, label: string) => h('button', { class: 'ob-age-step', type: 'button', 'aria-label': label, onclick: () => upd(() => stepAge(d)) }, d < 0 ? '−' : '+');
      body.push(h('p', { class: 'ob-hint' }, fe('ob.whoHint')),
        h('div', { class: 'ob-age' }, step(-1, fe('ob.ageLess')), h('div', { class: 'ob-age-box' }, h('small', {}, fe('ob.ageLabel')), num), step(1, fe('ob.ageMore'))),
        h('div', { class: 'ob-age-quick' }, ...quick));
      go.disabled = ageN === null;
    } else if (s === 'heard') {
      line = fe('ob.heard');
      body.push(single(HEARD, () => heard, (v) => { heard = v; }, (v) => [
        h('span', { class: `ob-ic h-${v}`, 'aria-hidden': 'true' }, icon(HEARD_IC[v], 22)),
        h('span', { class: 'ob-txt' }, h('b', {}, fe(`ob.h.${v}` as FrontKey)))], (v) => `h-${v}`, a));
    } else if (s === 'heardSay') line = fe(`ob.hs.${heard ?? 'other'}` as FrontKey);
    else if (s === 'notes') {
      line = t('nudge.obLine');
      go.textContent = t('nudge.remindMe');
      skip.style.visibility = 'visible';
      body.push(h('div', { class: 'ob-note', 'aria-hidden': 'true' },
        h('span', { class: 'ob-note-ic' }, icon('bell', 16)),
        h('span', { class: 'ob-note-txt' }, h('small', {}, `Monaya · ${t('nudge.now')}`), h('b', {}, t('nudge.riskTitle')), h('span', {}, t('nudge.riskBody')))));
    }
    else if (s === 'coming') {
      line = fe('wg.say');
      // Day 1 can be taken right here (Marwan 2026-12-02): it is this phone's first week, and it goes to the account
      // made later (weekGiftAccount.ts); signing in to an older account brings that account's own calendar instead.
      giftsOn(daysOpened());
      const grid = (stamp?: number): HTMLElement => giftGrid({ small: true, stamp, onClaim: (tile) => void claimToday(tile).then((got) => {
        if (got && got !== 'taken') { const g = grid(got.day - 1); cal.replaceWith(g); cal = g; }
      }) });
      let cal = grid();
      body.push(cal);
    } else if (s === 'done') {
      line = pagesN === null ? fe('ob.doneLater') : t('fs.paceSet', { goal: goalText('pages', goals().pages) });
      go.textContent = fe('ob.start');
      flameEl = h('div', { class: 'ob-flame', 'aria-hidden': 'true' }, flame(1, 76));
      // One quiet line (front-end review G1): progress can follow them to any phone once they sign in on Me.
      if (!account() && signInAvailable()) body.push(h('p', { class: 'ob-hint ob-safe' }, fe('g1.ob')));
    }
    const talk = ask
      ? h('div', { class: 'ob-talk ask' }, a?.el ?? '', h('div', { class: 'ob-bubble' }, bubble))
      : h('div', { class: 'ob-talk' }, h('div', { class: 'ob-bubble' }, bubble), h('div', { class: 'ob-who' }, a?.el ?? '', flameEl ?? ''));
    const page = h('section', { class: `ob-page s-${s}` }, talk, ...body);
    const old = stage.firstElementChild as HTMLElement | null;
    const x = (document.documentElement.dir === 'rtl' ? -1 : 1) * dir;
    const slid = !!old && !reduced();
    if (old && !reduced()) {
      old.animate([{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: `${-40 * x}px 0` }], { duration: 220, easing: 'ease-in', fill: 'forwards' }).onfinish = () => old.remove();
      page.animate([{ opacity: 0, translate: `${48 * x}px 0` }, { opacity: 1, translate: '0 0' }], { duration: 360, delay: 120, easing: 'cubic-bezier(.2,.9,.3,1.15)', fill: 'backwards' });
    } else old?.remove();
    stage.append(page);
    const na = a && (a as StageActor).native ? a as StageActor : null;
    if (onStage && onStage !== na) onStage.hide(slid ? -40 * x : 0, slid ? 220 : 0);
    // The native character slides in with its page (the same 48 px, delay and easing), or fades in with the dialog.
    na?.show(slid ? 48 * x : 0, slid ? 120 : 0, slid ? 360 : 380);
    onStage = na;
    say(bubble, line, a);
    warmNext();
    if (s === 'done') setTimeout(() => sfx.shimmer(), 420);
    setTimeout(() => cueFor(s, a), s === 'hi' ? 380 : ASKS.has(s) ? 900 : 420);
  }


  // On the phone (Marwan 2026-12-02): one native screen, one character that glides between places, words and choices
  // sliding (native/screens/onboard.ts). The same answers, steps and saving as the page's version above.
  let nat: { paint(): void; gone(): void } | null = null;
  if (kitOn()) {
    let hm: HifzGoalModel | null = null, hmLoading = false;
    const why = () => ([...picked].length ? [...picked] : whyNow());
    const WHY_HUE: Record<Why, string> = { read: '#ff12a594', memorise: '#ff4caf2a', understand: '#ff6c5ce7', reels: '#ffff6b4a', dhikr: '#fff59f00' };
    const HEARD_HUE: Record<Heard, string> = { instagram: '#ffd6249f', tiktok: '#ff111111', youtube: '#ffe62117', friend: '#ffff6b4a', store: '#ff12a594', masjid: '#ff6c5ce7', search: '#ff3b82f6', other: '#ff9aa3a0' };
    const view = (): ObView => {
      const s = screens[i];
      const [big] = castOf(s);
      const v: ObView = { s, i, n: screens.length, back: canBack(), skip: s === 'who' || s === 'why' || s === 'pages' || s === 'tasbih' || s === 'hifz' || s === 'heard',
        line: '', opts: [], go: fe('why.go'), goOff: false, ask: !big };
      const o = (id: string, title: string, on: boolean, hue: string, x: Partial<ObOpt> = {}): ObOpt => ({ id, title, on, hue, ...x });
      if (s === 'hi') v.line = fe('ob.hi');
      else if (s === 'who') {
        v.line = fe('ob.who'); v.hint = fe('ob.whoHint'); v.goOff = ageN === null;
        v.age = { n: ageN, quick: AGE_QUICK, label: fe('ob.ageLabel'), less: fe('ob.ageLess'), more: fe('ob.ageMore') };
      } else if (s === 'few') v.line = fe('ob.few');
      else if (s === 'react') {
        v.line = picked.size > 1 ? fe('ob.many') : picked.size ? fe(`ob.${[...picked][0]}` as FrontKey) : fe('ob.none');
      } else if (s === 'why') {
        v.line = fe('why.title'); v.hint = fe('ob.whyHint'); v.goOff = !picked.size;
        v.opts = WHYS.map((w) => o(`w:${w}`, fe(`why.${w}` as FrontKey), picked.has(w), WHY_HUE[w], { ic: WHY_IC[w], sub: fe(`why.${w}Sub` as FrontKey) }));
      } else if (s === 'pages') {
        v.line = fe('ob.pages'); v.hint = fe('ob.pagesHint');
        pagesN ??= why().includes('memorise') ? 2 : 1;
        v.opts = PAGES.map((n) => o(`p:${n}`, goalText('pages', n), pagesN === n, '#ff12a594', { num: String(n), sub: fe('ob.min', { n: PAGE_MIN[n] }), tag: fe(`ob.pn${n}` as FrontKey) }));
      } else if (s === 'pagesSay') v.line = fe(`ob.p${pagesN ?? 1}` as FrontKey);
      else if (s === 'tasbih') {
        v.line = fe('ob.tasbih'); v.hint = fe('ob.tasbihHint'); v.goOff = tasbihN === null;
        v.opts = TASBIH.map((n) => o(`t:${n}`, n ? fe('ob.times', { n }) : fe('ob.tasbihNone'), tasbihN === n, n ? '#fff59f00' : '#ff9aa3a0',
          { num: n ? String(n) : '–', sub: n ? (TASBIH_MIN[n] > 1 ? fe('ob.min', { n: TASBIH_MIN[n] }) : fe('ob.underMin')) : undefined }));
      } else if (s === 'tasbihSay') v.line = fe(`ob.t${tasbihN ?? 0}` as FrontKey);
      else if (s === 'hifz') {
        if (!hm && !hmLoading) { hmLoading = true; void import('./hifzToday').then(async (m) => { hm = await m.hifzGoalModel(); const h0 = hm; nativeHifzSave = () => h0.save(); hifzLine = m.hifzAskLine(); nat?.paint(); }); }
        v.line = hifzLine || fe('ob.pages'); v.hifz = hm; v.goOff = !hm;
      } else if (s === 'heard') {
        v.line = fe('ob.heard'); v.goOff = heard === null;
        v.opts = HEARD.map((x) => o(`h:${x}`, fe(`ob.h.${x}` as FrontKey), heard === x, HEARD_HUE[x], { ic: HEARD_IC[x] }));
      } else if (s === 'heardSay') v.line = fe(`ob.hs.${heard ?? 'other'}` as FrontKey);
      else if (s === 'notes') {
        v.line = t('nudge.obLine'); v.go = t('nudge.remindMe'); v.later = t('nudge.notNow');
        v.note = { app: 'Monaya', when: t('nudge.now'), title: t('nudge.riskTitle'), body: t('nudge.riskBody') };
      }
      else if (s === 'coming') { v.line = fe('wg.say'); v.gifts = true; giftsOn(daysOpened()); if (kitOn()) void import('../native/screens/weekGifts').then((w) => w.warmWeekGifts()); }
      else if (s === 'done') {
        v.line = pagesN === null ? fe('ob.doneLater') : t('fs.paceSet', { goal: goalText('pages', goals().pages) });
        v.go = fe('ob.start'); v.flame = true;
        if (!account() && signInAvailable()) v.safe = fe('g1.ob');
      }
      return v;
    };
    let hifzLine = '';
    const pick = (id: string) => {
      const [k, val] = id.split(':');
      if (id === 'path') setPathMode(!pathMode());
      else if (k === 'w') { const w = val as Why; if (picked.has(w)) picked.delete(w); else { picked.add(w); sfx.pop(picked.size); nat && charState(onStageNat(), 'tap'); } }
      else { if (k === 'p') pagesN = Number(val); if (k === 't') tasbihN = Number(val); if (k === 'h') heard = val as Heard; if (k === 'n') { if (val === '-1' || val === '+1') stepAge(Number(val)); else setAge(Number(val)); } sfx.pop(1); charState(onStageNat(), 'tap'); }
      persist();
      nat?.paint();
    };
    let natMod: typeof import('../native/screens/onboard') | null = null;
    const onStageNat = () => natScreen?.actor('ob');
    let natScreen: { actor(id: string): StageActor | undefined } | null = null;
    draw = () => { if (!ending) persist(); nat?.paint(); };
    d.classList.add('nui-own');
    d.replaceChildren();
    void import('../native/screens/onboard').then((m) => {
      natMod = m;
      const scr = m.mountOnboard(d, {
        code, view, pick, next: () => next(), back: () => { if (canBack()) { i = step(i, -1); draw(-1); } }, skip: () => skip.click(),
        gifts: () => { void import('../native/screens/weekGifts').then((w) => w.openWeekGiftsNative()); },
        hifzChanged: () => {},
        cue: (s, a) => cueFor(s as Screen, a),
      });
      nat = scr; natScreen = scr as never;
    });
    void natMod;
    d.addEventListener('close', () => { nat?.gone(); nat = null; });
  }

  /** The daily goals from the answers: the nearest pace as a base, then the pages and the tasbih as said. */
  const apply = () => {
    if (pagesN === null || preview) return;
    choosePace(pagesN >= 5 ? 'devoted' : pagesN >= 2 ? 'steady' : 'gentle');
    const g = goals();
    g.pages = pagesN;
    if (tasbihN !== null) g.dhikr = tasbihN ? { subhan: tasbihN } : {};
    setGoals(g);
    tailor(asked ? whyNow() : [...picked]);
  };
  const whyNow = (): Why[] => { try { return JSON.parse(localStorage.getItem('whyHere') ?? '[]'); } catch { return []; } };
  // The phone's notification ask no longer comes as the onboarding ends (design guidelines 2026-12-22): it waits for the
  // first good moment, the first lesson finished or the first flame lit, with its reason (afterGoodMoment in nudges.ts).
  const finish = () => {
    if (ending) return;
    ending = true;
    if (!preview) mark('ev:ob-finish');
    if (!preview) { markOnboarded(); keepProgress(null); }
    window.clearTimeout(typing);
    // Opened by the phone's move (`nt-still`): the phone fades it away from a picture, so it closes at once, the
    // character with it a moment later (it is in the picture); otherwise the page's own fade.
    const nat = d.classList.contains('nt-still');
    if (!nat) d.classList.add('out');
    const st = onStage;
    if (nat) setTimeout(() => st?.hide(0, 0), 280); else st?.hide(0, reduced() ? 0 : 300);
    onStage = null;
    setTimeout(() => {
      d.close();
      if (preview) return;
      // Path mode lands on the Learn path first, then the tour starts there (it used to be skipped).
      const toPath = pathMode() && !location.hash.startsWith('#/learn');
      if (toPath) location.hash = '#/learn';
      // Then the guided tour through the tabs (owner request 2026-11-30), required too: pending until it is finished.
      void import('./guide').then((m) => { m.markGuidePending(); setTimeout(() => m.startGuide(), toPath ? 1200 : 500); });
    }, nat || reduced() ? 0 : 300);
  };
  const next = () => {
    const s = screens[i];
    // Where new people stop in the conversation (usage counts, no id): ev:ob-pages, ev:ob-heard…
    if (!preview) mark(`ev:ob-${s.toLowerCase()}`);
    if (s === 'why' && !preview) saveWhy([...picked]);
    if (s === 'tasbihSay' || s === 'tasbih') apply();
    if (s === 'hifz') { if (!preview) { hifzForm?.save(); (nativeHifzSave as (() => void) | null)?.(); } sfx.shimmer(); }
    if (s === 'heard' && heard && !preview) { try { localStorage.setItem('heardFrom', heard); } catch { /* private */ } mark(`ev:heard-${heard}`); }
    if (s === 'who' && age && !preview) { setLearnerAge(age); mark(`ev:age-${age}`); }
    if (s === 'notes' && !preview) {
      // Our yes first, then the phone's own prompt over this screen; the flow goes on whatever the answer.
      haptic(12);
      void import('../data/notesAsk').then((m) => m.noteAsked());
      void import('./nudges').then((m) => m.requestNotes()).then((ok) => { mark(`ev:ob-notes-${ok ? 'yes' : 'no'}`); }).catch(() => {});
    }
    haptic(12);
    sfx.tick();
    const j = step(i, 1);
    if (j >= screens.length) { finish(); return; }
    i = j;
    draw(1);
  };
  go.onclick = next;
  const canBack = () => step(i, -1) >= 0;
  back.onclick = () => { if (canBack()) { i = step(i, -1); draw(-1); } };
  skip.onclick = () => {
    const s = screens[i];
    if (s === 'why') { picked.clear(); if (!preview) saveWhy([]); i = step(i, 1); draw(1); return; }
    // The hifz goal has no answer screen: skipping it goes on to the next question.
    if (s === 'hifz') { const j = step(i, 1); if (j >= screens.length) { finish(); return; } i = j; draw(1); return; }
    // Skipping a question also skips the character's answer to it.
    if (s === 'pages') pagesN = null;
    if (s === 'tasbih') { tasbihN = null; apply(); }
    if (s === 'heard') heard = null;
    if (s === 'notes') {
      if (!preview) { void import('../data/notesAsk').then((m) => m.noteAsked()); mark('ev:ob-notes-later'); }
      const j = step(i, 1); if (j >= screens.length) { finish(); return; } i = j; draw(1); return;
    }
    if (s === 'who') { age = null; ageN = null; }
    i = Math.min(screens.length - 1, i + 2);
    if (!shown(screens[i])) i = Math.min(screens.length - 1, step(i, 1));
    if (i === screens.length - 1 && screens[i] !== 'done') { finish(); return; }
    draw(1);
  };
  // Android back / Esc steps back a screen; on the first it stays (onboarding is finished, never closed).
  d.addEventListener('cancel', (e) => { e.preventDefault(); if (preview && !canBack()) { d.close(); return; } if (canBack()) { i = step(i, -1); draw(-1); } });
  d.addEventListener('close', () => {
    onStage?.hide(0, 0);
    onStage = null;
    for (const r of ready.values()) (r as StageActor | null)?.hide?.(0, 0);
    if (screens[i] === 'why' && !asked && !preview) saveWhy([...picked]);
    d.remove();
  });
  document.body.append(d);
  d.showModal();
  coverWhileOpen(d);
  draw(1);
}

interface Progress { at: number; asked: boolean; screens: Screen[]; i: number; picked: Why[]; pagesN: number | null; tasbihN: number | null; heard: Heard | null; age?: Age | null }
const KEY = 'obProgress';
function keptProgress(): Progress | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Progress | null;
    return v && typeof v.at === 'number' && Array.isArray(v.screens) ? v : null;
  } catch { return null; }
}
function keepProgress(p: Progress | null) {
  try { if (p) localStorage.setItem(KEY, JSON.stringify(p)); else localStorage.removeItem(KEY); } catch { /* private */ }
}
