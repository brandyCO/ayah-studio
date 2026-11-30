import { i as mix } from "./flat-G2nwEkfk.js";
//#region src/ui/roomHQ.ts
var uid = 0;
/** A shape in two tones, shaded: `base` lit from the top-left, `shade` along the bottom-right, a rim of light. */
function two(d, base, shade, dx = -2, dy = -2) {
	const n = ++uid, c = `rq${n}`, g = `rg${n}`;
	return `<linearGradient id="${g}" x1="0" y1="0" x2=".75" y2="1"><stop offset="0" stop-color="${/^#[0-9a-f]{6}$/i.test(base) ? mix(base, -.22) : base}"/><stop offset=".5" stop-color="${base}"/><stop offset="1" stop-color="${/^#[0-9a-f]{6}$/i.test(base) ? mix(base, .12) : base}"/></linearGradient><clipPath id="${c}"><path d="${d}"/></clipPath><path d="${d}" fill="${shade}"/><g clip-path="url(#${c})"><path d="${d}" fill="url(#${g})" transform="translate(${dx} ${dy})"/><path d="${d}" fill="none" stroke="#fff" stroke-width="1.5" stroke-linejoin="round" opacity=".4" transform="translate(1.1 1.1)"/></g>`;
}
/** The chunky edge under a shape, now also its outline in the same deep tone. */
var edge = (d, c, dy = 3) => `<path d="${d}" fill="${c}" stroke="${c}" stroke-width="2" stroke-linejoin="round" transform="translate(0 ${dy})"/><path d="${d}" fill="none" stroke="${c}" stroke-width="2.2" stroke-linejoin="round"/>`;
//#endregion
export { two as n, edge as t };
