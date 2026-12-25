// #/me/devoted on the web and the PWA (the phones lay it out natively: native/screens/devoted.ts). Same night-violet
// steps as the phones (Marwan approved the six-step design 2026-12-14): you in this month's look → Go unlimited (Free
// beside Devoted) → the Devoted personalities → a new look every Hijri month → how the free week works. The stores' rules
// let only the apps sell Devoted, so the web's last screen sends to the app instead of the plan pick. Members see one page.
import { h } from './dom';
import { dvt, type DevotedKey } from '../i18n/devoted';
import { dir, locale } from '../i18n';
import { devoted, FREE_VOICE_CHECKS } from '../data/devoted';
import { devotedCrest } from './devotedCrest';
import { pitch } from '../data/devotedPitch';
import { DEVOTED_SETS, figureSvg } from './figure';
import { devotedDiscEl, devotedFig, devotedLookEl } from './devotedLook';
import { hijriDate } from '../data/hijri';
import { ownsPiece } from '../data/wardrobe';
import { DEVOTED_PERSONAS } from '../data/persona';
import { SIGN } from './figureBuilder';
import { VOICE_CHECK } from '../voiceCheck';

const CSS = `
.dvw{min-height:100dvh;color:#fff;background:linear-gradient(180deg,#3a2490 0%,#22154f 50%,#140c30 100%);display:flex;flex-direction:column}
.dvw-top{display:flex;align-items:center;gap:8px;padding:10px 12px;position:sticky;top:0;z-index:2;background:#3a2490}
.dvw-top a,.dvw-top button{color:#fff;background:none;border:0;font:inherit;cursor:pointer}
.dvw-back{width:42px;height:42px;font-size:28px;line-height:1}
.dvw-dots{flex:1;display:flex;gap:5px;justify-content:center}
.dvw-dots i{width:8px;height:8px;border-radius:4px;background:#ffffff47;transition:width .3s,background .3s}
.dvw-dots i.on{background:#ffc83d}.dvw-dots i.now{width:22px}
.dvw-skip{width:92px;text-align:end;color:#ffc83d!important;font-weight:800;font-size:14px}
.dvw-stage{flex:1;position:relative;overflow:hidden}
.dvw-page{max-width:520px;margin:0 auto;padding:8px 16px 24px;display:flex;flex-direction:column;gap:16px;justify-content:center;min-height:calc(100dvh - 142px);box-sizing:border-box}
.dvw-big{font-size:28px;line-height:34px;font-weight:900;text-align:center;margin:0}
.dvw-sub{font-size:15px;line-height:21px;color:#d6ccf5;text-align:center;margin:0}
.dvw-card{background:#ffffff1a;border:1px solid #ffffff26;border-radius:20px;padding:16px}
.dvw-hero{display:grid;place-items:center;gap:8px}
.dvw-pill{justify-self:center;padding:5px 12px;border-radius:99px;border:1px solid #ffc83d99;color:#ffc83d;font-weight:800;font-size:12px}
.dvw-t{width:100%;border-collapse:collapse;font-size:14px}
.dvw-t td,.dvw-t th{padding:10px 6px;border-top:1px solid #ffffff26;text-align:center}
.dvw-t tr:first-child th{border-top:0}
.dvw-t th:first-child,.dvw-t td:first-child{text-align:start;font-weight:700}
.dvw-t .f{color:#d6ccf5;width:74px}.dvw-t .d{background:#7c4dff52;font-weight:900;width:92px}
.dvw-t th.d{color:#ffc83d;border:1.5px solid #ffc83d99;border-radius:14px 14px 0 0}
.dvw-ck{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:12px;background:#ffc83d;color:#140c30;font-weight:900}
.dvw-ps{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.dvw-p{display:grid;justify-items:center;gap:4px;padding:6px 2px 8px;border-radius:16px;background:#7c4dff38;border:1.5px solid #ffc83d59;font-size:12px;font-weight:900}
.dvw-p svg{width:100%;height:auto;animation:dvw-bob 2.8s ease-in-out infinite}
.dvw-cal{display:grid;grid-template-columns:repeat(6,1fr);gap:4px;text-align:center;font-size:10px;color:#d6ccf5}
.dvw-cal b{display:block;color:#ffc83d;font-size:10px}
.dvw-tl{display:grid;gap:14px}.dvw-tl div{display:grid;grid-template-columns:22px 1fr;gap:12px}
.dvw-tl i{width:18px;height:18px;border-radius:9px;border:2.5px solid #d6ccf5;box-sizing:border-box;margin-top:2px}
.dvw-tl .lit i{background:#ffc83d;border:0}.dvw-tl .lit b{color:#ffc83d}
.dvw-tl small{display:block;color:#d6ccf5;font-size:13px;line-height:18px}
.dvw-dock{position:sticky;bottom:0;padding:10px 16px 14px;background:#22154f}
.dvw-btn{display:block;width:100%;max-width:520px;margin:0 auto;min-height:54px;border:0;border-radius:16px;background:#7c4dff;box-shadow:0 4px 0 #5b34d6;color:#fff;font:inherit;font-size:17px;font-weight:900;cursor:pointer}
.dvw-btn:active{transform:translateY(4px);box-shadow:none}
@keyframes dvw-bob{50%{transform:translateY(-3px)}}
@media (prefers-reduced-motion:reduce){.dvw-p svg{animation:none}}`;

/** The user's character in this month's Devoted set before its scene (shown, never saved). */
function hero(month: number, big = 220): HTMLElement {
  const box = h('div', { class: 'dvw-hero' });
  const art = h('div', { style: `position:relative;width:${big}px;height:${big}px` });
  const disc = devotedDiscEl(DEVOTED_SETS[month] ? Number(DEVOTED_SETS[month][2].split(':')[1]) || 0 : 0, big);
  (disc as unknown as HTMLElement).style.cssText = 'position:absolute;inset:0';
  const fig = devotedLookEl(devotedFig(month), big * 0.66, big * 0.82);
  fig.style.cssText += `;position:absolute;left:${big * 0.17}px;top:${big * 0.16}px`;
  art.append(disc, fig);
  box.append(art);
  return box;
}

export function showDevotedWeb(screen: HTMLElement): () => void {
  if (!document.getElementById('dvw-css')) document.head.append(h('style', { id: 'dvw-css' }, CSS));
  const STEPS = 5;
  let step = 0;
  const go = (to: number) => {
    if (to < 0) { history.back(); return; }
    const from = step; step = Math.min(STEPS - 1, to);
    paint(step > from ? 1 : -1);
  };
  const paint = (slide = 0) => {
    const d = devoted(), month = hijriDate(new Date())?.month ?? 0;
    const date = (ms: number) => new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(ms));
    const big = (s: string) => h('h2', { class: 'dvw-big' }, s);
    const ck = () => h('span', { class: 'dvw-ck' }, '✓');
    const ROWS: [DevotedKey, string, string][] = [
      ...(VOICE_CHECK ? [['dv.cVoice', dvt('dv.vDay', { n: FREE_VOICE_CHECKS }), dvt('dv.vAll')] as [DevotedKey, string, string]] : []), ['dv.cLamps', dvt('dv.vDay', { n: 5 }), dvt('dv.vAll')],
      ['dv.cFreeze', '1', dvt('dv.vFreeze')], ['dv.cTasbih', dvt('dv.vPreview'), dvt('dv.vFull')],
      ['dv.cLook', '–', '✓'], ['dv.cPersona', '4', '12'], ['dv.cHifz', '–', dvt('dv.soon')], ['dv.cStudio', '–', dvt('dv.soon')]];
    const table = h('div', { class: 'dvw-card' }, h('table', { class: 'dvw-t' },
      h('tr', {}, h('th', {}, dvt('dv.cmpHead')), h('th', { class: 'f' }, dvt('dv.cmpFree')), h('th', { class: 'd' }, dvt('dv.tag'))),
      ...ROWS.map(([k, f, v]) => h('tr', {}, h('td', {}, dvt(k)), h('td', { class: 'f' }, f), h('td', { class: 'd' }, v === '✓' ? ck() : v)))));
    const fig = devotedFig(month);
    const personas = h('div', { style: 'display:grid;gap:10px' },
      h('div', { class: 'dvw-ps' }, ...DEVOTED_PERSONAS.map((p, i) => {
        const t = h('div', { class: 'dvw-p' }); t.innerHTML = figureSvg(fig, { still: true, plain: true, pose: SIGN[p] });
        (t.firstElementChild as SVGElement | null)?.style.setProperty('animation-delay', `${-i * 0.35}s`);
        t.append(dvt(`dv.persona.${p}` as DevotedKey)); return t;
      })),
      h('p', { class: 'dvw-sub', style: 'font-size:14px' }, dvt('dv.personaNote')));
    const cal = h('div', { class: 'dvw-card', style: 'display:grid;gap:12px' },
      h('p', { class: 'dvw-sub', style: 'text-align:start;font-size:14px' }, dvt('dv.calSub')),
      h('div', { class: 'dvw-cal' }, ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((m) => {
        const set = DEVOTED_SETS[m], mine = !!set && ownsPiece(set[0]), now = m === month;
        const disc = devotedDiscEl(set ? Number(set[2].split(':')[1]) || 0 : 0, 44, !now && !mine) as unknown as HTMLElement;
        if (now) disc.style.cssText = 'border-radius:50%;box-shadow:0 0 0 3px #ffc83d';
        return h('div', {}, disc, dvt(`dv.month.${m}` as DevotedKey), now ? h('b', {}, dvt('dv.calNow')) : mine ? h('b', {}, '✓') : '');
      })));
    const tl = h('div', { class: 'dvw-card dvw-tl' },
      h('div', { class: 'lit' }, h('i'), h('span', {}, h('b', {}, dvt('dv.tlToday')), h('small', {}, dvt('dv.tlTodaySub')))),
      h('div', {}, h('i'), h('span', {}, h('b', {}, dvt('dv.tlDay', { n: 5 })), h('small', {}, dvt('dv.tlRemind')))),
      h('div', {}, h('i'), h('span', {}, h('b', {}, dvt('dv.tlDay', { n: 7 })), h('small', {}, dvt('dv.tlStart', { store: dvt('dv.play') })))));
    const free = h('p', { class: 'dvw-sub', style: 'font-size:13px' }, dvt('dv.free'));
    const heroBlock = () => h('div', { style: 'display:grid;gap:8px' }, hero(month),
      big(d.on ? dvt('dv.on') : (() => { const p = pitch(); return p ? dvt(p.k, { n: p.n }) : dvt('dv.head'); })()),
      h('p', { class: 'dvw-sub' }, d.on ? (d.member ? dvt('dv.through') : d.trial ? dvt('dv.trialEnds', { date: date(d.until) }) : dvt('dv.renews', { date: date(d.until) })) : dvt('dv.sub')),
      h('span', { class: 'dvw-pill' }, `${dvt('dv.monthNow')} · ${dvt(`dv.month.${month}` as DevotedKey)}`));

    const crest = h('span', { style: 'display:inline-flex;align-items:center;gap:8px;flex:1;font-weight:900;font-size:21px;color:#ffc83d' });
    crest.innerHTML = `<svg viewBox="0 0 100 100" width="30" height="30" aria-hidden="true">${devotedCrest(false, 'dvweb')}</svg>`;
    crest.append(dvt('dv.title'));
    const back = h('button', { class: 'dvw-back', 'aria-label': 'Back', onclick: () => (d.on ? history.back() : go(step - 1)) }, dir() === 'rtl' ? '›' : '‹');
    const top = h('header', { class: 'dvw-top' }, back, ...(d.on ? [crest] : [
      h('div', { class: 'dvw-dots' }, ...Array.from({ length: STEPS }, (_, i) => h('i', { class: `${i <= step ? 'on' : ''} ${i === step ? 'now' : ''}` }))),
      h('button', { class: 'dvw-skip', style: step < STEPS - 1 ? '' : 'visibility:hidden', onclick: () => go(STEPS - 1) }, dvt('dv.toPlans'))]));

    const page = d.on ? h('div', { class: 'dvw-page' }, heroBlock(), big(dvt('dv.calHead')), cal, table, free)
      : h('div', { class: 'dvw-page' }, ...(step === 0 ? [heroBlock()] : step === 1 ? [big(dvt('dv.s1Head')), table]
        : step === 2 ? [big(dvt('dv.pCharacter')), personas] : step === 3 ? [big(dvt('dv.calHead')), cal] : [big(dvt('dv.s4Head')), tl, free]));
    const old = screen.querySelector<HTMLElement>('.dvw-page');
    const stage = screen.querySelector<HTMLElement>('.dvw-stage');
    if (slide && old && stage && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // The same motion as the phones: the next step glides in, the old one falls back, shrinks and is gone early.
      const s = slide * (dir() === 'rtl' ? -1 : 1), w = stage.clientWidth;
      old.style.cssText = 'position:absolute;inset:0;pointer-events:none';
      stage.append(page);
      old.animate([{ transform: 'none', opacity: 1 }, { opacity: 0, offset: 0.6 }, { transform: `translateX(${-w * 0.28 * s}px) scale(.94)`, opacity: 0 }], { duration: 300, easing: 'ease' }).finished.then(() => old.remove());
      page.animate([{ transform: `translateX(${w * s}px)` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.9,.25,1.06)' });
      page.querySelector('.dvw-big')?.animate([{ transform: 'translateY(-12px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, delay: 120, easing: 'ease-out', fill: 'backwards' });
      screen.querySelector('.dvw-top')?.replaceWith(top);
      screen.querySelector('.dvw-dock')?.replaceWith(dock(d.on));
      return;
    }
    screen.replaceChildren(h('div', { class: 'dvw' }, top, h('div', { class: 'dvw-stage' }, page), dock(d.on)));
  };
  const dock = (on: boolean) => h('div', { class: 'dvw-dock' }, on ? '' : step < STEPS - 1
    ? h('button', { class: 'dvw-btn', onclick: () => go(step + 1) }, dvt('dv.continue'))
    : h('p', { class: 'dvw-sub', style: 'font-weight:700' }, dvt('dv.inApp')));
  const repaint = () => paint();
  paint();
  window.addEventListener('devoted-changed', repaint);
  return () => window.removeEventListener('devoted-changed', repaint);
}
