// Prayer reminders (Android; Me → Settings → Prayer reminders): a notification for each prayer the
// user turned on, at its time or 5–30 minutes before, worked out on the phone from their own
// location (prayer.ts). The next 10 days are scheduled (ids 3100–3149) and scheduled again whenever
// the app opens, the settings or the location change, so the times follow the seasons and travel
// (the location is refreshed quietly at most every 6 h, only when the phone already allows it).
// Sounds: the opening "Allahu Akbar, Allahu Akbar" of the Madinah adhan (res/raw/prayer_adhan.ogg, a
// 21 s clip the owner supplied, 2026-10-29) or the whole adhan (prayer_adhan_full.ogg; swiping the
// notification away stops it), a soft chime (res/raw/prayer_chime.wav, generated), the
// phone's own sound, or silent.
// Du'a notes (`duas`, off by default): a quiet note a few minutes after each prayer's adhan → the
// session of the du'a after the adhan and the adhkar after the salah for that prayer (ids 3150–3199).
// Salah notes (`salah`, off by default): a quiet note after each salah (its time + 12–25 min) → the
// adhkar after that salah (ids 3500–3549).
// Hadith (`hadith`, on by default, owner request 2026-11-28): each prayer notification carries an authentic hadith in
// the user's language instead of a plain line, different per user, day and prayer (src/data/hadith.ts); the title keeps
// the prayer and its time; a tap opens the whole hadith with its explanation (#/hadith/{id}). While the app is open, both come as a soft banner instead
// of waiting in the phone's list (`watchDuaBanners`, web too). localStorage `prayerAlerts`.
import { PRAYERS, prayerDay, prayerSettings, setPrayerSettings, type PrayerName } from '../data/prayer';
import { locale, t, type Key } from '../i18n';
import '../i18n/late'; // the English strings outside the first page
import { isIOS, isNative } from '../native';
import { todayRec } from '../data/journey';
import { akt, type AdhkarKey } from '../i18n/adhkar';

export const ALERT_PRAYERS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const satisfies readonly PrayerName[];
export type AlertPrayer = (typeof ALERT_PRAYERS)[number];
export const BEFORE = [0, 5, 10, 15, 30] as const;
export const SOUNDS = ['adhan', 'adhanFull', 'chime', 'default', 'quiet'] as const;
export type AlertSound = (typeof SOUNDS)[number];
export interface PrayerAlerts { on: Record<AlertPrayer, boolean>; before: number; sound: AlertSound; duas: boolean; salah: boolean; hadith: boolean }

const DAYS = 10;
const BASE = 3100;
const IDS = Array.from({ length: DAYS * ALERT_PRAYERS.length }, (_, i) => BASE + i);
const DUA_BASE = 3150;
const DUA_IDS = IDS.map((id) => id - BASE + DUA_BASE);
/** Minutes after the prayer time (the adhan is over by then). */
const DUA_AFTER = 4;
const SALAH_BASE = 3500;
const SALAH_IDS = IDS.map((id) => id - BASE + SALAH_BASE);
/** Minutes after the prayer time when the salah is usually over (the wait for the iqamah, then the prayer). */
export const SALAH_AFTER: Record<AlertPrayer, number> = { fajr: 25, dhuhr: 20, asr: 20, maghrib: 12, isha: 20 };
const OFF: Record<AlertPrayer, boolean> = { fajr: false, dhuhr: false, asr: false, maghrib: false, isha: false };

export function prayerAlerts(): PrayerAlerts {
  const base: PrayerAlerts = { on: { ...OFF }, before: 0, sound: 'adhan', duas: false, salah: false, hadith: true };
  try {
    const v = JSON.parse(localStorage.getItem('prayerAlerts') ?? 'null');
    if (!v || typeof v !== 'object') return base;
    const on = { ...OFF };
    for (const p of ALERT_PRAYERS) on[p] = v.on?.[p] === true;
    return {
      on,
      before: (BEFORE as readonly number[]).includes(v.before) ? v.before : 0,
      sound: (SOUNDS as readonly string[]).includes(v.sound) ? v.sound : 'adhan',
      duas: v.duas === true,
      salah: v.salah === true,
      hadith: v.hadith !== false,
    };
  } catch {
    return base;
  }
}
export const anyAlert = (a = prayerAlerts()) => a.duas || a.salah || ALERT_PRAYERS.some((p) => a.on[p]);

/** Saves the settings and schedules them; false when notifications are not allowed. */
export async function setPrayerAlerts(a: PrayerAlerts): Promise<boolean> {
  try { localStorage.setItem('prayerAlerts', JSON.stringify(a)); } catch { /* ignore */ }
  window.dispatchEvent(new Event('prayer-alerts-changed'));
  if (a.duas || a.salah) watchDuaBanners();
  return schedulePrayerAlerts(true);
}

type LN = typeof import('@capacitor/local-notifications').LocalNotifications;
let channels: Promise<void> | null = null;
const makeChannels = (ln: LN) => (channels ??= (async () => {
  const name = t('pa.title');
  await ln.createChannel({ id: 'prayer_adhan', name: `${name} · ${t('pa.s.adhan')}`, importance: 4, sound: 'prayer_adhan.ogg', vibration: true, visibility: 1 });
  await ln.createChannel({ id: 'prayer_adhanFull', name: `${name} · ${t('pa.s.adhanFull')}`, importance: 4, sound: 'prayer_adhan_full.ogg', vibration: true, visibility: 1 });
  await ln.createChannel({ id: 'prayer_chime', name: `${name} · ${t('pa.s.chime')}`, importance: 4, sound: 'prayer_chime.wav', vibration: true, visibility: 1 });
  await ln.createChannel({ id: 'prayer_default', name: `${name} · ${t('pa.s.default')}`, importance: 4, vibration: true, visibility: 1 });
  await ln.createChannel({ id: 'prayer_duas', name: akt('du.notes'), importance: 2, vibration: false, visibility: 1 });
  await ln.createChannel({ id: 'prayer_quiet', name: `${name} · ${t('pa.s.quiet')}`, importance: 2, vibration: false, visibility: 1 });
})().catch(() => { channels = null; }));

let sample: HTMLAudioElement | null = null;
/** Plays the reminder sound once in the app, so the choice can be heard (the chime has no web copy). */
export function previewSound(s: AlertSound) {
  sample?.pause();
  sample = null;
  if (s !== 'adhan' && s !== 'adhanFull') return;
  sample = new Audio(s === 'adhan' ? 'sounds/prayer-adhan.ogg' : 'sounds/prayer-adhan-full.ogg');
  void sample.play().catch(() => {});
}

/** Whether Android lets reminders ring on the minute (else they can be a few minutes late). */
export async function exactAllowed(): Promise<boolean> {
  if (!isNative()) return true;
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    return (await LocalNotifications.checkExactNotificationSetting()).exact_alarm === 'granted';
  } catch {
    return true;
  }
}
/** Opens Android's "Alarms & reminders" setting for the app. */
export async function askExact(): Promise<boolean> {
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    return (await LocalNotifications.changeExactNotificationSetting()).exact_alarm === 'granted';
  } catch {
    return false;
  }
}

let running: Promise<boolean> | null = null;
let again = false;
/** Cancels and schedules the next 10 days. `ask`: the user just acted, so a permission may be asked. */
export function schedulePrayerAlerts(ask = false): Promise<boolean> {
  if (!isNative()) return Promise.resolve(true);
  if (running) { again = true; return running; }
  running = (async () => {
    try {
      return await scheduleNow(ask);
    } catch {
      return false;
    } finally {
      running = null;
      if (again) { again = false; void schedulePrayerAlerts(); }
    }
  })();
  return running;
}

async function scheduleNow(ask: boolean): Promise<boolean> {
  const { LocalNotifications } = await import('@capacitor/local-notifications');
  await LocalNotifications.cancel({ notifications: [...IDS, ...DUA_IDS, ...SALAH_IDS].map((id) => ({ id })) });
  const a = prayerAlerts();
  const ps = prayerSettings();
  if (!anyAlert(a) || ps.lat === null) return true;
  let p = await LocalNotifications.checkPermissions();
  if (p.display !== 'granted' && ask) p = await LocalNotifications.requestPermissions();
  if (p.display !== 'granted') return false;
  await makeChannels(LocalNotifications);
  // Exact only when Android already allows it: scheduling an exact alarm without the permission
  // would open the system setting by itself, every time the app opens.
  const exact = await exactAllowed();
  const fmt = new Intl.DateTimeFormat(locale(), { hour: 'numeric', minute: '2-digit' });
  const hd = a.hadith && ALERT_PRAYERS.some((p) => a.on[p]) ? await import('../data/hadith') : null;
  let hList = hd ? await hd.noteHadiths(await hd.hadithLang()) : [];
  if (hd && !hList.length) hList = await hd.noteHadiths('en'); // the language's list not downloaded yet (offline)
  const now = Date.now();
  const list = [];
  const d0 = new Date();
  // iPhone: iOS keeps only the 64 soonest notifications of an app, so prayers are set 3 days ahead there (set again
  // whenever the app opens) and the morning ayah, dhikr and Ramadan notes keep their places.
  const days = isIOS() ? 3 : DAYS;
  for (let day = 0; day < days; day++) {
    const date = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + day);
    const times = await prayerDay(date, ps);
    if (!times) break;
    for (const [k, name] of ALERT_PRAYERS.entries()) {
      const pTime = times[PRAYERS.indexOf(name)].getTime() + DUA_AFTER * 60_000;
      if (a.duas && pTime > now + 5_000) {
        list.push({
          id: DUA_BASE + day * ALERT_PRAYERS.length + k,
          title: akt('du.noteTitle', { name: akt(`du.p.${name}` as AdhkarKey) }),
          body: akt('du.noteBody'),
          smallIcon: 'ic_stat_crescent',
          channelId: 'prayer_duas',
          schedule: { at: new Date(pTime), allowWhileIdle: true },
          extra: { hash: '#/me/prayer', du: name },
        });
      }
      const sTime = times[PRAYERS.indexOf(name)].getTime() + SALAH_AFTER[name] * 60_000;
      if (a.salah && sTime > now + 5_000) {
        list.push({
          id: SALAH_BASE + day * ALERT_PRAYERS.length + k,
          title: akt('du.salahTitle', { name: akt(`du.p.${name}` as AdhkarKey) }),
          body: akt('du.salahBody'),
          smallIcon: 'ic_stat_crescent',
          channelId: 'prayer_duas',
          schedule: { at: new Date(sTime), allowWhileIdle: true },
          extra: { hash: '#/me/prayer', dus: name },
        });
      }
      if (!a.on[name]) continue;
      const time = times[PRAYERS.indexOf(name)];
      const at = time.getTime() - a.before * 60_000;
      if (at < now + 5_000) continue;
      const pn = t(`pr.${name}` as Key);
      const title = a.before ? t('pa.soon', { name: pn, n: a.before }) : t('pa.now', { name: pn });
      const hh = hd ? hd.hadithFor(hList, date, k) : null;
      list.push({
        id: BASE + day * ALERT_PRAYERS.length + k,
        ...(hh ? {
          // The hadith whole, never cut (the list holds only those that fit); Android shows it all when the note is opened.
          title: `${title} · ${fmt.format(time)}`,
          body: isIOS() ? `${hh[1]}\n— ${hh[2]}` : hh[1],
          largeBody: `${hh[1]}\n— ${hh[2]}`,
        } : { title, body: t('pa.body', { name: pn, time: fmt.format(time) }) }),
        smallIcon: 'ic_stat_crescent',
        channelId: `prayer_${a.sound}`,
        // iPhone has no channels: the sound goes with each notification (ios/App/App/*.caf, ≤ 30 s, so the whole
        // adhan becomes its opening there; 'quiet' = no sound).
        ...(isIOS() ? iosSound(a.sound) : {}),
        schedule: { at: new Date(at), allowWhileIdle: true },
        isExactNotification: exact,
        extra: { hash: hh ? `#/hadith/${hh[0]}` : '#/me/prayer' },
      });
    }
  }
  if (list.length) await LocalNotifications.schedule({ notifications: list });
  return true;
}

function iosSound(s: AlertSound): { sound?: string } {
  if (s === 'adhan' || s === 'adhanFull') return { sound: 'prayer_adhan.caf' };
  if (s === 'chime') return { sound: 'prayer_chime.caf' };
  // a name iOS does not find plays the phone's own notification sound; none at all = quiet
  return s === 'default' ? { sound: 'default' } : {};
}

/** Travel: a fresh location (rounded as always) when the phone already allows it, at most every 6 h. */
async function relocate() {
  const ps = prayerSettings();
  if (ps.lat === null || !(anyAlert() || ps.lockScreen)) return;
  let last = 0;
  try { last = Number(localStorage.getItem('prayerLocAt') ?? 0); } catch { /* ignore */ }
  if (Date.now() - last < 6 * 3600_000) return;
  const r = await (await import('../data/location')).getLocation(false);
  if (!r.ok) return;
  try { localStorage.setItem('prayerLocAt', String(Date.now())); } catch { /* ignore */ }
  const cur = prayerSettings();
  if (cur.lat !== r.lat || cur.lng !== r.lng) setPrayerSettings({ ...cur, lat: r.lat, lng: r.lng });
}

/** Android app start: keep the reminders scheduled ahead, and follow location and settings changes. */
export function initPrayerAlerts() {
  if (!isNative()) return;
  let lastRun = 0;
  const refresh = () => {
    if (Date.now() - lastRun < 3600_000) return;
    lastRun = Date.now();
    void relocate();
    if (anyAlert()) void schedulePrayerAlerts();
  };
  refresh();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  // A du'a note tapped: the prayer screen opens, then the session for that prayer (src/ui/notifTap.ts).
  let timer = 0;
  window.addEventListener('prayer-changed', () => {
    clearTimeout(timer);
    timer = window.setTimeout(() => { if (anyAlert()) void schedulePrayerAlerts(); }, 800);
  });
}

/** In the app (web and Android): when a du'a moment comes while the app is open — a few minutes after
 *  an adhan, or after the salah — a soft banner at the top opens its session. Once per moment a day,
 *  never over the studio, the Kids space or a sheet, and not when that session is already said. */
let watching = false;
export function watchDuaBanners() {
  if (watching) return;
  watching = true;
  let timer = 0;
  const plan = async () => {
    clearTimeout(timer);
    const a = prayerAlerts();
    const ps = prayerSettings();
    if (!(a.duas || a.salah) || ps.lat === null) return;
    const times = await prayerDay(new Date(), ps);
    if (!times) return;
    const now = Date.now();
    const evs: { at: number; p: AlertPrayer; m: 'adhan' | 'salah' }[] = [];
    for (const p of ALERT_PRAYERS) {
      const t0 = times[PRAYERS.indexOf(p)].getTime();
      if (a.duas) evs.push({ at: t0 + DUA_AFTER * 60_000, p, m: 'adhan' });
      if (a.salah) evs.push({ at: t0 + SALAH_AFTER[p] * 60_000, p, m: 'salah' });
    }
    const due = evs.filter((e) => e.at <= now && now - e.at < 12 * 60_000).sort((x, y) => y.at - x.at)[0];
    if (due) void show(due.p, due.m);
    const next = evs.filter((e) => e.at > now).sort((x, y) => x.at - y.at)[0];
    if (next) timer = window.setTimeout(() => void plan(), Math.min(next.at - now + 800, 6 * 3600_000));
  };
  const show = async (p: AlertPrayer, m: 'adhan' | 'salah') => {
    if (document.hidden || /^#\/(reel|kids)(\/|$)/.test(location.hash) || document.querySelector('dialog[open], .cel')) return;
    const d = new Date();
    const key = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}:${m}:${p}`;
    let seen: string[] = [];
    try { seen = JSON.parse(sessionStorage.getItem('duaBanner') ?? '[]'); } catch { /* ignore */ }
    if (seen.includes(key)) return;
    const { momentKey } = await import('../data/duas');
    if (m === 'salah' && (todayRec().dm ?? []).includes(momentKey('salah', p))) return;
    try { sessionStorage.setItem('duaBanner', JSON.stringify([...seen, key].slice(-12))); } catch { /* ignore */ }
    const name = akt(`du.p.${p}` as AdhkarKey);
    const { banner } = await import('./nudges');
    banner(m === 'adhan' ? akt('du.noteTitle', { name }) : akt('du.salahTitle', { name }), akt(m === 'adhan' ? 'du.noteBody' : 'du.salahBody'));
    // This banner opens the session itself instead of going to Me.
    const el = document.querySelector<HTMLElement>('.nudge');
    el?.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      el.remove();
      void import('./adhkar').then((x) => x.openDuas(m, p));
    }, { capture: true });
  };
  void plan();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) void plan(); });
  window.addEventListener('prayer-alerts-changed', () => void plan());
  window.addEventListener('prayer-changed', () => void plan());
}

/** Turns on both du'a notes (the "ask once" card on Me); false when the phone said no. */
export async function turnOnDuaNotes(): Promise<boolean> {
  const ok = await setPrayerAlerts({ ...prayerAlerts(), duas: true, salah: true });
  watchDuaBanners();
  return ok;
}
