// A course's path on Learn (#/learn when the course picked is not Memorise), laid out like Duolingo's: a pinned
// banner per unit (level, unit, title, Guidebook), 7 coins on the winding path (each played 4 times, a ring showing
// how far), a chest half way, the user's own trophy (unit review) at the end; a level header between levels (Jump here,
// Download this level) and a checkpoint gate at each level's end. Built from the Memorise path's own pieces (lp-*
// classes), so it looks the same and the phone draws it natively (src/native/pathScreen.ts). Only the units round
// where the learner stands are built; earlier ones fold behind "Show earlier".
import './learn.css';
import './learnPath.css';
import './course.css';
import { COINS, ROUNDS, UNIT_ROUNDS, QURAN_COURSES, addRound, anyCourseStarted, courseMap, currentCourse, isTopic, keepLevel, roundsDone, setCourse, topicNow, topics, unitsDone, type CourseId, type CourseMap, type Topic, type Unit } from '../data/courses';
import { claimGoal, streak } from '../data/journey';
import { ct, type CourseKey } from '../i18n/course';
import { chest } from './chest';
import { csheet } from './courseCards';
import { unitTitle } from './courseLesson';
import { h, haptic, toast } from './dom';
import { lampChip } from './learnLamps';
import { scenery } from './learnPath';
import { lightChip } from './lightChip';
import { tabBar } from './tabs';

type Kind = CourseId;
const SWAY = [0, 46, 70, 46, 0, -46, -70, -46];
const HUES = ['green', 'blue', 'violet', 'amber', 'teal', 'rose'];
const LV: CourseKey[] = ['c.lv1', 'c.lv2', 'c.lv3', 'c.lv4', 'c.lv5'];
const svg = (inner: string, size = 34) => {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('width', String(size)); s.setAttribute('height', String(size)); s.setAttribute('aria-hidden', 'true');
  s.innerHTML = inner;
  return s;
};
const G = {
  check: '<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>',
  star: '<path d="M12 2.5l2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 8.8l6.1-.7z" fill="currentColor"/>',
  trophy: '<path d="M7 3h10v4a5 5 0 0 1-10 0zM4 4h3v3a3 3 0 0 1-3-3zM20 4h-3v3a3 3 0 0 0 3-3zM10 13h4v3h3v3H7v-3h3z" fill="currentColor"/>',
  gate: '<path d="M5 21V10a7 7 0 0 1 14 0v11h-4v-7a3 3 0 0 0-6 0v7z" fill="currentColor"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>',
  list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
  down: '<path d="M12 4v11m-5-5 5 5 5-5M5 20h14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
};
const ICON: Record<string, string> = {
  memorise: '<path d="M12 3c-3 4-6 6.5-6 10a6 6 0 0 0 12 0c0-3.5-3-6-6-10z" fill="currentColor"/>',
  understand: G.book,
  arabic: '<path d="M6 16c2 2 5 2 7 0M15 6v8a3 3 0 0 0 3 3M9 8h.01M12 5h.01" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
  hadith: '<path d="M5 4h11l3 3v13H5z M9 10h6M9 14h6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>',
  deen: '<path d="M12 2l2.4 4.8 5.3.8-3.8 3.7.9 5.3-4.8-2.5-4.8 2.5.9-5.3-3.8-3.7 5.3-.8z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>',
};
const famOf = (c: CourseId) => (isTopic(c) ? topicNow(c)?.fam ?? 'hadith' : c);
export const courseIcon = (c: CourseId) => ICON[famOf(c)] ?? ICON.hadith;
const hueOf = (c: CourseId) => (QURAN_COURSES.includes(c) ? HUES[QURAN_COURSES.indexOf(c)] : HUES[3 + ((topicNow(c) ? Math.abs([...c].reduce((n, ch) => n * 31 + ch.charCodeAt(0), 7)) : 0) % 3)]);
/** A course's name: the Quran courses' from the strings, a topic's from the index (the encyclopedia's own title). */
export const courseName = (c: CourseId) => (isTopic(c) ? topicNow(c)?.name ?? '…' : ct(`c.${c}` as CourseKey));
const courseSub = (c: CourseId) => (isTopic(c) ? topicNow(c)?.sub ?? '' : ct(`c.${c}Sub` as CourseKey));

/** The course chip (top of every Learn path): the course and its picker. */
export function courseChip(): HTMLElement {
  const c = currentCourse();
  const name = h('span', { class: 'lp-pill-t' }, courseName(c));
  const ic = h('span', { class: 'cp-chip-ic' }, svg(courseIcon(c), 20));
  if (isTopic(c) && !topicNow(c)) void topics().then(() => { name.textContent = courseName(c); ic.replaceChildren(svg(courseIcon(c), 20)); }).catch(() => {});
  return h('button', { class: 'lp-pill cp-chip', type: 'button', 'aria-label': ct('c.pick'), onclick: () => void openCourses() },
    ic, name, h('span', { class: 'cp-caret', 'aria-hidden': 'true' }, '▾'));
}

/** The course picker: the Quran courses, then a course per topic under Hadith and Deen. */
export async function openCourses() {
  haptic();
  const now = currentCourse();
  const list: Topic[] = await topics().catch(() => []);
  const row = (c: CourseId) => h('button', {
    class: `cp-course${c === now ? ' on' : ''}`, type: 'button',
    onclick: () => { haptic(); d.close(); if (c !== now) setCourse(c); },
  },
  h('span', { class: `cp-ic hue-${hueOf(c)}` }, svg(courseIcon(c), 26)),
  h('span', { class: 'cp-t' }, h('b', {}, courseName(c)), courseSub(c) ? h('small', {}, courseSub(c)) : '',
    c !== 'memorise' && unitsDone(c) ? h('small', { class: 'cp-done' }, ct('c.unitsDone', { n: unitsDone(c) })) : ''));
  const group = (title: string, ids: string[]) => (ids.length ? [h('h3', { class: 'gb-h' }, title), ...ids.map(row)] : []);
  const d = csheet('cp-courses', ct('c.pick'), h('div', { class: 'cp-list' },
    ...QURAN_COURSES.map(row),
    ...group(ct('c.hadith'), list.filter((x) => x.fam === 'hadith').map((x) => x.id)),
    ...group(ct('c.deen'), list.filter((x) => x.fam === 'deen').map((x) => x.id))));
}

/** Where the learner stands in a course: the first unit not finished (its coin and round), levels gated by checkpoints. */
function position(c: Kind, map: CourseMap) {
  let flat = 0;
  for (let lv = 0; lv < map.levels.length; lv++) {
    for (const u of map.levels[lv].units) {
      if (roundsDone(c, u.id) <= UNIT_ROUNDS) return { lv, unit: u.id, flat, cp: false };
      flat++;
    }
    if (roundsDone(c, `cp${lv}`) < 1 && lv < map.levels.length - 1) return { lv, unit: '', flat, cp: true };
  }
  return { lv: map.levels.length - 1, unit: '', flat, cp: false };
}

export async function showCoursePath(root: HTMLElement): Promise<() => void> {
  const c = currentCourse() as Kind;
  root.classList.add('learn', 'lp', 'cp');
  const top = h('header', { class: 'lp-top' });
  const list = h('div', { class: 'lp-list' });
  const cont = h('button', { class: 'lp-cont', type: 'button' });
  const dock = h('div', { class: 'lp-dock' }, cont);
  root.append(scenery(), top, list, dock, tabBar('learn'));
  const sk = streak();
  const topicsBtn = h('button', { class: 'lp-pill cp-topics', type: 'button', 'aria-label': ct('c.topics'), hidden: true }, svg(G.list, 18), h('span', { class: 'lp-pill-t' }, ct('c.topics')));
  top.append(courseChip(), topicsBtn, h('span', { class: 'lp-gap' }), lampChip(), lightChip(),
    sk.days ? h('span', { class: 'lp-streak' }, `🔥${sk.days}`) : '');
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
  let pos = position(c, map);
  topicsBtn.hidden = false;
  topicsBtn.onclick = () => openTopics();
  let earlier = 2;
  let hue = 0;
  const go = (u: Unit, n: number | string) => { haptic(); location.hash = `#/learn/c/${c}/${u.id}/${n}`; };

  function startMark() {
    return h('div', { class: 'lp-start', 'aria-hidden': 'true' }, ct('c.start'));
  }
  function step(i: number, inner: HTMLElement, lead: boolean, cap?: string): HTMLElement {
    const w = h('div', { class: 'lp-step', style: `--x:${SWAY[i % SWAY.length]}px;--px:${SWAY[(i + SWAY.length - 1) % SWAY.length]}px` });
    if (i > 0) w.append(h('span', { class: 'lp-trail', 'aria-hidden': 'true' }, h('i'), h('i')));
    if (lead) { w.classList.add('is-current'); w.append(startMark()); }
    w.append(inner);
    if (cap) w.append(h('span', { class: 'lp-cap' }, cap));
    return w;
  }
  function coinNode(u: Unit, k: number, state: string, rounds: number, label: string, onTap: () => void, glyph: string, cls = '') {
    const btn = h('button', { class: `lp-node ${state} new hue-theme ${cls}`, type: 'button', 'aria-label': label, onclick: onTap }, svg(glyph, 34), h('span', { class: 'lp-shine', 'aria-hidden': 'true' }));
    // The ring fills a quarter a round (Duolingo's levels inside a node).
    const ring = state === 'current' ? h('span', { class: 'lp-ring hue-theme cp-ring', style: `--p:${rounds / ROUNDS}`, 'aria-hidden': 'true' }) : '';
    return h('div', { class: 'lp-nodewrap' }, ring, btn);
  }

  function unitEl(u: Unit, flat: number, lv: number, k: number): HTMLElement {
    const done = roundsDone(c, u.id);
    const isCur = u.id === pos.unit;
    const locked = !isOpen(u, flat);
    const title = unitTitle(u, flat);
    const pct = Math.min(1, done / (UNIT_ROUNDS + 1));
    const banner = h('div', { class: 'lp-banner cp-banner' },
      h('div', { class: 'lp-banner-t' },
        h('span', { class: 'lp-kicker' }, `${ct('c.level', { n: lv + 1 })} · ${ct('c.unit', { n: k + 1 })}`),
        h('h2', {}, title),
        h('span', { class: 'lp-banner-sub' }, ct('c.lesson', { a: Math.min(done, UNIT_ROUNDS), b: UNIT_ROUNDS })),
        h('span', { class: 'lp-banner-bar', 'aria-hidden': 'true' }, h('i', { style: `transform:scaleX(${pct})` }))),
      h('button', { class: 'cp-guide', type: 'button', onclick: () => void openGuide(u, title) }, svg(G.book, 18), h('span', {}, ct('c.guidebook'))));
    const steps: HTMLElement[] = [];
    let i = 0;
    for (let coin = 0; coin < COINS; coin++) {
      const from = coin * ROUNDS;
      const state = locked || done < from ? 'locked' : done >= from + ROUNDS ? 'done' : 'current';
      const lead = isCur && state === 'current';
      if (lead) next = { what: title, run: () => go(u, done) };
      steps.push(step(i++, coinNode(u, coin, state, done - from, `${title} · ${coin + 1}`, () => {
        if (state === 'locked') { if (locked && coin === 0) askUnlock(u); else toast(ct('c.locked')); return; }
        go(u, state === 'done' ? from + ROUNDS - 1 : done);
      }, state === 'done' ? G.check : G.star), lead));
      if (coin === 3) { // a chest half way: its Light once the coins before it are done
        const ready = done >= 4 * ROUNDS, opened = roundsDone(c, `ch-${u.id}`) > 0;
        const el = chest(10, opened ? 'open' : ready ? 'ready' : 'locked', ct('c.unit', { n: k + 1 }), (b) => {
          if (opened || !ready) return;
          addRound(c, `ch-${u.id}`, 1);
          void import('./celebrate').then((m) => m.celebrate({ kind: 'chest', kicker: courseName(c), title, sub: '' }, b, 10)).then(() => claimGoal(`cch:${c}:${u.id}`, 10));
        });
        steps.push(step(i++, h('div', { class: 'lp-chest' }, el), false));
      }
    }
    // The unit review: a trophy, gold once passed.
    const rState = locked || done < UNIT_ROUNDS ? 'locked' : done > UNIT_ROUNDS ? 'done' : 'current';
    if (isCur && rState === 'current') next = { what: `${title} · ${ct('c.review')}`, run: () => go(u, UNIT_ROUNDS) };
    steps.push(step(i++, coinNode(u, COINS, rState, 0, ct('c.review'), () => {
      if (rState === 'locked') { toast(ct('c.locked')); return; }
      go(u, UNIT_ROUNDS);
    }, G.trophy, 'whole'), isCur && rState === 'current', ct('c.review')));
    const box = h('section', { class: `lp-unit hue-${HUES[hue++ % HUES.length]}`, 'aria-label': title }, banner, h('div', { class: 'lp-steps' }, ...steps));
    return box;
  }

  function levelHead(lv: number): HTMLElement {
    const locked = lv > pos.lv;
    const hadithy = isTopic(c);
    return h('div', { class: `cp-level${locked ? ' locked' : ''}` },
      h('b', {}, `${ct('c.level', { n: lv + 1 })} · ${ct(LV[lv] ?? 'c.lv5')}`),
      locked ? h('button', { class: 'cp-jump', type: 'button', onclick: () => {
        haptic();
        const u = map.levels[lv].units[0];
        const d = csheet('cp-jump-sheet', ct('c.jump'), h('p', {}, ct('c.jumpSub')),
          h('button', { class: 'cl-btn', type: 'button', onclick: () => { d.close(); go(u, 'jump'); } }, ct('c.jumpGo')));
      } }, ct('c.jump')) : '',
      hadithy && !locked ? h('button', { class: 'cp-down', type: 'button', 'aria-label': ct('c.download'), onclick: async (e: Event) => {
        const b = e.currentTarget as HTMLButtonElement; b.disabled = true;
        const n = await keepLevel(c, map, lv);
        toast(n ? ct('c.downloaded') : ct('c.offline')); b.disabled = false;
      } }, svg(G.down, 18)) : '');
  }

  function gateEl(lv: number): HTMLElement {
    const done = roundsDone(c, `cp${lv}`) > 0;
    const state = done ? 'done' : pos.cp && pos.lv === lv ? 'current' : 'locked';
    const u = map.levels[lv].units[map.levels[lv].units.length - 1];
    if (state === 'current') next = { what: ct('c.checkpoint'), run: () => go(u, 'cp') };
    return h('section', { class: 'lp-unit cp-gate hue-amber' }, h('div', { class: 'lp-steps' }, step(0, coinNode(u, 0, state, 0, ct('c.checkpoint'), () => {
      if (state === 'locked') { toast(ct('c.locked')); return; }
      go(u, 'cp');
    }, G.gate, 'whole'), state === 'current', ct('c.checkpoint'))));
  }

  let next: { what: string; run: () => void } | null = null;
  function paint() {
    next = null; hue = 0;
    pos = position(c, map);
    const out: HTMLElement[] = [];
    let flat = 0;
    const from = Math.max(0, pos.flat - earlier), to = pos.flat + 3;
    if (from > 0) out.push(h('button', { class: 'lp-earlier', type: 'button', onclick: () => { earlier += 6; paint(); } }, '⌃'));
    map.levels.forEach((level, lv) => {
      const first = flat, last = flat + level.units.length - 1;
      if (last >= from && first <= to + 1) out.push(levelHead(lv));
      level.units.forEach((u, k) => {
        if (flat >= from && flat <= to) out.push(unitEl(u, flat, lv, k));
        else hue++;
        flat++;
      });
      if (last >= from - 1 && last <= to && lv < map.levels.length - 1) out.push(gateEl(lv));
    });
    list.replaceChildren(...out);
    const n = next as { what: string; run: () => void } | null; // set by the units painted above
    dock.hidden = !n;
    if (n) {
      cont.replaceChildren(h('span', { class: 'lp-cont-t' }, h('b', {}, ct('c.continue')), h('span', {}, n.what)), svg(G.star, 26));
      cont.onclick = () => { haptic(); n.run(); };
      cont.setAttribute('style', '--hc:#17a273;--he:#0e7d58');
    }
    requestAnimationFrame(() => list.querySelector('.lp-step.is-current')?.scrollIntoView({ block: 'center' }));
  }

  /** A unit is open once the path reaches it, once started, or once its unlock test is passed (Topics). */
  function isOpen(u: Unit, flat: number) {
    return flat <= pos.flat || roundsDone(c, u.id) > 0 || roundsDone(c, `open-${u.id}`) > 0;
  }
  /** A locked unit wanted early: a short test on it opens it (Duolingo's jump, for one topic). */
  function askUnlock(u: Unit) {
    haptic();
    const d = csheet('cp-jump-sheet', ct('c.jump'), h('p', {}, ct('c.unlockSub')),
      h('button', { class: 'cl-btn', type: 'button', onclick: () => { d.close(); go(u, 'unlock'); } }, ct('c.jumpGo')));
  }

  /** Every unit of the course by level: any one can be opened straight away (topics do not build on each other). */
  function openTopics() {
    haptic();
    let flat = 0;
    const rows: HTMLElement[] = [];
    map.levels.forEach((level, lv) => {
      rows.push(h('h3', { class: 'gb-h' }, `${ct('c.level', { n: lv + 1 })} · ${ct(LV[lv] ?? 'c.lv5')}`));
      for (const u of level.units) {
        const title = unitTitle(u, flat++);
        const done = roundsDone(c, u.id);
        const open = isOpen(u, flat - 1);
        rows.push(h('button', { class: `cp-topic${done > UNIT_ROUNDS ? ' done' : done ? ' on' : ''}${open ? '' : ' locked'}`, type: 'button', dataset: { q: title.toLowerCase() },
          onclick: () => { d.close(); if (open) go(u, Math.min(done, UNIT_ROUNDS)); else askUnlock(u); } },
        h('span', { class: 'cp-topic-t' }, title),
        h('span', { class: 'cp-topic-n' }, !open ? '🔒' : done > UNIT_ROUNDS ? '✓' : `${Math.min(done, UNIT_ROUNDS)}/${UNIT_ROUNDS}`)));
      }
    });
    const box = h('div', { class: 'cp-topic-list' }, ...rows);
    const q = h('input', { class: 'cp-topic-q', type: 'search', placeholder: '🔍', 'aria-label': ct('c.topics') }) as HTMLInputElement;
    q.oninput = () => {
      const v = q.value.trim().toLowerCase();
      for (const b of box.querySelectorAll<HTMLElement>('.cp-topic')) b.hidden = !!v && !b.dataset.q!.includes(v);
    };
    const d = csheet('cp-topics-sheet', ct('c.topics'), h('p', { class: 'muted small' }, ct('c.topicsSub')), q, box);
  }

  async function openGuide(u: Unit, title: string) {
    haptic();
    const body = h('div', { class: 'cp-guidebook', 'aria-busy': 'true' });
    csheet('cp-guide-sheet', `${ct('c.guidebook')} · ${title}`, body);
    const { guideItems } = await import('./courseGuide');
    body.replaceChildren(...await guideItems(c, map, u));
    body.removeAttribute('aria-busy');
  }

  paint();
  const onShown = () => paint();
  root.addEventListener('screen-shown', onShown);
  return () => root.removeEventListener('screen-shown', onShown);
}

/** Goals: a card back to the course being learned (only once one beyond Memorise has been started). */
export async function continueCard(): Promise<HTMLElement | ''> {
  const c = currentCourse();
  if (c === 'memorise' || !anyCourseStarted()) return '';
  if (isTopic(c)) await topics().catch(() => null);
  return h('section', { class: 'me-card ht cp-goal' },
    h('a', { class: 'ht-row', href: '#/learn', onclick: () => haptic() },
      h('span', { class: `ht-pic cp-ic hue-${hueOf(c)}` }, svg(courseIcon(c), 26)),
      h('span', { class: 'ht-txt' }, h('b', {}, ct('c.continueCard', { course: courseName(c) })),
        h('span', {}, unitsDone(c) ? ct('c.unitsDone', { n: unitsDone(c) }) : courseSub(c))),
      h('span', { class: 'ht-go', 'aria-hidden': 'true' }, '›')));
}
