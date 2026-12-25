// Me → ⚙ Settings, laid out by the phone from the app's own settings (docs/native.md): the index of groups, then each
// group (Reading, Prayer, Notes, Your Quran, App) and the language and translation lists as their own views. Every
// tap calls the same setters the web screen did; nothing is read from a web page.
import { colN, row, type N } from '../nativeUi';
import { cssBox, cssText } from '../tokens';
import { Ui as NUi, refreshTextScale } from '../nativeUi';
import { forceScheme } from '../../schemeForce';
import { backBar, meCard, Taps, alpha, card, chip, iconArt, iconBtn, img, surface, tx, type Built, type Look } from './base';
import { t, lang, locale, setLang, type Key } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { LANGS } from '../../i18n/langs';
import { fe, type FrontKey } from '../../i18n/front';
import { AGES, learnerAge, setLearnerAge } from '../../data/learner';
import { akt } from '../../i18n/adhkar';
import { hdt } from '../../i18n/hadith';
import { haptic, h, toast } from '../../ui/dom';
import { PAGE_TIMES, pageSeconds, setPageSeconds } from '../../data/journey';
import { lastRead, pathMode, setPathMode, setReaderMode } from '../../ui/prefs';
import { setTimeTint, timeTintOn } from '../../ui/living';
import { currentTranslation, setTranslation, translationGroups, translationInfo } from '../../data/translations';
import { surahTranslation } from '../../data/quran';
import { METHODS, PRAYERS, locatePrayer, prayerDay, prayerSettings, setPrayerSettings } from '../../data/prayer';
import { dvt } from '../../i18n/devoted';
import { isDevoted } from '../../data/devoted';
import { famKept, familyOn } from '../../together/fam';
import { cachedCircles } from '../../together/circles';
import { fyt } from '../../i18n/family';
import { classKept, classOn, openClasses } from '../../together/cls';
import { cl } from '../../i18n/classroom';
import { REMINDER_TIMES, allowNotifications, dhikrReminders, setDhikrReminders } from '../../ui/widgets';
import { ALERT_PRAYERS, BEFORE, SOUNDS, anyAlert, askExact, exactAllowed, prayerAlerts, previewSound, setPrayerAlerts } from '../../ui/prayerAlerts';
import { RISK_TIMES, nudgeSettings, setNudgeSettings } from '../../ui/nudges';
import { smartReminder } from '../../data/usualTime';
import { setSoundsOn, soundsOn } from '../../ui/sfx';
import { hapticsOn, setHapticsOn } from '../../haptics';
import { setUsageOn, usageOn } from '../../usage';
import { setShakeOn, shakeAvailable, shakeOn } from '../../ui/shakeReport';
import { account } from '../../cloud/auth';
import { isNative, hasPlugin } from '../../native';
import { PUBLIC_URL, TERMS_LIVE } from '../../cloud/config';
import { favouriteIds } from '../../data/reciterDownload';
import { reciterById, reciterCredit } from '../../data/reciters';
import { MUSHAF_MB, allowMushafDownload, mushafProgress } from '../../data/mushafDownload';
import { PAGE_COUNT, lateFont } from '../../data/mushaf';
import { VOICE_CHECK } from '../../voiceCheck';
let appMode: 'dark' | 'light' | 'system' = 'system';
void Promise.resolve().then(() => NUi.appearance?.({}).then((r) => { if (r.mode === 'dark' || r.mode === 'light' || r.mode === 'system') appMode = r.mode; }).catch(() => {}));

type Page = 'reading' | 'prayer' | 'notes' | 'quran' | 'app';
const PAGES: readonly Page[] = ['reading', 'prayer', 'notes', 'quran', 'app'];
let view: 'lang' | 'tr' | null = null;
let busyTr = '';

const timeLabel = (sec: number) => (sec % 60 ? t('me.minHalf', { n: Math.floor(sec / 60) }) : t('me.minN', { n: sec / 60 }));
const supportUrl = () => `${isNative() ? PUBLIC_URL : import.meta.env.BASE_URL}support.html?lang=${lang() === 'ar' ? 'ar' : 'en'}`;
const easyOn = () => document.documentElement.classList.contains('easy');
function setEasy(on: boolean) {
  document.documentElement.classList.toggle('easy', on);
  try { localStorage.setItem('easyMode', on ? 'on' : 'off'); } catch { /* storage blocked */ }
  refreshTextScale(); // the kit's text follows
}
const go = (hash: string) => { location.hash = hash; };
const mushaf = (intent: import('../../ui/tabs').Intent) => void import('../../ui/tabs').then((m) => m.goMushaf(intent));

/** Monaya Class's rows (behind its switch): the class taught, the class joined, or both ways in. */
async function classDoors(door: (k: string, icon: string, tint: string, title: string, line: string, tap: string) => Promise<N>, to: (h: string) => string): Promise<N[]> {
  const st = classKept(), taught = openClasses()[0];
  return Promise.all([
    st?.study && !taught ? null : door('class', 'users', '#ff0a8f6c', cl(taught ? 'cl.set.mine' : 'cl.set.teach'), taught?.name ?? cl('cl.set.teachSub'), to('#/class')),
    taught && !st?.study ? null : door('study', 'book', '#ff4a7be0', st?.study?.name ?? cl('cl.set.study'), st?.study?.teacher ?? cl('cl.set.studySub'), to(st?.study ? '#/class/study' : '#/class/join')),
  ].filter(Boolean) as Promise<N>[]);
}

async function build(tp: Taps, L: Look, sub: Page | null, repaint: () => void): Promise<Built> {
  const timeFmt = new Intl.DateTimeFormat(locale(), { hour: 'numeric', minute: '2-digit' });
  const hm = (s: string) => timeFmt.format(new Date(2026, 0, 1, Number(s.slice(0, 2)), Number(s.slice(3, 5) || 0)));
  const ico = (name: string, c = L.text, s = 20) => iconArt(name, s, c);
  const later = (fn: () => unknown) => tp.on(() => { haptic(6); void fn(); });
  const set = (fn: () => unknown) => tp.on(() => { haptic(6); void Promise.resolve(fn()).then(repaint); });
  const label = (s: string) => tx(s, 14, L.text, { wt: 900, p: [4, 0, 0, 0] });
  const note = (s: string) => tx(s, 12, L.muted, { wt: 600 });
  const chips = (...c: (N | null)[]) => row({ gap: 6, wrap: true }, ...c);
  const section = (title: string, k: string, ...kids: (N | null | false | undefined)[]) => card(L, { k, gap: 8 }, title ? tx(title, 17, L.text, { wt: 900 }) : null, ...kids);
  const item = async (k: string, icon: string, text: string, tap: string, on?: boolean): Promise<N> =>
    row({ k, gap: 12, p: [12, 4, 12, 4], tap, label: text },
      img(await ico(icon, on === undefined ? L.text : on ? L.accent : L.muted), 20, 20),
      tx(text, 15, L.text, { wt: 800, grow: 1 }),
      on === undefined ? img(await ico('right', L.muted, 16), 16, 16) : colN({ w: 40, h: 24, r: 12, bg: on ? L.accent : alpha(L.text, 0.15), al: on ? 'e' : 's', jc: 'c', p: [3, 3, 3, 3] },
        colN({ w: 18, h: 18, r: 9, bg: '#ffffffff' })));
  const backBtn = async (title: string, to: () => void) => backBar(L, await ico('back', L.text, 22), tp.on(() => { haptic(6); to(); }), t('me.settings'), title);
  const body = (...kids: (N | null | false | undefined)[]) => colN({ gap: 12, p: [6, 16, 120, 16] }, ...kids);

  // —— the language and translation lists, each a view of its own ——
  if (view === 'lang') {
    const rows = LANGS.map((l) => row({ k: `l:${l.id}`, gap: 10, p: [12, 6, 12, 6], tap: tp.on(() => { haptic(6); if (l.id !== lang()) setLang(l.id); else { view = null; repaint(); } }), label: l.name },
      tx(l.name, 16, L.text, { wt: 800, rtl: l.dir === 'rtl' }), l.id === 'en' ? null : tx(l.en, 12, L.muted, { wt: 600, grow: 1 }), l.id === 'en' ? colN({ grow: 1 }) : null,
      tx(l.id === lang() ? '✓' : '', 16, L.accent, { wt: 900 })));
    return { top: await backBtn(t('lang.title'), () => { view = null; repaint(); }), body: body(note(t('lang.note')), card(L, { k: 'langs', gap: 0 }, ...rows)) };
  }
  if (view === 'tr') {
    const cur = currentTranslation();
    const groups = translationGroups().map((g) => card(L, { k: `tg:${g.name}`, gap: 0 }, tx(g.name, 14, L.muted, { wt: 900, p: [0, 0, 4, 0] }),
      ...g.items.map((x) => row({ k: `t:${x.id}`, gap: 10, p: [11, 4, 11, 4], op: busyTr && busyTr !== x.id ? 0.6 : 1, label: x.translator, tap: tp.on(function pick() {
        void (async () => {
          if (x.id === currentTranslation() || busyTr) return;
          haptic(6); busyTr = x.id; repaint();
          // failed (offline, a slow connection): the note offers to try once more
          try { await surahTranslation(1, x.id); setTranslation(x.id); view = null; }
          catch { toast(t('tr.failed'), { action: { label: t('common.reload'), on: pick } }); }
          busyTr = ''; repaint();
        })();
      }) }, tx(x.translator, 15, L.text, { wt: 800, grow: 1 }),
      tx(x.id === cur ? '✓' : busyTr === x.id ? '…' : '', 16, L.accent, { wt: 900 })))));
    return { top: await backBtn(t('tr.title'), () => { view = null; repaint(); }), body: body(note(t('tr.note')), ...groups) };
  }

  if (!sub) {
    // As the page's `.set-row`: a solid coloured tile (`.set-row-ic.s-*`) with a white icon, the title and its line.
    const IC: Record<string, string> = { gifts: 'coming', fb: 'feedback' };
    const bt = cssText('b', ['set-row-txt']), sm = cssText('span.muted small');
    const door = async (k: string, icon: string, tint: string, title: string, line: string, tap: string) => {
      const ib = cssBox(`set-row-ic s-${IC[k] ?? k}`);
      return row({ k, gap: 14, p: [12, 10, 12, 10], r: 14, al: 'c', tap, label: title },
        colN({ w: 42, h: 42, r: ib.r ?? 13, al: 'c', jc: 'c', bg: ib.bg ?? tint }, img(await ico(icon, '#ffffffff', 22), 22, 22)),
        colN({ grow: 1, gap: 2 }, tx(title, bt.z ?? 16, L.text, { wt: bt.wt ?? 800, lh: bt.lh, f: bt.f }), tx(line, sm.z ?? 13, L.muted, { wt: sm.wt ?? 400, lh: sm.lh, f: sm.f })),
        img(await ico('right', L.muted, 18), 18, 18, { op: 0.45 }));
    };
    const page = (p: Page) => tp.on(() => { haptic(6); go(`#/me/settings/${p}`); });
    // Devoted first, on the main list (QA run 183: it sat under Reading, where nobody looks for it).
    return { top: await backBtn(t('me.settings'), () => go('#/me')), body: body(
      card(L, { k: 'devoted', gap: 0 }, await item('dv', 'star', isDevoted() ? dvt('dv.on') : dvt('dv.title'), later(() => go('#/me/devoted')))),
      meCard(L, { k: 'doors', gap: 2, p: [8, 8, 8, 8] },
      await door('reading', 'book', '#ff12a594', t('set.reading'), t('set.rowReading'), page('reading')),
      await door('prayer', 'mosque', '#fff59f00', t('set.rowPrayer'), t('set.rowPrayerSub'), page('prayer')),
      await door('notes', 'bell', '#ffff6b4a', t('set.rowNotes'), t('set.rowNotesSub'), page('notes')),
      await door('quran', 'crescent', '#ff6c5ce7', t('menu.gYours'), t('set.rowQuran'), page('quran')),
      familyOn() ? await door('family', 'users', '#ffe5548c', fyt('fy.title'), famKept()?.family.name ?? fyt('fy.cardTitle'), later(() => go('#/me/family'))) : null,
      ...(classOn() ? await classDoors(door, (h) => later(() => go(h))) : []),
      await door('app', 'gear', '#ff4caf2a', t('set.app'), t('set.rowApp'), page('app')),
      await door('gifts', 'calendar', '#ffe0a106', fe('wg.title'), fe('wg.doorSub'), later(() => import('../../ui/weekGifts').then((m) => m.openWeekGifts()))),
      await door('fb', 'feedback', '#ff1c7ed6', fe('fb.door'), fe('fb.doorSub'), later(() => import('../../ui/feedback').then((m) => m.openFeedback()))),
      await door('help', 'help', '#ff868e96', fe('fb.help'), fe('fb.helpSub'), later(() => window.open(supportUrl(), '_blank', 'noopener'))))) };
  }

  const titles: Record<Page, string> = { reading: t('set.reading'), prayer: t('set.rowPrayer'), notes: t('set.rowNotes'), quran: t('menu.gYours'), app: t('set.app') };
  const top = await backBtn(titles[sub], () => go('#/me/settings'));
  const on = (b: boolean) => t(b ? 'menu.on' : 'menu.off');

  if (sub === 'reading') {
    const mp = mushafProgress();
    const offline = !(isNative() && !lateFont(PAGE_COUNT)) ? colN({ k: 'mo', gap: 6 }, label(t('mo.title')),
      note(mp.done ? t('mo.done') : mp.allowed ? t(mp.running ? 'mo.running' : 'mo.waiting') : t('mo.help', { size: MUSHAF_MB })),
      mp.kept > 0 && !mp.done ? row({ gap: 8 }, colN({ grow: 1 }, row({ h: 8, r: 4, bg: alpha(L.text, 0.1), clip: true, al: 's' }, colN({ h: 8, r: 4, bg: L.accent, pw: Math.max(0.04, mp.kept / mp.total) }))), note(`${mp.kept} / ${mp.total}`)) : null,
      !mp.done && !mp.allowed ? chip(L, t('mo.download', { size: MUSHAF_MB }), set(() => allowMushafDownload())) : null) : null;
    const favs = favouriteIds();
    return { top, body: body(
      section('', 'rd',
        await item('surahs', 'book', t('menu.allSurahs'), later(() => go('#/'))),
        await item('goto', 'search', t('menu.goToPage'), later(() => go('#/search'))),
        await item('trview', 'letters', t('menu.translationView'), later(() => { setReaderMode('translation'); go(lastRead()); })),
        await item('bm', 'bookmark', t('menu.bookmarks'), later(() => mushaf('bookmarks'))),
        await item('rf', 'pen', t('menu.reflections'), later(() => mushaf('reflections'))),
        await item('tr', 'globe', t('menu.translation', { name: translationInfo(currentTranslation()).translator }), set(() => { view = 'tr'; })),
        await item('tint', 'clock', t('menu.timeTint', { state: on(timeTintOn()) }), set(() => setTimeTint(!timeTintOn())), timeTintOn()),
        label(t('me.pageTime')), note(t('me.pageTimeHelp')),
        chips(...PAGE_TIMES.map((x) => chip(L, timeLabel(x), set(() => setPageSeconds(x)), x === pageSeconds()))),
        label(fe('ob.whoSet')), note(fe('ob.whoSetHelp')),
        chips(...AGES.map((x) => chip(L, fe(`ob.b.${x}` as FrontKey), set(() => setLearnerAge(learnerAge() === x ? null : x)), x === learnerAge()))),
        offline),
      section(t('fav.section'), 'fav', ...(favs.length
        ? await Promise.all(favs.map(async (id) => { const r = reciterById(id); return item(`f:${id}`, 'star', reciterCredit(r), later(() => import('../../ui/favourite').then((m) => m.manageFavourite(r, null, repaint)))); }))
        : [note(t('fav.sectionHelp'))]))) };
  }

  if (sub === 'prayer') {
    const ps = prayerSettings();
    const a = prayerAlerts();
    const times = await prayerDay(new Date(), ps).catch(() => null);
    const exact = await exactAllowed().catch(() => true);
    const save = (change: (c: typeof a) => typeof a) => set(async () => { if (!(await setPrayerAlerts(change(prayerAlerts()))) && isNative()) toast(t('rem.denied')); });
    const sound = (x: (typeof SOUNDS)[number]) => set(async () => { previewSound(x); if (!(await setPrayerAlerts({ ...prayerAlerts(), sound: x })) && isNative()) toast(t('rem.denied')); });
    const toggle = async (k: string, isOn: boolean, onLabel: string, offLabel: string, tap: string) =>
      row({ k, gap: 8, p: [7, 14, 7, 14], r: 99, fit: true, tap, label: isOn ? onLabel : offLabel, bg: isOn ? L.accent : L.soft, bd: [1.5, isOn ? L.accent : L.line] },
        img(await ico(isOn ? 'bell' : 'bellOff', isOn ? L.ink : L.text, 16), 16, 16), tx(isOn ? onLabel : offLabel, 14, isOn ? L.ink : L.text, { wt: 800 }));
    return { top, body: body(
      section(t('pr.title'), 'loc', note(t('pr.locHelp')),
        chips(chip(L, ps.lat === null ? t('pr.setLocation') : t('pr.update'), later(async () => { toast(t('pr.finding')); const r = await locatePrayer(); if (!r.ok) toast(t(`pr.fail.${r.why}` as Key)); }), ps.lat === null),
          ps.lat === null ? chip(L, t('pr.city'), later(() => openCity())) : null),
        label(t('pr.method')),
        chips(...METHODS.map((m) => chip(L, t(`pr.m.${m}` as Key), set(() => setPrayerSettings({ ...prayerSettings(), method: m })), m === ps.method))),
        label(t('pr.asr')),
        chips(...[false, true].map((hanafi) => chip(L, t(hanafi ? 'pr.hanafi' : 'pr.standard'), set(() => setPrayerSettings({ ...prayerSettings(), hanafi })), ps.hanafi === hanafi))),
        hasPlugin('Widgets') ? await item('lock', 'lock', t('pr.lock', { state: on(ps.lockScreen) }), set(async () => {
          const v = !prayerSettings().lockScreen;
          if (v && !(await allowNotifications())) { toast(t('rem.denied')); return; }
          setPrayerSettings({ ...prayerSettings(), lockScreen: v });
        }), ps.lockScreen) : null,
        note(t('pr.privacy'))),
      section(t('pa.title'), 'pa', note(t('pa.help')),
        ps.lat === null ? tx(t('pa.needLoc'), 13, '#ffe8590c', { wt: 800 }) : null,
        chips(...await Promise.all(ALERT_PRAYERS.map((p) => toggle(`ap:${p}`, a.on[p],
          `${t(`pr.${p}` as Key)}${times ? ` · ${timeFmt.format(times[PRAYERS.indexOf(p)])}` : ''}`,
          `${t(`pr.${p}` as Key)}${times ? ` · ${timeFmt.format(times[PRAYERS.indexOf(p)])}` : ''}`,
          save((c) => ({ ...c, on: { ...c.on, [p]: !c.on[p] } })))))),
        label(t('pa.when')),
        chips(...BEFORE.map((x) => chip(L, x ? t('pa.before', { n: x }) : t('pa.atTime'), save((c) => ({ ...c, before: x })), x === a.before))),
        label(t('pa.sound')),
        chips(...SOUNDS.map((x) => chip(L, t(`pa.s.${x}` as Key), sound(x), x === a.sound))),
        label(akt('du.notes')), note(akt('du.notesHelp')),
        await toggle('duas', a.duas, akt('du.notesOn'), akt('du.notesOff'), save((c) => ({ ...c, duas: !c.duas }))),
        label(akt('du.salahNotes')), note(akt('du.salahHelp')),
        await toggle('salah', a.salah, akt('du.notesOn'), akt('du.notesOff'), save((c) => ({ ...c, salah: !c.salah }))),
        label(hdt('hd.inNotes')), note(hdt('hd.notesHelp')),
        chips(chip(L, a.hadith ? hdt('hd.notesOn') : hdt('hd.notesOff'), save((c) => ({ ...c, hadith: !c.hadith })), a.hadith),
          chip(L, hdt('hd.mine'), later(() => go('#/hadith')))),
        !isNative() ? note(t('pa.web')) : null,
        isNative() && anyAlert(a) && !exact ? colN({ k: 'exact', gap: 6 }, note(t('pa.late')),
          chip(L, t('pa.exact'), set(async () => { await askExact(); void setPrayerAlerts(prayerAlerts()); }))) : null)) };
  }

  if (sub === 'notes') {
    const n = nudgeSettings();
    const rem = dhikrReminders();
    const nt = async (k: 'goal' | 'all' | 'freeze' | 'risk', text: string) => item(`n:${k}`, n[k] ? 'bell' : 'bellOff', text, set(async () => {
      const v = !nudgeSettings()[k];
      if (v && isNative() && k !== 'freeze' && !(await allowNotifications())) toast(t('rem.denied'));
      setNudgeSettings({ ...nudgeSettings(), [k]: v });
    }), n[k]);
    const r = smartReminder();
    return { top, body: body(
      section(t('nudge.section'), 'nudge', note(t(isNative() ? 'nudge.help' : 'nudge.helpWeb')),
        await nt('goal', t('nudge.setGoal')), await nt('all', t('nudge.setAll')), await nt('freeze', t('nudge.setFreeze')),
        isNative() ? await nt('risk', t('nudge.setRisk')) : null,
        isNative() && n.risk ? label(t('nudge.riskWhen')) : null,
        isNative() && n.risk ? chips(...RISK_TIMES.map((x) => chip(L, x === 'auto' ? t('nudge.usual') : hm(x), set(() => setNudgeSettings({ ...nudgeSettings(), riskAt: x })), x === n.riskAt))) : null,
        isNative() && n.risk && n.riskAt === 'auto' ? note(t(r.learned ? 'nudge.usualAt' : 'nudge.usualLearning', { at: timeFmt.format(new Date(2026, 0, 1, r.h, r.m)) })) : null,
        note(t('nudge.calm'))),
      isNative() ? section(t('rem.label'), 'rem',
        chips(...REMINDER_TIMES.map((x) => chip(L, hm(x), set(async () => {
          const next = rem.includes(x) ? rem.filter((y) => y !== x) : [...rem, x];
          if (!(await setDhikrReminders(next))) toast(t('rem.denied'));
        }), rem.includes(x))))) : null,
      isNative() ? card(L, { k: 'morning', gap: 0 }, await item('mo', 'sparkle', t('morning.title'), later(() => import('../../ui/morning').then((m) => m.openMorning())))) : null,
      hasPlugin('Widgets') || !isNative() ? section(t('wg.title'), 'wg', note(t('wg.setHelp')), await item('wgo', 'widget', t('wg.open'), later(() => go('#/me/widgets')))) : null) };
  }

  if (sub === 'quran') return { top, body: body(section('', 'q',
    await item('ram', 'crescent', t('menu.ramadan'), later(() => mushaf('ramadan'))),
    // The older family circles (children's surahs): with Family on, only for those who have one, so there is one Family.
    familyOn() && !cachedCircles().length ? null : await item('circ', 'users', t('menu.circles'), later(() => import('../../ui/circles').then((m) => m.openCircles()))),
    await item('kids', 'moon', t('menu.kids'), later(() => import('../../ui/kids').then((m) => m.openKidsSpace()))))) };

  // app
  const acc = account();
  const langName = LANGS.find((l) => l.id === lang())?.name ?? '';
  return { top, body: body(section('', 'app',
    await item('acc', 'user', acc ? t('acc.synced', { name: acc.name }) : t('acc.signInToSync'), later(() => import('../../ui/account').then((m) => m.openAccount()))),
    await item('theme', 'colours', t('theme.menu'), later(() => import('../../ui/themePicker').then((m) => m.openThemePicker()))),
    await item('lang', 'voice', t('menu.language', { name: langName }), set(() => { view = 'lang'; })),
    label(t('ap.title')),
    chips(...(['dark', 'light', 'system'] as const).map((m) => chip(L, t(`ap.${m}` as Key), later(async () => {
      // The whole app changes with it (the phone's night mode is what the page sees as its colour scheme).
      haptic(6); appMode = m;
      const r = await NUi.appearance?.({ mode: m, hash: location.hash }).catch(() => null);
      // In place, no restart: the page takes the scheme at once (src/scheme.ts), the phone switches its window (Android).
      forceScheme(typeof r?.night === 'boolean' ? r.night : m === 'dark' ? true : m === 'light' ? false : null);
    }), appMode === m))),
    await item('snd', soundsOn() ? 'bell' : 'bellOff', t(soundsOn() ? 'set.soundsOn' : 'set.soundsOff'), set(() => setSoundsOn(!soundsOn())), soundsOn()),
    await item('hap', hapticsOn() ? 'vibrate' : 'vibrateOff', t(hapticsOn() ? 'set.hapticsOn' : 'set.hapticsOff'), set(() => setHapticsOn(!hapticsOn())), hapticsOn()),
    await item('easy', 'book', t(easyOn() ? 'set.easyOn' : 'set.easyOff'), set(() => setEasy(!easyOn())), easyOn()),
    await item('usage', 'target', t(usageOn() ? 'set.usageOn' : 'set.usageOff'), set(() => setUsageOn(!usageOn())), usageOn()),
    note(t('set.usageHelp')),
    VOICE_CHECK ? await item('hk', 'mic', t('set.harakatHelp'), later(() => import('../../ui/harakatClips').then((m) => m.openHelpSheet()))) : null,
    await item('tour', 'sparkle', t('menu.tour'), later(() => mushaf('tour'))),
    await item('fb', 'feedback', fe('fb.door'), later(() => import('../../ui/feedback').then((m) => m.openFeedback()))),
    acc ? await item('blk', 'lock', fe('fb.blocked'), later(() => import('../../ui/friends').then((m) => m.openBlocked()))) : null,
    await item('help', 'help', fe('fb.help'), later(() => window.open(supportUrl(), '_blank', 'noopener'))),
    await item('rep', 'flag', t('set.report'), later(() => import('../../ui/report').then((m) => m.openReport()))),
    await item('priv', 'show', t('acc.privacy'), later(() => import('../../legal').then((m) => m.openLegal('privacy')))),
    TERMS_LIVE ? await item('terms', 'book', t('acc.terms'), later(() => import('../../legal').then((m) => m.openLegal('terms')))) : null,
    shakeAvailable() ? await item('shake', 'flag', fe('fb.shake'), set(() => setShakeOn(!shakeOn())), shakeOn()) : null)) };
}

/** Prayer times by city: the kit's own page with a text field. */
const openCity = () => void import('./dialogs').then((m) => m.openCityNative());

export function mountSettings(root: HTMLElement, at?: string): () => void {
  const sub = at === 'pa' ? 'prayer' : PAGES.includes(at as Page) ? at as Page : null;
  view = null;
  let s: ReturnType<typeof surface> | null = null;
  const repaint = () => s?.paint();
  s = surface(`set-${sub ?? 'index'}`, root, (tp, L) => build(tp, L, sub, repaint),
    ['prayer-changed', 'theme-changed', 'mushaf-download', 'account-changed', 'goals-changed', 'fav-changed']);
  return () => s?.gone();
}
