// A course lesson on the web (#/learn/c/{course}/{unit}/{n}). The lesson itself (cards, answers, lamps, the end) is the
// shared engine in courseRun.ts; this screen only draws its state. On the phone the lesson is built by
// native/screens/courseLesson.ts instead, and no web lesson is made at all.
import { FLAG } from './courseModel';
import './course.css';
import { isTopic } from '../data/courses';
import { ct } from '../i18n/course';
import { t } from '../i18n';
import { HARD_LIGHT, LessonRun, prepareLesson, stopLessonAudio, type Kind } from './courseRun';
import { coachEl, pieceText, vDom, type Opt } from './courseCards';
import { h } from './dom';
import { svgOf } from './flat';
const MIC = '<rect x="8.5" y="2.5" width="7" height="12" rx="3.5" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>';
import { lampRow, lampsOut } from './learnLamps';

export { unitTitle } from './courseRun';
export { itemsOf, type Items } from './courseRun';

export async function showCourseLesson(root: HTMLElement, c: Kind, unitId: string, which: string): Promise<() => void> {
  const { coursesNative } = await import('../native/courseUi');
  if (coursesNative()) return (await import('../native/screens/courseLesson')).mountCourseLesson(c, unitId, which);
  root.classList.add('learn', 'cl-screen');
  if (isTopic(c)) root.classList.add('hadithy');
  const back = () => { location.hash = '#/learn'; };
  root.append(h('div', { class: 'cl-loading', 'aria-busy': 'true' }));
  const prep = await prepareLesson(c, unitId, which);
  root.replaceChildren();
  if (prep === 'back') { back(); return () => {}; }
  if (prep === 'empty') {
    root.append(h('div', { class: 'cl-empty' }, h('p', {}, ct('c.offline')), h('button', { class: 'cl-btn', type: 'button', onclick: back }, ct('c.continue'))));
    return stopLessonAudio;
  }

  const bar = h('i', { class: 'cl-fill' });
  const quit = h('button', { class: 'cl-x', type: 'button', 'aria-label': ct('c.quit'), onclick: () => run.askQuit() }, '✕');
  const barEl = h('div', { class: 'cl-bar' }, bar);
  const more = h('button', { class: 'cl-more', type: 'button', 'aria-label': ct('c.settings'), onclick: () => run.openOpts() }, '⋯');
  const top = h('header', { class: 'cl-top' }, quit, barEl, prep.test || prep.mode ? h('span') : lampRow('cl-lamps'), more);
  const stage = h('main', { class: 'cl-stage' });
  const foot = h('footer', { class: 'cl-foot' });
  const comboEl = h('div', { class: 'cl-combo', 'aria-live': 'polite' });
  root.append(top, stage, comboEl, foot);
  let cheersSeen = 0, cardEl: HTMLElement | null = null, sheetShown = false, outShown = false, endShown = false;
  // "Wait, don't go!" (Duolingo's quit sheet): the character asks to stay; Keep learning / End lesson.
  let waitEl: HTMLElement | null = null;
  // The lesson's ⋯: slow audio, can't listen now, how to read the Arabic, its size, easier questions.
  let optsEl: HTMLElement | null = null;
  function showOpts() {
    optsEl?.remove(); optsEl = null;
    root.dataset.ar = String(run.opts.size ?? 0);
    if (!run.setting) return;
    const o = run.opts;
    const sw = (label: string, on: boolean, f: () => void) => h('button', { class: `cl-opt${on ? ' on' : ''}`, type: 'button', role: 'switch', 'aria-checked': String(on), onclick: f }, h('span', {}, label), h('i', { 'aria-hidden': 'true' }));
    optsEl = h('div', { class: 'cl-wait', role: 'dialog', 'aria-modal': 'true', onclick: (e: Event) => { if (e.target === optsEl) run.openOpts(); } },
      h('div', { class: 'cl-wait-card cl-opts-card' }, h('h3', {}, ct('c.settings')),
        sw(ct('c.slow'), !!o.slow, () => run.setOpt({ slow: !o.slow })),
        sw(ct('c.translit'), !!o.translit, () => run.setOpt({ translit: !o.translit })),
        sw(ct('c.easy'), !!o.easy, () => run.setOpt({ easy: !o.easy })),
        h('div', { class: 'cl-opt' }, h('span', {}, ct('c.arSize')), h('span', { class: 'cl-sizes' }, ...[0, 1, 2].map((k) =>
          h('button', { class: (o.size ?? 0) === k ? 'on' : '', type: 'button', onclick: () => run.setOpt({ size: k as 0 | 1 | 2 }) }, 'ع')))),
        h('button', { class: 'cl-btn ghost', type: 'button', onclick: () => run.quiet() }, ct('c.quiet')),
        h('p', { class: 'cl-wait-s' }, ct('c.quietSub')),
        h('button', { class: 'cl-btn go', type: 'button', onclick: () => run.openOpts() }, ct('c.close'))));
    root.append(optsEl);
  }
  function showWait() {
    if (run.asking && !waitEl) {
      waitEl = h('div', { class: 'cl-wait', role: 'dialog', 'aria-modal': 'true' },
        h('div', { class: 'cl-wait-card' }, coachEl(ct('c.waitTitle'), false), h('p', { class: 'cl-wait-s' }, ct('c.waitSub')),
          h('button', { class: 'cl-btn go', type: 'button', onclick: () => run.stay() }, ct('c.keepGoing')),
          h('button', { class: 'cl-wait-end', type: 'button', onclick: () => run.quit() }, ct('c.endLesson'))));
      root.append(waitEl);
      waitEl.firstElementChild!.animate?.([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,.8,.2,1)' });
    } else if (!run.asking && waitEl) { waitEl.remove(); waitEl = null; }
  }
  // Lesson complete (Duolingo's end screen): the user's own character cheering, the title, three tiles, Continue.
  let page2: (() => void) | null = null;
  function showEnd() {
    endShown = true;
    top.hidden = true;
    const e = run.end!;
    const me = h('div', { class: 'cl-end-me' });
    const tile = (cls: string, head: string, v: string) => h('div', { class: `cl-tile ${cls}` }, h('b', {}, head), h('span', {}, v));
    stage.replaceChildren(h('section', { class: `cl-end${e.pass ? '' : ' fail'}` }, me,
      h('h2', { class: 'cl-end-t' }, e.title), h('p', { class: 'cl-end-s' }, e.sub),
      h('div', { class: 'cl-tiles' }, tile('xp', ct('c.xp'), `+${e.xp}`), tile('time', t('morning.time'), e.time),
        tile(e.flawless ? 'xp' : 'acc', ct('c.accuracy'), e.flawless ? ct('c.perfect') : `${e.acc}%`)),
      e.bonus ? h('p', { class: 'cl-bonus' }, ct('c.perfectBonus', { n: e.bonus })) : ''));
    page2 = () => stage.replaceChildren(h('section', { class: 'cl-end cl-end2' },
      e.quest ? h('div', { class: 'cl-quest' }, h('b', {}, ct('c.quest')), h('p', {}, e.quest)) : '',
      e.league || e.wquest ? h('div', { class: 'cl-league' }, e.league ? h('b', {}, e.league) : '',
        e.wquest ? h('p', {}, `${ct('c.weekQuest')} · ${e.wquest.done}/${e.wquest.target}`) : '',
        e.wquest ? h('span', { class: 'cl-wq' }, h('i', { style: `transform:scaleX(${e.wquest.done / e.wquest.target})` })) : '') : ''));
    if (e.legend) stage.firstElementChild?.classList.add('legend');
    // the numbers count up as each tile lands
    stage.querySelectorAll<HTMLElement>('.cl-tile span').forEach((el, k) => countUp(el, 300 + k * 120));
    foot.replaceChildren(h('button', { class: 'cl-btn', type: 'button', onclick: () => { run.endGo(); if (run.endPage === 1 && page2) { page2(); page2 = null; } } }, ct('c.continue')));
    void import('./actor').then(({ actor }) => { const a = actor('cl-end-a'); if (a) { me.append(a.el); if (e.pass) setTimeout(() => a.cheer(2400), 250); } });
  }

  const optBtn = (o: Opt, cls: string, onclick?: () => void) => h('button', {
    class: `cl-opt${o.ar ? ' ar' : ''}${cls ? ` ${cls}` : ''}`, type: 'button', lang: o.ar ? 'ar' : undefined, dir: o.ar ? 'rtl' : undefined,
    disabled: !onclick, onclick }, o.label);

  function draw() {
    bar.style.transform = `scaleX(${run.progress})`;
    barEl.classList.toggle('hot', run.hot);
    if (run.sheet?.ok && run.cheer && run.cheers !== cheersSeen) { barEl.classList.remove('boom'); void barEl.offsetWidth; barEl.classList.add('boom'); }
    showWait(); showOpts();
    if (run.done) { stage.replaceChildren(); foot.replaceChildren(); return; }
    if (run.end) { if (!endShown) showEnd(); return; }
    if (run.out) {
      if (!outShown) { stage.replaceChildren(lampsOut({ resume: () => run.resume(), back: true })); foot.replaceChildren(); outShown = true; }
      return;
    }
    outShown = false;
    const card = run.card!;
    const el = h('section', { class: 'cl-card' });
    if (card.k === 'read') {
      el.append(vDom(card.view));
      if (card.speak) {
        // Speaking: the words light as the phone hears them; nothing counts against the learner.
        const sp = run.speech;
        const label = sp?.done ? ct('c.speakDone') : sp?.on ? ct('c.speakListening') : ct('c.speakTap');
        el.append(h('div', { class: 'cl-speak' },
          h('p', { class: `cl-speak-ar${card.speakQ ? ' q' : ''}`, lang: 'ar', dir: 'rtl' }, ...card.speak.split(' ').flatMap((w, k) => [h('span', { class: sp?.said.has(k) ? 'said' : '' }, w), ' '])),
          h('button', { class: `cl-mic${sp?.on ? ' on' : ''}${sp?.done ? ' done' : ''}`, type: 'button', onclick: () => void run.speakToggle() },
            svgOf('0 0 24 24', MIC, 30), h('span', {}, label)),
          sp?.fail ? h('p', { class: 'cl-speak-fail' }, sp.fail) : ''));
      }
    } else {
      if (card.hard) el.append(h('span', { class: 'cl-hard' }, `${ct('c.hard')} · +${HARD_LIGHT} ✦`));
      el.append(h('div', { class: 'cl-q', role: 'heading', 'aria-level': '2' }, coachEl(card.prompt, !!run.sheet?.ok)));
      // The text asked about and the answers each keep their own part of the screen and scroll on their own (Marwan 2026-12-07).
      const split = card.k !== 'match' && !!card.body?.length;
      if (split) { el.classList.add('split'); el.append(h('div', { class: 'cl-ask' }, vDom(card.body!))); }
      const ans = split ? h('div', { class: 'cl-ans' }) : el;
      if (card.k === 'choice') {
        ans.append(h('div', { class: 'cl-opts' }, ...card.opts.map((o, k) => optBtn(o,
          run.sheet ? (k === (card.use !== undefined ? run.pick : card.right) ? 'ok' : k === run.pick ? 'bad' : '') : run.pick === k ? 'on' : '',
          run.sheet ? undefined : () => run.choose(k)))));
      } else if (card.k === 'order') {
        const piece = (k: number) => h('button', { class: `cl-piece${card.ar ? ' ar' : ''}`, type: 'button', lang: card.ar ? 'ar' : undefined, onclick: () => run.tapPiece(k) }, pieceText(card, k));
        const d = card.ar ? 'rtl' : card.dir;
        ans.append(
          h('div', { class: `cl-line${card.ar ? ' ar' : ''}`, dir: d }, ...run.chosen.map(piece)),
          h('div', { class: `cl-bank${card.ar ? ' ar' : ''}`, dir: d }, ...run.bank.filter((k) => !run.chosen.includes(k)).map(piece)));
      } else {
        const col = (s: 'l' | 'r') => h('div', { class: 'cl-col' }, ...(s === 'l' ? run.L : run.R).map((k) => {
          const st = run.matched.has(k) ? 'ok' : run.bad?.side === s && run.bad.k === k ? 'bad' : s === 'l' && run.left === k ? 'on' : '';
          const b = optBtn(card.pairs[k][s === 'l' ? 0 : 1], `cl-m ${st}`, run.matched.has(k) || run.sheet ? undefined : () => run.tapMatch(s, k));
          b.dataset.side = s; b.dataset.k = String(k);
          return b;
        }));
        el.append(h('div', { class: 'cl-match' }, col('l'), col('r')));
      }
      if (ans !== el) el.append(ans);
    }
    // The card slides in when it is new; otherwise it is redrawn in place.
    const isNew = run.fresh || !cardEl;
    stage.replaceChildren(el);
    if (isNew) el.animate?.([{ transform: 'translateX(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 250, easing: 'cubic-bezier(.2,.8,.2,1)' });
    cardEl = el;
    if (run.cheers !== cheersSeen) {
      cheersSeen = run.cheers;
      comboEl.textContent = ct('c.combo', { n: run.cheer });
      comboEl.classList.remove('show'); void comboEl.offsetWidth; comboEl.classList.add('show');
    }
    if (run.sheet) {
      const s = run.sheet;
      const sheet = h('div', { class: `cl-sheet ${s.ok ? 'good' : 'bad'}`, role: 'status' },
        h('div', { class: 'cl-sheet-t' }, h('span', { class: 'cl-sheet-i', 'aria-hidden': 'true' }, s.ok ? '✓' : '✕'), h('strong', {}, s.title),
          h('button', { class: 'cl-flag', type: 'button', onclick: () => run.report() }, flagIcon(), ct('c.report'))),
        s.answer ? h('p', { class: `cl-ans${s.answer.ar ? ' ar' : ''}`, lang: s.answer.ar ? 'ar' : undefined, dir: s.answer.ar ? 'rtl' : undefined }, s.answer.label) : '',
        s.why ? h('p', { class: 'cl-why' }, h('strong', {}, ct('c.why')), ' ', s.why) : '',
        h('button', { class: `cl-btn ${s.ok ? 'go' : 'bad'}`, type: 'button', onclick: () => run.next() }, ct('c.next')));
      foot.replaceChildren(sheet);
      if (!sheetShown) sheet.animate?.([{ transform: 'translateY(100%)' }, { transform: 'translateY(-4px)', offset: 0.8 }, { transform: 'none' }], { duration: 220, easing: 'ease-out' });
      sheetShown = true;
      return;
    }
    sheetShown = false;
    if (card.k === 'read') foot.replaceChildren(
      h('button', { class: 'cl-btn go', type: 'button', onclick: () => run.continueRead() }, ct('c.continue')),
      card.speak && !run.speech?.done ? h('button', { class: 'cl-btn ghost', type: 'button', onclick: () => run.noSpeak() }, ct('c.speakCant')) : '');
    else if (card.k === 'match') foot.replaceChildren();
    else foot.replaceChildren(h('button', { class: 'cl-btn', type: 'button', disabled: !run.canCheck, onclick: () => run.check() }, ct('c.check')));
  }

  const run: LessonRun = new LessonRun(prep, draw, back);
  (globalThis as { __courseRun?: LessonRun }).__courseRun = run; // (benches read the state to pick answers)
  draw();
  return stopLessonAudio;
}

/** A tile's number counting up from 0 (its sign, unit and % kept). */
function countUp(el: HTMLElement, delay: number) {
  const m = /^(\D*)(\d+)(.*)$/.exec(el.textContent ?? '');
  if (!m || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const to = Number(m[2]), t0 = performance.now() + delay;
  el.textContent = `${m[1]}0${m[3]}`;
  const step = (now: number) => {
    const f = Math.min(1, Math.max(0, (now - t0) / 700));
    el.textContent = `${m[1]}${Math.round(to * (1 - (1 - f) ** 3))}${m[3]}`;
    if (f < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/** The report flag, drawn (never a text glyph). */
function flagIcon(): SVGSVGElement {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('width', '15'); s.setAttribute('height', '15'); s.setAttribute('aria-hidden', 'true');
  s.innerHTML = FLAG;
  return s;
}
