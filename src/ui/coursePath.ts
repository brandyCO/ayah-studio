// A course's path on Learn (#/learn when the course picked is not Memorise), laid out like Duolingo's: a banner per
// unit (level, unit, title, Guidebook), 7 coins on the winding path (each played 4 times, a ring showing how far), a
// chest half way, the unit review (trophy) at the end; a level header between levels (Jump here, Download this level)
// and a checkpoint gate at each level's end. What is shown comes from courseModel.ts (plain data); this file draws it
// for the web. On the phone the path is built by native/screens/coursePath.ts instead, and no web path is made.
import './learn.css';
import './learnPath.css';
import './course.css';
import { ROUNDS, UNIT_ROUNDS, anyCourseStarted, currentCourse, isTopic, topicNow, keepLevel, setCourse, topics, unitsDone, courseMap, type CourseMap } from '../data/courses';
import { streak } from '../data/journey';
import { ct } from '../i18n/course';
import { chest } from './chest';
import { csheet } from './courseCards';
import { CARET, NEXT, TICK, G, courseGroups, courseTip, downloadLevel, levelKept, tipNext, tipText, courseIcon, courseName, courseSub, coursePractice, goLesson, hueOf, placeAsk, levelAsk, openPathChest, pathModel, takeDueChests, type Act, type ChestStep, type Item, type Step } from './courseModel';
import { h, haptic, toast } from './dom';
import { reviewWaiting } from '../data/courseModel';
import { afterMoment } from '../quiet';
import { t } from '../i18n';
import '../i18n/late'; // the English strings outside the first page
import { lampChip } from './learnLamps';
import { scenery } from './lpScenery';
import { lightChip } from './lightChip';
import { tabBar } from './tabs';
import { flame, flameTier } from './flame';
import { charState } from './charStates';

export { G, courseIcon, courseName, position } from './courseModel';
const svg = (inner: string, size = 34) => {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('width', String(size)); s.setAttribute('height', String(size)); s.setAttribute('aria-hidden', 'true');
  s.innerHTML = inner;
  return s;
};

/** The course chip (top of every Learn path): the course and its picker. */
export function courseChip(): HTMLElement {
  const c = currentCourse();
  const name = h('span', { class: 'lp-pill-t' }, courseName(c));
  const ic = h('span', { class: `cp-chip-ic hue-${hueOf(c)}` }, svg(courseIcon(c), 16));
  if (isTopic(c) && !topicNow(c)) void topics().then(() => { name.textContent = courseName(c); ic.replaceChildren(svg(courseIcon(c), 16)); }).catch(() => {});
  return h('button', { class: 'lp-pill cp-chip', type: 'button', 'aria-label': ct('c.pick'), onclick: () => void openCourses() },
    ic, name, h('span', { class: 'cp-caret', 'aria-hidden': 'true' }, svg(CARET, 14)));
}

/** The course picker: the Quran courses, then a course per topic under Hadith and Deen (on the phone its own screen). */
export async function openCourses() {
  haptic();
  const { coursesNative } = await import('../native/courseUi');
  if (coursesNative()) { location.hash = '#/learn/courses'; return; }
  const now = currentCourse();
  const groups = await courseGroups();
  const d = csheet('cp-courses', ct('c.pick'), h('div', { class: 'cp-list' }, ...groups.flatMap((g) => [
    g.title ? h('h3', { class: 'gb-h' }, g.title) : '',
    ...g.rows.map((r) => h('button', { class: `cp-course${r.id === now ? ' on' : ''}`, type: 'button', onclick: () => { haptic(); d.close(); if (r.id !== now) setCourse(r.id); } },
      h('span', { class: `cp-ic hue-${r.hue}` }, svg(r.icon, 26)),
      h('span', { class: 'cp-t' }, h('b', {}, r.name), r.sub ? h('small', {}, r.sub) : '', r.done ? h('small', { class: 'cp-done' }, r.done) : ''),
      h('span', { class: 'cp-mark', 'aria-hidden': 'true' }, svg(r.id === now ? TICK : NEXT, 22)))),
  ])));
}

export async function showCoursePath(root: HTMLElement): Promise<() => void> {
  const { coursesNative } = await import('../native/courseUi');
  if (coursesNative()) return (await import('../native/screens/coursePath')).mount(root);
  const c = currentCourse();
  root.classList.add('learn', 'lp', 'cp');
  const top = h('header', { class: 'lp-top' });
  const list = h('div', { class: 'lp-list' });
  // START opens the step under it, as on Duolingo (QA run 147: people tap the bubble)
  list.addEventListener('click', (e) => { const st = (e.target as Element).closest?.('.lp-start')?.closest('.lp-step'); st?.querySelector<HTMLElement>('button')?.click(); });
  const cont = h('button', { class: 'lp-cont', type: 'button' });
  const prac = h('a', { class: 'lp-prac', hidden: true });
  const dock = h('div', { class: 'lp-dock' }, cont, prac);
  root.append(scenery(false), top, list, dock, tabBar('learn'));
  const sk = streak();
  const topicsBtn = h('button', { class: 'lp-pill cp-topics', type: 'button', 'aria-label': ct('c.topics'), hidden: true }, svg(G.list, 18), h('span', { class: 'lp-pill-t' }, ct('c.topics')));
  top.append(courseChip(), topicsBtn, h('span', { class: 'lp-gap' }), lampChip(), lightChip(),
    sk.days ? h('span', { class: 'lp-streak' }, flame(flameTier(sk.days, sk.litToday), 20, true), String(sk.days)) : '');
  if (isTopic(c)) {
    const known = await topics().catch(() => null);
    // A course no longer offered (or a stale pick): back to Memorise.
    if (known && !known.some((x) => x.id === c)) { setCourse('memorise'); return () => {}; }
  }
  let map: CourseMap;
  try { map = await courseMap(c); } catch {
    list.append(h('p', { class: 'lp-end' }, ct('c.offline')));
    dock.hidden = true;
    return () => {};
  }
  topicsBtn.hidden = false;
  topicsBtn.onclick = () => { haptic(); location.hash = `#/learn/c/${c}/topics`; };
  let earlier = 2;
  const ask = (sub: string, go: Act, title = ct('c.jump'), label = ct('c.jumpGo'), alt?: { label: string; go: Act }, alt2?: { label: string; go: Act }) => {
    haptic();
    const d = csheet(`cp-jump-sheet${go.t === 'go' && go.n === 'legend' ? ' legend' : ''}`, title, h('p', {}, sub),
      h('button', { class: 'cl-btn', type: 'button', onclick: () => { d.close(); act(go); } }, label),
      alt ? h('button', { class: 'cl-btn ghost', type: 'button', onclick: () => { d.close(); act(alt.go); } }, alt.label) : '',
      alt2 ? h('button', { class: 'cl-btn ghost', type: 'button', onclick: () => { d.close(); act(alt2.go); } }, alt2.label) : '');
  };
  const act = (a: Act) => {
    if (a.t === 'locked') { toast(ct('c.locked'), { action: { label: ct('c.topics'), on: () => { location.hash = `#/learn/c/${c}/topics`; } } }); return; }
    if (a.t === 'unlock') { ask(ct('c.unlockSub'), { t: 'go', u: a.u, n: 'unlock' }); return; }
    if (a.t === 'legend') { ask(ct('c.legendSub', { n: 30 }), { t: 'go', u: a.u, n: 'legend' }, ct('c.legend'), ct('c.legendGo'), { label: ct('c.again'), go: { t: 'go', u: a.u, n: UNIT_ROUNDS } }); return; }
    goLesson(c, a.u, a.n);
  };

  { const pa = courseTip() ? null : placeAsk(c, map) ?? levelAsk(c, map); if (pa) setTimeout(() => ask(pa.sub, pa.go, pa.title, pa.label, 'alt' in pa ? pa.alt as { label: string; go: Act } : undefined), 400); }
  function step(s: Step, i: number, inner: HTMLElement): HTMLElement {
    const w = h('div', { class: `lp-step${s.k !== 'chest' && s.lead ? ' is-current' : ''}`, style: `--x:${s.x}px;--px:${s.px}px` });
    if (i > 0) w.append(h('span', { class: 'lp-trail', 'aria-hidden': 'true' }, h('i'), h('i')));
    if (s.k !== 'chest' && s.lead) w.append(h('div', { class: 'lp-start', 'aria-hidden': 'true' }, ct('c.start')));
    w.append(inner);
    if (s.k !== 'chest' && s.cap) w.append(h('span', { class: 'lp-cap' }, s.cap));
    return w;
  }
  function stepEl(s: Step, i: number): HTMLElement {
    if (s.k === 'chest') {
      const el = chest(10, s.state, s.label, (b) => void openPathChest(c, s.u, s.title, b));
      return step(s, i, h('div', { class: 'lp-chest', 'data-u': s.u.id }, el));
    }
    const btn = h('button', { class: `lp-node ${s.state} new hue-theme ${s.k === 'coin' ? '' : 'whole'}${s.legend ? ' legend' : ''}`, type: 'button', 'aria-label': s.label, onclick: () => act(s.act) },
      svg(s.glyph, 34), h('span', { class: 'lp-shine', 'aria-hidden': 'true' }));
    // The ring fills a quarter a round (Duolingo's levels inside a node).
    const ring = s.state === 'current' && s.k === 'coin' ? h('span', { class: 'lp-ring hue-theme cp-ring', style: `--p:${s.rounds / ROUNDS}`, 'aria-hidden': 'true' }) : '';
    return step(s, i, h('div', { class: 'lp-nodewrap' }, ring, btn));
  }
  function itemEl(it: Item): HTMLElement {
    if (it.k === 'earlier') return h('button', { class: 'lp-earlier', type: 'button', onclick: () => { earlier += 6; paint(); } }, '⌃');
    if (it.k === 'level') {
      return h('div', { class: `cp-level${it.locked ? ' locked' : ''}` }, h('span', { class: 'cp-level-t' }, h('b', {}, it.title), h('small', {}, it.job)),
        it.locked ? h('button', { class: 'cp-jump', type: 'button', onclick: () => ask(ct('c.jumpSub'), { t: 'go', u: map.levels[it.lv].units[0], n: 'jump' }) }, ct('c.jump')) : '',
        it.download ? downBtn(c, map, it.lv) : '');
    }
    const steps = h('div', { class: 'lp-steps' }, ...it.steps.map(stepEl));
    if (it.k === 'gate') return h('section', { class: 'lp-unit cp-gate hue-amber' }, steps);
    const banner = h('div', { class: 'lp-banner cp-banner' },
      h('div', { class: 'lp-banner-t' },
        h('span', { class: 'lp-kicker' }, it.kicker), h('h2', {}, it.title), h('span', { class: 'lp-banner-sub' }, it.sub),
        h('span', { class: 'lp-banner-bar', 'aria-hidden': 'true' }, h('i', { style: `transform:scaleX(${it.pct})` }))),
      h('button', { class: 'cp-guide', type: 'button', onclick: () => { haptic(); location.hash = `#/learn/c/${c}/${it.u.id}/guide`; } }, svg(G.book, 18), h('span', {}, ct('c.guidebook'))));
    return h('section', { class: `lp-unit hue-${it.hue}`, 'aria-label': it.title }, banner, steps);
  }
  function paint() {
    const m = pathModel(c, map, earlier);
    list.replaceChildren(...m.items.map(itemEl));
    const n = m.next;
    // First visit: the character explains each part once, the part spoken of outlined (courseModel.ts TIPS).
    const tip = courseTip();
    for (const e of root.querySelectorAll('.cp-hi')) e.classList.remove('cp-hi');
    if (tip) {
      const at = tip === 'path' ? list.querySelector('.lp-step.is-current .lp-nodewrap') : tip === 'unit' ? list.querySelector('.cp-banner')
        : tip === 'level' ? list.querySelector('.cp-level') : topicsBtn;
      at?.classList.add('cp-hi');
      if (tip !== 'topics') requestAnimationFrame(() => at?.scrollIntoView({ block: 'center' }));
      const me = h('span', { class: 'cp-tip-me' });
      void Promise.all([import('./actor'), import('./figure')]).then(([{ actor, myFigureCode }, f]) => {
        const a = actor('cp-tip-a', myFigureCode() ?? f.encode(f.DEFAULT));
        if (a) { me.append(a.el); setTimeout(() => charState(a, 'wave', { ms: 1600 }), 200); }
      });
      dock.hidden = false;
      dock.replaceChildren(h('div', { class: 'cp-tip', role: 'status' }, me,
        h('div', { class: 'cp-tip-b' }, h('p', {}, tipText(tip)),
          h('button', { class: 'cl-btn', type: 'button', onclick: () => { tipNext(tip); paint(); } }, ct('c.continue')))));
      return;
    }
    if (!dock.contains(cont)) dock.replaceChildren(cont, prac);
    // Practice: what slipped in this course comes back (no lamps)
    const pr = coursePractice(c, map);
    prac.hidden = !pr;
    if (pr) {
      prac.setAttribute('href', `#/learn/c/${c}/${pr.u.id}/practice`);
      prac.setAttribute('aria-label', ct('c.practice'));
      prac.replaceChildren(svg(G.bolt, 24), h('span', {}, ct('c.practice')));
      // the daily 2-minute review leads the hub while lines are slipping (once a day), with a dot on the button
      const rv = reviewWaiting(c);
      prac.classList.toggle('has-dot', rv > 0);
      prac.onclick = (e: Event) => {
        e.preventDefault();
        const mist = { label: ct('c.practiceMistakes'), go: { t: 'go', u: pr.u, n: 'practice' } as Act }, timed = timedOk(c) ? { label: ct('c.timed'), go: { t: 'go', u: pr.u, n: 'timed' } as Act } : undefined;
        if (reviewWaiting(c)) ask(ct('c.drSub', { n: reviewWaiting(c) }), { t: 'go', u: pr.u, n: 'review' }, ct('c.dr'), ct('c.drGo'), mist, timed);
        else ask(ct('c.practiceHub'), mist.go, ct('c.practice'), mist.label, timed);
      };
    }
    dock.hidden = !n && !pr;
    cont.hidden = !n;
    if (n) {
      cont.replaceChildren(h('span', { class: 'lp-cont-t' }, h('b', {}, ct(n.act.t === 'go' ? 'c.startNext' : 'c.continue')), h('span', {}, n.what)), svg(G.star, 26));
      cont.onclick = () => { haptic(); act(n.act); };
      cont.setAttribute('style', '--hc:#17a273;--he:#0e7d58');
    }
    requestAnimationFrame(() => list.querySelector('.lp-step.is-current')?.scrollIntoView({ block: 'center' }));
    if (/^#\/learn\/?$/.test(location.hash) && !document.hidden) openDue(takeDueChests(c, m));
  }
  // Path chests the lesson made ready open here once its reward flow is over (courseModel.ts pathReturn), one after
  // another from their place on the path; a chest left behind (the learner went on) stays to tap.
  let busy = false, gone = false;
  function openDue(list: ChestStep[]) {
    if (!list.length || busy) return;
    busy = true;
    setTimeout(() => void (async () => {
      for (const s of list) {
        if (gone || document.hidden || !/^#\/learn\/?$/.test(location.hash)) break;
        await afterMoment();
        const at = root.querySelector<HTMLElement>(`.lp-chest[data-u="${CSS.escape(s.u.id)}"]`);
        at?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        await new Promise((r) => setTimeout(r, 450));
        haptic();
        await openPathChest(c, s.u, s.title, (at?.firstElementChild as HTMLElement | null) ?? at ?? null).catch(() => {});
      }
      busy = false;
      if (!gone) paint();
    })(), 700);
  }
  paint();
  const onShown = () => paint();
  const onDue = (e: Event) => { if ((e as CustomEvent).detail === c && !document.hidden && /^#\/learn\/?$/.test(location.hash)) paint(); };
  root.addEventListener('screen-shown', onShown);
  addEventListener('course-chests-due', onDue);
  return () => { gone = true; root.removeEventListener('screen-shown', onShown); removeEventListener('course-chests-due', onDue); };
}

/** Goals: a card back to the course being learned (only once one beyond Memorise has been started). */
export async function continueCard(): Promise<HTMLElement | ''> {
  const c = currentCourse();
  if (c === 'memorise' || !anyCourseStarted()) return '';
  if (isTopic(c)) await topics().catch(() => null);
  const { questToday, dayNo } = await import('../data/courseSpaced');
  const { claimGoal, goalClaimed } = await import('../data/journey');
  const q = questToday(), qid = `cq:${dayNo()}`;
  const quest = q && !goalClaimed(qid) ? h('section', { class: 'me-card ht cp-quest' },
    h('span', { class: 'ht-txt' }, h('b', {}, ct('c.quest')), h('span', {}, q.text)),
    h('button', { class: 'cl-btn go', type: 'button', onclick: (e: Event) => { haptic(); claimGoal(qid, 10); toast(ct('c.questGot', { n: 10 })); (e.currentTarget as HTMLElement).closest('.cp-quest')?.remove(); } }, ct('c.questDone'))) : '';
  const card = h('section', { class: 'me-card ht cp-goal' },
    h('a', { class: 'ht-row', href: '#/learn', onclick: () => haptic() },
      h('span', { class: `ht-pic cp-ic hue-${hueOf(c)}` }, svg(courseIcon(c), 26)),
      h('span', { class: 'ht-txt' }, h('b', {}, ct('c.continueCard', { course: courseName(c) })),
        h('span', {}, unitsDone(c) ? ct('c.unitsDone', { n: unitsDone(c) }) : courseSub(c))),
      h('span', { class: 'ht-go', 'aria-hidden': 'true' }, '›')));
  return quest ? h('div', { class: 'cp-goals' }, card, quest) : card;
}

/** A level's Download pill: icon + word, "…" while it downloads, a tick once its lessons are kept. */
function downBtn(c: Parameters<typeof levelKept>[0], map: CourseMap, lv: number): HTMLElement {
  const b = h('button', { class: 'cp-down', type: 'button', onclick: () => downloadLevel(c, map, lv) });
  const upd = () => {
    if (!b.isConnected && b.dataset.on) { removeEventListener('course-kept', upd); return; }
    const st = levelKept(c, lv);
    b.className = `cp-down${st ? ` ${st}` : ''}`;
    b.disabled = !!st;
    b.setAttribute('aria-label', st === 'done' ? ct('c.downloaded') : ct('c.download'));
    b.replaceChildren(svg(st === 'done' ? TICK : G.down, 18), h('span', {}, st === 'busy' ? '…' : st === 'done' ? '' : t('fav.download')));
  };
  upd(); b.dataset.on = '1';
  addEventListener('course-kept', upd);
  return b;
}

/** Timed rounds are word games only (never a clock on the Quran or a hadith): the Arabic course. */
const timedOk = (c: string) => c === 'arabic';
