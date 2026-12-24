// The first friend ever (agreed with the frames thread 2026-12-24): 25 Light once, claim id `fr:first`, the moment a
// friendship begins ('friend-made' from together/ranks.ts: a yes, an invite link, or the asker seeing it accepted). The
// 50 Light each after the invitee's third day is apart and unchanged. Order: Claim → chest moment → the friend's profile.
import type { FriendMade } from '../together/ranks';
import { allDays, claimGoal } from '../data/journey';
import { kitOn } from '../native';
import { myFigureCode } from './actor';
import { ft } from '../i18n/friends';
import { t } from '../i18n';
import '../i18n/late';

export const FIRST_FRIEND_LIGHT = 25;
const ID = 'fr:first';
const claimedEver = () => Object.values(allDays()).some((d) => d.cl?.includes(ID));

export function onFriendMade(e: CustomEvent<FriendMade>) {
  const m = e.detail;
  if (!m?.first || claimedEver()) return;
  void show(m);
}

async function show(m: FriendMade) {
  // The name isolated (FSI … PDI): a Latin name inside an Arabic line keeps its place ("أنت و{name}").
  const name = `\u2068${m.name ?? ft('fr.aFriend')}\u2069`;
  const o = { title: ft('fr.firstTitle', { name }), body: ft('fr.firstBody'), light: FIRST_FRIEND_LIGHT, claim: t('cel.claim'), onClaim: () => void claim(m) };
  if (kitOn()) {
    const { openFirstFriendNative } = await import('../native/screens/firstFriend');
    openFirstFriendNative({ ...o, me: myFigureCode(), them: m.figure, initial: (m.name ?? '?').slice(0, 1).toUpperCase() });
    return;
  }
  const { h } = await import('./dom');
  const d = h('dialog', { class: 'sheet nudge-ask' },
    h('h2', {}, o.title), h('p', {}, o.body), h('p', { class: 'fc-amt' }, `+${o.light} ✦`),
    h('button', { class: 'primary brand-btn', type: 'button', onclick: () => { d.close(); void claim(m); } }, o.claim));
  d.addEventListener('close', () => d.remove());
  document.body.append(d);
  d.showModal();
}

async function claim(m: FriendMade) {
  if (claimedEver()) return;
  claimGoal(ID, FIRST_FRIEND_LIGHT);
  try {
    const { celebrate } = await import('./celebrate');
    await celebrate({ kind: 'chest', title: ft('fr.firstChest'), sub: ft('fr.firstTitle', { name: `\u2068${m.name ?? ft('fr.aFriend')}\u2069` }) }, null, FIRST_FRIEND_LIGHT);
  } finally {
    const { openProfile } = await import('./friends');
    void openProfile({ pid: m.pid, name: m.name, figure: m.figure, score: 0, me: false });
  }
}
