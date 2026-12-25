// The Learn path (Memorise) on the phone (ui/learnPath.ts is the web's): built from the path's own data — the path order,
// each surah's units and steps (data/learnPath.ts), the Hifz badges, chests, juz gates and due reviews — and drawn by the
// kit; nothing here reads the page. A tap on a step shows its card in the dock (start / practise again / locked), the
// sheets (chunk size, where to start, the day's lessons, a surah's Hifz badge) are kit sheets, and the user's character
// stands beside the step to do now (Stage).
import { playerRoom } from '../readerBars';
import '../../ui/learn.css';
import '../../ui/learnPath.css';
import { colN, row, safe, type N } from '../nativeUi';
import { BUD_H, BUD_W, CHEST_H, CY, LOCK, NODE_H, NODE_W, STEP_GAP, buddyAt, buddyStars, chestBox, coinFace } from '../pathCoin';
import { nativeSheet } from '../kit';
import { Taps, alpha, drawn, mix, surface, svgArt, tx, img, ui, type Look } from './base';
import { STAR_ON, flat, homeArrow, idsAt, silhouette, starOff, startAt, topRow } from './coursePath';
import { boostChip, boostChipGone } from './boostChip';
import { livingMake, livingNow } from '../livingKit';
import { CHUNK_SIZES, hifzAt, hifzNext, juzGate, setChunk, started, surahJuz, tree, trees, type ChunkSize } from '../../data/garden';
import { CHEST_EVERY, GATE_LIGHT, chestId, chestLight, loadSimilarKeys, markSimilarSeen, pathChunk, pathOrder, pathPosition, pathSet, pathStart, reviewSteps, setPath, startQuick, unitsOf, type PathCtx, type PathStep, type PathUnit, type Start } from '../../data/learnPath';
import { claimGoal, streak, todayRec } from '../../data/journey';
import { LESSON_GOALS, goals, setGoals } from '../../data/goals';
import { strength } from '../../data/pageMemory';
import { isFlawless } from '../../data/learnLamps';
import { practiceTarget } from '../../data/practice';
import { loadMeta, type SurahMeta } from '../../data/quran';
import { surahName, t } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { lt, type LearnKey } from '../../i18n/learn';
import { fe } from '../../i18n/front';
import { ct } from '../../i18n/course';
import { CARET, SWAY, SWAY_MAX, TICK, G as CG } from '../../ui/courseModel';
import { chest, chestTier } from '../../ui/chest';
import { hifzBadge, juzGateArt } from '../../ui/hifzBadge';
import { surahTheme, scenePictures } from '../../ui/surahTheme';
import { livingEl } from '../../ui/livingPics';
import { loadSuraFont, suraName } from '../../ui/suraName';
import { flame, flameTier } from '../../ui/flame';
import { myFigureCode } from '../../ui/actor';
import { encode, normalize, parse } from '../../ui/figure';
import { haptic } from '../../ui/dom';
import { goMushaf, tabBar } from '../../ui/tabs';
import { pathMode } from '../../ui/prefs';
import { scenery } from '../../ui/lpScenery';
import { motifEl } from '../../ui/surahTheme';
import { cssBox, cssIcon, cssSize, cssText, cssVal } from '../tokens';

// Every look here comes from the web path's own CSS (learnPath.css), read through tokens.ts: the classes the web gives
// each part, inside the web's `.screen.lp`. Only the surah's own colour (surahTheme.ts) is set per unit, as on the web.
const W = ['screen lp'];
const S = [...W, 'lp-list', 'lp-unit', 'lp-steps'];

export const SID = 'learn-path';
const WHITE = '#ffffffff', GOLD = ['#ffffc83d', '#ffd99a12'], GREEN = ['#ff58cc02', '#ff58a700'];
const HUE: Record<string, [string, string]> = {
  teal: ['#ff12a594', '#ff0a7568'], violet: ['#ff7b5ce0', '#ff5a3fb4'], amber: ['#ffe8901a', '#ffb46a08'], blue: ['#ff2f9be8', '#ff1d76b8'],
};
const argb = (c: string) => (c.length === 7 ? `#ff${c.slice(1)}` : c);
const themeHue = (s: number): [string, string] => { const t = surahTheme(s); return [argb(t.c), argb(t.e)]; };
// Duolingo's path: the app's own plain background (Marwan 2026-12-07: the tinted sky with hills looked rigid and flat)
const sky = (L: Look): [number, string][] => [[0, flat(L)], [1, flat(L)]];
// Duolingo's step not reached yet: flat grey, a darker lip, a grey icon
const GREY = (L: Look): [string, string, string] => (L.dark ? ['#ff37464f', '#ff26323a', '#ff52656d'] : ['#ffe5e5e5', '#ffcecece', '#ffafafaf']);
const G = {
  check: '<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>',
  star: '<path d="M12 2.5l2.1 4.6 5-.6-1.6 4.8 3.9 3.1-4.8 1.6.6 5-4.6-2.1-3.3 3.9-1.2-4.9-4.9-1.2 3.9-3.3L5 8.8l5 .6z" fill="currentColor"/>',
  drop: '<path d="M12 3c3 4 6 7.2 6 10.5a6 6 0 0 1-12 0C6 10.2 9 7 12 3z" fill="currentColor"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4M9 21h6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  page: '<rect x="5" y="3" width="14" height="18" rx="2.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  twin: '<rect x="3" y="5" width="8" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2.3"/><rect x="13" y="5" width="8" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2.3"/><path d="M5.5 9.5h3M5.5 13h3M15.5 9.5h3M15.5 13h3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  lesson: '<path d="M2.5 6.2c3.3-1.6 6.4-1.3 8.7.7V20c-2.3-1.7-5.4-2-8.7-.6z" fill="currentColor"/><path d="M21.5 6.2c-3.3-1.6-6.4-1.3-8.7.7V20c2.3-1.7 5.4-2 8.7-.6z" fill="currentColor" opacity=".8"/>',
  book: '<path d="M4 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H4z M20 5h-4a2 2 0 0 0-2 2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  dots: '<circle cx="5" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="19" cy="12" r="2" fill="currentColor"/>',
  heart: '<path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z" fill="currentColor"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z" fill="currentColor"/>',
  down: '<path d="M7 10l5 5 5-5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
};
const chunkLabel = (c: ChunkSize) => (c === 'half' ? lt('learn.chunkHalf') : c === 'page' ? lt('learn.chunkPage') : lt(c === 1 ? 'learn.chunk1' : 'learn.chunkN', { n: c }));
const stepLabel = (st: PathStep) => st.kind === 'whole' ? lt('learn.stepTasmi')
  : st.kind === 'page' ? lt('learn.stepPage', { p: st.p! })
    : st.kind === 'similar' ? lt('learn.stepSimilar')
      : st.kind === 'chest' ? lt('learn.stepChest')
        : st.range[0] === st.range[1] ? lt('learn.stepAyah', { a: st.range[0] }) : lt('learn.stepAyat', { a: st.range[0], b: st.range[1] });
const glyphOf = (st: PathStep) => st.kind === 'whole' ? G.mic : st.kind === 'page' ? G.page : st.kind === 'similar' ? G.twin : G.lesson;
/** The dock's place: above the tab bar, and above the player bar while a recitation plays here. */
const tabRoom = () => { const p = playerRoom(); return p ? 72 + safe().b + p : 64 + safe().b; };

/** A card in the dock: a step, a gate or a Hifz badge, with its one action. */
interface Card { title: string; sub: string; body: string; act?: { label: string; run: () => void; hue: [string, string]; ghost?: boolean } }

export async function mount(root: HTMLElement): Promise<() => void> {
  root.append(tabBar('learn'));
  const [meta, juzOf, mushaf, similar] = await Promise.all([loadMeta(), surahJuz(), import('../../data/mushaf').then((x) => x.loadMushaf()), loadSimilarKeys()]);
  if (!pathSet()) setPath({ kind: 'amma' }, 1); // F8: Juz 'Amma, one ayah at a time, and the path at once
  let earlier = 1, first = true, card: Card | null = null;
  // The unit card pinned under the top bar (Duolingo's): the unit whose divider last passed under it as the path scrolls.
  let pinKey: string | null = null, sy = 0, divs: [string, number][] = [], unitKeys: string[] = [];
  const home = homeArrow(SID, () => scr);
  const AHEAD = 3;
  const openRuns = new Set<string>();
  // a living picture made: the path painted again once (a few at a time)
  let soonT = 0;
  const soon = () => { if (!soonT) soonT = window.setTimeout(() => { soonT = 0; scr.paint(); }, 400); };

  const runStep = (st: PathStep) => {
    card = null;
    if (st.kind === 'page') {
      try { sessionStorage.setItem('pmFromPath', String(st.p)); sessionStorage.removeItem('pmGate'); sessionStorage.setItem('pmMode', 'starts'); } catch { /* ignore */ }
      location.hash = `#/learn/page/${st.p}`;
    } else if (st.kind === 'similar') {
      const [a, b] = st.range;
      void import('../../ui/tasmi').then((x) => x.similarSheet(st.s, a, b, { done: lt('learn.simGotIt'), onDone: () => markSimilarSeen(st.s, a, b) }));
    } else if (st.kind === 'chest') void openChest(st);
    else location.hash = st.state === 'done' && (st.kind === 'new' || st.kind === 'whole') ? `#/learn/${st.s}/review` : `#/learn/${st.s}`;
  };
  let opening = false;
  async function openChest(st: PathStep) {
    if (opening) return;
    opening = true; haptic();
    const m = meta[st.s - 1], light = chestLight(st.s, st.k ?? 0);
    try {
      const c = await import('../../ui/celebrate');
      await c.celebrate({ kind: 'chest', kicker: surahName(m), title: lt('learn.chestTitle'), sub: lt('learn.chestSub', { n: CHEST_EVERY }) }, null as never, light);
    } finally { opening = false; claimGoal(chestId(st.s, st.range[1]), light); }
  }
  const gateState = (j: number): PathStep['state'] => juzGate(j) ? 'done' : meta.every((m) => juzOf[m.n - 1] !== j || tree(m.n)?.full) ? 'current' : 'locked';
  function gatePage(j: number): number {
    const pages = new Set<number>();
    for (const m of meta) if (juzOf[m.n - 1] === j) for (let a = 1; a <= m.ayahs; a++) pages.add(mushaf.pageOf(m.n, a));
    let best = 0, low = 2;
    for (const p of [...pages].sort((a, b) => a - b)) { const v = strength(p); if (v < low) { low = v; best = p; } }
    return best || [...pages][0];
  }
  const startGate = (j: number, p: number) => {
    card = null;
    try { sessionStorage.setItem('pmGate', `${j}:${p}`); sessionStorage.removeItem('pmFromPath'); sessionStorage.setItem('pmMode', 'recite'); } catch { /* ignore */ }
    location.hash = `#/learn/page/${p}`;
  };

  // The step to do now as last shown (this session): when it moved on, the new one springs out of its grey padlock into
  // its colour with START dropping in (the phone's clock, once), as on the course paths
  const lpPrev = (() => { try { return sessionStorage.getItem('lpLead'); } catch { return null; } })(), lpAt = Date.now() % 1e8;
  const lpCalm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scr = surface(SID, root, async (tp, L) => {
    const nodeB = (state: string) => cssBox(`lp-node ${state}`, [...S, 'lp-step', 'lp-nodewrap']);
    const lockB = nodeB('locked'), goldB = nodeB('done');
    const lk = lockB.bg!, le = lockB.edge![1], lic = cssText('lp-node locked', [...S, 'lp-step', 'lp-nodewrap']).c!;
    const GOLDC = [goldB.bg!, goldB.edge![1]];
    const ord = pathOrder(pathStart(), juzOf);
    const pos = pathPosition(ord);
    const ctx: PathCtx = { rank: new Map(ord.map((s, k) => [s, k])), similar };
    const gates = new Map<number, number>();
    { const byJuz = new Map<number, number>(); ord.forEach((s, k) => byJuz.set(juzOf[s - 1], k)); for (const [j, k] of byJuz) gates.set(k, j); }
    const dueList = reviewSteps();
    let due = pos < ord.length ? [...dueList] : [];
    let leadDone = false, leadKey: string | null = null, leadInk: string | null = null;
    unitKeys = [];
    const unitMap = new Map<string, { u: PathUnit; m: SurahMeta }>();
    const code = myFigureCode();
    const buddy = code ? (() => { const b = parse(code); return b ? encode(normalize(b)) : ''; })() : '';
    const st0 = streak();
    const flameK = st0.days > 0 ? await drawn(`lpfl:${flameTier(st0.days, st0.litToday)}:${document.documentElement.dataset.theme ?? ''}`, () => flame(flameTier(st0.days, st0.litToday), 16, true), 16, 16) : '';
    const tipK = await svgArt('start-tip', '<path d="M0 0h16L8 9z" fill="currentColor"/>', 16, 9, cssBox('lp-start', [...S, 'lp-step is-current']).bd?.[1] ?? L.line, '0 0 16 9');

    const sB = cssBox('lp-start', [...S, 'lp-step is-current']), sT = cssText('lp-start', [...S, 'lp-step is-current']);
    const flT = cssText(`lp-start-fl${st0.litToday ? '' : ' dim'}`, [...S, 'lp-step is-current', 'lp-start']);
    const startBubble = (word: string, hue: string, o: Partial<N> = { id: 'start' }): N => colN({ al: 'c', fit: true, anim: 'bob', ...o },
      row({ ...sB, fit: true, gap: 8, al: 'c' },
        tx(word.toUpperCase(), sT.z!, L.dark ? (hue === HUE.violet[0] ? '#ffb3a2ff' : WHITE) : hue, { wt: sT.wt, ls: sT.ls })),
      img(tipK, 16, 9));

    async function stepNode(st: PathStep, i: number, m: SurahMeta, lead: boolean, jump?: number[], thirds = 0): Promise<N> {
      const label = stepLabel(st);
      const x = SWAY[i % SWAY.length];
      const sk = `st:${st.s}:${st.kind}:${st.range[0]}:${st.k ?? st.p ?? ''}`;
      let fx = '';
      if (lead && st.kind !== 'chest') {
        if (!lpCalm && lpPrev && lpPrev !== sk) fx = `lpu${lpAt}`;
        try { sessionStorage.setItem('lpLead', sk); } catch { /* ignore */ }
      }
      const hue: [string, string] = st.kind === 'page' ? HUE.teal : st.kind === 'similar' ? HUE.violet : st.kind === 'chest' ? HUE.amber : themeHue(m.n);
      if (lead) leadInk = hue[0];
      const tapCard = tp.on(() => {
        haptic();
        const sub = st.kind === 'page' ? surahName(m) : `${surahName(m)} · ${m.n}:${st.range[0]}${st.range[1] > st.range[0] ? `–${st.range[1]}` : ''}`;
        const subKey: LearnKey = st.kind === 'whole' ? 'learn.tasmiSub' : st.kind === 'page' ? 'learn.pageSub' : st.kind === 'similar' ? 'learn.similarSub' : 'learn.newSub';
        const actKey: LearnKey = st.kind === 'whole' ? 'learn.startTasmi' : st.kind === 'page' ? 'learn.startPage' : st.kind === 'similar' ? 'learn.startSimilar' : 'learn.startLesson';
        card = st.state === 'locked' ? { title: label, sub, body: lt(st.kind === 'chest' ? 'learn.chestLocked' : 'learn.lockedSub') }
          : st.state === 'done' ? { title: label, sub, body: lt('learn.doneStepSub'), act: { label: lt('learn.practise'), run: () => runStep(st), hue, ghost: true } }
            : { title: label, sub, body: lt(subKey), act: { label: lt(actKey), run: () => runStep(st), hue } };
        if (st.kind === 'chest' && st.state === 'current') { card = null; void openChest(st); return; }
        scr.paint();
      });
      let node: N;
      if (st.kind === 'chest') {
        const state = st.state === 'current' ? 'ready' : st.state === 'done' ? 'open' : 'locked';
        // about a coin's size whatever its tier (pathCoin.ts chestBox; the rhythm of sizes stays, 60-78 dp), foot level
        // with the coins' lips; the step's own box takes the tap
        const light = chestLight(st.s, st.k ?? 0), { B, top } = chestBox(chestTier(light));
        const key = await drawn(`lpchest:${light}:${state}:${B}`, () => {
          const e = chest(light, state, '');
          e.style.width = e.style.height = `${B}px`;
          if (state === 'locked') e.style.filter = 'grayscale(.85) opacity(.7)';
          return e;
        }, B, B);
        node = colN({ w: NODE_W, h: CHEST_H, tap: tapCard, label }, colN({ abs: [top, null, null, (NODE_W - B) / 2], w: B, h: B, anim: state === 'ready' ? 'wiggle' : undefined }, img(key, B)));
      } else {
        // Duolingo's lesson button (Marwan 2026-12-07: "obnoxious, not clean"): one flat colour, one white icon, one darker
        // lip under it; done and the step to do now in the surah's colour, the rest flat grey. No shine, ring or numbers.
        const cur = st.state === 'current', done = st.state === 'done';
        const [gf, ge, gi] = GREY(L);
        const [fill, edge] = cur || done ? hue : [gf, ge];
        const ic = cur || done ? WHITE : gi;
        // Duolingo's oval coin (pathCoin.ts); a locked lesson shows a padlock, a tasmi', page or similar step keeps its mark
        const gz = st.kind === 'whole' ? 32 : 30;
        const glyph = (st0: PathStep['state']) => st0 === 'done' ? G.check : st0 === 'locked' && st.kind === 'new' ? LOCK : glyphOf(st);
        const gk = (st0: PathStep['state']) => `lp:${st0 === 'done' ? 'check' : st0 === 'locked' && st.kind === 'new' ? 'lock' : st.kind}`;
        if (lead && fx) {
          node = colN({ w: NODE_W, h: NODE_H, al: 'c', jc: 's' },
            colN({ abs: [0, null, null, 0], w: NODE_W, h: NODE_H, anim: 'out', k: `${fx}:o`, ad: 0.35 }, await coinFace({ face: gf, lip: ge, glyph: glyph('locked'), ic: gi, gk: gk('locked'), gz, flat: true }),
            colN({ abs: [0, null, null, 0], w: NODE_W, h: NODE_H, anim: 'in', k: `${fx}:i`, ad: 0.35 }, await coinFace({ face: fill, lip: edge, glyph: glyph(st.state), ic, gk: gk(st.state), gz, flat: st.state === 'locked', tap: tapCard, label }))));
        } else node = colN({ w: NODE_W, h: NODE_H, al: 'c', jc: 's' }, await coinFace({ face: fill, lip: edge, glyph: glyph(st.state), ic, gk: gk(st.state), gz, flat: st.state === 'locked', tap: tapCard, label }));
      }
      // the user's character beside the step to do now, as on the course paths: away from the path's swing, about as tall
      // as Duolingo's (~110 dp), feet level with the coin's lip; the coin stays centred under START
      if (lead && buddy && st.kind !== 'chest') {
        // Duolingo's three stars under the character: this part of the surah in thirds
        const [on, off] = await Promise.all([svgArt('cpstar-on', G.star, 15, 15, STAR_ON), svgArt(`cpstar-off:${L.dark ? 'd' : 'l'}`, G.star, 15, 15, starOff(L))]);
        node = { ...node, kids: [...(node.kids ?? []), ...buddyAt(tp.actor('buddy', buddy, BUD_W, BUD_H), x, L.dark ? alpha(WHITE, 0.08) : mix(hue[0], WHITE, 0.32), L.dark ? undefined : mix(hue[0], WHITE, 0.18)), ...buddyStars(x, thirds, on, off)] };
      }
      return colN({ al: 'c', gap: cssSize('lp-step', S).gap || 6, dx: x, k: sk },
        // START opens the step like its button (QA run 147: people tap the bubble, as on Duolingo)
        lead ? (fx ? colN({ al: 'c', anim: 'in', k: `${fx}:s`, ad: 0.5 }, startBubble(lt('learn.start'), hue[0], { id: 'start', tap: tapCard, label }))
          : startBubble(lt('learn.start'), hue[0], { id: 'start', tap: tapCard, label })) : null,
        // Duolingo's "Jump here?" on the first step of a surah ahead: a quick tasmi' of the surahs before it
        !lead && jump?.length ? startBubble(ct('c.jump'), hue[0], { tap: tp.on(() => {
          haptic();
          const names = jump.map((q) => surahName(meta[q - 1])).join(' · ');
          card = { title: ct('c.jump'), sub: lt('learn.quickN', { n: names }), body: ct('c.unlockSub'),
            act: { label: ct('c.jumpGo'), hue, run: () => { card = null; startQuick(jump); location.hash = `#/learn/${jump[0]}/tasmi`; } } };
          scr.paint();
        }), label: ct('c.jump') }) : null,
        node);
    }

    async function reviewNode(s: number, i: number, lead: boolean): Promise<N> {
      const m = meta[s - 1], label = lt('learn.reviewOf', { name: surahName(m) });
      const tr = tree(s), hz = tr ? hifzAt(tr) : null;
      void hz;
      const go = tp.on(() => { haptic(); location.hash = `#/learn/${s}`; });
      return colN({ al: 'c', gap: 6, dx: SWAY[i % SWAY.length], k: `rv${s}` },
        lead ? startBubble(lt('learn.reviewHere'), HUE.blue[0], { id: 'start', tap: go, label }) : null,
        colN({ w: NODE_W, h: NODE_H, al: 'c', jc: 's' }, await coinFace({ face: HUE.blue[0], lip: HUE.blue[1], glyph: G.drop, ic: WHITE, gk: 'lp:drop', label, tap: go })));
    }

    async function hifzEnd(m: SurahMeta): Promise<N> {
      const tr = tree(m.n), hz = tr ? hifzAt(tr) : null;
      const cap = hz ? lt(hz.due ? 'learn.hzDue' : 'learn.hzTier', { tier: lt(`learn.hz${hz.tier}` as LearnKey) }) : lt('learn.hzWaiting');
      const k = await drawn(`lphz:${m.n}:${hz?.tier ?? 0}:${hz ? (hz.due ? 'due' : '') : 'locked'}`, () => hifzBadge(m.n, hz?.tier ?? 0, 96, hz ? (hz.due ? 'due' : '') : 'locked'), 100, 100);
      return colN({ al: 'c', p: [6, 0, 6, 0], tap: tp.on(() => openHifz(m)), label: `${lt('learn.hzOf', { name: surahName(m) })} · ${cap}`, k: `hz${m.n}` },
        img(k, 100));
    }

    const unitKey = (u: PathUnit) => `${u.s}:${u.part}`;
    const unitTitle = (u: PathUnit, m: SurahMeta) => u.of > 1 ? `${surahName(m)} · ${u.part}/${u.of}` : surahName(m);
    /** The unit card pinned under the top bar (Duolingo's one-line banner, 68 dp; screens upgrade 2026-12-24): the kicker in
     *  small capitals over the surah, then a divider and the book (its options). */
    async function unitCard(u: PathUnit, m: SurahMeta): Promise<N> {
      const kicker = u.of > 1 ? lt('learn.unitPart', { n: m.n, k: u.part, of: u.of }) : lt('learn.unitSurah', { n: m.n });
      const [hc, he] = themeHue(m.n);
      const bookK = await svgArt('book2:w', CG.book, 26, 26, WHITE); // Duolingo's guidebook: a solid notebook (Marwan 10:41)
      const H = 68, BOOK = 64;
      return colN({ p: [0, 16, 8, 16] }, row({ bg: hc, edge: [5, he], r: 16, minH: H, al: 'c', clip: true, k: 'pin', anim: 'pop' },
        colN({ grow: 1, gap: 2, jc: 'c', p: [8, 12, 8, 16] },
          tx(kicker.toUpperCase(), 13, alpha(WHITE, 0.88), { wt: 900, ls: 0.6, ln: 1 }),
          tx(surahName(m), 18, WHITE, { wt: 900, ln: 1, lh: 22 })),
        colN({ w: 2, h: H - 20, r: 1, bg: he }),
        colN({ w: BOOK, h: H, jc: 'c', al: 'c', tap: tp.on(() => openUnit(m)), label: ct('c.guidebook') }, img(bookK, 26))));
    }
    /** Between units in the path: a quiet dashed line with the next surah's name (Duolingo's). */
    const dash = (c: string, end: boolean) => colN({ grow: 1, h: 2, clip: true },
      row({ abs: end ? [0, 0, null, null] : [0, null, null, 0], w: 420, gap: 6 }, ...Array.from({ length: 30 }, () => colN({ w: 8, h: 2, r: 1, bg: c }))));
    const divider = (u: PathUnit, m: SurahMeta): N => {
      const c = alpha(L.text, 0.16);
      return row({ id: `div:${unitKey(u)}`, gap: 12, al: 'c', p: [10, 8, 4, 8] }, dash(c, true), tx(unitTitle(u, m), 15, alpha(L.text, 0.68), { wt: 800, ta: 'c', ln: 1 }), dash(c, false));
    };

    /** A still picture in a bay beside the path: its first frame, grey until the step in its row is done. */
    async function picture(id: string, open: boolean): Promise<N> {
      const dw = Math.max(80, Math.min(116, 0.3 * (innerWidth - 32)));
      const k = await drawn(`lppic:${id}:${open}:${dw}:${L.dark ? 'd' : 'l'}`, () => { const e = livingEl(id); e.style.width = e.style.height = `${dw}px`; if (!open) silhouette(e, L.dark); const b = document.createElement('span'); b.className = 'screen lp'; b.style.cssText = 'display:block;min-height:0;padding:0;background:none'; b.append(e); return b; }, dw, dw);
      return img(k, dw) as N;
    }

    // Every picture of the path is asked for at once (each `drawn` waits two frames): the side effects (`leadDone`,
    // `next`, `due`) keep the walk's order, as each builder sets them before it waits.
    function unitNodes(u: PathUnit, jump?: number[]): Promise<N[]> {
      const m = meta[u.s - 1];
      const out: Promise<N>[] = [];
      const steps: Promise<N>[] = [];
      let i = 0;
      // Bays as the web's sceneBeside: where the path swings out to ±68, clear of the step to do now; pictures take
      // every other bay (which first turns with the unit), centred in the bay the path leaves.
      const curI = u.steps.findIndex((x) => x.state === 'current');
      const bays: number[] = [];
      for (let q = 1; q < u.steps.length; q++) if (Math.abs(SWAY[q % SWAY.length]) === SWAY_MAX && !(curI >= 0 && !leadDone && Math.abs(q - curI) < 2)) bays.push(q);
      const flip = (m.n + u.part) % 2, picBays = bays.filter((_, n) => (n + flip) % 2 === 0);
      const pics = scenePictures(m.n, u.part, picBays.length);
      const cw = innerWidth - 32, dw = Math.max(80, Math.min(116, 0.3 * cw)), reach = Math.min(0.25 * cw + 53, 200);
      for (const st of u.steps) {
        if (st.state === 'current' && due.length) {
          const rv = due.map((d, q) => reviewNode(d.s, q + 1, q === 0));
          due = []; leadDone = true;
          out.push(Promise.all(rv).then((r) => colN({ gap: 14, al: 'c', k: 'reviews' }, ...r)));
        }
        const lead = st.state === 'current' && !leadDone;
        if (lead) leadDone = true;
        const n = stepNode(st, i, m, lead, i === 0 ? jump : undefined, lead ? Math.floor((3 * u.steps.filter((y) => y.state === 'done').length) / Math.max(1, u.steps.length) + 1e-6) : 0);
        const pb = picBays.indexOf(i);
        if (pb >= 0 && pics[pb]) {
          const side = SWAY[i % SWAY.length] > 0 ? -1 : 1;
          // living, in colour, like Duolingo's characters beside the path: the phone plays its loops (livingKit.ts); its
          // still until its parts are made
          const id = pics[pb], lk = livingNow(id, dw);
          if (!lk) livingMake(id, dw, soon);
          steps.push(Promise.all([n, lk ? null : picture(id, true)]).then(([sn, pic]) =>
            ({ ...sn, kids: [colN({ abs: [CY - dw / 2, null, null, null], w: dw, h: dw, dx: side * reach, ...(lk ? { lv: lk.lv, lvi: lk.lvi } : {}) }, pic), ...(sn.kids ?? [])] })));
        } else steps.push(n);
        i++;
      }
      const key = unitKey(u), firstU = !unitKeys.length;
      unitKeys.push(key); unitMap.set(key, { u, m });
      if (leadDone && !leadKey) leadKey = key;
      out.push(Promise.all([firstU ? null : divider(u, m), Promise.all(steps), u.last ? hifzEnd(m) : null]).then(([bn, sts, he]) =>
        colN({ gap: cssSize('lp-unit', [...W, 'lp-list']).gap || 10, k: `u${m.n}:${u.part}` }, bn, colN({ gap: STEP_GAP, al: 'c', p: cssBox('lp-steps', [...W, 'lp-list', 'lp-unit']).p ?? [14, 0, 4, 0] }, ...sts), he)));
      return Promise.all(out);
    }

    async function gateNode(j: number): Promise<N[]> {
      const state = gateState(j);
      const out: N[] = [];
      const cur = state === 'current' && !leadDone;
      let rvP: Promise<N[]> | null = null;
      if (cur && due.length) {
        rvP = Promise.all(due.map((d, q) => reviewNode(d.s, q + 1, q === 0)));
        due = []; leadDone = true;
      }
      const lead = cur && !leadDone;
      if (cur) leadDone = true;
      const title = lt('learn.gateTitle', { n: j });
      const kP = drawn(`lpgate:${j}:${state}`, () => juzGateArt(j, state, 112), 116, 116);
      if (rvP) out.push(colN({ gap: 14, al: 'c' }, ...await rvP));
      const k = await kP;
      const gateTap = tp.on(() => {
        haptic();
        const p = state === 'current' ? gatePage(j) : 0;
        card = state === 'done' ? { title, sub: lt('learn.gateKicker', { n: j }), body: lt('learn.gatePassed2', { n: j }), act: { label: lt('learn.hifzShelf'), run: () => { location.hash = '#/learn/hifz'; }, hue: HUE.violet, ghost: true } }
          : state === 'locked' ? { title, sub: lt('learn.gateKicker', { n: j }), body: lt('learn.gateLocked') }
            : { title, sub: `${lt('learn.gatePage', { p })} · +${GATE_LIGHT} ✦`, body: lt('learn.gateSub'), act: { label: lt('learn.gateStart'), run: () => startGate(j, p), hue: HUE.violet } };
        scr.paint();
      });
      out.push(colN({ al: 'c', gap: 6, k: `gate${j}`, p: [10, 0, 10, 0] },
        lead ? startBubble(lt('learn.start'), HUE.violet[0], { id: 'start', tap: gateTap, label: title }) : null,
        tx(lt('learn.gateKicker', { n: j }).toUpperCase(), 12, L.muted, { wt: 900, ls: 0.5 }),
        colN({ tap: gateTap, label: title }, img(k, 116)),
        tx(title, 13, state === 'locked' ? L.muted : L.text, { wt: 900, ta: 'c' })));
      return out;
    }

    async function foldNode(run: number[], j: number, key: string, open: boolean): Promise<N> {
      const grown = run.filter((s) => tree(s)?.full).length;
      const juz = lt('learn.juzN', { n: j });
      const a = surahName(meta[run[0] - 1]), b = surahName(meta[run[run.length - 1] - 1]);
      const downK = await svgArt(`lp-down:${open}`, open ? '<path d="M7 14l5-5 5 5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' : G.down, 22, 22, L.muted);
      const all = grown === run.length;
      return row({ gap: 12, p: [12, 14, 12, 14], r: 18, bg: L.card, bd: [2, L.line], edge: [4, L.line], al: 'c', k: `fold${key}`,
        tap: tp.on(() => { haptic(); if (openRuns.has(key)) openRuns.delete(key); else openRuns.add(key); scr.paint(); }), label: lt(open ? 'learn.foldClose' : 'learn.foldOpen', { juz }) },
      colN({ w: 40, h: 40, r: 20, jc: 'c', al: 'c', bg: all ? GOLD[0] : grown ? mix(L.accent, L.card, 0.2) : L.soft }, tx(String(j), 16, all ? WHITE : L.text, { wt: 900 })),
      colN({ grow: 1, gap: 3 },
        tx(`${juz} · ${run.length === 1 ? lt('learn.foldSurah1') : lt('learn.foldSurahs', { n: run.length })}`, 15, L.text, { wt: 900 }),
        tx(run.length === 1 ? a : `${a} – ${b}`, 13, L.muted, { ln: 1 }),
        row({ h: 6, r: 3, bg: L.soft, clip: true }, grown ? colN({ h: 6, r: 3, bg: GOLD[0], pw: Math.max(0.04, grown / run.length) }) : null)),
      img(downK, 22));
    }

    // —— the path, near where it stands open, further away one folded line per juz ——
    const kids: N[] = [];
    const lo = Math.max(0, pos - earlier), hi = Math.min(ord.length, pos + AHEAD);
    const units = (k: number) => unitsOf(meta[ord[k] - 1], mushaf, k <= pos, ctx);
    if (!trees().some(started)) {
      const st = pathStart();
      const where = st.kind === 'amma' ? lt('learn.startAmma') : st.kind === 'surah' ? surahName(meta[st.s - 1]) : lt('learn.juzN', { n: st.j });
      const iB = cssBox('lp-intro', [...W, 'lp-list']), iT = cssText('lp-intro', [...W, 'lp-list']), lT = cssText('button:', [...W, 'lp-list', 'lp-intro', 'lp-intro-links']);
      const iw = Math.min(280, innerWidth - 32 - 96);
      kids.push(row({ jc: 'c' }, colN({ ...iB, w: iw, gap: cssSize('lp-intro', [...W, 'lp-list']).gap || 6, al: 'c' },
        tx(lt('learn.introAt', { where }), iT.z!, iT.c!, { wt: iT.wt, ta: 'c' }),
        row({ gap: 14, jc: 'c' }, ...[lt('learn.introChange'), lt('learn.knowTitle')].map((w) => colN({ gap: 2, fit: true, al: 'x', tap: tp.on(() => openStart()), label: w }, tx(w, lT.z!, lT.c!, { wt: lT.wt }), colN({ h: 1.5, bg: lT.c })))))));
    }
    const parts: Promise<N[]>[] = [];
    let k = 0;
    while (k < ord.length) {
      if (k >= lo && k < hi) {
        // a surah ahead: "Jump here?" on its first step (the surahs before it from where the path stands, at most 5)
        const jump = k > pos && k - pos <= 5 ? ord.slice(pos, k) : undefined;
        for (const u of units(k)) parts.push(unitNodes(u, u.part === 1 ? jump : undefined));
        const j = gates.get(k);
        if (j) parts.push(gateNode(j));
        k++;
        continue;
      }
      const j = juzOf[ord[k] - 1];
      let e = k;
      while (e < ord.length && !(e >= lo && e < hi) && juzOf[ord[e] - 1] === j) e++;
      const run = ord.slice(k, e), key = `${j}:${run[0]}`, open = openRuns.has(key);
      parts.push(foldNode(run, j, key, open).then((n) => [n]));
      for (let q = k; q < e; q++) {
        if (open) for (const u of units(q)) parts.push(unitNodes(u));
        const gj = gates.get(q);
        if (gj && (open || gateState(gj) === 'current')) parts.push(gateNode(gj));
      }
      k = e;
    }
    for (const p of await Promise.all(parts)) kids.push(...p);
    if (pos >= ord.length) {
      const rv = await Promise.all(dueList.map((d, q) => reviewNode(d.s, q + 1, q === 0)));
      if (rv.length) kids.push(colN({ gap: 14, al: 'c' }, tx(lt('learn.reviewKicker').toUpperCase(), 12, L.muted, { wt: 900 }), ...rv));
      kids.push(colN({ p: [20, 10, 20, 10] }, tx(lt('learn.allDone'), 16, L.muted, { wt: 800, ta: 'c' })));
    }

    // —— the top bar: the course row plus where to start (page memory, the Hifz shelf) ——
    const top = colN({ id: 'gdLearn' },
      await topRow(tp, L, 'memorise', [], 'streak'));

    // —— the dock: a card for the step tapped, or the day's ring and Practice ——
    let dock: N | undefined;
    if (card) {
      const c = card;
      const a = c.act;
      dock = colN({ p: [16, 16, 14, 16], gap: 8, bg: L.card, r: [24, 24, 0, 0], bd: [1.5, L.line] },
        row({ al: 'c' }, colN({ grow: 1, gap: 2 }, tx(c.title, 19, L.text, { wt: 900 }), tx(c.sub, 13, L.muted, { wt: 700 })),
          colN({ w: 36, h: 36, r: 18, jc: 'c', al: 'c', bg: L.soft, tap: tp.on(() => { card = null; scr.paint(); }), label: t('common.close') }, tx('✕', 15, L.muted, { wt: 900 }))),
        tx(c.body, 15, L.text, { lh: 21 }),
        a ? row({ bg: a.ghost ? L.card : a.hue[0], edge: [4, a.ghost ? L.line : a.hue[1]], bd: a.ghost ? [2, L.line] : undefined, r: 16, minH: 50, jc: 'c', al: 'c', p: [12, 16, 12, 16],
          tap: tp.on(() => { haptic(); a.run(); }), label: a.label }, tx(a.label.toUpperCase(), 16, a.ghost ? a.hue[0] : WHITE, { wt: 900, ls: 0.8, ta: 'c' })) : null);
    } else {
      const target = goals().lessons, doneN = todayRec().ls ?? 0, met = target > 0 && doneN >= target;
      const C = 2 * Math.PI * 21, f = target ? Math.min(1, doneN / target) : 0;
      const dayCls = `lp-day${met ? ' met' : target ? '' : ' none'}`, D = [...W, 'lp-dock'];
      const dB = cssBox(dayCls, D), dZ = cssSize(dayCls, D), dN = cssText('lp-day-n', [...D, dayCls]), dS = cssText('small:', [...D, dayCls, 'lp-day-n']);
      // The ring as the web draws it: its own circles in the web's classes (track dashed when no goal is set).
      const ringK = await drawn(`lpday2:${Math.round(f * 20)}:${dayCls}`, () => {
        const b = document.createElement('span'); b.className = `screen lp`; b.style.cssText = 'display:block;min-height:0;padding:0;background:none';
        const d = document.createElement('span'); d.className = dayCls; d.style.cssText = 'display:block;width:52px;height:52px;box-shadow:none;background:none';
        d.innerHTML = `<svg viewBox="0 0 48 48" width="52" height="52" style="position:static"><circle cx="24" cy="24" r="21" class="lp-day-bg"/><circle cx="24" cy="24" r="21" class="lp-day-fg" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - f)}" transform="rotate(-90 24 24)"/></svg>`;
        b.append(d); return b;
      }, 52, 52);
      const checkK = met ? await svgArt(`lpday-ok:${dN.c}`, G.check, 22, 22, dN.c!) : '';
      const day = colN({ w: dZ.w || 60, h: dZ.h || 60, r: (dZ.h || 60) / 2, jc: 'c', al: 'c', bg: dB.bg, edge: dB.edge, sh: dB.sh, tap: tp.on(() => openDay()),
        label: target ? lt('learn.dayAria', { n: doneN, of: target }) : lt('learn.dayNoneAria', { n: doneN }) },
      colN({ abs: [4, 4, 4, 4] }, img(ringK, 52)),
      met ? img(checkK, 22) : tx(target ? `${doneN}/${target}` : '+', target ? dN.z! : 20, dN.c!, { wt: dN.wt }),
      met ? null : tx(lt(target ? 'learn.dayToday' : 'learn.dayGoal').toUpperCase(), dS.z!, alpha(dN.c!, 0.65), { wt: dS.wt, ls: dS.ls }));
      // No Continue bar (Duolingo's path: today's coin and its START open its card here; screens upgrade 2026-12-24).
      // Today's ring and Practice float at the side, within the thumb's reach, clear of the coins.
      const pr = practiceTarget();
      const bK = pr ? await svgArt('lp-bolt', G.bolt, 24, 24, WHITE) : '';
      dock = row({ p: [10, 16, 16, 16], jc: 'e' }, colN({ w: dZ.w || 60, gap: 10, al: 'c' }, day,
        pr ? colN({ w: 56, h: 56, r: 18, jc: 'c', al: 'c', bg: HUE.amber[0], edge: [4, HUE.amber[1]], tap: tp.on(() => { haptic(); location.hash = pr.href; }), label: fe('pr.btn') },
          img(bK, 24), tx(fe('pr.btn'), 10, WHITE, { wt: 900, ln: 1 })) : null));
      // Boost hours: a glowing 2× chip over today's ring while XP counts double.
      const boost = boostChip(() => scr.paint());
      if (boost) dock = colN({ gap: 2 }, boost, dock);
    }

    // the plain background, nothing drawn behind the path (Duolingo's)
    const body = colN({ p: [6, 16, 160, 16], gap: cssSize('lp-list', W).gap || 28 }, ...kids);
    // the unit pinned under the top bar: the one being scrolled through, else the one holding the step to do now
    if (!pinKey || !unitMap.has(pinKey)) pinKey = leadKey ?? unitKeys[0] ?? null;
    const pin = pinKey ? unitMap.get(pinKey) : undefined;
    const topAll = pin ? colN({}, top, await unitCard(pin.u, pin.m)) : top;
    divs = idsAt(body, 'div:');
    // Back to my place: Duolingo's round arrow over the dock once the step to do now is scrolled out of sight
    const homeAt = startAt(body, topAll);
    dock = await home.dock(tp, L, homeAt, dock, !card, leadInk);
    let at: number | undefined;
    if (first) { first = false; at = homeAt; sy = at ?? 0; }
    return { top: topAll, body, dock, dockB: tabRoom(), sky: sky(L), bg: flat(L), at };
  }, ['journey-changed', 'sync-arrived', 'theme-changed', 'lamps-changed', 'garden-changed', 'my-look', 'bar-room', 'goals-changed']);

  // —— sheets ——
  const chunkRow = (tp: Taps, L: Look, cur: ChunkSize, pick: (c: ChunkSize) => void): N =>
    row({ gap: 8, wrap: true } as Partial<N>, ...CHUNK_SIZES.map((c) => row({ p: [9, 14, 9, 14], r: 99, fit: true, bg: c === cur ? L.accent : L.soft, bd: [1.5, c === cur ? L.accent : L.line],
      tap: tp.on(() => pick(c)), label: chunkLabel(c) }, tx(chunkLabel(c), 14, c === cur ? WHITE : L.text, { wt: 800 }))));
  const sheetBtn = (tp: Taps, label: string, run: () => void, hue: [string, string] = GREEN as [string, string]) =>
    row({ bg: hue[0], edge: [4, hue[1]], r: 16, minH: 50, jc: 'c', al: 'c', p: [12, 16, 12, 16], tap: tp.on(run), label }, tx(label.toUpperCase(), 16, WHITE, { wt: 900, ls: 0.8, ta: 'c' }));

  function openUnit(m: SurahMeta) {
    haptic();
    const tr = tree(m.n);
    let cur: ChunkSize = tr?.chunk ?? pathChunk();
    const sh = nativeSheet((tp, L, close) => colN({ gap: 12 },
      row({ gap: 12, al: 'c' }, colN({ grow: 1, gap: 2 }, tx(ct('c.guidebook').toUpperCase(), 12, L.muted, { wt: 900, ls: 0.6 }), tx(surahName(m), 20, L.text, { wt: 900 })),
        tx(m.ar, 26, L.text, { f: 'q', rtl: true })),
      tx(lt('learn.chunkTitle'), 15, L.text, { wt: 900 }),
      chunkRow(tp, L, cur, (c) => { cur = c; if (tr) setChunk(m.n, c); else setPath(pathStart(), c); void sh.update(); scr.paint(); }),
      tx(lt('learn.chunkNote'), 13, L.muted),
      sheetBtn(tp, lt('learn.startHere'), () => { close(); setPath({ kind: 'surah', s: m.n }, pathChunk()); earlier = 1; scr.paint(); })));
  }

  function openHifz(m: SurahMeta) {
    haptic();
    const tr = tree(m.n), hz = tr ? hifzAt(tr) : null, nx = tr ? hifzNext(tr) : null, learned = tr?.learned ?? 0;
    const days = hz ? Math.ceil((hz.dueAt - Date.now()) / 86_400_000) : 0;
    nativeSheet(async (tp, L, close) => {
      const k = await drawn(`lphz:${m.n}:${hz?.tier ?? 0}:${hz ? (hz.due ? 'due' : '') : 'locked'}:112`, () => hifzBadge(m.n, hz?.tier ?? 0, 112, hz ? (hz.due ? 'due' : '') : 'locked'), 116, 116);
      const lines: N[] = hz
        ? [tx(lt('learn.hzTier', { tier: lt(`learn.hz${hz.tier}` as LearnKey) }), 16, L.text, { wt: 900 }),
          tx(hz.due ? lt('learn.hzDueSub') : days <= 1 ? lt('learn.hzNext1') : lt('learn.hzNextN', { n: days }), 14, L.text),
          tx(nx ? lt('learn.hzClimb', { tier: lt(`learn.hz${nx.tier}` as LearnKey), n: Math.max(1, nx.inDays) }) : lt('learn.hzTop'), 13, L.muted)]
        : [tx(lt('learn.hzEarn'), 14, L.text), row({ h: 8, r: 4, bg: L.soft, clip: true }, learned ? colN({ h: 8, r: 4, bg: L.accent, pw: Math.max(0.04, learned / m.ayahs) }) : null),
          tx(lt('learn.doneSub2', { n: learned, of: m.ayahs }), 13, L.muted)];
      return colN({ gap: 12 },
        tx(surahName(m), 20, L.text, { wt: 900 }),
        row({ gap: 14, al: 'c' }, img(k, 116), colN({ grow: 1, gap: 6 }, tx(m.ar, 22, L.text, { f: 'q', rtl: true }), ...lines)),
        tx(lt('learn.hzRule'), 13, L.muted),
        row({ gap: 10 },
          row({ grow: 1, p: [12, 12, 12, 12], r: 16, jc: 'c', bg: L.soft, bd: [2, L.line], edge: [4, L.line], tap: tp.on(() => { close(); location.hash = '#/learn/hifz'; }), label: lt('learn.hifzShelf') },
            tx(lt('learn.hifzShelf'), 14, L.text, { wt: 900, ta: 'c' })),
          row({ grow: 1, p: [12, 12, 12, 12], r: 16, jc: 'c', bg: GREEN[0], edge: [4, GREEN[1]], tap: tp.on(() => { close(); location.hash = `#/learn/${m.n}`; }) },
            tx(lt(tr?.full ? (hz?.due ? 'learn.goReviewNow' : 'learn.goRecite') : 'learn.continue'), 14, WHITE, { wt: 900, ta: 'c' }))));
    });
  }

  function openMenu() {
    haptic();
    nativeSheet(async (tp, L, close) => {
      const item = async (ic: string, key: string, label: string, go: () => void) => row({ gap: 12, p: [14, 12, 14, 12], r: 14, al: 'c', tap: tp.on(() => { close(); go(); }), label },
        img(await svgArt(`lpm:${key}`, ic, 22, 22, L.text), 22), tx(label, 16, L.text, { wt: 800 }));
      return colN({ gap: 4 },
        tx(lt('learn.choose'), 20, L.text, { wt: 900 }),
        await item(G.book, 'start', lt('learn.startTitle'), () => openStart()),
        await item(G.page, 'pages', lt('learn.pmOpen'), () => { location.hash = '#/learn/pages'; }),
        await item(G.heart, 'hifz', lt('learn.hifzShelf'), () => { location.hash = '#/learn/hifz'; }));
    });
  }

  function openDay() {
    haptic();
    nativeSheet((tp, L, close) => {
      const cur = goals().lessons;
      return colN({ gap: 12 },
        tx(lt('learn.daySet'), 20, L.text, { wt: 900 }),
        tx(lt('learn.daySetSub'), 14, L.muted),
        row({ gap: 8 }, ...LESSON_GOALS.map((n) => row({ p: [9, 14, 9, 14], r: 99, fit: true, bg: n === cur ? L.accent : L.soft, bd: [1.5, n === cur ? L.accent : L.line],
          tap: tp.on(() => { setGoals({ ...goals(), lessons: n }); close(); scr.paint(); }), label: n ? lt('learn.dayN', { n }) : lt('learn.dayOff') },
        tx(n ? lt('learn.dayN', { n }) : lt('learn.dayOff'), 14, n === cur ? WHITE : L.text, { wt: 800 })))));
    });
  }

  function openStart() {
    let start: Start = pathStart(), chunk: ChunkSize = pathChunk(), shown = 12, picking: 'surah' | 'juz' | null = null;
    const known = new Set<number>();
    const sh = nativeSheet(async (tp, L, close) => {
      const again = () => void sh.update();
      const caretK = await svgArt(`caret:${L.accent}`, CARET, 14, 14, L.accent), tickK = await svgArt(`tick:${L.accent}`, TICK, 22, 22, L.accent),
        chipTickK = await svgArt('tick-w', '<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>', 14, 14, WHITE);
      if (picking) {
        const what = picking;
        const items = what === 'surah' ? meta.map((m) => ({ v: m.n, label: `${m.n}. ${surahName(m)}` })) : Array.from({ length: 30 }, (_, i) => ({ v: i + 1, label: lt('learn.juzN', { n: i + 1 }) }));
        return colN({ gap: 2 },
          tx(lt(what === 'surah' ? 'learn.pickSurah' : 'learn.pickJuz'), 18, L.text, { wt: 900 }),
          ...items.map((it) => {
            const on = what === 'surah' ? start.kind === 'surah' && start.s === it.v : start.kind === 'juz' && start.j === it.v;
            return row({ p: [10, 10, 10, 10], r: 14, gap: 12, al: 'c', bg: on ? mix(L.accent, L.card, 0.1) : undefined, k: `${what}${it.v}`,
              tap: tp.on(() => { haptic(); start = what === 'surah' ? { kind: 'surah', s: it.v } : { kind: 'juz', j: it.v }; picking = null; again(); }), label: it.label },
            row({ w: 34, h: 34, r: 11, jc: 'c', al: 'c', bg: on ? L.accent : L.soft, edge: [2, on ? mix('#000000', L.accent, 0.25) : L.line] },
              tx(String(it.v), 13, on ? WHITE : L.muted, { wt: 900 })),
            tx(it.label.replace(/^\d+\. /, ''), 16, L.text, { wt: 800, grow: 1 }),
            on ? img(tickK, 22) : null);
          }));
      }
      const opt = (kind: Start['kind'], title: LearnKey, sub: LearnKey) => {
        const on = start.kind === kind;
        const extra = on && kind === 'surah' && start.kind === 'surah' ? surahName(meta[start.s - 1]) : on && kind === 'juz' && start.kind === 'juz' ? lt('learn.juzN', { n: start.j }) : '';
        return row({ gap: 10, p: [12, 12, 12, 12], r: 16, al: 'c', bg: on ? mix(L.accent, L.card, 0.1) : L.card, bd: [2, on ? L.accent : L.line], edge: [3, on ? L.accent : L.line],
          tap: tp.on(() => {
            if (kind === 'amma') start = { kind };
            else { if (start.kind !== kind) start = kind === 'surah' ? { kind, s: 1 } : { kind, j: 1 }; picking = kind; }
            again();
          }), label: lt(title) },
        colN({ grow: 1, gap: 2 }, tx(lt(title), 16, L.text, { wt: 900 }), tx(lt(sub), 13, L.muted)),
        extra ? row({ gap: 4, al: 'c', fit: true }, tx(extra, 14, L.accent, { wt: 900 }), img(caretK, 14)) : null);
      };
      const ordK = pathOrder(start, juzOf).filter((s) => !tree(s)?.full);
      return colN({ gap: 10 },
        tx(lt('learn.startTitle'), 20, L.text, { wt: 900 }),
        tx(lt('learn.startSub'), 14, L.muted),
        opt('amma', 'learn.startAmma', 'learn.startAmmaSub'), opt('surah', 'learn.startSurah', 'learn.startSurahSub'), opt('juz', 'learn.startJuz', 'learn.startJuzSub'),
        tx(lt('learn.chunkTitle'), 15, L.text, { wt: 900 }),
        chunkRow(tp, L, chunk, (c) => { chunk = c; again(); }),
        tx(lt('learn.knowTitle'), 15, L.text, { wt: 900 }),
        tx(lt('learn.knowSub'), 13, L.muted),
        row({ gap: 8, wrap: true } as Partial<N>,
          ...ordK.slice(0, shown).map((s) => row({ p: [8, 12, 8, 12], r: 99, fit: true, bg: known.has(s) ? L.accent : L.soft, bd: [1.5, known.has(s) ? L.accent : L.line],
            tap: tp.on(() => { if (known.has(s)) known.delete(s); else known.add(s); again(); }), label: surahName(meta[s - 1]) },
          row({ gap: 4, al: 'c', fit: true }, known.has(s) ? img(chipTickK, 14) : null, tx(surahName(meta[s - 1]), 13, known.has(s) ? WHITE : L.text, { wt: 800 })))),
          ordK.length > shown ? row({ p: [8, 12, 8, 12], r: 99, fit: true, bd: [1.5, L.line], tap: tp.on(() => { shown += 24; again(); }), label: lt('learn.more') }, tx(lt('learn.more'), 13, L.muted, { wt: 800 })) : null),
        sheetBtn(tp, known.size ? lt('learn.quickN', { n: known.size }) : lt('learn.startPath'), () => {
          setPath(start, chunk); close(); earlier = 1;
          if (known.size) { const ord = pathOrder(start, juzOf).filter((s) => known.has(s)); startQuick(ord); location.hash = `#/learn/${ord[0]}/tasmi`; }
          else scr.paint();
        }));
    });
  }

  void scr.paint();
  // The pinned card follows the unit whose divider has reached the top of the path (from our own layout, against the
  // body's scroll); the unit before the first divider until then.
  const repin = () => {
    if (!unitKeys.length) return;
    let key = unitKeys[0];
    for (const [k, y] of divs) if (y - sy <= 12) key = k;
    if (key !== pinKey) { pinKey = key; scr.paint(); }
  };
  let off: { remove: () => void } | null = null, dead = false;
  void ui().addListener('scroll', (e) => { if (e.sid !== SID) return; sy = e.y; repin(); home.scrolled(sy); }).then((h) => { if (dead) h.remove(); else off = h; }).catch(() => {});
  return () => { dead = true; off?.remove(); clearTimeout(soonT); boostChipGone(); scr.gone(); };
}
