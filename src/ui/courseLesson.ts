// A course lesson on the web (#/learn/c/{course}/{unit}/{n}). The lesson itself (cards, answers, lamps, the end) is the
// shared engine in courseRun.ts; this screen only draws its state. On the phone the lesson is built by
// native/screens/courseLesson.ts instead, and no web lesson is made at all.
import { warmScene } from './courseScenes';
import { FLAG } from './courseModel';
import './course.css';
import { isTopic } from '../data/courses';
import { courseOpts } from '../data/courseOpts';
import { ct } from '../i18n/course';
import { lang, t } from '../i18n';
import '../i18n/late'; // the English strings outside the first page
import { COUNT_ROUND, HARD_LIGHT, LessonRun, prepareLesson, stopLessonAudio, type Kind } from './courseRun';
import { cardKit, castEl, coachEl, pieceText, vDom, type Opt, type Card, type V } from './courseCards';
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
  cardKit.draw = true;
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
  const clockEl = h('span', { class: 'cl-clock', 'aria-live': 'off' });
  const top = h('header', { class: 'cl-top' }, quit, barEl, prep.mode === 'timed' ? clockEl : prep.test || prep.mode || courseOpts().kids ? h('span') : lampRow('cl-lamps'), more);
  const stage = h('main', { class: 'cl-stage' });
  const foot = h('footer', { class: 'cl-foot' });
  const comboEl = h('div', { class: 'cl-combo', 'aria-live': 'polite' });
  // three small dots per key line (the Prophet's ﷺ three times): filled as each meeting is done; a kept line pulses
  const dotsEl = h('div', { class: 'cl-dots', 'aria-label': ct('c.mlineKept') });
  let keptSeen = 0;
  const drawDots = () => {
    dotsEl.hidden = !run.dots.length;
    dotsEl.replaceChildren(...run.dots.map((d) => h('span', { class: `cl-dot3${d.ln === run.keptLn && run.kept !== keptSeen ? ' kept' : ''}` }, ...[0, 1, 2].map((j) => h('i', { class: j < d.n ? 'on' : '' })))));
    keptSeen = run.kept;
  };
  root.append(top, dotsEl, stage, comboEl, foot);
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
        sw(ct('c.autoVoice'), !o.noAuto, () => run.setOpt({ noAuto: !o.noAuto })),
        sw(ct('c.translit'), !!o.translit, () => run.setOpt({ translit: !o.translit })),
        run.p.method && lang() !== 'ar' ? sw(ct('c.mwholeAr'), !!o.whole, () => run.setOpt({ whole: !o.whole })) : null,
        sw(ct('c.easy'), !!o.easy, () => run.setOpt({ easy: !o.easy })),
        sw(ct('c.kids'), !!o.kids, () => run.setOpt({ kids: !o.kids })),
        h('div', { class: 'cl-opt' }, h('span', {}, ct('c.arSize')), h('span', { class: 'cl-sizes' }, ...[0, 1, 2].map((k) =>
          h('button', { class: (o.size ?? 0) === k ? 'on' : '', type: 'button', onclick: () => run.setOpt({ size: k as 0 | 1 | 2 }) }, 'ع')))),
        h('button', { class: 'cl-btn ghost', type: 'button', onclick: () => run.guide() }, ct('c.guidebook')),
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
  // After the streak: today's goals fill from where they stood; a goal this lesson met offers its chest (or Later).
  let goalsShown = false;
  function showGoals() {
    goalsShown = true;
    const e = run.end!, gs = e.goals ?? [];
    stage.replaceChildren(h('section', { class: 'cl-end cl-goals' }, h('h2', { class: 'cl-end-t' }, ct('c.goalsToday')),
      ...gs.map((g) => {
        const fill = h('i', { style: `transform:scaleX(${Math.min(1, g.from / g.target)})` });
        requestAnimationFrame(() => setTimeout(() => { fill.style.transform = `scaleX(${Math.min(1, g.done / g.target)})`; }, 250));
        return h('div', { class: `cl-goal${g.met ? ' met' : ''}${g.moved ? ' moved' : ''}` },
          h('div', { class: 'cl-goal-t' }, h('b', {}, g.label), h('span', {}, g.met ? '✓' : `${Math.min(g.done, g.target)}/${g.target}`)),
          h('span', { class: 'cl-goal-bar' }, fill));
      })));
    foot.replaceChildren(...(e.chest ? [
      h('button', { class: 'cl-btn', type: 'button', onclick: () => run.endGo(true) }, ct('c.openChest')),
      h('button', { class: 'cl-btn ghost', type: 'button', onclick: () => run.endGo(false) }, ct('c.chestLater'))]
      : [h('button', { class: 'cl-btn', type: 'button', onclick: () => run.endGo() }, ct('c.continue'))]));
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
      h('div', { class: 'cl-tiles' }, tile('xp', ct('c.tTotal'), `+${e.xp}`),
        tile(e.flawless ? 'xp' : 'acc', e.flawless ? ct('c.perfect').replace(/[!！]$/, '') : e.acc >= 90 ? ct('c.tAmazing') : e.acc >= 75 ? ct('c.tGreat') : e.acc >= 60 ? ct('c.tGood') : ct('c.accuracy'), `${e.flawless ? 100 : e.acc}%`),
        tile('time', ct('c.tTime'), e.time)),
      e.boost ? h('p', { class: 'cl-light' }, `2× ${e.boost}`) : '',
      e.light ? h('p', { class: 'cl-light' }, ct('c.lightWon', { n: e.light })) : '',
      e.bonus ? h('p', { class: 'cl-bonus' }, ct('c.perfectBonus', { n: e.bonus })) : '',
      ...(e.best ?? []).map((b) => h('p', { class: 'cl-best' }, '★ ', b)),
      e.pass && e.next && !e.review?.length ? h('div', { class: 'cl-next' }, h('b', {}, ct('c.upNext')), h('span', {}, e.next)) : '',
      e.review?.length ? h('div', { class: 'cl-review' }, h('b', { class: 'cc-kicker' }, ct('c.toReview')), ...e.review.map((l) => h('div', { class: 'cc-echo' },
        h('span', { class: 'cc-ar cc-ar-mid', lang: 'ar', dir: 'rtl' }, l.s),
        l.play ? h('button', { class: 'cc-play', type: 'button', 'aria-label': ct('c.play'), onclick: l.play }, h('span', { 'aria-hidden': 'true' }, '▶')) : ''))) : ''));
    page2 = () => stage.replaceChildren(h('section', { class: 'cl-end cl-end2' },
      e.quest ? h('div', { class: 'cl-quest' }, h('b', {}, ct('c.quest')), h('p', {}, e.quest)) : '',
      e.league || e.wquest ? h('div', { class: 'cl-league' }, e.league ? h('b', {}, e.league) : '',
        e.wquest ? h('p', {}, `${ct('c.weekQuest')} · ${e.wquest.done}/${e.wquest.target}`) : '',
        e.wquest ? h('span', { class: 'cl-wq' }, h('i', { style: `transform:scaleX(${e.wquest.done / e.wquest.target})` })) : '') : ''));
    if (e.legend) stage.firstElementChild?.classList.add('legend');
    // the numbers count up as each tile lands
    stage.querySelectorAll<HTMLElement>('.cl-tile span').forEach((el, k) => countUp(el, 300 + k * 120));
    foot.replaceChildren(h('button', { class: 'cl-btn', type: 'button', onclick: () => { run.endGo(); if (run.endPage === 1 && page2) { page2(); page2 = null; } } }, ct('c.continue')));
    void import('./actor').then(({ actor }) => { const a = actor('cl-end-a'); if (a) { me.append(a.el); if (e.pass) setTimeout(() => void import('./charStates').then(({ charState }) => charState(a, 'big', { ms: 2400 })), 250); } });
  }

  // "You're acing this!" after a strong run: Take the test / Not right now (the test decides, nothing opens without it)
  let jumpShown = false;
  function showJump() {
    jumpShown = true;
    stage.replaceChildren(h('section', { class: 'cl-end cl-jump' }, h('h2', { class: 'cl-end-t' }, ct('c.acing')),
      h('p', { class: 'cl-jump-t' }, run.end?.jump ?? ''), h('p', { class: 'cl-end-s' }, ct('c.acingSub'))));
    foot.replaceChildren(h('button', { class: 'cl-btn', type: 'button', onclick: () => run.endGo(true) }, ct('c.jumpGo')),
      h('button', { class: 'cl-btn cl-btn-alt', type: 'button', onclick: () => run.endGo(false) }, ct('c.notRightNow')));
  }

  const optBtn = (o: Opt, cls: string, onclick?: () => void) => h('button', {
    class: `cl-opt${o.ar ? ' ar' : ''}${cls ? ` ${cls}` : ''}`, type: 'button', lang: o.ar ? 'ar' : undefined, dir: o.ar ? 'rtl' : undefined,
    disabled: !onclick, onclick, 'aria-label': o.pic ? o.label : undefined }, o.pic ? picEl(o.pic) : o.label);

  // A typed answer's field and a tracing canvas live as long as their card (a redraw keeps the text and the strokes).
  let typeEl: { at: number; el: HTMLElement; input: HTMLInputElement } | null = null;
  function typeBox(ar: boolean): HTMLElement {
    if (typeEl?.at !== run.at) {
      const input = h('input', { class: `cl-type${ar ? ' ar' : ''}`, type: 'text', lang: ar ? 'ar' : undefined, dir: ar ? 'rtl' : 'auto', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false',
        placeholder: ct(ar ? 'c.typeAr' : 'c.typeHere') }) as HTMLInputElement;
      input.oninput = () => run.typeText(input.value);
      input.onkeydown = (e) => { if (e.key === 'Enter') { if (run.sheet) run.next(); else run.check(); } };
      typeEl = { at: run.at, el: h('div', { class: 'cl-typewrap' }, input), input };
      setTimeout(() => typeEl?.input.focus(), 260);
    }
    typeEl.input.disabled = !!run.sheet;
    return typeEl.el;
  }
  let traceEl: { n: number; el: HTMLElement } | null = null;
  function traceBox(letter: string): HTMLElement {
    if (traceEl?.n !== run.traceN) traceEl = { n: run.traceN, el: tracer(letter, (v) => run.setTrace(v)) };
    return traceEl.el;
  }

  function draw() {
    bar.style.transform = `scaleX(${run.progress})`;
    drawDots();
    if (run.timed) { clockEl.textContent = `⏱ 0:${String(run.secs).padStart(2, '0')}`; clockEl.classList.toggle('low', run.secs <= 10); }
    barEl.classList.toggle('hot', run.hot);
    barEl.classList.toggle('blaze', run.blaze);
    if (run.sheet?.ok && run.cheer && run.cheers !== cheersSeen) { barEl.classList.remove('boom'); void barEl.offsetWidth; barEl.classList.add('boom'); }
    showWait(); showOpts();
    if (run.done) { stage.replaceChildren(); foot.replaceChildren(); return; }
    if (run.end) { if (!endShown) showEnd(); else if (run.endPage === 2 && !goalsShown) showGoals(); else if (run.endPage === 3 && !jumpShown) showJump(); return; }
    if (run.out) {
      if (!outShown) { stage.replaceChildren(lampsOut({ resume: () => run.resume(), back: true })); foot.replaceChildren(); outShown = true; }
      return;
    }
    outShown = false;
    const card = run.card!;
    // a scene coming up (a hadith's opening or ending) is made ahead while this card is read
    for (const nx of run.cards.slice(run.at + 1, run.at + 3)) if (nx.k === 'read') for (const v of nx.view) if (v.t === 'scene') warmScene(v.id);
    if (run.at + 1 >= run.cards.length && run.p.endScene?.k === 'read') for (const v of run.p.endScene.view) if (v.t === 'scene') warmScene(v.id);
    const el = h('section', { class: 'cl-card' });
    if (card.k === 'read') {
      el.append(vDom(card.view));
      const slot = el.querySelector('.cc-counter-slot'), cv = card.view.find((v) => v.t === 'counter');
      if (slot && cv?.t === 'counter') slot.replaceWith(counterEl(cv));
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
      const body = 'body' in card ? card.body : undefined;
      const split = !!body?.length;
      if (split) { el.classList.add('split'); if ('chatOut' in card && card.chatOut && run.sheet) el.classList.add('told'); el.append(h('div', { class: 'cl-ask' }, vDom(body!))); }
      const ans = split ? h('div', { class: 'cl-ans' }) : el;
      if (card.k === 'choice') { // (Chat it out answered: no options, the reply is in the chat now)
        ans.append(h('div', { class: `cl-opts${card.opts.some((o) => o.pic) ? ' pics' : card.fmt === 'tot' ? ' pair' : card.page ? ' page' : ''}` }, ...(card.chatOut && run.sheet ? [] : card.opts).map((o, k) => optBtn(o,
          run.sheet ? (card.reflect ? (k === run.pick ? 'on' : '') : k === (card.use !== undefined ? run.pick : card.right) || (run.sheet.ok && k === run.pick) ? 'ok' : k === run.pick ? (card.calm ? 'calm' : 'bad') : '') : run.pick === k ? 'on' : '',
          run.sheet ? undefined : () => run.choose(k)))));
      } else if (card.k === 'order') {
        const piece = (k: number) => h('button', { class: `cl-piece${card.ar ? ' ar' : ''}`, type: 'button', lang: card.ar ? 'ar' : undefined, onclick: () => run.tapPiece(k) }, pieceText(card, k));
        const d = card.ar ? 'rtl' : card.dir;
        ans.append(
          h('div', { class: `cl-line${card.ar ? ' ar' : ''}`, dir: d }, ...run.chosen.map(piece)),
          h('div', { class: `cl-bank${card.ar ? ' ar' : ''}`, dir: d }, ...run.bank.filter((k) => !run.chosen.includes(k)).map(piece)));
      } else if (card.k === 'type') {
        ans.append(typeBox(card.ar));
      } else if (card.k === 'trace') {
        ans.append(traceBox(card.letter));
      } else if (card.k === 'sort') {
        ans.append(sortBox(card));
      } else {
        const col = (s: 'l' | 'r') => h('div', { class: 'cl-col' }, ...(s === 'l' ? run.L : run.R).map((k) => {
          const st = run.matched.has(k) ? 'ok' : run.bad?.side === s && run.bad.k === k ? 'bad' : s === 'l' && run.secs === k ? 'on' : '';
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
      const sheet = h('div', { class: `cl-sheet ${s.ok ? 'good' : s.calm ? 'calm' : 'bad'}${s.now ? ' now' : ''}`, role: 'status' },
        h('div', { class: 'cl-sheet-t' }, h('span', { class: 'cl-sheet-i', 'aria-hidden': 'true' }, s.ok ? '✓' : s.calm ? '↻' : '✕'), h('strong', {}, s.title),
          h('button', { class: 'cl-flag', type: 'button', onclick: () => run.report() }, flagIcon(), ct('c.report'))),
        s.answer && !s.cite ? h('p', { class: `cl-ans${s.answer.ar ? ' ar' : ''}`, lang: s.answer.ar ? 'ar' : undefined, dir: s.answer.ar ? 'rtl' : undefined }, s.answer.label) : '',
        s.why ? h('p', { class: 'cl-why' }, h('strong', {}, ct('c.why')), ' ', s.why) : '',
        s.say ? castEl(s.say.id, s.say.who, s.say.s) : '',
        s.cite ? h('div', { class: `cl-cite ${s.cite.myth ? 'myth' : 'fact'}` },
          h('span', { class: 'cl-stamp' }, ct(s.cite.myth ? 'c.myth' : 'c.fact')),
          h('small', {}, s.cite.say ?? ct('c.mythSays')),
          h('p', { class: s.cite.ar ? 'ar' : '', lang: s.cite.ar ? 'ar' : undefined, dir: s.cite.ar ? 'rtl' : undefined }, s.cite.ar ? `«${s.cite.q}»` : `“${s.cite.q}”`),
          h('small', {}, ct('c.source', { s: s.cite.src }))) : '',
        h('button', { class: `cl-btn ${s.ok ? 'go' : s.calm ? 'calm' : 'bad'}`, type: 'button', onclick: () => run.next() }, ct('c.next')));
      foot.replaceChildren(sheet);
      if (!sheetShown) sheet.animate?.([{ transform: 'translateY(100%)' }, { transform: 'translateY(-4px)', offset: 0.8 }, { transform: 'none' }], { duration: 220, easing: 'ease-out' });
      sheetShown = true;
      return;
    }
    sheetShown = false;
    if (card.k === 'read') foot.replaceChildren(
      h('button', { class: 'cl-btn go', type: 'button', disabled: !!card.count && run.count < card.count, onclick: () => run.continueRead() }, ct('c.continue')),
      card.speak && !run.speech?.done ? h('button', { class: 'cl-btn ghost', type: 'button', onclick: () => run.noSpeak() }, ct('c.speakCant')) : '');
    else if (card.k === 'match' || card.k === 'sort') foot.replaceChildren();
    else foot.replaceChildren(h('button', { class: 'cl-btn', type: 'button', disabled: !run.canCheck, onclick: () => run.check() }, ct('c.check')));
  }

  /** Say it along: the dhikr, a big ring tapped each time it is said; the ring breathes at an easy pace and changes
   *  colour every few taps (a round); the book's count stays in sight. */
  function counterEl(v: Extract<V, { t: 'counter' }>): HTMLElement {
    const k = run.count, done = k >= v.n, round = Math.floor(Math.min(k, v.n - 1) / COUNT_ROUND);
    const deg = Math.round((k / v.n) * 360);
    const ring = h('button', { class: `cc-count r${round % 4}${done ? ' done' : ''}`, type: 'button', style: `--deg:${deg}deg`, 'aria-label': ct('c.countTap'), onclick: () => run.countTap() },
      h('span', { class: 'cc-count-n' }, String(k)), h('small', {}, `/ ${v.n}`));
    if (k) ring.animate?.([{ transform: 'scale(.94)' }, { transform: 'scale(1.03)' }, { transform: 'none' }], { duration: 220, easing: 'ease-out' });
    return h('div', { class: 'cc-counter' },
      v.s ? h('p', { class: `cc-ar${v.q ? ' q' : ''}`, lang: 'ar', dir: 'rtl' }, v.s) : '',
      ring,
      h('p', { class: 'cc-ref muted small' }, done ? ct('c.countDone') : v.of > v.n ? ct('c.countOf', { n: v.n, m: v.of }) : ct('c.countTap')));
  }
  /** This or that, swiped: the lesson on top (drag it right for this hadith, left for another; or the two buttons), a run counter */
  function sortBox(card: Extract<Card, { k: 'sort' }>): HTMLElement {
    const n = card.items.length, at = Math.min(run.sortAt, n - 1), done = run.sortAt >= n;
    const rtl = document.documentElement.dir === 'rtl';
    const top = h('div', { class: 'cl-sort-card', role: 'group' }, h('span', { class: 'cl-sort-n' }, ct('c.sortOf', { n: Math.min(run.sortAt + 1, n), m: n })), h('p', {}, card.items[at].s));
    const fly = run.sortFly;
    const gone = fly && run.fresh === false ? h('div', { class: `cl-sort-card gone ${fly.mine !== rtl ? 'r' : 'l'} ${fly.ok ? 'ok' : 'bad'}` }, h('p', {}, card.items[fly.k].s)) : '';
    if (!done && !run.sheet) {
      let x0 = 0, dx = 0, id = -1;
      top.addEventListener('pointerdown', (e) => { id = e.pointerId; x0 = e.clientX; dx = 0; top.setPointerCapture(id); top.style.transition = 'none'; });
      top.addEventListener('pointermove', (e) => { if (e.pointerId !== id) return; dx = e.clientX - x0; top.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`; top.classList.toggle('lean-r', dx > 30); top.classList.toggle('lean-l', dx < -30); });
      const up = (e: PointerEvent) => { if (e.pointerId !== id) return; id = -1; top.style.transition = ''; if (Math.abs(dx) > 80) run.sortPick((dx > 0) !== rtl); else { top.style.transform = ''; top.classList.remove('lean-r', 'lean-l'); } };
      top.addEventListener('pointerup', up); top.addEventListener('pointercancel', up);
    } else if (done) top.classList.add('empty');
    const btns = h('div', { class: 'cl-sort-btns' },
      h('button', { class: 'cl-btn ghost', type: 'button', disabled: done || !!run.sheet, onclick: () => run.sortPick(false) }, `${rtl ? '→' : '←'} ${card.sides?.[1] ?? ct('c.sortNot')}`),
      h('button', { class: 'cl-btn ghost mine', type: 'button', disabled: done || !!run.sheet, onclick: () => run.sortPick(true) }, `${card.sides?.[0] ?? ct('c.sortMine')} ${rtl ? '←' : '→'}`));
    const runEl = run.sortRun >= 2 ? h('span', { class: 'cl-sort-run' }, ct('c.sortRun', { n: run.sortRun })) : '';
    return h('div', { class: 'cl-sort' }, h('div', { class: 'cl-sort-stack' }, done ? '' : top, gone), runEl, btns);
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

/** A picture answer (a whole <svg>, drawn in code). */
function picEl(svg: string): HTMLElement {
  const el = h('span', { class: 'cl-pic', 'aria-hidden': 'true' });
  el.innerHTML = svg;
  return el;
}

/** Trace the letter: its shape faint on a square; the finger's strokes are measured against it (how much of the shape
 *  they cover, how much falls outside), told back after each stroke. Clear starts again. */
function tracer(letter: string, told: (score: number) => void): HTMLElement {
  const S = 280, dpr = Math.min(2, devicePixelRatio || 1);
  const cv = h('canvas', { class: 'cl-trace-c', width: String(S * dpr), height: String(S * dpr), 'aria-label': letter }) as HTMLCanvasElement;
  const cx = cv.getContext('2d')!;
  cx.scale(dpr, dpr);
  const font = `${Math.round(S * 0.62)}px "Amiri Quran", AmiriQuran, "Noto Naskh Arabic", serif`;
  // the letter's own pixels, once (the mask)
  const mask = document.createElement('canvas'); mask.width = S; mask.height = S;
  const mx = mask.getContext('2d', { willReadFrequently: true })!;
  const ink = getComputedStyle(document.documentElement).getPropertyValue('--text').trim() || '#3c3c3c';
  const guide = () => {
    cx.clearRect(0, 0, S, S);
    cx.save(); cx.font = font; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.direction = 'rtl';
    cx.globalAlpha = 0.16; cx.fillStyle = ink; cx.fillText(letter, S / 2, S * 0.46);
    cx.restore();
  };
  let lit: Uint8Array | null = null, litN = 0;
  const shape = () => {
    mx.clearRect(0, 0, S, S); mx.font = font; mx.textAlign = 'center'; mx.textBaseline = 'middle'; mx.direction = 'rtl';
    mx.fillStyle = '#000'; mx.fillText(letter, S / 2, S * 0.46);
    const d = mx.getImageData(0, 0, S, S).data;
    lit = new Uint8Array(S * S); litN = 0;
    for (let i = 0; i < S * S; i++) if (d[i * 4 + 3] > 100) { lit[i] = 1; litN++; }
  };
  void document.fonts?.load(font, letter).then(() => { guide(); shape(); }).catch(() => { guide(); shape(); });
  guide(); shape();
  const strokes: [number, number][][] = [];
  const paint = () => {
    guide();
    cx.save(); cx.strokeStyle = '#1cb0f6'; cx.lineWidth = 16; cx.lineCap = 'round'; cx.lineJoin = 'round';
    for (const st of strokes) { cx.beginPath(); st.forEach(([x, y], k) => (k ? cx.lineTo(x, y) : cx.moveTo(x, y))); if (st.length === 1) cx.lineTo(st[0][0] + 0.1, st[0][1]); cx.stroke(); }
    cx.restore();
  };
  const score = () => {
    if (!lit || !litN) return;
    // the strokes on their own, as wide as drawn
    mx.clearRect(0, 0, S, S); mx.strokeStyle = '#000'; mx.lineWidth = 22; mx.lineCap = 'round'; mx.lineJoin = 'round';
    for (const st of strokes) { mx.beginPath(); st.forEach(([x, y], k) => (k ? mx.lineTo(x, y) : mx.moveTo(x, y))); if (st.length === 1) mx.lineTo(st[0][0] + 0.1, st[0][1]); mx.stroke(); }
    const d = mx.getImageData(0, 0, S, S).data;
    let cov = 0, ink2 = 0, out = 0;
    for (let i = 0; i < S * S; i++) {
      const on = d[i * 4 + 3] > 100;
      if (lit[i] && on) cov++;
      if (on) { ink2++; if (!near(i)) out++; }
    }
    const v = cov / litN - 0.6 * (ink2 ? out / ink2 : 0);
    shape(); // the mask canvas holds the letter again
    told(Math.max(0, Math.min(1, v)));
  };
  // a stroke pixel near the letter (within 12 px) is not outside it
  const near = (i: number) => {
    if (!lit) return false;
    const x = i % S, y = (i - x) / S;
    for (let dy = -12; dy <= 12; dy += 4) for (let dx = -12; dx <= 12; dx += 4) {
      const xx = x + dx, yy = y + dy;
      if (xx >= 0 && yy >= 0 && xx < S && yy < S && lit[yy * S + xx]) return true;
    }
    return false;
  };
  let cur: [number, number][] | null = null;
  const at = (e: PointerEvent): [number, number] => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * S, ((e.clientY - r.top) / r.height) * S]; };
  cv.onpointerdown = (e) => { cv.setPointerCapture(e.pointerId); cur = [at(e)]; strokes.push(cur); paint(); };
  cv.onpointermove = (e) => { if (!cur) return; cur.push(at(e)); paint(); };
  cv.onpointerup = cv.onpointercancel = () => { if (!cur) return; cur = null; score(); };
  const clear = h('button', { class: 'cl-trace-x', type: 'button', onclick: () => { strokes.length = 0; paint(); } }, ct('c.traceClear'));
  return h('div', { class: 'cl-trace' }, cv, clear);
}
