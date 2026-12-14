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
if (bad) process.exit(1);
console.log('native guards ok');
