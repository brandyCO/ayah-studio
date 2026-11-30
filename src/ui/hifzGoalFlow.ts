// The hifz goal as a full screen in the onboarding's style (owner 2026-11-30: "not a cheap tab, a screen like the
// onboarding"): the user's own character asks one question at a time (what, minutes a day, lesson size), the answers
// as big cards, a progress bar, back; the last screen cheers and says the date. Opened from the goal button on Goals
// (and once by itself for existing learners). Saves what the sheet saved.
import './onboard.css';
import './hifzToday.css';
import { CHUNK_SIZES, surahJuz, tree, type ChunkSize } from '../data/garden';
import { daysLeft, HIFZ_MINUTES, hifzMinutes, hifzWhole, lessonsFor, markHifzAsked, setHifzGoal } from '../data/hifzGoal';
import { pathChunk, pathStart, setPath, type Start } from '../data/learnPath';
import { goals, setGoals } from '../data/goals';
import { loadMeta, type SurahMeta } from '../data/quran';
import { intlLoc, lang, surahName, t } from '../i18n';
import { lt } from '../i18n/learn';
import { fe } from '../i18n/front';
import { actor, myFigureCode, type Actor } from './actor';
import { coverWhileOpen } from './coverPage';
import { h, haptic } from './dom';
import { DEFAULT, encode, normalize, parse } from './figure';
import { icon } from './icons';
import { own } from './juice';
import { sfx } from './sfx';

type Screen = 'what' | 'time' | 'size' | 'done';
type K = 'amma' | 'surah' | 'juz' | 'all';
const SCREENS: Screen[] = ['what', 'time', 'size', 'done'];
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const DAY = 86_400_000;
const KIND_IC: Record<K, string> = { amma: 'moon', surah: 'book', juz: 'library', all: 'sparkle' };
const KIND_BG: Record<K, string> = { amma: '#12a594', surah: '#4caf2a', juz: '#6c5ce7', all: '#f59f00' };

export async function openHifzFlow(first = false) {
  if (document.querySelector('dialog.ob')) return;
  const [meta, juzOf] = await Promise.all([loadMeta(), surahJuz()]);
  let start: Start = pathStart(), whole = hifzWhole(), chunk: ChunkSize = pathChunk();
  let mins = hifzMinutes() || 10;
  let i = 0;
  let typing = 0;
  const kind = (): K => (whole ? 'all' : start.kind);

  const surahsOf = (): number[] => {
    if (whole) return meta.map((m) => m.n);
    if (start.kind === 'surah') return [start.s];
    if (start.kind === 'juz') { const j = start.j; return meta.filter((m) => juzOf[m.n - 1] === j).map((m) => m.n); }
    return [1, ...meta.filter((m) => m.n >= 78).map((m) => m.n)];
  };
  const scopeName = (): string => {
    if (whole) return lt('learn.hg.quranScope');
    if (start.kind === 'surah') return surahName(meta[start.s - 1]);
    if (start.kind === 'juz') return lt('learn.juzN', { n: start.j });
    return lt('learn.startAmma');
  };
  const left = (ss: number[]) => ss.map((s) => { const tr = tree(s); const m: SurahMeta = meta[s - 1]; return { s, ayat: tr?.full ? 0 : m.ayahs - Math.min(m.ayahs, tr?.learned ?? 0) }; });
  const dateFor = (n: number) => {
    const days = daysLeft(left(surahsOf()), n);
    return new Intl.DateTimeFormat(intlLoc(lang()), { day: 'numeric', month: 'short', year: days > 300 ? 'numeric' : undefined }).format(new Date(Date.now() + days * DAY));
  };
  const promise = () => (left(surahsOf()).some((x) => x.ayat) ? lt('learn.hg.promise', { scope: scopeName(), date: dateFor(mins), n: mins }) : lt('learn.ht.held', { scope: scopeName() }));
  const chunkLabel = (c: ChunkSize) => (c === 'half' ? lt('learn.chunkHalf') : c === 'page' ? lt('learn.chunkPage') : lt(c === 1 ? 'learn.chunk1' : 'learn.chunkN', { n: c }));

  const code = myFigureCode() ?? encode(normalize({ ...DEFAULT, face: 1 }));
  const bar = h('span', { class: 'ob-fill' });
  const back = h('button', { class: 'ob-back', 'aria-label': t('common.back') }, icon('back', 24));
  const close = h('button', { class: 'ob-back', 'aria-label': t('common.close') }, icon('close', 22));
  const stage = h('div', { class: 'ob-stage' });
  const go = h('button', { class: 'ob-go' });
  const d = h('dialog', { class: 'ob hgf', 'aria-label': lt('learn.hg.title') },
    h('div', { class: 'ob-sky', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')),
    h('header', { class: 'ob-top' }, back, h('span', { class: 'ob-bar', role: 'progressbar' }, bar), close),
    stage,
    h('footer', { class: 'ob-foot' }, go)) as HTMLDialogElement;

  const say = (el: HTMLElement, text: string, a: Actor | null) => {
    window.clearTimeout(typing);
    el.setAttribute('aria-label', text);
    if (reduced()) { el.textContent = text; return; }
    const spans = text.split(/(\s+)/).map((w) => h('span', { class: /\S/.test(w) ? 'ob-w' : '' }, w));
    el.replaceChildren(...spans);
    const head = a?.el.querySelector('.fg-hn');
    let k = 0;
    const next = () => {
      while (k < spans.length && !spans[k].classList.contains('ob-w')) k++;
      if (k >= spans.length) { a?.face('happy', 1200); return; }
      spans[k++].classList.add('on');
      a?.face(k % 4 === 1 ? 'wow' : 'happy', 0);
      if (head) { own(head); head.animate([{ translate: '0 0' }, { translate: '0 -1.4%' }, { translate: '0 0' }], { duration: 190, easing: 'ease-out' }); }
      typing = window.setTimeout(next, 72);
    };
    typing = window.setTimeout(next, 260);
  };

  const opt = (on: boolean, kids: (Node | string)[], click: () => void, a: Actor | null) =>
    h('button', { class: `ob-opt${on ? ' on' : ''}`, 'aria-pressed': String(on), onclick: () => { click(); sfx.pop(1); a?.hop(0.3); haptic(8); draw(0, true); } },
      ...kids, h('span', { class: 'ob-tick', 'aria-hidden': 'true' }, icon('check', 16)));

  function draw(dir = 1, keep = false) {
    const s = SCREENS[i];
    bar.style.width = `${Math.round(((i + 1) / SCREENS.length) * 100)}%`;
    back.style.visibility = i ? 'visible' : 'hidden';
    go.textContent = s === 'done' ? lt('learn.hg.save') : fe('why.go');
    const old = stage.firstElementChild as HTMLElement | null;
    // A tap on an answer repaints the answers in place; the character and its line stay.
    if (keep && old) { old.querySelector('.ob-list')?.replaceWith(answers(s, curActor)); old.querySelector('.hgf-promise')?.replaceChildren(promise()); return; }
    const big = s === 'done';
    const f = parse(code);
    const a = actor(`ob-actor${big ? ' big' : ''}`, s === 'done' && f ? encode(normalize({ ...f, hold: 2 })) : code);
    curActor = a;
    const bubble = h('p', { class: 'ob-say' });
    const body: HTMLElement[] = [];
    let line = '';
    if (s === 'what') { line = first ? `${lt('learn.hg.what')} ${lt('learn.hg.firstSub')}` : lt('learn.hg.what'); body.push(answers(s, a)); }
    else if (s === 'time') { line = lt('learn.hg.time'); body.push(answers(s, a), h('p', { class: 'ob-hint hgf-promise' }, promise())); }
    else if (s === 'size') { line = lt('learn.chunkTitle'); body.push(answers(s, a)); }
    else line = promise();
    const talk = big
      ? h('div', { class: 'ob-talk' }, h('div', { class: 'ob-bubble' }, bubble), h('div', { class: 'ob-who' }, a?.el ?? ''))
      : h('div', { class: 'ob-talk ask' }, a?.el ?? '', h('div', { class: 'ob-bubble' }, bubble));
    const page = h('section', { class: `ob-page s-${s}` }, talk, ...body);
    if (old && !reduced()) {
      const x = (document.documentElement.dir === 'rtl' ? -1 : 1) * dir;
      old.animate([{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: `${-40 * x}px 0` }], { duration: 220, easing: 'ease-in', fill: 'forwards' }).onfinish = () => old.remove();
      page.animate([{ opacity: 0, translate: `${48 * x}px 0` }, { opacity: 1, translate: '0 0' }], { duration: 360, delay: 120, easing: 'cubic-bezier(.2,.9,.3,1.15)', fill: 'backwards' });
    } else old?.remove();
    stage.append(page);
    say(bubble, line, a);
    if (s === 'done') setTimeout(() => { a?.cheer(2200); sfx.shimmer(); }, 420);
    else if (!i) setTimeout(() => a?.wave(1800), 380);
  }
  let curActor: Actor | null = null;

  const surahSel = h('select', { class: 'hg-select', 'aria-label': lt('learn.pickSurah'), onclick: (e: Event) => e.stopPropagation() },
    ...meta.map((m) => h('option', { value: String(m.n), selected: start.kind === 'surah' && start.s === m.n }, `${m.n}. ${surahName(m)}`)));
  const juzSel = h('select', { class: 'hg-select', 'aria-label': lt('learn.pickJuz'), onclick: (e: Event) => e.stopPropagation() },
    ...Array.from({ length: 30 }, (_, k) => h('option', { value: String(k + 1), selected: start.kind === 'juz' && start.j === k + 1 }, lt('learn.juzN', { n: k + 1 }))));
  const pickKind = (k: K) => {
    whole = k === 'all';
    start = k === 'all' || k === 'amma' ? { kind: 'amma' } : k === 'surah' ? { kind: 'surah', s: Number(surahSel.value) } : { kind: 'juz', j: Number(juzSel.value) };
  };
  surahSel.onchange = () => pickKind('surah');
  juzSel.onchange = () => pickKind('juz');

  function answers(s: Screen, a: Actor | null): HTMLElement {
    if (s === 'what') {
      const kinds: [K, string, string][] = [['amma', lt('learn.startAmma'), lt('learn.startAmmaSub')], ['surah', lt('learn.startSurah'), lt('learn.startSurahSub')],
        ['juz', lt('learn.startJuz'), lt('learn.startJuzSub')], ['all', lt('learn.hg.quran'), lt('learn.hg.quranSub')]];
      return h('div', { class: 'ob-list' }, ...kinds.flatMap(([k, title, sub]) => {
        const on = kind() === k;
        const row = opt(on, [h('span', { class: 'ob-ic', style: `background:${KIND_BG[k]}`, 'aria-hidden': 'true' }, icon(KIND_IC[k], 24)),
          h('span', { class: 'ob-txt' }, h('b', {}, title), h('small', {}, sub))], () => pickKind(k), a);
        return on && k === 'surah' ? [row, surahSel] : on && k === 'juz' ? [row, juzSel] : [row];
      }));
    }
    if (s === 'time') {
      return h('div', { class: 'ob-list hgf-two' }, ...HIFZ_MINUTES.map((n) => opt(n === mins, [
        h('span', { class: 'ob-ic ob-num', style: 'background:#4caf2a', 'aria-hidden': 'true' }, String(n)),
        h('span', { class: 'ob-txt' }, h('b', {}, lt('learn.hg.min', { n })), h('small', {}, dateFor(n)))], () => { mins = n; }, a)));
    }
    return h('div', { class: 'ob-list hgf-two' }, ...CHUNK_SIZES.map((c) => opt(c === chunk, [
      h('span', { class: 'ob-txt' }, h('b', {}, chunkLabel(c)))], () => { chunk = c; }, a)));
  }

  const finish = (saved: boolean) => {
    window.clearTimeout(typing);
    if (saved) {
      setPath(start, chunk);
      setHifzGoal(mins, whole);
      setGoals({ ...goals(), lessons: lessonsFor(mins) });
    }
    markHifzAsked();
    d.classList.add('out');
    setTimeout(() => d.close(), reduced() ? 0 : 300);
  };
  go.onclick = () => {
    haptic(12); sfx.tick();
    if (SCREENS[i] === 'done') { haptic(20); finish(true); return; }
    i++; draw(1);
  };
  back.onclick = () => { if (i) { i--; draw(-1); } };
  close.onclick = () => finish(false);
  d.addEventListener('cancel', (e) => { e.preventDefault(); if (i) { i--; draw(-1); } else finish(false); });
  d.addEventListener('close', () => d.remove());
  window.addEventListener('hashchange', () => { if (d.isConnected) d.close(); }, { once: true });
  document.body.append(d);
  d.showModal();
  coverWhileOpen(d);
  draw(1);
}
