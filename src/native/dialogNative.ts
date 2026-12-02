// Full-screen dialogs drawn by the phone (the native kit, treeScreen with the dialog as its box): the tasbih counter, the
// adhkar and du'a sessions, the onboarding conversation and the first screen. Each is mirrored while open and handed back
// to the page when it closes; a tap clicks the same element under it, so their logic is the page's own.
import { treeScreen } from './treeScreen';

const KINDS: [string, { fast?: boolean; own?: string }][] = [
  ['dialog.tasbih', { fast: true }],
  ['dialog.adhkar', { fast: true }],
  ['dialog.ob', { own: '.fg-actor' }],
  ['dialog.fs1', { own: '.fg-actor' }],
  // Full pages that open over a screen (screens thread): profiles, the shop, the character builder, a friend's room,
  // the rival duel, the seven days of gifts, the season teaser. Characters stay the stage's.
  ['dialog.fr-page', { own: '.fg-actor' }],
  ['dialog.sh-page', { own: '.fg-actor' }],
  ['dialog.fb', { own: '.fg-actor' }],
  ['dialog.rm-full', { own: '.fg-actor' }],
  ['dialog.du-page', { own: '.fg-actor' }],
  ['dialog.gw', { own: '.fg-actor' }],
  ['dialog.sn-tease', { own: '.fg-actor' }],
];
const live = new Map<HTMLDialogElement, () => void>();

let stamp = 0;
function check() {
  for (const d of document.querySelectorAll<HTMLDialogElement>('dialog')) {
    if (d.open && !d.dataset.nuiAt) d.dataset.nuiAt = String(++stamp);
    else if (!d.open && d.dataset.nuiAt) delete d.dataset.nuiAt;
  }
  for (const [d, off] of live) if (!d.isConnected || !d.open) { off(); live.delete(d); }
  for (const [sel, o] of KINDS) for (const d of document.querySelectorAll<HTMLDialogElement>(`${sel}[open]`)) {
    if (live.has(d) || d.classList.contains('sheet')) continue;
    live.set(d, treeScreen(d, { box: d, quiet: '.fg-actor', ...o }));
  }
}

let started = false;
export function watchDialogs() {
  if (started) return;
  started = true;
  let q = 0;
  new MutationObserver(() => { if (!q) q = requestAnimationFrame(() => { q = 0; check(); }); }).observe(document.body, { childList: true, subtree: true, attributeFilter: ['open'] });
  // (childList + subtree: a dialog may be built inside a screen; check() is two cheap queries)
  check();
}
