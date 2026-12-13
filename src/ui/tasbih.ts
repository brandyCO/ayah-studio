// Tasbih counter (Me → a dhikr goal, or Me → Tasbih): one big round button counts, a ring fills
// towards the goal (or 33), a gentle vibration on each count and a longer one at the goal. Counts go
// to today's journey (dhikr goals, stats, badges). Phrases are fixed (goals.ts DHIKR).
// Behind it, a real photo paints in one brush stroke per count and is complete at the goal (tasbihPicture.ts).
import { addDhikr, todayRec } from '../data/journey';
import { DHIKR, goals, type DhikrId } from '../data/goals';
import { t, type Key } from '../i18n';
import '../i18n/late'; // the English strings outside the first page
import { h } from './dom';
import { kitOn } from '../native';
import { icon } from './icons';
import { picOn, setPicOn, tasbihPicture } from './tasbihPicture';

const R = 104;
const C = 2 * Math.PI * R;

export function openTasbih(start: DhikrId = 'subhan') {
  if (kitOn()) { void import('../native/screens/tasbih').then((m) => m.openTasbihNative(start)); return; }
  let id: DhikrId = start;
  const target = () => goals().dhikr[id] || 33;
  const count = () => todayRec().dk?.[id] ?? 0;

  const ring = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  ring.setAttribute('viewBox', '0 0 240 240');
  ring.classList.add('tb-ring');
  ring.innerHTML = `<circle cx="120" cy="120" r="${R}" class="tb-track"/><circle cx="120" cy="120" r="${R}" class="tb-fill" stroke-dasharray="${C}" stroke-dashoffset="${C}" transform="rotate(-90 120 120)"/>`;
  const fill = ring.lastElementChild as SVGCircleElement;
  const num = h('b', { class: 'tb-num' }, '0');
  const of = h('span', { class: 'tb-of' }, '');
  const phrase = h('p', { class: 'tb-ar', lang: 'ar', dir: 'rtl' }, '');
  const meaning = h('p', { class: 'tb-en muted' }, '');
  const chips = h('div', { class: 'chips tb-chips' });

  let pic: ReturnType<typeof tasbihPicture> | null = null;
  const shade = h('div', { class: 'tb-shade', 'aria-hidden': 'true' });
  const paint = (bump = false) => {
    const d = DHIKR.find((x) => x.id === id)!;
    const n = count();
    const goal = target();
    pic?.set(id, n, goal, bump);
    const set = (el: HTMLElement, v: string) => { if (el.textContent !== v) el.textContent = v; };
    set(phrase, d.ar);
    set(meaning, t(d.key as Key));
    set(num, String(n));
    set(of, n >= goal ? t('tb.done', { n: goal }) : t('tb.of', { n: goal }));
    const laps = n % goal === 0 && n > 0 ? goal : n % goal;
    fill.style.strokeDashoffset = String(C * (1 - laps / goal));
    btn.classList.toggle('met', n >= goal);
    // The count's little pop, without a forced layout per tap (slow phones).
    if (bump && !still) num.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 250, easing: 'ease-out' });
    if (chipsFor !== id) {
      chipsFor = id;
      chips.replaceChildren(...DHIKR.map((x) => h('button', {
        class: `chip${x.id === id ? ' on' : ''}`, lang: 'ar', 'aria-pressed': String(x.id === id),
        onclick: () => { id = x.id; paint(); },
      }, x.ar)));
    }
  };
  let chipsFor = '';
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const btn = h('button', {
    class: 'tb-btn', 'aria-label': t('tb.count'),
    onclick: () => {
      const before = count();
      addDhikr(id, 1);
      const goal = target();
      void import('./sfx').then((m) => m.sfx.bead(before + 1 === goal));
      paint(true);
    },
  }, ring, h('span', { class: 'tb-center' }, num, of));

  const close = () => d.close();
  const picBtn = h('button', { class: 'icon-btn tb-pic-btn', 'aria-label': t('tb.pic'), title: t('tb.pic'), onclick: () => togglePic(!pic) }, icon('scenes', 20));
  const d = h('dialog', { class: 'tasbih' },
    shade,
    h('div', { class: 'tb-top' },
      h('button', { class: 'icon-btn', 'aria-label': t('common.close'), onclick: close }, '✕'),
      h('h2', {}, t('tb.title')),
      h('span', { class: 'tb-acts' }, picBtn,
        h('button', { class: 'chip', onclick: () => { if (count() > 0) { addDhikr(id, -1); paint(); } } }, t('tb.undo')))),
    chips, phrase, meaning, btn,
    h('p', { class: 'muted small tb-hint' }, t('tb.hint')));
  const togglePic = (on: boolean) => {
    setPicOn(on);
    picBtn.setAttribute('aria-pressed', String(on));
    d.classList.toggle('pic', on);
    if (on && !pic) {
      pic = tasbihPicture((k) => d.style.setProperty('--pic', k.toFixed(3)));
      d.prepend(pic.el);
      paint();
    } else if (!on && pic) {
      pic.destroy(); pic.el.remove(); pic = null; d.style.removeProperty('--pic');
    }
  };
  d.addEventListener('close', () => { pic?.destroy(); d.remove(); window.dispatchEvent(new Event('tasbih-closed')); });
  window.addEventListener('hashchange', close, { once: true });
  document.body.append(d);
  d.showModal();
  window.dispatchEvent(new Event('tasbih-opened'));
  // The counter covers the whole screen: what lies behind it stops being drawn while counting (slow phones).
  let behind: Element[] = [];
  const hideBehind = window.setTimeout(() => {
    if (!d.open) return;
    behind = [...document.body.children].filter((c) => c !== d && c.tagName !== 'SCRIPT' && !(c.tagName === 'DIALOG' && (c as HTMLDialogElement).open));
    for (const c of behind) c.classList.add('tb-behind');
  }, 400);
  d.addEventListener('close', () => { clearTimeout(hideBehind); for (const c of behind) c.classList.remove('tb-behind'); behind = []; });
  // The counter shows first; its picture is set up right after (a slow phone opens it ~0.1 s sooner).
  d.classList.toggle('pic', picOn());
  picBtn.setAttribute('aria-pressed', String(picOn()));
  requestAnimationFrame(() => setTimeout(() => { if (d.open && picOn() && !pic) togglePic(true); }, 0));
  paint();
  btn.focus();
}
