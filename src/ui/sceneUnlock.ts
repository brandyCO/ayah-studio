// A surah's picture on the Learn path unlocking (owner 2026-11-30: "it doesn't get unlocked and it doesn't show the
// unlock celebration"). The living picture beside a step waits as its grey first frame; when that step is done the path
// plays this: the grey picture grows in the middle of the screen, wiggles, its colours come in and its loop starts, a
// soft burst of light, then the name. HTML layers moved by transform / opacity only, so it stays smooth on slow
// phones (old-phone mode drops the sparks and the turning rays); reduced motion shows the end picture.
import { h, haptic } from './dom';
import { coverWhileOpen } from './coverPage';
import { themeVars } from './surahTheme';
import { LIVING, livingEl, wake } from './livingPics';
import { t } from '../i18n';
import '../i18n/late'; // the English strings outside the first page
import { lt } from '../i18n/learn';
import { liteMode } from '../lite';

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function sceneUnlock(s: number, name: string, m?: string): Promise<void> {
  return new Promise((done) => {
    const easy = calm(), lite = liteMode();
    const id = m && LIVING[m] ? m : 'palm';
    const grey = livingEl(id), col = livingEl(id);
    grey.classList.add('grey');
    const card = h('div', { class: 'su-card' }, h('span', { class: 'su-face su-grey' }, grey), h('span', { class: 'su-face su-col' }, col));
    const sparks = easy || lite ? '' : h('span', { class: 'su-sparks', 'aria-hidden': 'true' },
      ...Array.from({ length: 12 }, (_, i) => h('i', { style: `--a:${i * 30 + (i % 2 ? 9 : 0)}deg;--d:${(i % 3) * 18 + 70}px` })));
    const ok = h('button', { class: 'su-ok', type: 'button' }, t('cel.ok'));
    const d = h('dialog', { class: `su${easy ? ' easy' : ''}${lite ? ' lite' : ''}`, style: themeVars(s), 'aria-label': `${lt('learn.sceneNew')} · ${name}` },
      h('span', { class: 'su-rays', 'aria-hidden': 'true' }),
      h('div', { class: 'su-stage' }, sparks, card),
      h('p', { class: 'su-kicker' }, lt('learn.sceneNew')),
      h('h2', { class: 'su-title' }, name),
      ok) as HTMLDialogElement;
    const close = () => { if (d.open) d.close(); };
    ok.onclick = close;
    d.addEventListener('close', () => { d.remove(); done(); }, { once: true });
    document.body.append(d);
    d.showModal();
    coverWhileOpen(d, 300);
    ok.focus({ preventScroll: true });
    requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('go')));
    if (!easy) {
      // Its own loop starts as its colours come in.
      setTimeout(() => { if (d.open) wake(col); }, 1000);
      setTimeout(() => { haptic(); void import('./sfx').then((m) => m.sfx.slam()).catch(() => {}); }, 900);
      setTimeout(() => void import('./sfx').then((m) => m.sfx.shimmer()).catch(() => {}), 1250);
    } else haptic();
  });
}
