// The Goals tab's lower cards on the phone's kit, as the web's (ui/me.ts '@goals'): Next up (`paintNext`, me.css
// `.me-next`), the prayer line (`.me-pr-strip`), the seven days of gifts (ui/weekGifts.ts `weekGiftCard`), the course
// being learned (ui/coursePath.ts `continueCard`), the ayah of the day (ui/ayahCards.ts) and the hadith of the day
// (ui/hadith.ts `hadithDayCard`). Built from the app's own data; taps call the same functions the web cards call.
import { colN, row, txt, type N } from '../nativeUi';
import { nativeSheet } from '../kit';
import { alpha, chip, drawn, drawnLater, iconArt, imageArt, img, meCard, mix, svgArt, tx, type Look, type Taps } from './base';
import { cssBox, cssText } from '../tokens';
import { needsPace, todayGoals, type GoalProgress } from '../../data/goals';
import { streak } from '../../data/journey';
import { goFor, openAdhkarSession, openDuaSession } from '../../data/goalActions';
import { goalLabel } from '../../ui/goalName';
import { dayKey } from '../../data/readLog';
import { fe } from '../../i18n/front';
import { dir, locale, t, type Key } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { haptic, toast } from '../../ui/dom';

const NC: Record<string, string> = { adhkar: '#ff6c5ce7', listen: '#ff2f7fd6', dhikr: '#ffff6b4a', lessons: '#ff4caf2a', memorise: '#ff4caf2a',
  reels: '#ffe8590c', duas: '#ff6c5ce7', nights: '#ff6c5ce7', done: '#fff59f00' };
const KIND_IC: Record<string, string> = { pages: 'book', surahs: 'book', listen: 'listen', dhikr: 'beads', duas: 'lamp', nights: 'crescent', lessons: 'sprout', memorise: 'sprout', reels: 'film' };

/** `.primary.brand-btn` as a full-width button (`.nx-go`: 17 px, 14 px padding); `quiet` = `.nx-go.quiet` in the step's colour. */
function wideBtn(L: Look, label: string, tap: string, quiet = '', z = 17): N {
  if (quiet) return row({ p: [14, 14, 14, 14], r: 99, jc: 'c', al: 'c', bg: mix(quiet, L.card, 0.16), edge: [3, alpha(quiet, 0.3)], tap, label },
    tx(label, z, mix(quiet, L.text, 0.7), { wt: 900 }));
  const b = cssBox('button:primary brand-btn'), tt = cssText('button:primary brand-btn');
  return row({ p: [14, 14, 14, 14], r: 99, jc: 'c', al: 'c', tap, label, ...b, bg: b.bg ?? L.accent },
    tx(label, z, tt.c ?? '#ffffffff', { wt: 900, f: tt.f }));
}

// —— Next up: the one most useful step now ——
type Step = { k: string; ic: string; title: string; sub: string; btn: string; go: () => void; p?: number };
export async function nextUpCard(tp: Taps, L: Look): Promise<N | null> {
  const list = needsPace() ? [] : todayGoals();
  const [{ loadMushaf }, { journeyState, currentPlan }, { goMushaf }, { isCalm }] = await Promise.all([
    import('../../data/mushaf'), import('../../data/journeys'), import('../../ui/tabs'), import('../../data/nightCalm')]);
  const jm = await loadMushaf().catch(() => null);
  const js = jm ? journeyState(jm) : null;
  const pageGo = () => goMushaf(js?.next ? `page:${js.next}` as const : undefined);
  const hour = new Date().getHours();
  const adhkar = list.find((g) => g.kind === 'adhkar' && g.done < g.target && (g.period === 'm' || hour < 12));
  const bedtime = () => { try { return localStorage.getItem('bedtimeDone') === dayKey(new Date(Date.now() - 12 * 3600e3)); } catch { return false; } };
  let step: Step | null = null;
  if (!streak().litToday) step = { k: 'pages', ic: 'flame', title: fe('nx.flame'), sub: fe('nx.flameSub'), btn: fe('nx.read'), go: pageGo };
  else if (adhkar) step = { k: 'adhkar', ic: adhkar.period === 'm' ? 'crescent' : 'sun', title: fe(adhkar.period === 'm' ? 'nx.eve' : 'nx.morn'),
    sub: adhkar.done ? fe('nx.of', { n: adhkar.done, of: adhkar.target }) : fe('nx.adhkarSub'), btn: fe(adhkar.done ? 'nx.continue' : 'nx.begin'),
    go: () => openAdhkarSession(adhkar.period ?? 's'), p: adhkar.done / adhkar.target };
  else if (isCalm() && !bedtime()) step = { k: 'sleep', ic: 'crescent', title: fe('nc.title'), sub: fe('nc.sub'), btn: fe('nx.begin'), go: () => openDuaSession('sleep') };
  else if (js && !js.done && js.today > 0 && js.next) step = { k: 'pages', ic: 'book', title: fe(js.today === 1 ? 'nx.portion1' : 'nx.portion', { n: js.today }),
    sub: fe('nx.of', { n: js.read, of: js.total }), btn: fe('nx.open'), go: pageGo, p: js.read / js.total };
  else {
    const open = list.filter((g) => g.done < g.target && goFor(g, js?.next ?? undefined)).sort((a, b) => b.done / b.target - a.done / a.target)[0] as GoalProgress | undefined;
    if (open) step = { k: open.kind, ic: KIND_IC[open.kind] ?? 'target', title: goalLabel(open), sub: fe('nx.of', { n: open.done, of: open.target }),
      btn: fe(open.done ? 'nx.continue' : 'nx.begin'), go: goFor(open, js?.next ?? undefined)!, p: open.done / open.target };
  }
  if (!step && !list.length) return null;
  if (!step) {
    const [{ whyHere }, prefs] = await Promise.all([import('../../ui/firstSteps'), import('../../ui/prefs')]);
    const why = whyHere();
    const met = (k: string) => list.some((g) => g.kind === k && g.done >= g.target);
    if (why.includes('memorise') && !met('lessons')) step = { k: 'lessons', ic: 'sprout', title: fe('why.nxMemorise'), sub: fe('why.nxMemoriseSub'), btn: fe('nx.begin'), go: () => { location.hash = '#/learn'; } };
    else if (why.includes('understand')) step = { k: 'pages', ic: 'translation', title: fe('why.nxUnderstand'), sub: fe('why.nxUnderstandSub'), btn: fe('nx.open'), go: () => { prefs.setReaderMode('translation'); location.hash = prefs.lastRead(); } };
    else if (why.includes('reels') && !met('reels')) step = { k: 'reels', ic: 'film', title: fe('why.nxReels'), sub: fe('why.nxReelsSub'), btn: fe('nx.begin'), go: () => goMushaf('pick') };
    else if (why.includes('dhikr')) step = { k: 'dhikr', ic: 'beads', title: fe('why.nxDhikr'), sub: fe('why.nxDhikrSub'), btn: fe('nx.begin'), go: () => void import('../../ui/tasbih').then((m) => m.openTasbih()) };
  }
  step ??= { k: 'done', ic: 'check', title: fe('nx.done'), sub: fe('nx.doneSub'), btn: fe('nx.listen'), go: () => goMushaf('listen') };
  const s = step, nc = NC[s.k] ?? L.accent;
  const plan = currentPlan();
  const foot = js && !js.done ? `${t(`jr.${js.id}` as Key)} · ${t('jr.dayOf', { day: Math.min(js.day, js.days), n: js.days })}` : plan ? '' : t('jr.start');
  // `.nx-me`: the user's own bust in a 60-px disc with the step's sign on a badge; without a character `.nx-ic`, a tile.
  const { richIcon } = await import('../../ui/richIcon');
  let code: string | null = null;
  try { code = localStorage.getItem('rankFigure'); } catch { /* private */ }
  let face: N;
  if (code) {
    const { parse, bustMarkup } = await import('../../ui/figure');
    const f = parse(code);
    const bust = f ? await drawnLater(`nx:bust:${code}`, () => { const d = document.createElement('div'); d.innerHTML = `<svg viewBox="1 1 38 38" width="60" height="60">${bustMarkup(f, 19)}</svg>`; return d; }, 60, 60) : '';
    const badge = await drawnLater(`nx:ri:${s.ic}:28`, () => richIcon(s.ic, 28), 28, 28);
    face = colN({ w: 60, h: 60, r: 30, edge: [4, mix(nc, '#ff000000', 0.62)] }, img(bust, 60, 60, { r: 30 }), img(badge, 28, 28, { abs: [null, -8, -6, null] }));
  } else {
    const ic = await drawnLater(`nx:ri:${s.ic}:38`, () => richIcon(s.ic, 38), 38, 38);
    face = colN({ w: 52, h: 52, r: 16, al: 'c', jc: 'c', bg: mix(nc, L.card, 0.16), edge: [4, mix(nc, L.card, 0.3)] }, img(ic, 38));
  }
  return meCard(L, { k: `nx:${s.k}`, gap: 10 },
    tx(fe('nx.kicker').toUpperCase(), 12, nc, { wt: 900, ls: 0.96 }),
    row({ gap: 12, al: 'c' }, face,
      colN({ grow: 1, gap: 3 }, tx(s.title, 18, L.text, { wt: 900, lh: 23 }), tx(s.sub, 13, L.muted, { wt: 500 }),
        s.p ? row({ h: 8, r: 4, bg: alpha(nc, 0.16), clip: true, al: 's', p: [0, 0, 0, 0] }, colN({ h: 8, r: 4, bg: nc, pw: Math.min(1, s.p) })) : null)),
    wideBtn(L, s.btn, tp.on(() => { haptic(10); s.go(); }), s.k === 'done' ? nc : ''),
    foot ? row({ jc: 'c', p: [2, 6, 2, 6], tap: tp.on(openJourneyPicker), label: foot }, tx(`${foot} ›`, 13, L.muted, { wt: 500 })) : null);
}

/** The journey picker (ui/todayCard.ts `openPicker`) as a kit sheet. */
export function openJourneyPicker() {
  haptic(6);
  void import('../../data/journeys').then(({ JOURNEYS, currentPlan, startJourney }) => {
    nativeSheet((tp, L, close) => {
      const cur = currentPlan()?.id;
      return colN({ gap: 12 },
        row({ gap: 8, al: 'c' }, tx(t('jr.pick'), 20, L.text, { wt: 900, grow: 1 }),
          row({ w: 36, h: 36, r: 18, jc: 'c', al: 'c', tap: tp.on(close), label: t('common.close') }, tx('✕', 16, L.muted, { wt: 900 }))),
        tx(t('jr.pickSub'), 13, L.muted, { wt: 500 }),
        ...JOURNEYS.map((j) => colN({ k: j.id, gap: 2, p: [12, 14, 12, 14], r: 14, bg: L.card, bd: [j.id === cur ? 2 : 1.5, j.id === cur ? L.accent : L.line],
          tap: tp.on(() => { startJourney(j.id); haptic(12); close(); toast(t('jr.started', { name: t(`jr.${j.id}` as Key) })); window.dispatchEvent(new Event('goals-changed')); }) },
          tx(t(`jr.${j.id}` as Key), 16, L.text, { wt: 800 }), tx(t(`jr.${j.id}Sub` as Key), 13, L.muted, { wt: 500 }))),
        cur ? row({}, chip(L, t('jr.stop'), tp.on(() => { startJourney(null); close(); window.dispatchEvent(new Event('goals-changed')); }))) : null);
    });
  });
}

// —— the prayer line (`.me-pr-strip`) ——
export async function prayerStrip(tp: Taps, L: Look, dayOne: boolean): Promise<N | null> {
  const { PRAYERS, prayerDay, prayerSettings } = await import('../../data/prayer');
  let line = '';
  const ps = prayerSettings();
  if (ps.lat !== null) {
    const times = await prayerDay(new Date(), ps).catch(() => null);
    if (times) {
      const now = Date.now();
      let next = times.findIndex((x, i) => i !== 1 && x.getTime() > now);
      const tomorrow = next < 0 ? (await prayerDay(new Date(now + 86_400_000), ps))?.[0] ?? null : null;
      const at = tomorrow ?? times[next];
      if (next < 0) next = 0;
      if (at) {
        const m = Math.max(0, Math.round((at.getTime() - now) / 60_000));
        const left = m >= 60 ? t('me.hm', { h: Math.floor(m / 60), m: m % 60 }) : t('me.min', { n: m });
        line = t('pr.next', { name: t(`pr.${PRAYERS[next]}` as Key), time: new Intl.DateTimeFormat(locale(), { hour: 'numeric', minute: '2-digit' }).format(at), left });
      }
    }
  }
  if (dayOne && !line) return null;
  const { mpt } = await import('../../i18n/mePages');
  const ic = await iconArt('mosque', 22, L.text);
  return row({ k: 'prstrip', gap: 10, al: 'c', p: [9, 12, 9, 12], r: 16, bg: mix(L.accent, L.card, 0.13), edge: [3, mix(L.accent, L.card, 0.28)],
    tap: tp.on(() => { haptic(6); location.hash = '#/me/prayer'; }), label: line || mpt('mp.prayerSet') },
    img(ic, 22), tx(line || mpt('mp.prayerSet'), 13, L.text, { wt: 800, grow: 1, ln: 1 }), tx('›', 20, L.accent, { wt: 800 }));
}

// —— the seven days of gifts (`.gw-card-me`) ——
export async function weekGiftsCard(tp: Taps, L: Look): Promise<N | null> {
  const [{ giftsOn, giftView }, { daysOpened }, { firstSyncPending }] = await Promise.all([import('../../data/weekGift'), import('../../data/reveal'), import('../../cloud/sync')]);
  if (!giftsOn(daysOpened(), firstSyncPending())) return null;
  const [{ prizeArt, dayName }, { themeId }] = await Promise.all([import('../../ui/weekGifts'), import('../../ui/theme')]);
  const v = giftView();
  const next = v.states.findIndex((st) => st === 'later');
  const show = v.ready ? v.at : next >= 0 ? next : 6;
  const p = v.prizes[show];
  const art = await drawnLater(`gwme:${show}:${JSON.stringify(p)}:${themeId()}`, () => {
    const el = prizeArt(p); el.style.width = '50px'; el.style.height = '46px';
    el.querySelector<HTMLElement>('.gw-chest')?.style.setProperty('width', '46px');
    return el;
  }, 50, 46);
  const dotC = (st: string) => st === 'got' ? '#ffffc531' : st === 'today' ? '#ff4caf2a' : st === 'missed' || st === 'none' ? alpha(L.dark ? '#ff5a5470' : '#ffd3cde3', 0.5) : L.dark ? '#ff3a3552' : '#ffe4def5';
  const right = await iconArt('right', 18, L.muted);
  const open = tp.on(() => { haptic(6); void import('./weekGifts').then((m) => m.openWeekGiftsNative()); });
  return meCard(L, { k: 'wgme', tap: open, label: fe('wg.title') },
    row({ gap: 12, al: 'c' },
      colN({ w: 54, h: 54, r: 16, al: 'c', jc: 'c', bg: v.ready ? '#fffff4d0' : '#fff2efff' }, img(art, 50, 46)),
      colN({ grow: 1, gap: 3 },
        tx(fe('wg.title').toUpperCase(), 12, '#ff6c5ce7', { wt: 900, ls: 0.5 }),
        tx(v.ready ? fe('wg.waiting') : fe('wg.next', { day: dayName(v.first, show) }), 15, L.text, { wt: 800 }),
        row({ gap: 5 }, ...v.states.map((st, i) => colN({ k: `d${i}`, w: 10, h: 10, r: 5, bg: dotC(st), bd: st === 'today' ? [3, '#404caf2a'] : undefined })))),
      v.ready ? row({ p: [4, 12, 4, 12], r: 99, bg: '#ff4caf2a', edge: [2, '#ff2f7d18'], fit: true }, tx(fe('wg.claim'), 12.5, '#ffffffff', { wt: 900 })) : img(right, 18)));
}

// —— the course being learned (`continueCard`) ——
export async function courseCard(tp: Taps, L: Look): Promise<N | null> {
  let started = false;
  try { started = !!localStorage.getItem('courseDone'); } catch { /* private window */ }
  if (!started) return null;
  const [{ anyCourseStarted, currentCourse, isTopic, topics, unitsDone }, cm, { ct }] = await Promise.all([
    import('../../data/courses'), import('../../ui/courseModel'), import('../../i18n/course')]);
  const c = currentCourse();
  if (c === 'memorise' || !anyCourseStarted()) return null;
  if (isTopic(c)) await topics().catch(() => null);
  const HUE: Record<string, [string, string]> = { green: ['#ff17a273', '#ff0e7d58'], teal: ['#ff12a594', '#ff0a7568'], violet: ['#ff7b5ce0', '#ff5a3fb4'],
    amber: ['#ffe8901a', '#ffb46a08'], blue: ['#ff2f9be8', '#ff1d76b8'], rose: ['#ffe0607e', '#ffb23e5a'] };
  const [hc, he] = HUE[cm.hueOf(c)] ?? HUE.green;
  const ic = await svgArt(`cpic:${c}`, cm.courseIcon(c), 26, 26, '#ffffffff');
  const n = unitsDone(c);
  const { questToday, dayNo } = await import('../../data/courseSpaced');
  const { claimGoal, goalClaimed } = await import('../../data/journey');
  const q = questToday(), qid = `cq:${dayNo()}`;
  const quest = q && !goalClaimed(qid) ? row({ k: 'quest', gap: 12, al: 'c', p: [10, 12, 10, 12], r: 18, bg: L.card, bd: [2, '#ff1cb0f6'] },
    colN({ grow: 1, gap: 2 }, tx(ct('c.quest').toUpperCase(), 12, '#ff1899d6', { wt: 900, ls: 0.5 }), tx(q.text, 14, L.text, { wt: 700 })),
    row({ p: [6, 12, 6, 12], r: 99, bg: '#ff1cb0f6', edge: [3, '#ff1899d6'], fit: true, tap: tp.on(() => { haptic(); claimGoal(qid, 10); toast(ct('c.questGot', { n: 10 })); }), label: ct('c.questDone') },
      tx(ct('c.questDone'), 13, '#ffffffff', { wt: 900 }))) : null;
  const card = row({ k: 'course', gap: 12, al: 'c', p: [10, 12, 10, 12], r: 18, bg: L.card, bd: [2, L.line], edge: [4, L.line],
    tap: tp.on(() => { haptic(); location.hash = '#/learn'; }), label: ct('c.continueCard', { course: cm.courseName(c) }) },
    colN({ w: 50, h: 50, r: 16, al: 'c', jc: 'c', bg: hc, edge: [3, he] }, img(ic, 26)),
    colN({ grow: 1, gap: 2 }, tx(ct('c.continueCard', { course: cm.courseName(c) }), 16, L.text, { wt: 900, ln: 2 }),
      tx(n ? ct('c.unitsDone', { n }) : cm.courseSub(c), 13, L.muted, { wt: 700, ln: 1 })),
    tx('›', 22, L.muted, { wt: 800 }));
  return quest ? colN({ k: 'courseQ', gap: 10 }, card, quest) : card;
}

// —— the ayah of the day: Today's (everyone) and My ayah (`.ayc`) ——
let aySide: 'today' | 'mine' = (() => { try { return localStorage.getItem('ayahSide') === 'mine' ? 'mine' : 'today'; } catch { return 'today'; } })();
export async function ayahDayCard(tp: Taps, L: Look, repaint: () => void): Promise<N | null> {
  const [{ todaysAyah }, { myAyah }, { loadMeta }, ac, { dyt }] = await Promise.all([import('../../data/daily'), import('../../data/myAyah'),
    import('../../data/quran'), import('../../ui/ayahCards'), import('../../i18n/daily')]);
  const [meta, today] = await Promise.all([loadMeta(), todaysAyah()]);
  if (!today) return null;
  const x = aySide === 'today' ? await ac.shown(meta, today.s, today.from, today.to, dyt('dy.todaySub'))
    : await myAyah(new Date(), today).then((m) => ac.shown(meta, m.s, m.a, m.a, ac.whyLine(meta, m)));
  const accent = aySide === 'mine' ? '#ff6c5ce7' : L.accent, ink = aySide === 'mine' ? '#ffffffff' : (L.dark ? L.bg : '#ffffffff');
  const tab = (k: 'today' | 'mine') => {
    const on = aySide === k;
    return row({ k, fit: true, p: [6, 12, 6, 12], r: 99, minH: 32, al: 'c', bg: on ? accent : undefined, edge: on ? [2, mix(accent, '#ff000000', 0.6)] : undefined,
      tap: tp.on(() => { if (on) return; haptic(); aySide = k; try { localStorage.setItem('ayahSide', k); } catch { /* ignore */ } repaint(); }) },
      tx(dyt(k === 'today' ? 'dy.today' : 'dy.mine'), 13, on ? ink : L.muted, { wt: 800 }));
  };
  const [kick, play, book, film, share] = await Promise.all([iconArt(aySide === 'today' ? 'sparkle' : 'book', 16, accent), iconArt('play', 18, accent),
    iconArt('book', 18, accent), iconArt('film', 18, accent), iconArt('share', 18, accent)]);
  const act = (k: string, ic: string, label: string, f: () => void) => colN({ k, grow: 1, gap: 3, al: 'c', p: [8, 2, 8, 2], minH: 52, r: 14,
    bg: mix(accent, L.card, 0.09), edge: [3, mix(accent, L.card, 0.22)], tap: tp.on(() => { haptic(); f(); }), label },
    img(ic, 18), tx(label, 12, accent, { wt: 800, ln: 1 }));
  return meCard(L, { k: 'ayc', g: { a: 170, s: [[0, mix(accent, L.card, 0.12)], [0.62, L.card]] }, edge: [4, mix(accent, L.line, 0.24)], p: [16, 16, 12, 16], gap: 0 },
    row({ gap: 10, al: 'c' }, tx(dyt('dy.title'), 16, L.text, { wt: 900, grow: 1, ln: 1 }),
      row({ p: [3, 3, 3, 3], r: 99, bg: mix(accent, L.card, 0.12), fit: true }, tab('today'), tab('mine'))),
    row({ gap: 6, al: 'c', p: [12, 0, 4, 0] }, img(kick, 16), tx(x.kicker, 13, accent, { wt: 800, grow: 1 })),
    txt(x.ar, { z: 28, c: L.text, f: 'q', ta: 'c', lh: 56, rtl: true, p: [6, 0, 8, 0] }),
    tx(x.tr, 15, alpha(L.text, 0.86), { wt: 400, lh: 23, rtl: x.trDir === 'rtl', p: [0, 0, 8, 0] }),
    row({ gap: 0, p: [0, 0, 12, 0], wrap: true }, tx(x.ref, 13, L.text, { wt: 800 }), tx(` · ${x.credit}`, 13, L.muted, { wt: 500 })),
    row({ gap: 6 },
      act('listen', play, dyt('dy.listen'), () => { try { sessionStorage.setItem('tabIntent', `play:${x.s}:${x.from}`); } catch { /* ignore */ } location.hash = `#/s/${x.s}/${x.from}`; }),
      act('read', book, dyt('dy.read'), () => { location.hash = `#/s/${x.s}/${x.from}`; }),
      act('reel', film, dyt('dy.reel'), () => { location.hash = `#/reel/${x.s}/${x.from}-${x.to}`; }),
      act('share', share, dyt('dy.share'), () => void ac.shareAyah(x))));
}

// —— the hadith of the day on its photo, in a fine gold frame (`.hd-daycard.hd-photocard`) ——
export async function hadithCard(tp: Taps, L: Look): Promise<N | null> {
  const [{ hadithOfDay }, { hadithPhoto }, hd, { hdt }] = await Promise.all([import('../../data/hadith'), import('../../data/hadithPhotos'),
    import('../../ui/hadith'), import('../../i18n/hadith')]);
  const day = await hadithOfDay().catch(() => null);
  if (!day) return null;
  const P = hd.palette(), rgb = (c: number[], a = 1) => `#${Math.round(a * 255).toString(16).padStart(2, '0')}${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
  const bg = `#ff${P.bg.slice(1)}`, W = Math.max(280, Math.min(560, innerWidth - 32)), ph = Math.round(W * 1.25);
  const photo = await hadithPhoto(day.h[0]).then((u) => imageArt(u, W, ph)).catch(() => '');
  // The page's own corner stars (QA 8 Dec: the card had flat squares), and the arrow pointing the way the row reads.
  const [sun, right, starK] = await Promise.all([iconArt('sun', 16, rgb(P.cream, 0.95)), iconArt(dir() === 'rtl' ? 'left' : 'right', 14, '#ffffffff'),
    svgArt(`hd-star:${P.lit.join()}`, `<path d="M8 0L9.9 6.1 16 8 9.9 9.9 8 16 6.1 9.9 0 8 6.1 6.1Z" fill="rgba(${P.lit.join(',')},1)"/>`, 16, 16, '#ffffffff', '0 0 16 16')]);
  const star = (pos: (number | null)[]) => img(starK, 14, 14, { abs: pos });
  // The page this card opens is made ahead while Goals is idle, so the tap shows it at once.
  const idle = (f: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(f, { timeout: 4000 }) : setTimeout(f, 1500));
  idle(() => void import('./hadith').then((m) => m.warm(day.h[0])).catch(() => {}));
  return colN({ k: 'hdday', r: 22, clip: true, bg, p: [150, 24, 24, 24], gap: 0,
    tap: tp.on(() => { haptic(6); location.hash = `#/hadith/${day.h[0]}`; }), label: hdt('hd.ofDay') },
    photo ? img(photo, W, ph, { abs: [0, null, null, 0], op: 0.98 }) : null,
    colN({ abs: [0, 0, 0, 0], g: { a: 180, s: [[0, '#000a0805'], [0.16, '#1a0a0805'], [0.3, '#9e0a0805'], [0.4, '#db0a0805'], [0.54, bg], [1, bg]] } }),
    colN({ abs: [14, 14, 14, 14], r: 16, bd: [1.5, rgb(P.lit, 0.5)] }),
    star([8, null, null, 8]), star([8, 8, null, null]), star([null, null, 8, 8]), star([null, 8, 8, null]),
    colN({ al: 'c', p: [0, 0, 10, 0] }, row({ gap: 6, al: 'c', fit: true }, img(sun, 16), tx(hdt('hd.ofDay').toUpperCase(), 13, rgb(P.cream, 0.95), { wt: 800, ls: 0.5 }))),
    tx(day.h[1], 17, '#ffffffff', { wt: 500, ta: 'c', lh: 28, rtl: day.code === 'ar' || (day.code !== 'ar' && dir() === 'rtl') }),
    tx(day.h[2], 14, rgb(P.cream, 0.92), { wt: 700, ta: 'c', p: [10, 0, 0, 0] }),
    colN({ al: 'c', p: [12, 0, 0, 0] }, row({ gap: 4, al: 'c', p: [8, 14, 8, 14], r: 99, bg: '#24ffffff', fit: true }, tx(hdt('hd.open'), 14, '#ffffffff', { wt: 800 }), img(right, 14))));
}
