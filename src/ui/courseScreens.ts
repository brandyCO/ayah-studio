// A course's Guidebook and its Topics list as whole screens (#/learn/c/C/U/guide, #/learn/c/C/topics). What they show
// comes from data (courseModel.ts topicRows, courseGuide.ts guideView); this file draws it for the web. On the phone
// they are built by native/screens/courseLists.ts instead, and no web screen is made.
import './learnPath.css';
import './course.css';
import { UNIT_ROUNDS, courseMap, isTopic, topics, type CourseId } from '../data/courses';
import { ct } from '../i18n/course';
import { lt } from '../i18n/learn';
import { csheet, vDom } from './courseCards';
import { guideView } from './courseGuide';
import { HUES, goLesson, topicRows } from './courseModel';
import { unitTitle } from './courseRun';
import { h, haptic } from './dom';
import { icon } from './icons';
import { backTarget } from '../backButton';

type Kind = Exclude<CourseId, 'memorise'>;

function top(title: string) {
  return h('header', { class: 'lp-top' },
    h('a', { class: 'icon-btn back-btn', href: backTarget() ?? '#/learn', 'aria-label': lt('learn.backToPath') }, icon('back', 22)),
    h('h1', { class: 'lp-title' }, title));
}

export async function showCourseGuide(root: HTMLElement, c: Kind, unit: string): Promise<() => void> {
  const { coursesNative } = await import('../native/courseUi');
  if (coursesNative()) return (await import('../native/screens/courseLists')).mountGuide(root, c, unit);
  root.classList.add('learn', 'lp', 'cp', 'cp-guide-screen');
  if (isTopic(c)) await topics().catch(() => null);
  const map = await courseMap(c); await (await import('./courseRun')).unitTitlesReady;
  let i = 0, at: { u: (typeof map)['levels'][number]['units'][number]; i: number } | null = null;
  for (const l of map.levels) for (const u of l.units) { if (u.id === unit) at = { u, i }; i++; }
  const title = at ? unitTitle(at.u, at.i) : '';
  if (at) root.classList.add(`hue-${HUES[at.i % HUES.length]}`); // the unit's colour, as its banner on the path
  const body = h('div', { class: 'cp-guidebook', 'aria-busy': 'true' });
  const lv = at ? map.levels.findIndex((l) => l.units.includes(at!.u)) : -1;
  const hero = at ? h('div', { class: 'gb-hero' }, h('span', { class: 'gb-hero-k' }, `${ct('c.level', { n: lv + 1 })} · ${ct('c.unit', { n: at.i + 1 })}`), h('h2', { class: 'gb-hero-t' }, title)) : '';
  root.append(top(ct('c.guidebook')), h('main', { class: 'cp-screen-body' }, hero, body));
  body.replaceChildren(at ? vDom(await guideView(c, map, at.u)) : h('p', { class: 'muted' }, ct('c.offline')));
  body.removeAttribute('aria-busy');
  return () => {};
}

export async function showCourseTopics(root: HTMLElement, c: Kind): Promise<() => void> {
  const { coursesNative } = await import('../native/courseUi');
  if (coursesNative()) return (await import('../native/screens/courseLists')).mountTopics(root, c);
  root.classList.add('learn', 'lp', 'cp', 'cp-topics-screen');
  const { rows } = await topicRows(c);
  const out: HTMLElement[] = [];
  let n = 0;
  for (const r of rows) {
    const hue = `hue-${HUES[r.lv % HUES.length]}`;
    if (r.head) out.push(h('h3', { class: `cp-lv ${hue}` }, r.head));
    n++;
    out.push(h('button', { class: `cp-topic ${hue}${r.done > UNIT_ROUNDS ? ' done' : r.done ? ' on' : ''}${r.open ? '' : ' locked'}`, type: 'button', 'data-q': r.title.toLowerCase(),
      onclick: () => {
        if (r.open) return goLesson(c, r.u, Math.min(r.done, UNIT_ROUNDS));
        haptic();
        const d = csheet('cp-jump-sheet', ct('c.jump'), h('p', {}, ct('c.unlockSub')),
          h('button', { class: 'cl-btn', type: 'button', onclick: () => { d.close(); goLesson(c, r.u, 'unlock'); } }, ct('c.jumpGo')));
      } },
    h('span', { class: 'cp-topic-b', 'aria-hidden': 'true' }, r.done > UNIT_ROUNDS ? '✓' : String(n)), h('span', { class: 'cp-topic-t' }, r.title), h('span', { class: 'cp-topic-n' }, r.mark)));
  }
  const box = h('div', { class: 'cp-topic-list' }, ...out);
  const q = h('input', { class: 'cp-topic-q', type: 'search', placeholder: '🔍', 'aria-label': ct('c.topics') }) as HTMLInputElement;
  q.oninput = () => {
    const v = q.value.trim().toLowerCase();
    for (const b of box.querySelectorAll<HTMLElement>('.cp-topic')) b.hidden = !!v && !b.dataset.q!.includes(v);
  };
  const { cardCount, TOTAL } = await import('../data/hadithCards');
  const cards = c === 'arbain' ? h('a', { class: 'cp-topic hc-link', href: '#/learn/cards' }, h('span', { class: 'cp-topic-b', 'aria-hidden': 'true' }, '🂠'), h('span', { class: 'cp-topic-t' }, ct('c.cards')), h('span', { class: 'cp-topic-n' }, ct('c.cardsOf', { n: cardCount(), of: TOTAL }))) : null;
  root.append(top(ct('c.topics')), h('main', { class: 'cp-screen-body' }, cards, h('p', { class: 'muted small' }, ct('c.topicsSub')), q, box));
  return () => {};
}
