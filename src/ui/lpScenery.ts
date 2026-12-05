// The Learn path's dawn landscape (sun, or a crescent at night, and two hills), drawn by learnPath.css's colours:
// the web path's background and, as a picture, the phone's.
/** `sun` false: the hills only (a course path, whose Level card sits where the sun would be: Marwan 2026-12-05, the
 *  crescent cut off behind it). */
export function scenery(sun = true): SVGSVGElement {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('class', 'lp-scenery'); s.setAttribute('aria-hidden', 'true');
  s.setAttribute('viewBox', '0 0 390 844'); s.setAttribute('preserveAspectRatio', 'xMidYMin slice');
  s.innerHTML = (sun ? `<circle cx="358" cy="112" r="36" class="lp-sun-halo"/><circle cx="358" cy="112" r="23" class="lp-sun"/><circle cx="368" cy="105" r="20" class="lp-moon-cut"/>` : '')
    + `<path d="M0 220 C70 185 120 198 180 216 C250 236 300 192 390 206 L390 844 L0 844 Z" class="lp-hill1"/>`
    + `<path d="M0 270 C90 242 160 260 230 276 C300 292 340 266 390 272 L390 844 L0 844 Z" class="lp-hill2"/>`;
  return s;
}
