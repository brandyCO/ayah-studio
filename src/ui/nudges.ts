// Goal notes: a small word when a goal is done, every goal is done, the week's freeze kept the
// flame, or (Android) the flame is still unlit in the evening. In the app they are a soft banner at
// the top (tap → Me, where the Claim waits); with the app in the background (listening, the screen
// off) a local notification instead. All local, nothing sent anywhere.
// Calm by design: at most two notifications a day from here, none in quiet hours (22:00–06:00), never
// during the studio or the Kids space, and each kind can be turned off (Me → Settings → Goal notes).
// The evening reminder is the user's own time, so quiet hours do not hold it back.
import { todayGoals } from '../data/goals';
import { streak, todayRec } from '../data/journey';
import { dayKey } from '../data/readLog';
import { noteCancelled, noteScheduled, pickMessages } from '../data/reminderBank';
import { smartReminder } from '../data/usualTime';
import { t } from '../i18n';
import '../i18n/late'; // the English strings outside the first page
import { isNative, kitOn } from '../native';
import { h, haptic } from './dom';
import { goalLabel } from './goalName';
import { scheduleInexact } from '../inexactNotes';

export interface NudgeSettings {
  /** A goal done. */ goal: boolean;
  /** Every goal done. */ all: boolean;
  /** The flame still unlit at `riskAt` (Android). */ risk: boolean;
  riskAt: string;
  /** The weekly freeze kept the flame. */ freeze: boolean;
}
export const RISK_TIMES = ['auto', '18:00', '19:00', '20:00', '21:00', '22:00'] as const;
const DEFAULTS: NudgeSettings = { goal: true, all: true, risk: true, riskAt: 'auto', freeze: true };
const CAP = 2;
// (3400–3406: 3100–3149 are the prayer reminders, which cancel their own range.)
const RISK_IDS = Array.from({ length: 7 }, (_, i) => 3400 + i);
const NOW_ID = 3200;

const read = <T,>(k: string, d: T): T => {
  try { const v = JSON.parse(localStorage.getItem(k) ?? 'null'); return v ?? d; } catch { return d; }
};
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } };

export function nudgeSettings(): NudgeSettings {
  const v = read<Partial<NudgeSettings>>('nudges', {});
  const out = { ...DEFAULTS };
  for (const k of ['goal', 'all', 'risk', 'freeze'] as const) if (typeof v[k] === 'boolean') out[k] = v[k]!;
  if ((RISK_TIMES as readonly string[]).includes(v.riskAt as string)) out.riskAt = v.riskAt!;
  return out;
}
export function setNudgeSettings(s: NudgeSettings) {
  write('nudges', s);
  void scheduleRisk();
}

// --- what was already said today (so nothing is said twice) ---
interface Said { day: string; ids: string[]; sent: number }
const said = (): Said => {
  const v = read<Said | null>('nudgeSaid', null);
  return v && v.day === dayKey() ? v : { day: dayKey(), ids: [], sent: 0 };
};

const quiet = (d = new Date()) => d.getHours() >= 22 || d.getHours() < 6;
const busyScreen = () => /^#\/(reel|kids|me|class|cj)(\/|$)/.test(location.hash)
  || !!document.querySelector('dialog[open], .cel');

/** Called after every rewards check: says what became true since the last look. */
export function checkNudges() {
  const s = nudgeSettings();
  const st = said();
  const list = todayGoals();
  const met = list.filter((g) => g.done >= g.target);
  const fresh = met.filter((g) => !st.ids.includes(g.id));
  const allNow = list.length > 1 && met.length === list.length && !st.ids.includes('all');
  let msg: { title: string; body: string } | null = null;
  if (allNow && s.all) msg = { title: t('nudge.allTitle'), body: t('nudge.allBody') };
  else if (fresh.length && s.goal) {
    const n = streak().days;
    msg = {
      title: t('nudge.goalTitle', { goal: goalLabel(fresh[0]) }),
      body: n > 1 ? t('nudge.goalBodyN', { n }) : t('nudge.goalBody'),
    };
  }
  // Freeze: the week's freeze covered yesterday (or the day before) — said once, in the app.
  const fz = streak().freeze.day;
  const fzMsg = fz && s.freeze && !read<string[]>('nudgeFreeze', []).includes(fz) && fz >= dayKey(new Date(Date.now() - 3 * 86_400_000))
    ? { title: t('nudge.freezeTitle', { n: streak().days }), body: t('nudge.freezeBody') } : null;

  // First run of this version: what was already met before it is not news.
  const first = !localStorage.getItem('nudgeSaid');
  if (!fresh.length && !allNow && !fzMsg && !first) return;
  st.ids.push(...fresh.map((g) => g.id), ...(allNow ? ['all'] : []));
  if (fzMsg) write('nudgeFreeze', [...read<string[]>('nudgeFreeze', []), fz].slice(-8));
  if (first) { write('nudgeSaid', st); return; }
  // Fewer, bigger moments: one goal met is a quiet tick on the Me tab, never a banner or a notification;
  // the note is kept for every goal met and for the freeze.
  if (msg && !allNow) { if (!document.hidden) tabTick(); msg = null; }
  const say = msg ?? fzMsg;
  if (!say) { write('nudgeSaid', st); return; }
  if (document.hidden) {
    if (isNative() && st.sent < CAP && !quiet() && say !== fzMsg) {
      st.sent++;
      void notifyNow(say.title, say.body);
    }
  } else if (!busyScreen()) {
    banner(say.title, say.body);
  }
  write('nudgeSaid', st);
}

async function notifyNow(title: string, body: string) {
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    if ((await LocalNotifications.checkPermissions()).display !== 'granted') return;
    await scheduleInexact(LocalNotifications, { notifications: [{
      id: NOW_ID, title, body, smallIcon: 'ic_stat_crescent',
      schedule: { at: new Date(Date.now() + 400), allowWhileIdle: true },
      extra: { hash: '#/me/goals', focus: 'claim' },
    }] });
  } catch { /* an older build or notifications off */ }
}

/** A goal met: the Goals tab gives a small check and a soft tap, nothing more. */
function tabTick() {
  const me = [...document.querySelectorAll<HTMLElement>('.tab-btn.goals')].find((b) => b.getClientRects().length);
  if (!me || busyScreen()) return;
  me.classList.remove('ticked');
  void me.offsetWidth;
  me.classList.add('ticked');
  haptic(6);
  setTimeout(() => me.classList.remove('ticked'), 1600);
}

/** The in-app note: slides down from the top, stays ~4 s, tap → Me. Never over a dialog. */
export function banner(title: string, body: string) {
  if (document.documentElement.classList.contains('calm')) return; // night calm: it waits on Me until morning
  document.querySelector('.nudge')?.remove();
  const el = h('a', { class: 'nudge', href: '#/me/goals', role: 'status', onclick: () => { focusClaim(); el.remove(); } },
    h('span', { class: 'nudge-spark', 'aria-hidden': 'true' }),
    h('span', { class: 'nudge-txt' }, h('b', {}, title), h('span', {}, body)),
    h('span', { class: 'nudge-go' }, t('nudge.open')));
  document.body.append(el);
  haptic(12);
  requestAnimationFrame(() => el.classList.add('show'));
  const hide = () => { el.classList.remove('show'); window.removeEventListener('hashchange', hide); setTimeout(() => el.remove(), 400); };
  window.addEventListener('hashchange', hide);
  let tm = window.setTimeout(hide, 4200);
  el.addEventListener('pointerenter', () => clearTimeout(tm));
  el.addEventListener('pointerleave', () => { tm = window.setTimeout(hide, 1800); });
}

// --- the evening reminder (Android): one a day for the next 7 days at the chosen time, today's
// skipped once the flame is lit. Rescheduled whenever the journey changes or the app comes back, so
// a day the user lights the flame never gets it, and a week without opening the app ends them.
let riskTimer = 0;
export function scheduleRiskSoon() {
  clearTimeout(riskTimer);
  riskTimer = window.setTimeout(() => void scheduleRisk(), 1500);
}
export async function scheduleRisk() {
  if (!isNative()) return;
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    await LocalNotifications.cancel({ notifications: RISK_IDS.map((id) => ({ id })) });
    const s = nudgeSettings();
    const k = streak();
    if (!s.risk || (k.best < 1 && k.days < 1)) return noteCancelled('s');
    if ((await LocalNotifications.checkPermissions()).display !== 'granted') return noteCancelled('s');
    const smart = s.riskAt === 'auto' ? smartReminder() : null;
    const [hh, mm] = smart ? [smart.h, smart.m] : s.riskAt.split(':').map(Number);
    const now = new Date();
    const lit = !!todayRec().f;
    const slots: { i: number; at: Date }[] = [];
    for (let i = 0; i < 7; i++) {
      const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, hh, mm);
      if (i === 0 && (lit || at.getTime() < now.getTime() + 60_000)) continue;
      slots.push({ i, at });
    }
    // Each evening its own line from the bank (src/data/reminderBank.ts); the bank's first line keeps the day count.
    const msgs = pickMessages('s', slots.map((x) => x.at.getTime()));
    const list = slots.map(({ i, at }, n) => {
      const m = msgs[n];
      const days = i === 0 ? k.days : i === 1 && lit ? k.days : 0;
      const first = m.id === 's0';
      return {
        id: RISK_IDS[i], smallIcon: 'ic_stat_crescent',
        title: first && days > 1 ? t('nudge.riskTitleN', { n: days }) : t(m.t as never),
        body: first && smart?.learned ? t('nudge.riskBodyUsual') : t(m.b as never),
        schedule: { at, allowWhileIdle: true },
        extra: { hash: '#/me/streak', rb: m.id },
      };
    });
    noteScheduled('s', list.map((x, n) => ({ id: msgs[n].id, at: x.schedule.at.getTime() })));
    if (list.length) await scheduleInexact(LocalNotifications, { notifications: list });
  } catch { /* an older build */ }
}

/** App start (Android): keep the evening reminder in step. */
/** Me opens with the waiting Claim in view (read once by Me). */
const focusClaim = () => { try { sessionStorage.setItem('meFocus', 'claim'); } catch { /* private window */ } };

export function initNudges() {
  if (!isNative()) return;
  // A goal note tapped in the notification shade opens the goals screen on the Claim (src/ui/notifTap.ts).
  void scheduleRisk();
  window.addEventListener('journey-changed', scheduleRiskSoon);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) scheduleRiskSoon(); });
}

let asking = false;
/** After a good moment, the first lesson finished or the first flame lit (design guidelines 2026-12-22: the phone's
 *  notification ask comes in context, with its reason, never during the onboarding or as the app opens): once nothing
 *  moves and nothing is open, asks once whether reminders may come as notifications. */
export function afterGoodMoment() {
  if (!isNative() || asking || read<boolean>('nudgeAsked', false)) return;
  asking = true;
  void import('../quiet').then((q) => q.whenStill(1800, 120_000)).then((ok) => { asking = false; if (ok) void maybeAskNudges(); }).catch(() => { asking = false; });
}

/** Asks once whether goal notes and the evening reminder may come as notifications. */
export async function maybeAskNudges() {
  if (!isNative() || read<boolean>('nudgeAsked', false)) return;
  const { LocalNotifications } = await import('@capacitor/local-notifications');
  const now = (await LocalNotifications.checkPermissions()).display;
  if (now === 'granted') { write('nudgeAsked', true); return void scheduleRisk(); }
  if (now === 'denied') return void write('nudgeAsked', true);
  write('nudgeAsked', true);
  const allow = async () => {
    const p = await LocalNotifications.requestPermissions();
    if (p.display === 'granted') void scheduleRisk();
  };
  if (kitOn()) return void import('../native/screens/dialogs').then((m) => m.openNotesAskNative({ yes: () => void allow() }));
  const d = h('dialog', { class: 'sheet nudge-ask' },
    h('div', { class: 'nudge-ask-art', 'aria-hidden': 'true' }),
    h('h2', {}, t('nudge.askTitle')),
    h('p', { class: 'muted' }, t('nudge.askBody')),
    h('div', { class: 'nudge-ask-row' },
      h('button', { class: 'chip', onclick: () => d.close() }, t('nudge.notNow')),
      h('button', { class: 'primary brand-btn', onclick: () => { d.close(); void allow(); } }, t('nudge.yes')))) as HTMLDialogElement;
  d.addEventListener('close', () => d.remove());
  document.body.append(d);
  d.showModal();
}
