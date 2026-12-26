// The Fajr chest on screen (data/fajrChest.ts has the rules). Found after Isha: a sheet with the locked chest, when it
// opens and until when, "Remind me at Fajr" / "Don't remind me" (Duolingo's "REMIND ME LATER / DON'T REMIND ME"). After
// Fajr: the first quiet moment the app is open shows it ready, "Open it" plays the chest moment with its Light.
import { t, locale } from '../i18n';
import '../i18n/late';
import { kitOn, isNative } from '../native';
import { h, haptic } from './dom';
import { fajrChest, fajrState, findFajrChest, openFajrChest, setFajrRemind, type FajrChest } from '../data/fajrChest';

const NOTE = 3661;
// In the reader's own wording (Arabic ص / م), Western digits, isolated (FSI … PDI) so a time never jumbles inside an RTL line.
const time = (ms: number) => `\u2068${new Date(ms).toLocaleTimeString(locale(), { hour: 'numeric', minute: '2-digit' })}\u2069`;
const SHOWN = 'fajrShown'; // the night whose open chest was offered this morning (device-only)

let busy = false;
export function initFajrChest() {
  window.addEventListener('night-deed', () => { void findFajrChest().then((c) => { if (c) void foundLater(c); }); });
  const look = () => { if (!document.hidden) void readyLater(); };
  document.addEventListener('visibilitychange', look);
  look();
}

async function still(ms: number) {
  const q = await import('../quiet');
  return q.whenStill(ms, 120_000);
}

async function foundLater(c: FajrChest) {
  if (busy) return; busy = true;
  try { if (await still(1500)) found(c); } finally { busy = false; }
}

function found(c: FajrChest) {
  const words = {
    title: t('fc.foundTitle'), body: t('fc.foundBody', { fajr: time(c.opens), dhuhr: time(c.until) }),
    yes: isNative() ? t('fc.remind') : t('fc.ok'), no: isNative() ? t('fc.noRemind') : t('fc.later'),
  };
  const yes = () => { if (isNative()) void remind(c); };
  const no = () => setFajrRemind(false);
  show('locked', c, words, yes, no);
}

async function remind(c: FajrChest) {
  setFajrRemind(true);
  const { LocalNotifications } = await import('@capacitor/local-notifications');
  let ok = (await LocalNotifications.checkPermissions()).display === 'granted';
  if (!ok) {
    // This sheet was our ask (its reason: the chest); the phone's own prompt follows the yes (data/notesAsk.ts).
    const n = await import('../data/notesAsk');
    if (n.askState().yes) return;
    n.noteAsked();
    ok = await (await import('./nudges')).requestNotes();
  }
  if (!ok) return;
  const { scheduleInexact } = await import('../inexactNotes');
  await LocalNotifications.cancel({ notifications: [{ id: NOTE }] }).catch(() => {});
  await scheduleInexact(LocalNotifications, { notifications: [{ id: NOTE, title: t('fc.noteTitle'), body: t('fc.noteBody', { dhuhr: time(c.until) }),
    schedule: { at: new Date(c.opens + 60_000), allowWhileIdle: true }, extra: { hash: '#/goals' }, smallIcon: 'ic_stat_crescent' }] }).catch(() => {});
}

async function readyLater() {
  const c = fajrChest();
  if (!c || fajrState(c) !== 'ready' || busy) return;
  try { if (localStorage.getItem(SHOWN) === c.night) return; } catch { /* private */ }
  busy = true;
  try {
    if (!(await still(2500)) || fajrState(c) !== 'ready') return;
    try { localStorage.setItem(SHOWN, c.night); } catch { /* private */ }
    show('ready', c, { title: t('fc.readyTitle'), body: t('fc.readyBody', { dhuhr: time(c.until) }), yes: t('fc.open'), no: t('fc.later') }, () => void open(c), () => {});
  } finally { busy = false; }
}

async function open(c: FajrChest) {
  if (fajrState(c) !== 'ready') return;
  haptic(10);
  try {
    const { celebrate } = await import('./celebrate');
    await celebrate({ kind: 'chest', title: t('fc.chestTitle'), sub: t('fc.chestSub') }, null, c.light);
  } finally {
    openFajrChest(c);
    void import('@capacitor/local-notifications').then((m) => m.LocalNotifications.cancel({ notifications: [{ id: NOTE }] })).catch(() => {});
  }
}

type Words = { title: string; body: string; yes: string; no: string };
function show(state: 'locked' | 'ready', c: FajrChest, w: Words, yes: () => void, no: () => void) {
  if (kitOn()) return void import('../native/screens/dialogs').then((m) => m.openFajrChestNative({ state, light: c.light, ...w, onYes: yes, onNo: no }));
  void import('./chest').then(({ chest }) => {
    let answered = false;
    const d = h('dialog', { class: 'sheet nudge-ask fajr-chest' },
      h('div', { class: 'fc-art', 'aria-hidden': 'true', style: 'display:grid;place-items:center;margin:4px auto 8px' }, chest(c.light, state, '')),
      h('h2', {}, w.title),
      h('p', { class: 'muted' }, w.body),
      h('p', { class: 'fc-light', style: 'text-align:center;font-weight:900;color:var(--accent)' }, `+${c.light} ✦`),
      h('div', { class: 'nudge-ask-row' },
        h('button', { class: 'primary', onclick: () => { answered = true; d.close(); yes(); } }, w.yes),
        h('button', { class: 'chip', onclick: () => { answered = true; d.close(); no(); } }, w.no))) as HTMLDialogElement;
    d.addEventListener('close', () => { if (!answered) no(); d.remove(); });
    document.body.append(d);
    d.showModal();
  });
}
