// Nudge a friend, the receiving end (2026-12-24): a friend nudged you since you last looked → one toast with their
// name, and the bell lists it (data/notifs.ts reads the kept answer). Push to a closed app waits on Firebase (T2b), so
// a nudge reaches the friend the next time they open the app. The first look on a device only records.
import { myNudges, type Nudges } from '../together/ranks';
import { ft } from '../i18n/friends';
import { haptic, toast } from './dom';

const SEEN = 'nudgeSeen';
export async function nudgesArrived() {
  let v: Nudges;
  try { v = await myNudges(true); } catch { return; }
  const got = v?.got ?? [];
  let seen = '';
  try { seen = localStorage.getItem(SEEN) ?? ''; } catch { /* private */ }
  const fresh = got.filter((x) => x.at > seen);
  if (got[0]) { try { localStorage.setItem(SEEN, got[0].at); } catch { /* full */ } }
  if (!seen || !fresh.length || document.querySelector('.cel, dialog[open]')) return;
  haptic(12);
  const name = fresh[0].name ?? ft('fn.someone');
  toast(fresh.length > 1 ? ft('fr.nudgedN', { name }) : ft('fr.nudged1', { name }));
}
