// Monaya Class with the app closed (docs/class.md, "Notices"). The app has no push yet: on Android the phone asks our server
// every two hours by day which kinds of news there are (ClassCheckPlugin.java), with a key that opens nothing else, and says
// it in the words handed over here. Real push, when the app has it, takes this file's and the plugin's place; the kinds and
// the words stay. Everywhere else the class is asked when the app is opened, and only "due tomorrow" comes by itself.
import { registerPlugin } from '@capacitor/core';
import { account } from '../cloud/auth';
import { SUPABASE_KEY, SUPABASE_URL } from '../cloud/config';
import { supabase } from '../cloud/supabase';
import { notifPrefs } from '../data/notifs';
import { cl } from '../i18n/classroom';
import { hasPlugin, kitOn } from '../native';
import { classAsked, classKept, openClasses } from './cls';

interface Words { channel: string; portion?: [string, string]; answer?: [string, string]; both?: [string, string]; rec?: [string, string] }
const Phone = registerPlugin<{
  get(): Promise<{ key: string; who: string }>;
  set(o: { key: string; who: string; url: string; api: string; texts: Words; quiet: [number, number]; now: number }): Promise<void>;
  seen(o: { now: number }): Promise<void>;
  off(): Promise<void>;
}>('ClassCheck');
const has = () => hasPlugin('ClassCheck');
/** What can come on this phone: everything (Android), or only the day before a portion is due. */
export const noticesAll = has;

// ---------------------------------------------------------------- the switch (this phone's own choice, on by default)

const OFF = 'clsNotices';
const wanted = () => { try { return localStorage.getItem(OFF) !== 'off'; } catch { return true; } };
async function allowed(ask = false): Promise<boolean> {
  const { LocalNotifications } = await import('@capacitor/local-notifications');
  let p = await LocalNotifications.checkPermissions();
  if (p.display !== 'granted' && ask) p = await LocalNotifications.requestPermissions();
  return p.display === 'granted';
}
/** Whether class notices come on this phone: left on, and allowed by the phone. */
export async function noticesOn(): Promise<boolean> { return kitOn() && wanted() && (await allowed().catch(() => false)); }
/** Worth offering: the phone was never asked for leave (or said "not now" once), and the user never switched them off. */
export async function noticesOffer(): Promise<boolean> {
  if (!kitOn() || !wanted()) return false;
  try { return /^prompt/.test((await (await import('@capacitor/local-notifications')).LocalNotifications.checkPermissions()).display); } catch { return false; }
}
/** Switched by the user. On asks the phone for leave; the answer is what it really is now. */
export async function setNotices(on: boolean): Promise<boolean> {
  try { if (on) localStorage.removeItem(OFF); else localStorage.setItem(OFF, 'off'); } catch { /* private window */ }
  const is = on && (await allowed(true).catch(() => false));
  dispatchEvent(new Event('class-notices'));
  return is;
}

// ---------------------------------------------------------------- the phone's own check

function words(): Words {
  const st = classKept(), teacher = st?.study?.teacher, two = (a: 'portion' | 'answer' | 'both' | 'rec'): [string, string] => [cl(`cl.nt.${a}`, { teacher: teacher ?? '' }), cl(`cl.nt.${a}Sub`)];
  return { channel: cl('cl.title'), ...(teacher ? { portion: two('portion'), answer: two('answer'), both: two('both') } : {}), ...(openClasses().length ? { rec: two('rec') } : {}) };
}

let sig = '', busy = false, again = false;
/** Keeps the phone's check in step with who is signed in, their class, the switch and the language. */
export async function syncNotices(): Promise<void> {
  if (!has()) return;
  if (busy) { again = true; return; }
  busy = true;
  try {
    const who = account()?.id ?? '', st = classKept();
    if (who && st === undefined) return; // not asked yet: nothing is known to change
    const on = !!who && (!!st?.study || !!openClasses().length) && (await noticesOn());
    const quiet = notifPrefs().quiet, texts = on ? words() : null, want = JSON.stringify([who, on, texts, quiet]);
    if (want === sig) return;
    const had = await Phone.get();
    if (!on) {
      if (had.key) { await Phone.off(); void supabase().then((sb) => sb.rpc('class_notice_off', { p_key: had.key })).then(() => {}, () => {}); }
      sig = want;
      return;
    }
    let key = had.who === who ? had.key : '';
    if (!key) {
      const { data, error } = await (await supabase()).rpc('class_notice_key', had.key ? { p_old: had.key } : {});
      if (error || typeof data !== 'string') return; // the next look at the class tries again
      key = data;
    }
    // Never a night of it, whatever the notification settings say.
    await Phone.set({ key, who, url: `${SUPABASE_URL}/rest/v1/rpc/class_notice`, api: SUPABASE_KEY, texts: texts!, quiet: quiet[0] === quiet[1] ? [22, 7] : quiet, now: classAsked() || Date.now() });
    sig = want;
  } catch { /* no connection, or an older build: the next look at the class tries again */ } finally {
    busy = false;
    if (again) { again = false; void syncNotices(); }
  }
}

/** The class was just asked by the app itself, on screen: what waits is in the bell and on the page, not a notice. */
export function noticesSeen() {
  if (has() && !document.hidden) void Phone.seen({ now: classAsked() }).catch(() => {});
}
