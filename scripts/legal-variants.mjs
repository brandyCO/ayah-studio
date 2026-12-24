// Builds the "with Family" privacy policy from public/privacy.html, so the two versions never drift apart.
// node scripts/legal-variants.mjs  → docs/legal/privacy-with-family.html
// When the build with Family goes live: copy that file over public/privacy.html and use the "with Family"
// Data safety answers in docs/play-store.md. Until then public/privacy.html (without Family) stays live.
import { readFileSync, writeFileSync } from 'node:fs';
let s = readFileSync('public/privacy.html', 'utf8');
const section = readFileSync('docs/legal/privacy-family-section.html', 'utf8');
const swap = (a, b) => { if (!s.includes(a)) throw new Error('not found: ' + a.slice(0, 60)); s = s.replace(a, b); };
swap(/<li>No sound from your microphone[\s\S]*?<\/li>/.exec(s)[0],
  `<li>No sound from your microphone leaves your device unless you choose to send a recitation to your family; then
      only your family can hear it. Recordings you make ("Record me") stay on your device.</li>`);
swap('  <h2>Kids space and family circles</h2>', section + '\n  <h2>Kids space and family circles</h2>');
swap('and your voice clips if you shared any.', 'your family data and family recordings, and your voice clips if you shared any.');
writeFileSync('docs/legal/privacy-with-family.html', s);
console.log('docs/legal/privacy-with-family.html');
