// The two icons the app counts with, drawn once here for the web and the phone (owner 2026-12-05, "Duolingo style"):
// the Light star (chunky, glossy, glowing gold) and the mistake lantern (bold and round, a glowing flame; grey and cold
// once blown out). Flat shapes in layers, a darker bottom edge for depth, a white glint; no outlines.

/** The Light star (viewBox 24 × 24): a rounded four-pointed star of light in gold, its bottom edge deeper, a glint. */
export const LIGHT_STAR =
  // square and chunky (5 Dec, Marwan: the thin sparkle read tiny and stretched beside the flame and lamp)
  '<path d="M12 3.4Q15.4 9.4 21.4 12.6Q15.4 15.8 12 21.8Q8.6 15.8 2.6 12.6Q8.6 9.4 12 3.4Z" fill="#e08a00" stroke="#e08a00" stroke-width="3" stroke-linejoin="round"/>'
  + '<path d="M12 2Q15.4 8 21.4 11.2Q15.4 14.4 12 20.4Q8.6 14.4 2.6 11.2Q8.6 8 12 2Z" fill="#ffc21a" stroke="#ffc21a" stroke-width="3" stroke-linejoin="round"/>'
  + '<path d="M12 5.8Q14 9.6 17.6 11.2Q14 12.8 12 16.6Q10 12.8 6.4 11.2Q10 9.6 12 5.8Z" fill="#ffe36b"/>'
  + '<ellipse cx="9.2" cy="8.6" rx="1.7" ry=".95" transform="rotate(-38 9.2 8.6)" fill="#fff" opacity=".95"/>'
  + '<circle cx="15" cy="13.6" r=".8" fill="#fff" opacity=".7"/>';

type LampColours = { lb: string; lbe: string; lc: string; lce: string; lw: string };
const LIT: LampColours = { lb: '#f5a524', lbe: '#c4760a', lc: '#e08a12', lce: '#a95f05', lw: '#ffe7a0' };
const OUT: LampColours = { lb: '#c9cfcb', lbe: '#9fa8a3', lc: '#b1b8b4', lce: '#8d9691', lw: '#e4e8e5' };
const OUT_DARK: LampColours = { lb: '#5d6762', lbe: '#3f4743', lc: '#4d5551', lce: '#353c38', lw: '#3a423e' };

/** Not lit yet, hung out under an evening sky (a class's students still to be heard): brass with dark glass. */
const HUNG: LampColours = { lb: '#c79a55', lbe: '#93692f', lc: '#b3853f', lce: '#7f5926', lw: '#4a3a52' };

/** The lantern's shapes (viewBox 24 × 30). `fill` gives each part's colour (class names on the web, so CSS can turn it
 *  out); `lit` keeps the glow and the flame. Smoke puffs (`ls`, hidden) wait above the cap for the blow-out. */
function parts(c: (k: keyof LampColours) => string, lit: boolean, cls: boolean): string {
  const a = (k: string) => (cls ? `class="${k}"` : '');
  const f = (k: keyof LampColours) => (cls ? `class="${k}"` : `fill="${c(k)}"`);
  return (lit || cls ? `<circle ${a('lg')} cx="12" cy="16" r="10" fill="#ffc23d" opacity=".28"/>` : '')
    // the ring and the domed cap, a darker band under it
    + `<path ${f('lc')} d="M9.3 5.6a2.7 2.7 0 0 1 5.4 0h-1.7a1 1 0 0 0-2 0z"/>`
    + `<path ${f('lce')} d="M6 10.8Q6 6.2 12 6.2Q18 6.2 18 10.8z"/>`
    + `<path ${f('lc')} d="M6 9.8Q6 5.2 12 5.2Q18 5.2 18 9.8z"/>`
    // the round body: its deeper bottom edge, the frame, the glass
    + `<rect ${f('lbe')} x="5" y="9.6" width="14" height="14.4" rx="4.6"/>`
    + `<rect ${f('lb')} x="5" y="8.6" width="14" height="13.8" rx="4.6"/>`
    + `<rect ${f('lw')} x="7.2" y="10.6" width="9.6" height="9.8" rx="3"/>`
    // the flame: outer, inner, core
    + (lit || cls ? `<path ${cls ? 'class="lf"' : 'fill="#ff7a1a"'} d="M12 11.6C14.5 14.1 15.5 16 15.5 17.6a3.5 3.5 0 0 1-7 0C8.5 16 9.5 14.1 12 11.6z"/>`
      + `<path ${cls ? 'class="lfi"' : 'fill="#ffd84a"'} d="M12 14.4c1.4 1.5 2 2.6 2 3.5a2 2 0 0 1-4 0c0-.9.6-2 2-3.5z"/>`
      + `<ellipse ${cls ? 'class="lfc"' : 'fill="#fffbe6"'} cx="12" cy="18.4" rx=".9" ry="1.1"/>` : '')
    // the glint on the glass
    + `<rect ${cls ? 'class="lh"' : 'fill="#fff" opacity=".8"'} x="8.3" y="11.7" width="1.5" height="4.6" rx=".75"/>`
    // the foot and its edge
    + `<rect ${f('lce')} x="7" y="22.6" width="10" height="4" rx="2"/>`
    + `<rect ${f('lc')} x="7" y="21.8" width="10" height="3.8" rx="1.9"/>`
    + (cls ? '<g class="ls"><circle cx="12" cy="9" r="2.2"/><circle cx="13.5" cy="7" r="1.7"/><circle cx="11" cy="5.4" r="1.3"/></g>' : '');
}

/** The lantern with class names (the web: learn.css colours it and turns it out). */
export function lanternClassed(): string { return parts(() => '', true, true); }
/** The lantern with its colours written in (the phone's pictures): lit, or blown out (`dark` for the night look). */
export function lanternFilled(lit: boolean, dark = false): string {
  const C = lit ? LIT : dark ? OUT_DARK : OUT;
  return parts((k) => C[k], lit, false);
}
/** The lantern waiting to be lit (HUNG). */
export function lanternHung(): string { return parts((k) => HUNG[k], false, false); }
/** The lantern's pieces for the blow-out moment, each its own picture over the same 24 × 30 box. */
export function lanternPieces(dark = false): { lit: string; out: string; flame: string; glow: string } {
  const lit = parts((k) => LIT[k], false, false), out = lanternFilled(false, dark);
  const flame = '<path fill="#ff7a1a" d="M12 11.6C14.5 14.1 15.5 16 15.5 17.6a3.5 3.5 0 0 1-7 0C8.5 16 9.5 14.1 12 11.6z"/>'
    + '<path fill="#ffd84a" d="M12 14.4c1.4 1.5 2 2.6 2 3.5a2 2 0 0 1-4 0c0-.9.6-2 2-3.5z"/><ellipse fill="#fffbe6" cx="12" cy="18.4" rx=".9" ry="1.1"/>';
  const glow = '<circle cx="12" cy="16" r="10" fill="#ffc23d" opacity=".28"/>';
  return { lit, out, flame, glow };
}
