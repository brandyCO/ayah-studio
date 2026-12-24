// What Monaya Class tells the user outside its own screens (docs/class.md): a mark the server refused, the bell's entries
// (data/notifs.ts) for a student and a teacher, and the phone's own note the day before a portion is due. All worked out on
// the phone from what cls.ts keeps. With the app closed: clsCheck.ts. Loaded once at start, behind the class's switch.
import { account } from '../cloud/auth';
import { collectNotifs, moreNotifs, type Put } from '../data/notifs';
import { cl, type ClassKey } from '../i18n/classroom';
import { loadMeta } from '../data/quran';
import { surahName } from '../i18n';
import { isNative } from '../native';
import { scheduleInexact } from '../inexactNotes';
import { toast } from '../ui/dom';
import type { Op } from '../data/classPlan';
import { classKept, openClasses, person, roster, watchClass } from './cls';
import { noticesOn, noticesSeen, syncNotices } from './clsCheck';

/** Older than this is not news any more (a new phone's first look at the class). */
const NEWS = 7 * 864e5;

function entries(put: Put) {
  const st = classKept();
  if (!st || !account()) return;
  const since = new Date(Date.now() - NEWS).toISOString(), iso = (s: string) => new Date(s).toISOString();
  const ref = (x: { a: number; b: number }) => (x.b > x.a ? `${x.a}–${x.b}` : String(x.a));
  const g = 'friend' as const, me = st.study;
  if (me) {
    const name = me.teacher;
    for (const h of me.heard) if (!h.seen && iso(h.at) > since) put({ k: `clh:${h.id}`, g, ty: 'clsHeard', at: iso(h.at), d: { name, n: h.s, id: ref(h), kind: h.good ? 'good' : 'again', ...(h.line === null ? {} : { place: h.line }) } });
    for (const c of me.cheers) if (!c.seen && iso(c.at) > since) put({ k: `clc:${c.id}`, g, ty: 'clsCheer', at: iso(c.at), d: { name, n: c.line } });
    for (const p of me.portions) if (iso(p.at) > since) put({ k: `clp:${p.id}:${p.s}:${ref(p)}`, g, ty: 'clsPortion', at: iso(p.at), d: { name, n: p.s, id: ref(p) } });
  }
  for (const c of openClasses()) for (const p of roster(c.id)?.people ?? []) {
    const d = { name: p.name, kind: p.who };
    if (p.joined && p.at && iso(p.at) > since) put({ k: `clj:${p.who}`, g, ty: 'clsJoin', at: iso(p.at), d });
    for (const x of p.portions) if (x.ready) put({ k: `clr:${x.id}`, g, ty: 'clsReady', d: { ...d, n: x.s, id: ref(x) } });
    for (const r of p.recs) if (r.new && iso(r.at) > since) put({ k: `clv:${r.id}`, g, ty: 'clsRec', at: iso(r.at), d: { ...d, n: r.s, id: ref(r) } });
  }
}

const IDS = [3710, 3711];
/** The day before a portion is due, late in the afternoon: said once, not when the student is ready already. */
async function scheduleDue() {
  if (!isNative()) return;
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    await LocalNotifications.cancel({ notifications: IDS.map((id) => ({ id })) });
    const st = classKept()?.study;
    if (!st || !account() || !(await noticesOn())) return;
    const meta = await loadMeta();
    const notifications = st.portions.filter((p) => p.due && !p.ready).slice(0, 2).map((p, i) => {
      const at = new Date(`${p.due}T17:00:00`);
      at.setDate(at.getDate() - 1);
      const m = meta[p.s - 1], what = `${m ? surahName(m) : p.s} ${p.b > p.a ? `${p.a}–${p.b}` : p.a}`;
      return { id: IDS[i], smallIcon: 'ic_stat_crescent', title: cl('cl.n.due', { what }), body: cl('cl.n.dueSub'), schedule: { at, allowWhileIdle: true }, extra: { hash: '#/class/study' } };
    }).filter((n) => n.schedule.at.getTime() > Date.now() + 60_000);
    if (notifications.length) await scheduleInexact(LocalNotifications, { notifications });
  } catch { /* an older build */ }
}

/** A mark the server did not take is said once, by name, so a teacher never thinks it is kept. */
function refused({ cid, list }: { cid: string; list: { why: string; op?: Op }[] }) {
  const x = list[0], op = x?.op;
  if (!op) return;
  const who = 'who' in op ? op.who : '', name = ('name' in op && op.name) || person(cid, who)?.name || '', key = /^(full|left|elsewhere|paused|often)$/.test(x.why) ? x.why : 'other';
  const seats = roster(cid)?.plan.seats || classKept()?.plan?.seats || 0;
  toast(cl(`cl.w.${key}` as ClassKey, { name, n: seats }));
}

let on = false;
export function startClass() {
  if (on) return;
  on = true;
  moreNotifs.push(entries);
  addEventListener('class-refused', (e) => refused((e as CustomEvent).detail));
  addEventListener('class-full', () => toast(cl('cl.w.storage')));
  let t = 0;
  /** The recordings' own work (clsRec.ts), only for someone with a class, or whose copies are still on this phone. */
  let recs = false;
  const tidy = () => {
    const st = classKept();
    if (recs || st?.study || st?.teach.length) { recs = true; void import('./clsRec').then((m) => m.tidyRecs()).catch(() => {}); }
  };
  const soon = () => { clearTimeout(t); t = window.setTimeout(() => { try { collectNotifs(true); } catch { /* ignore */ } void scheduleDue(); void syncNotices(); tidy(); }, 900); };
  addEventListener('class-changed', soon);
  addEventListener('class-notices', soon);
  addEventListener('class-asked', () => { noticesSeen(); void syncNotices(); });
  addEventListener('online', soon);
  watchClass();
  soon();
}
