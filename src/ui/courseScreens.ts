// A course's Guidebook and its Topics list as whole screens (#/learn/c/C/U/guide, #/learn/c/C/topics), so the phone
// scrolls them itself like the other native screens (screenNative.ts; owner 2026-12-02, "make literally everything
// native"). They were bottom sheets over the path.
import './learnPath.css';
import './course.css';
import { UNIT_ROUNDS, courseMap, isTopic, roundsDone, topics, type CourseId, type Unit } from '../data/courses';
import { ct, type CourseKey } from '../i18n/course';
import { lt } from '../i18n/learn';
import { csheet } from './courseCards';
import { unitTitle } from './courseLesson';
import { position } from './coursePath';
import { h, haptic } from './dom';
import { icon } from './icons';

type Kind = Exclude<CourseId, 'memorise'>;
const LV: CourseKey[] = ['c.lv1', 'c.lv2', 'c.lv3', 'c.lv4', 'c.lv5'];

function top(title: string) {
  return h('header', { class: 'lp-top' },
    h('a', { class: 'icon-btn back-btn', href: '#/learn', 'aria-label': lt('learn.backToPath') }, icon('back', 22)),
    h('h1', { class: 'lp-title' }, title));
}

async function load(c: Kind) {
  if (isTopic(c)) await topics().catch(() => null);
  const map = await courseMap(c);
  const flat: { u: Unit; lv: number; i: number }[] = [];
  map.levels.forEach((l, lv) => l.units.forEach((u) => flat.push({ u, lv, i: flat.length })));
  return { map, flat };
}

export async function showCourseGuide(root: HTMLElement, c: Kind, unit: string): Promise<() => void> {
  root.classList.add('learn', 'lp', 'cp', 'cp-guide-screen');
  const { map, flat } = await load(c);
  const at = flat.find((x) => x.u.id === unit);
  const title = at ? unitTitle(at.u, at.i) : '';
  const body = h('div', { class: 'cp-guidebook', 'aria-busy': 'true' });
  root.append(top(`${ct('c.guidebook')}${title ? ` · ${title}` : ''}`), h('main', { class: 'cp-screen-body' }, body));
  if (at) {
    const { guideItems } = await import('./courseGuide');
    body.replaceChildren(...await guideItems(c, map, at.u));
  } else body.replaceChildren(h('p', { class: 'muted' }, ct('c.offline')));
  body.removeAttribute('aria-busy');
  return await import('../native/courseMirror').then((m) => m.handOver(root, 'list')).catch(() => () => {});
}

export async function showCourseTopics(root: HTMLElement, c: Kind): Promise<() => void> {
  root.classList.add('learn', 'lp', 'cp', 'cp-topics-screen');
  const { map, flat } = await load(c);
  const pos = position(c, map);
  const go = (u: Unit, n: number | string) => { haptic(); location.hash = `#/learn/c/${c}/${u.id}/${n}`; };
  const rows: HTMLElement[] = [];
  let lvShown = -1;
  for (const { u, lv, i } of flat) {
    if (lv !== lvShown) { lvShown = lv; rows.push(h('h3', { class: 'gb-h' }, `${ct('c.level', { n: lv + 1 })} · ${ct(LV[lv] ?? 'c.lv5')}`)); }
    const title = unitTitle(u, i);
    const done = roundsDone(c, u.id);
    const open = i <= pos.flat || done > 0 || roundsDone(c, `open-${u.id}`) > 0;
    rows.push(h('button', { class: `cp-topic${done > UNIT_ROUNDS ? ' done' : done ? ' on' : ''}${open ? '' : ' locked'}`, type: 'button', 'data-q': title.toLowerCase(),
      onclick: () => {
        if (open) return go(u, Math.min(done, UNIT_ROUNDS));
        haptic();
        const d = csheet('cp-jump-sheet', ct('c.jump'), h('p', {}, ct('c.unlockSub')),
          h('button', { class: 'cl-btn', type: 'button', onclick: () => { d.close(); go(u, 'unlock'); } }, ct('c.jumpGo')));
      } },
    h('span', { class: 'cp-topic-t' }, title),
    h('span', { class: 'cp-topic-n' }, !open ? '🔒' : done > UNIT_ROUNDS ? '✓' : `${Math.min(done, UNIT_ROUNDS)}/${UNIT_ROUNDS}`)));
  }
  const box = h('div', { class: 'cp-topic-list' }, ...rows);
  const q = h('input', { class: 'cp-topic-q', type: 'search', placeholder: '🔍', 'aria-label': ct('c.topics') }) as HTMLInputElement;
  q.oninput = () => {
    const v = q.value.trim().toLowerCase();
    for (const b of box.querySelectorAll<HTMLElement>('.cp-topic')) b.hidden = !!v && !b.dataset.q!.includes(v);
  };
  root.append(top(ct('c.topics')), h('main', { class: 'cp-screen-body' }, h('p', { class: 'muted small' }, ct('c.topicsSub')), q, box));
  return await import('../native/courseMirror').then((m) => m.handOver(root, 'list')).catch(() => () => {});
}
