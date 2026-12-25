// What Family (13 and up, fam.ts) tells the user outside its own screens: the bell's entries (data/notifs.ts), from what the
// phone kept, and the phone's own note when the weekly report is ready (Friday after Maghrib, or Saturday morning: each
// member's choice in Family settings). All worked out on the phone; no server push. Loaded with fam.ts, behind its switch.
import { account } from '../cloud/auth';
import { moreNotifs, collectNotifs, type Put } from '../data/notifs';
import { weekEndAt } from '../data/rankDay';
import { isNative } from '../native';
import { scheduleInexact } from '../inexactNotes';
import { famKept, famKeptRecordings, famKeptReports } from './fam';

const first = (s: string) => s.trim().split(/\s+/)[0] ?? '';
/** Older than this is not news any more (a new phone's first look at the family). */
const NEWS = 7 * 864e5;

function entries(put: Put) {
  const st = famKept();
  if (!st || !account()) return;
  const since = new Date(Date.now() - NEWS).toISOString(), me = st.me.mid;
  const name = (mid: string) => first(st.members.find((m) => m.mid === mid)?.name ?? '');
  // The server says its times as +00:00; the log sorts and cuts them as text, so all of them are written one way.
  const iso = (s: string) => new Date(s).toISOString();
  for (const c of st.cheers) if (!c.seen && iso(c.at) > since) put({ k: `fmc:${c.id}`, g: 'friend', ty: c.kind === 'dua' ? 'famDua' : 'famCheer', at: iso(c.at), d: { name: name(c.from), n: c.id } });
  for (const s of st.sent) if (s.back && iso(s.at) > since) put({ k: `fmb:${s.id}`, g: 'friend', ty: s.kind === 'dua' ? 'famAmeen' : 'famBack', d: { name: name(s.to) } });
  for (const g of st.goals) if (g.member === me && g.state === 'offered') put({ k: `fmg:${g.id}`, g: 'friend', ty: 'famGoal', d: { name: name(g.set_by) } });
  try {
    const seen = JSON.parse(localStorage.getItem('famSeen') ?? '[]') as { k: string; mid: string; name: string; at: string }[];
    for (const e of seen) if (iso(e.at) > since) put({ k: `fm${e.k === 'join' ? 'j' : 'l'}:${e.mid}:${e.at.slice(0, 10)}`, g: 'friend', ty: e.k === 'join' ? 'famJoin' : 'famLeft', at: iso(e.at), d: { name: first(e.name), id: e.mid } });
  } catch { /* ignore */ }
  for (const r of famKeptRecordings() ?? []) if (r.mid !== me && iso(r.at) > since) put({ k: `fmr:${r.id}`, g: 'friend', ty: 'famRec', at: iso(r.at), d: { name: name(r.mid), n: r.surah } });
  // Hearts from the others on something the user recited: said once for each new one.
  for (const r of famKeptRecordings() ?? []) { const n = r.favs - (r.fav ? 1 : 0); if (r.mid === me && n > 0) put({ k: `fmv:${r.id}:${n}`, g: 'friend', ty: 'famFav', d: { n: r.surah } }); }
  for (const r of famKeptReports() ?? []) if (!r.read && r.body.members.length && (!r.at || iso(r.at) > since)) put({ k: `fmw:${r.week}`, g: 'friend', ty: 'famRep', at: r.at ? iso(r.at) : undefined });
}

const IDS = [3700, 3701];
/** The note for this week's report and the next one's. None when it is off, or while nobody else shares their week. */
export async function scheduleReport() {
  if (!isNative()) return;
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    await LocalNotifications.cancel({ notifications: IDS.map((id) => ({ id })) });
    const st = famKept(), when = st?.me.report_push ?? 0;
    if (!st || !when || !st.members.some((m) => !m.me && m.share)) return;
    if ((await LocalNotifications.checkPermissions()).display !== 'granted') return;
    const { fyt } = await import('../i18n/family');
    const end = weekEndAt();
    const at = IDS.map((_, i) => {
      const d = new Date(end); d.setDate(d.getDate() + 7 * i);
      // The server makes it 15 to 30 minutes after Maghrib (08:00 to 08:15 on Saturday): said once it is surely there.
      if (when === 2) { d.setDate(d.getDate() + 1); d.setHours(8, 35, 0, 0); return d; }
      return new Date(d.getTime() + 32 * 60_000);
    });
    await scheduleInexact(LocalNotifications, { notifications: IDS.map((id, i) => ({
      id, smallIcon: 'ic_stat_crescent', title: fyt('fy.n.report'), body: fyt('fy.repSee'),
      schedule: { at: at[i], allowWhileIdle: true }, extra: { hash: '#/me/family', sk: 'famOpen', sv: 'report' },
    })).filter((n) => n.schedule.at.getTime() > Date.now() + 60_000) });
  } catch { /* an older build */ }
}

let on = false;
/** Once, with the family's watch (fam.ts). */
export function watchFamNotes() {
  if (on) return;
  on = true;
  moreNotifs.push(entries);
  let t = 0;
  const soon = () => { clearTimeout(t); t = window.setTimeout(() => { try { collectNotifs(true); } catch { /* ignore */ } }, 600); };
  addEventListener('fam-changed', soon);
  soon();
}
