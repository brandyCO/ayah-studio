// Which full screen the phone's kit shows on top (screens/base.ts surfaces, treeScreen mirrors), with the page element it
// stands for. A character the page hands to the phone (stageAuto.ts) from anywhere else lies under that screen on the
// page, so it is never drawn: a lone character from an unseen page floated over Ranks, Mail and the shop (Marwan
// 2026-12-04).
const live = new Map<string, { root: Element; at: number }>();
let seq = 0;
const tell = () => window.dispatchEvent(new Event('kit-top'));
export function kitShown(sid: string, root: Element) {
  const was = live.get(sid);
  if (was && was.root === root) return;
  live.set(sid, { root, at: ++seq });
  tell();
}
export function kitHidden(sid: string) { if (live.delete(sid)) tell(); }
/** The page element of the kit screen on top, or null while the page itself is what shows. */
export function kitTop(): Element | null {
  let top: { root: Element; at: number } | null = null;
  for (const [sid, v] of live) {
    if (!v.root.isConnected) { live.delete(sid); continue; }
    if (!top || v.at > top.at) top = v;
  }
  return top?.root ?? null;
}
