// Android framework calls that crash the app on some versions must stay behind their version guard.
// AYAH-STUDIO-18: SpeechRecognizer.checkRecognitionSupport throws inside the framework on Android 13 (API 33),
// on the main thread where no try/catch reaches it, so SpeechPlugin may only call it on API 34+.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const dir = 'android/app/src/main/java/com/brandyco/ayahstudio';
let bad = 0;
for (const f of readdirSync(dir).filter((n) => n.endsWith('.java'))) {
  const src = readFileSync(join(dir, f), 'utf8');
  let at = src.indexOf('.checkRecognitionSupport(');
  while (at >= 0) {
    // The method holding the call must return early below API 34 before it.
    const start = src.lastIndexOf('private void ', at);
    const before = src.slice(start, at);
    if (!/SDK_INT\s*<\s*34\)\s*\{[^}]*return;/.test(before)) {
      console.error(`${f}: checkRecognitionSupport without an SDK_INT < 34 early return (crashes Android 13)`);
      bad++;
    }
    at = src.indexOf('.checkRecognitionSupport(', at + 1);
  }
}
// AYAH-STUDIO-18 (25 Dec): ShellPlugin's move started on the next frame even after end() had dropped its views; the
// posted start must check the animation is still the current one, and end() must drop the update listeners too.
{
  const sh = readFileSync(join(dir, 'ShellPlugin.java'), 'utf8');
  if (/postOnAnimation\(a::start\)/.test(sh) || !/postOnAnimation\(\(\) -> \{ if \(anim == a\) a\.start\(\); \}\)/.test(sh)) { console.error('ShellPlugin.java: the move must start only if still current (anim == a)'); bad++; }
  if (!/removeAllUpdateListeners\(\)/.test(sh)) { console.error('ShellPlugin.java: end() must remove the update listeners'); bad++; }
  // A view taken out of the page's parent (a CoordinatorLayout) must keep its params: that parent reads them until its next
  // measure. The 'up' move shows the picture in a new view inside its band, never the frozen one (ClassCastException, 25 Dec).
  if (!/ImageView face = new ImageView/.test(sh) || !/pic = face;\s*band = new FrameLayout/.test(sh)) { console.error("ShellPlugin.java: the 'up' band must show the picture in a new view (face), never move the frozen one in"); bad++; }
  if (!/if \(pic\.getParent\(\) != parent\) \{ end\(\);/.test(sh)) { console.error('ShellPlugin.java: play must give up when the picture is not beside the page'); bad++; }
}
if (bad) process.exit(1);
console.log('native guards ok');
