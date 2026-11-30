//#region src/ui/deco/art.ts
var OL = "#24123a";
var f = (n) => (+n).toFixed(2);
/** Gradients and filters every piece may use (each piece is its own SVG image, so ids never clash). */
var DEFS = `<defs>
<linearGradient id="gGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4b0"/><stop offset=".35" stop-color="#ffcc3d"/><stop offset=".75" stop-color="#f08c12"/><stop offset="1" stop-color="#b8560a"/></linearGradient>
<linearGradient id="gSilver" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".4" stop-color="#dfe6f0"/><stop offset=".8" stop-color="#9aa8bc"/><stop offset="1" stop-color="#6a7890"/></linearGradient>
<linearGradient id="gBronze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd2a8"/><stop offset=".4" stop-color="#e8955a"/><stop offset=".8" stop-color="#b05a28"/><stop offset="1" stop-color="#7a3814"/></linearGradient>
<linearGradient id="gRed" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8aa0"/><stop offset=".5" stop-color="#ff3d6b"/><stop offset="1" stop-color="#b3124a"/></linearGradient>
<linearGradient id="gRuby" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb0c0"/><stop offset=".4" stop-color="#ff2a55"/><stop offset="1" stop-color="#8a0a2a"/></linearGradient>
<linearGradient id="gTeal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ffff0"/><stop offset=".5" stop-color="#2fd9c4"/><stop offset="1" stop-color="#0a8a8f"/></linearGradient>
<linearGradient id="gBlue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8dcff"/><stop offset=".5" stop-color="#3d8bff"/><stop offset="1" stop-color="#1a3ab8"/></linearGradient>
<linearGradient id="gViolet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9c2ff"/><stop offset=".5" stop-color="#9a6bff"/><stop offset="1" stop-color="#5a2ad0"/></linearGradient>
<linearGradient id="gNight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a5cff"/><stop offset=".5" stop-color="#2e2a9a"/><stop offset="1" stop-color="#16124a"/></linearGradient>
<linearGradient id="gEmerald" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ff5c8"/><stop offset=".5" stop-color="#1fbf8f"/><stop offset="1" stop-color="#06664a"/></linearGradient>
<linearGradient id="gJade" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c8ffe6"/><stop offset=".45" stop-color="#4fd6a0"/><stop offset="1" stop-color="#16805a"/></linearGradient>
<linearGradient id="gPearl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#f4ecff"/><stop offset="1" stop-color="#c9b8e0"/></linearGradient>
<linearGradient id="gRose" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd0e0"/><stop offset=".5" stop-color="#ff6b9a"/><stop offset="1" stop-color="#c2265e"/></linearGradient>
<linearGradient id="gRoseGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0e6"/><stop offset=".45" stop-color="#f7b49a"/><stop offset="1" stop-color="#c46a58"/></linearGradient>
<linearGradient id="gGlass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbe0"/><stop offset=".5" stop-color="#ffd24a"/><stop offset="1" stop-color="#ff8a1a"/></linearGradient>
<linearGradient id="gMoon" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffbe6"/><stop offset=".45" stop-color="#ffe07a"/><stop offset="1" stop-color="#f2a01a"/></linearGradient>
<linearGradient id="gCloud" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#e6dcff"/><stop offset="1" stop-color="#a99af0"/></linearGradient>
<linearGradient id="gDawnCloud" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6f0"/><stop offset=".6" stop-color="#ffd0c4"/><stop offset="1" stop-color="#f08aa0"/></linearGradient>
<linearGradient id="gLeaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9ff07a"/><stop offset=".5" stop-color="#2fbf5a"/><stop offset="1" stop-color="#0d7a3a"/></linearGradient>
<linearGradient id="gPetal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#ffe3ef"/></linearGradient>
<linearGradient id="gCrystal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".3" stop-color="#d8f0ff"/><stop offset=".55" stop-color="#8fc4f0"/><stop offset=".75" stop-color="#f4fbff"/><stop offset="1" stop-color="#6aa0d8"/></linearGradient>
<linearGradient id="gPrism" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff6b9a"/><stop offset=".25" stop-color="#ffd36b"/><stop offset=".5" stop-color="#7cf0b4"/><stop offset=".75" stop-color="#6bc6ff"/><stop offset="1" stop-color="#b38bff"/></linearGradient>
<linearGradient id="gAurora" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4dffc3" stop-opacity="0"/><stop offset=".2" stop-color="#4dffc3"/><stop offset=".5" stop-color="#5ab8ff"/><stop offset=".8" stop-color="#c77dff"/><stop offset="1" stop-color="#c77dff" stop-opacity="0"/></linearGradient>
<radialGradient id="gGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff3b0" stop-opacity=".95"/><stop offset=".45" stop-color="#ffb43c" stop-opacity=".45"/><stop offset="1" stop-color="#ff8a1a" stop-opacity="0"/></radialGradient>
<linearGradient id="gKiswah" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a5766"/><stop offset=".35" stop-color="#24222a"/><stop offset=".7" stop-color="#0c0b10"/><stop offset="1" stop-color="#2e2c36"/></linearGradient>
<linearGradient id="gCobalt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fb4ff"/><stop offset=".5" stop-color="#2a55d6"/><stop offset="1" stop-color="#132a80"/></linearGradient>
<linearGradient id="gCoral" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc2a8"/><stop offset=".5" stop-color="#ff6a4a"/><stop offset="1" stop-color="#c2321e"/></linearGradient>
<linearGradient id="gGlaze" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#eef2f8"/><stop offset="1" stop-color="#b8c4d8"/></linearGradient>
<linearGradient id="gSunset" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd36b"/><stop offset=".35" stop-color="#ff8a3d"/><stop offset=".7" stop-color="#d6457a"/><stop offset="1" stop-color="#5a2ad0"/></linearGradient>
<linearGradient id="gSun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c8"/><stop offset=".5" stop-color="#ffb43c"/><stop offset="1" stop-color="#ff6a3d"/></linearGradient>
<radialGradient id="gGlowV" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#e6d8ff" stop-opacity=".9"/><stop offset=".5" stop-color="#9a6bff" stop-opacity=".35"/><stop offset="1" stop-color="#5a2ad0" stop-opacity="0"/></radialGradient>
<radialGradient id="gGlowB" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#e0f2ff" stop-opacity=".95"/><stop offset=".5" stop-color="#5ab8ff" stop-opacity=".35"/><stop offset="1" stop-color="#1a3ab8" stop-opacity="0"/></radialGradient>
<radialGradient id="gGlowG" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#d8ffe8" stop-opacity=".9"/><stop offset=".5" stop-color="#2fd98f" stop-opacity=".3"/><stop offset="1" stop-color="#06664a" stop-opacity="0"/></radialGradient>
<radialGradient id="gGlowR" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe0e8" stop-opacity=".9"/><stop offset=".5" stop-color="#ff3d6b" stop-opacity=".3"/><stop offset="1" stop-color="#8a0a2a" stop-opacity="0"/></radialGradient>
<filter id="sh" x="-.4" y="-.4" width="1.8" height="1.8"><feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-color="#12061f" flood-opacity=".55"/></filter>
</defs>`;
var star = (x, y, R, k = 4, inner = .4) => {
	const p = [];
	for (let i = 0; i < k * 2; i++) {
		const a = i * Math.PI / k - Math.PI / 2, d = i % 2 ? R * inner : R;
		p.push(`${f(x + d * Math.cos(a))} ${f(y + d * Math.sin(a))}`);
	}
	return `M${p.join("L")}Z`;
};
var khatam = (x, y, R) => star(x, y, R, 8, .78);
var at$1 = (r, deg) => {
	const a = deg * Math.PI / 180;
	return [120 + r * Math.cos(a), 120 + r * Math.sin(a)];
};
/** A chunky ring round the avatar: outline, glossy band, a light bevel on the top left. */
var ring = (r, w, grad, light = "#fff") => `<circle cx="120" cy="120" r="${r}" fill="none" stroke="${OL}" stroke-width="${w + 5}"/>
   <circle cx="120" cy="120" r="${r}" fill="none" stroke="url(#${grad})" stroke-width="${w}"/>
   <path d="M${f(at$1(r, 200)[0])} ${f(at$1(r, 200)[1])}A${r} ${r} 0 0 1 ${f(at$1(r, 250)[0])} ${f(at$1(r, 250)[1])}" fill="none" stroke="${light}" stroke-width="${w * .3}" stroke-linecap="round" opacity=".85"/>`;
/** A sparkle: four points and a white heart. */
var sparkleD = (x, y, R, c = "#fff") => `<path d="${star(x, y, R, 4, .22)}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${f(R * .22)}" fill="#fff"/>`;
/** A cut gem in a gold setting. */
var gem = (x, y, r, grad) => `<circle cx="${x}" cy="${y}" r="${r + 3}" fill="${OL}"/><circle cx="${x}" cy="${y}" r="${r + 1.6}" fill="url(#gGold)"/>
   <path d="${star(x, y, r, 4, .9)}" fill="url(#${grad})" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/>
   <path d="M${f(x - r * .45)} ${f(y - r * .2)}L${f(x - r * .1)} ${f(y - r * .55)}" stroke="#fff" stroke-width="${f(r * .3)}" stroke-linecap="round" opacity=".9"/>`;
/** A stained-glass fanous, hung from (0, -40) in its own coordinates. */
var fanous = (glass = [
	"gRed",
	"gGlass",
	"gTeal"
]) => `
  <path d="M0 -40V-26" stroke="${OL}" stroke-width="3"/><path d="M0 -40V-26" stroke="#ffd45a" stroke-width="1.4"/>
  <path d="M-8 -26H8L15 -15H-15Z" fill="url(#gGold)" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M-15 -15H15L18 -8V20L10 30H-10L-18 20V-8Z" fill="${OL}" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M-15.5 -8H-6V20H-11L-15.5 17Z" fill="url(#${glass[0]})"/><path d="M-5 -8H5V22H-5Z" fill="url(#${glass[1]})"/><path d="M6 -8H15.5V17L11 20H6Z" fill="url(#${glass[2]})"/>
  <path d="M0 -1c4 5 5.5 9 5.5 11.5a5.5 5.5 0 0 1 -11 0c0 -2.5 1.5 -6.5 5.5 -11.5z" fill="#fffbe6"/>
  <path d="M-17 -8H17M-17 21H17M-5.5 -8V21M5.5 -8V21" stroke="url(#gGold)" stroke-width="2.2"/>
  <path d="M-13 -5L-9 3" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>
  <path d="M-10 30H10L5 37H-5Z" fill="url(#gGold)" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>`;
var cloud = (x, y, s, grad = "gCloud") => `<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M-40 10C-52 10 -54 -6 -42 -9C-44 -24 -24 -30 -16 -18C-12 -34 14 -34 16 -16C26 -26 44 -18 38 -4C52 -4 52 10 40 10Z" fill="url(#${grad})" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M-34 -6C-30 -14 -22 -16 -16 -12" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
var leaf = (x, y, a, s = 1, grad = "gLeaf", vein = "#d6ffc2") => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)}) scale(${s})">
  <path d="M0 0C6 -8 20 -9 26 0C20 9 6 8 0 0Z" fill="url(#${grad})" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/><path d="M3 0H22" stroke="${vein}" stroke-width="1.4" opacity=".8"/></g>`;
var flower5 = (grad = "gPetal") => `${[
	0,
	1,
	2,
	3,
	4
].map((k) => `<path d="M0 0C-7 -6 -6 -18 0 -20C6 -18 7 -6 0 0Z" fill="url(#${grad})" stroke="${OL}" stroke-width="2" stroke-linejoin="round" transform="rotate(${k * 72})"/>`).join("")}
  <circle r="4" fill="url(#gGold)" stroke="${OL}" stroke-width="1.6"/><circle cx="-1.2" cy="-1.2" r="1.2" fill="#fff"/>`;
var rose = () => `<circle r="14" fill="url(#gRose)" stroke="${OL}" stroke-width="2.4"/>
  <path d="M-8 -2C-6 -10 6 -11 8 -3C9 4 2 9 -3 6C-7 4 -6 -2 -1 -3C3 -4 4 1 1 2" fill="none" stroke="#8a1240" stroke-width="2" stroke-linecap="round"/>
  <path d="M-9 -7C-6 -11 -2 -12 1 -12" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>`;
//#endregion
//#region src/ui/deco/hq.ts
var uid = 0;
var id = (p) => `${p}${++uid}`;
/** Extra defs used by the illustrated pieces (each piece is its own SVG, so ids only need to be unique inside one). */
var HQ_DEFS = `<defs>
<filter id="b2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2"/></filter>
<filter id="b5" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="5"/></filter>
<filter id="b10" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="10"/></filter>
<filter id="ds" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="4" stdDeviation="3" flood-color="#0a0418" flood-opacity=".5"/></filter>
<linearGradient id="mGold" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#fff6c4"/><stop offset=".25" stop-color="#ffd85a"/><stop offset=".6" stop-color="#f5a623"/><stop offset="1" stop-color="#c46a08"/></linearGradient>
<linearGradient id="mGoldD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e08a10"/><stop offset="1" stop-color="#9a4a04"/></linearGradient>
<linearGradient id="mMoon" x1=".1" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#fffbe8"/><stop offset=".3" stop-color="#ffeaa0"/><stop offset=".75" stop-color="#ffc847"/><stop offset="1" stop-color="#f29a1e"/></linearGradient>
<linearGradient id="mCloud" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#eee6ff"/><stop offset="1" stop-color="#bfaef5"/></linearGradient>
<linearGradient id="mCloudS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a996ee"/><stop offset="1" stop-color="#7a62d6"/></linearGradient>
<linearGradient id="mNight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b3bd6" stop-opacity="0"/><stop offset=".5" stop-color="#5a3ee0" stop-opacity=".55"/><stop offset="1" stop-color="#2a1a8a" stop-opacity=".85"/></linearGradient>
<linearGradient id="mBeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6d0" stop-opacity=".9"/><stop offset=".6" stop-color="#ffe08a" stop-opacity=".35"/><stop offset="1" stop-color="#ffd060" stop-opacity="0"/></linearGradient>
<radialGradient id="mHalo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff4c0" stop-opacity=".95"/><stop offset=".35" stop-color="#ffc24a" stop-opacity=".55"/><stop offset="1" stop-color="#ff8a1a" stop-opacity="0"/></radialGradient>
<radialGradient id="mHaloV" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#f0e6ff" stop-opacity=".85"/><stop offset=".4" stop-color="#9a74ff" stop-opacity=".45"/><stop offset="1" stop-color="#4a24c0" stop-opacity="0"/></radialGradient>
<radialGradient id="mFlame" cx=".5" cy=".6" r=".5"><stop offset="0" stop-color="#ffffff"/><stop offset=".3" stop-color="#fff3a8"/><stop offset=".7" stop-color="#ffb43c"/><stop offset="1" stop-color="#ff7a1a" stop-opacity="0"/></radialGradient>
<linearGradient id="mRedG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9a7a"/><stop offset=".45" stop-color="#ff3d5a"/><stop offset="1" stop-color="#9a0a3a"/></linearGradient>
<linearGradient id="mTealG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b8fff0"/><stop offset=".45" stop-color="#22c9b4"/><stop offset="1" stop-color="#0a6a7a"/></linearGradient>
<linearGradient id="mAmberG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffbd0"/><stop offset=".4" stop-color="#ffd040"/><stop offset="1" stop-color="#ff8a10"/></linearGradient>
<linearGradient id="mVioletG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8d8ff"/><stop offset=".45" stop-color="#9a5cff"/><stop offset="1" stop-color="#4a1aa8"/></linearGradient>
<linearGradient id="mSilver" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".3" stop-color="#e6ecf4"/><stop offset=".7" stop-color="#a8b4c6"/><stop offset="1" stop-color="#6a7890"/></linearGradient>
<linearGradient id="mBronze" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#ffe0c4"/><stop offset=".3" stop-color="#f0a46a"/><stop offset=".7" stop-color="#c06a32"/><stop offset="1" stop-color="#7a3a14"/></linearGradient>
<linearGradient id="mEmerald" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#c8ffe4"/><stop offset=".35" stop-color="#3ee0a0"/><stop offset=".75" stop-color="#0f9a6a"/><stop offset="1" stop-color="#05583c"/></linearGradient>
<linearGradient id="mRuby" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#ffd0d8"/><stop offset=".35" stop-color="#ff4a6a"/><stop offset=".75" stop-color="#c0123e"/><stop offset="1" stop-color="#6a0420"/></linearGradient>
<linearGradient id="mSapph" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#e0f0ff"/><stop offset=".35" stop-color="#5aa8ff"/><stop offset=".75" stop-color="#1a4ed0"/><stop offset="1" stop-color="#0a1f6a"/></linearGradient>
<linearGradient id="mPearl" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#f6eefc"/><stop offset=".8" stop-color="#d8c8ea"/><stop offset="1" stop-color="#a890c8"/></linearGradient>
<linearGradient id="mRose" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#ffe0ea"/><stop offset=".35" stop-color="#ff7aa4"/><stop offset=".75" stop-color="#e0306a"/><stop offset="1" stop-color="#8a0a3a"/></linearGradient>
<linearGradient id="mLeaf" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#d8ffb0"/><stop offset=".35" stop-color="#6ee05a"/><stop offset=".75" stop-color="#1fa04a"/><stop offset="1" stop-color="#0a5a2a"/></linearGradient>
<linearGradient id="mJade" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#e0fff0"/><stop offset=".35" stop-color="#6ae0b0"/><stop offset=".75" stop-color="#1f9a72"/><stop offset="1" stop-color="#0a5a42"/></linearGradient>
<linearGradient id="mCrystal" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".3" stop-color="#dff4ff"/><stop offset=".55" stop-color="#9ad4ff"/><stop offset=".8" stop-color="#c8b0ff"/><stop offset="1" stop-color="#6a8ae0"/></linearGradient>
<linearGradient id="mGlaze" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#f0f4fa"/><stop offset="1" stop-color="#b8c6dc"/></linearGradient>
<linearGradient id="mCobalt" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#a8c4ff"/><stop offset=".4" stop-color="#3a64e8"/><stop offset="1" stop-color="#132a80"/></linearGradient>
<linearGradient id="mKiswah" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#5a5868"/><stop offset=".3" stop-color="#26242e"/><stop offset=".8" stop-color="#0e0d12"/><stop offset="1" stop-color="#2a2832"/></linearGradient>
<linearGradient id="mSunset" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset=".3" stop-color="#ff9a4a"/><stop offset=".65" stop-color="#e2507a"/><stop offset="1" stop-color="#6a2ad0"/></linearGradient>
<linearGradient id="mSun" x1=".2" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd24a"/><stop offset=".8" stop-color="#ff8a1a"/><stop offset="1" stop-color="#e0560a"/></linearGradient>
<linearGradient id="mWood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e8a868"/><stop offset=".5" stop-color="#b8743a"/><stop offset="1" stop-color="#7a4418"/></linearGradient>
<linearGradient id="mWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8fff6"/><stop offset=".4" stop-color="#3ad8c8"/><stop offset="1" stop-color="#0a7a8a"/></linearGradient>
<linearGradient id="mAur1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7affd0" stop-opacity="0"/><stop offset=".5" stop-color="#5affc0" stop-opacity=".9"/><stop offset="1" stop-color="#2a9aff" stop-opacity="0"/></linearGradient>
<linearGradient id="mAur2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c88aff" stop-opacity="0"/><stop offset=".5" stop-color="#d08aff" stop-opacity=".85"/><stop offset="1" stop-color="#ff7ab8" stop-opacity="0"/></linearGradient>
<radialGradient id="mHaloG" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#e0fff0" stop-opacity=".9"/><stop offset=".4" stop-color="#3ee0a0" stop-opacity=".45"/><stop offset="1" stop-color="#0a7a4a" stop-opacity="0"/></radialGradient>
<radialGradient id="mHaloB" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#e8f6ff" stop-opacity=".9"/><stop offset=".4" stop-color="#5ab0ff" stop-opacity=".45"/><stop offset="1" stop-color="#1a40c0" stop-opacity="0"/></radialGradient>
<radialGradient id="mHaloR" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe8ee" stop-opacity=".9"/><stop offset=".4" stop-color="#ff4a7a" stop-opacity=".45"/><stop offset="1" stop-color="#a00a3a" stop-opacity="0"/></radialGradient>
<radialGradient id="mHaloT" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#e0fffa" stop-opacity=".9"/><stop offset=".4" stop-color="#2ad8c0" stop-opacity=".45"/><stop offset="1" stop-color="#0a6a7a" stop-opacity="0"/></radialGradient>
<filter id="paint" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="4" seed="7"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -1.6 1.1"/><feComposite in2="SourceGraphic" operator="in"/></filter>
<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .55 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
<filter id="neb" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="5" seed="11"/><feColorMatrix values="0 0 0 0 .62  0 0 0 0 .42  0 0 0 0 1  0 0 0 2.2 -1"/><feComposite in2="SourceGraphic" operator="in"/><feGaussianBlur stdDeviation="1.5"/></filter>
<filter id="bloom" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<linearGradient id="mNightB" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#5a6ad8"/><stop offset=".35" stop-color="#26307a"/><stop offset=".8" stop-color="#121848"/><stop offset="1" stop-color="#0a0c2a"/></linearGradient>
<linearGradient id="mAurora2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7affd8"/><stop offset=".5" stop-color="#7ab8ff"/><stop offset="1" stop-color="#d88aff"/></linearGradient>
<linearGradient id="mRoseGold" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#fff0e6"/><stop offset=".4" stop-color="#f7b49a"/><stop offset="1" stop-color="#b45a48"/></linearGradient>
<radialGradient id="mFade" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#fff" stop-opacity=".8"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<linearGradient id="mCloudD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8ccff"/><stop offset=".5" stop-color="#9a86e8"/><stop offset="1" stop-color="#5a44b8"/></linearGradient>
<radialGradient id="mSky" cx=".5" cy=".45" r=".5"><stop offset="0" stop-color="#3a2a9a"/><stop offset=".6" stop-color="#1e1460"/><stop offset="1" stop-color="#0e0a30" stop-opacity="0"/></radialGradient>
</defs>`;
var GOLD_OL = "#7a3a06";
var CLOUD_OL = "#4a2f9a";
/** A soft glow (blurred), for behind lit things. */
var halo = (x, y, r, grad = "mHalo") => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${grad})"/>`;
/** A glossy four-point sparkle with a blurred bloom. */
var twinkle = (x, y, R, c = "#fff8d8") => `<circle cx="${x}" cy="${y}" r="${f(R * .9)}" fill="${c}" opacity=".55" filter="url(#b2)"/><path d="${star(x, y, R, 4, .16)}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${f(R * .2)}" fill="#fff"/>`;
var tw$1 = (x, y, R, delay, c) => ({
	z: "front",
	svg: twinkle(x, y, R, c),
	box: [
		x - R - 4,
		y - R - 4,
		2 * R + 8,
		2 * R + 8
	],
	anim: "tw",
	delay,
	origin: [x, y]
});
/** A rising mote of light. */
var mote = (x, y, r, delay, c = "#fff1a8") => ({
	z: "back",
	svg: `<circle cx="${x}" cy="${y}" r="${r * 2.6}" fill="${c}" opacity=".45" filter="url(#b2)"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`,
	box: [
		x - r * 4,
		y - r * 4,
		r * 8,
		r * 8
	],
	anim: "rise",
	delay
});
/** A cloud bank from puffs [cx, cy, r]: outline, body, shadow underside, top highlight, rim light; flat bottom at `base`. */
function cloudBank(puffs, base, rim = "#ffe7a0") {
	const c = id("cc"), k = id("ck");
	const circles = (dx = 0, dy = 0, s = 1) => puffs.map(([x, y, r]) => `<circle cx="${f(x + dx * r)}" cy="${f(y + dy * r)}" r="${f(r * s)}"/>`).join("");
	const x0 = Math.min(...puffs.map(([x, , r]) => x - r)) - 6, x1 = Math.max(...puffs.map(([x, , r]) => x + r)) + 6;
	const top = Math.min(...puffs.map(([, y, r]) => y - r)) - 6;
	const bx0 = Math.min(...puffs.map(([x]) => x)), bx1 = Math.max(...puffs.map(([x]) => x));
	return `<defs><clipPath id="${k}"><rect x="${x0}" y="${top}" width="${x1 - x0}" height="${base - top}"/></clipPath><clipPath id="${c}">${circles()}</clipPath></defs>
  <g clip-path="url(#${k})">
    <g fill="${CLOUD_OL}">${puffs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + 3.2}"/>`).join("")}<rect x="${bx0 - 3.2}" y="${base - 16}" width="${bx1 - bx0 + 6.4}" height="20"/></g>
    <rect x="${bx0}" y="${base - 16}" width="${bx1 - bx0}" height="16" fill="url(#mCloud)"/><rect x="${bx0}" y="${base - 16}" width="${bx1 - bx0}" height="16" fill="#8a74dc" opacity=".8"/>
    <g fill="url(#mCloud)">${circles()}</g>
    <g clip-path="url(#${c})">
      <g fill="url(#mCloudS)" opacity=".75">${circles(.05, .55, .95)}</g>
      <g fill="#ffffff" opacity=".9" filter="url(#b2)">${circles(-.18, -.38, .55)}</g>
      <g fill="none" stroke="${rim}" stroke-width="2.6" opacity=".9">${puffs.map(([x, y, r]) => `<path d="M${f(x - r * .8)} ${f(y - r * .45)}A${r} ${r} 0 0 1 ${f(x + r * .1)} ${f(y - r * .97)}"/>`).join("")}</g>
    </g>
  </g>
  <path d="M${bx0 - 1} ${base - 1.6}H${bx1 + 1}" stroke="${CLOUD_OL}" stroke-width="3.2" stroke-linecap="round"/>`;
}
/** A big shaded crescent: outer circle (cx, cy, R), cut by a circle moved by (dx, dy) of radius r2. */
function bigMoon(cx, cy, R, dx, dy, r2) {
	const c = id("mc");
	const d = `M${f(cx)} ${f(cy - R)}`;
	const shape = `<circle cx="${cx}" cy="${cy}" r="${R}"/>`;
	`${cx + dx}${cy + dy}${r2}`;
	return `<defs><mask id="${c}"><rect x="-50" y="-50" width="400" height="400" fill="#000"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="#fff"/><circle cx="${cx + dx}" cy="${cy + dy}" r="${r2}" fill="#000"/></mask>
    <mask id="${c}o"><rect x="-50" y="-50" width="400" height="400" fill="#000"/><circle cx="${cx}" cy="${cy}" r="${R + 3.4}" fill="#fff"/><circle cx="${cx + dx}" cy="${cy + dy}" r="${r2 - 3.4}" fill="#000"/></mask></defs>
  <g mask="url(#${c}o)"><rect x="${cx - R - 6}" y="${cy - R - 6}" width="${2 * R + 12}" height="${2 * R + 12}" fill="${GOLD_OL}"/></g>
  <g mask="url(#${c})">
    <g fill="url(#mMoon)">${shape}</g>
    <circle cx="${f(cx + dx * .55)}" cy="${f(cy + dy * .55 + R * .2)}" r="${f(r2 * 1.02)}" fill="#e88a14" opacity=".55" filter="url(#b5)"/>
    <ellipse cx="${f(cx - R * .38)}" cy="${f(cy + R * .1)}" rx="${f(R * .13)}" ry="${f(R * .1)}" fill="#e9a43a" opacity=".55"/><ellipse cx="${f(cx - R * .4)}" cy="${f(cy + R * .07)}" rx="${f(R * .1)}" ry="${f(R * .07)}" fill="#ffe9a8"/>
    <ellipse cx="${f(cx - R * .12)}" cy="${f(cy + R * .55)}" rx="${f(R * .09)}" ry="${f(R * .07)}" fill="#e9a43a" opacity=".55"/><ellipse cx="${f(cx - R * .13)}" cy="${f(cy + R * .53)}" rx="${f(R * .065)}" ry="${f(R * .045)}" fill="#ffe9a8"/>
    <ellipse cx="${f(cx - R * .55)}" cy="${f(cy - R * .3)}" rx="${f(R * .06)}" ry="${f(R * .05)}" fill="#e9a43a" opacity=".5"/>
    <path d="M${f(cx - R * .92)} ${f(cy + R * .2)}A${R * .95} ${R * .95} 0 0 1 ${f(cx - R * .2)} ${f(cy - R * .9)}" stroke="#fffef0" stroke-width="${f(R * .1)}" fill="none" stroke-linecap="round" opacity=".95" filter="url(#b2)"/>
    <path d="M${f(cx - R * .1)} ${f(cy + R * .97)}A${R} ${R} 0 0 0 ${f(cx + R * .7)} ${f(cy + R * .6)}" stroke="#fff3c0" stroke-width="${f(R * .06)}" fill="none" stroke-linecap="round" opacity=".8"/>
  </g>${d ? "" : ""}`;
}
/** A hanging star ornament on a thin gold chain from (x, 0) down to y. */
function hangingStar(x, top, y, R) {
	return `<path d="M${x} ${top}V${y - R * .8}" stroke="${GOLD_OL}" stroke-width="2.4"/><path d="M${x} ${top}V${y - R * .8}" stroke="#ffd85a" stroke-width="1.1"/>
  <g filter="url(#ds)"><path d="${star(x, y, R + 2.6, 5, .5)}" fill="${GOLD_OL}" stroke="${GOLD_OL}" stroke-width="2" stroke-linejoin="round"/><path d="${star(x, y, R, 5, .5)}" fill="url(#mGold)"/>
  <path d="${star(x + R * .08, y + R * .12, R * .62, 5, .5)}" fill="#e88a10" opacity=".45"/><path d="${star(x - R * .1, y - R * .12, R * .45, 5, .5)}" fill="#fff6c4" opacity=".9"/></g>`;
}
/** A big ornate fanous hanging from (0, 0) in its own coordinates, about 64 wide and 128 tall at scale 1. */
function bigFanous(glass) {
	const g = id("fg");
	return `<path d="M0 0V16" stroke="${GOLD_OL}" stroke-width="3.6"/><path d="M0 0V16" stroke="#ffd85a" stroke-width="1.6"/>
  <circle cx="0" cy="18" r="5" fill="none" stroke="${GOLD_OL}" stroke-width="4.4"/><circle cx="0" cy="18" r="5" fill="none" stroke="url(#mGold)" stroke-width="2.2"/>
  <g stroke="${GOLD_OL}" stroke-width="3" stroke-linejoin="round">
    <path d="M-4 22L4 22L6 28L-6 28Z" fill="url(#mGold)"/>
    <path d="M-20 44C-20 32 -10 27 0 27C10 27 20 32 20 44Z" fill="url(#mGold)"/>
    <path d="M-27 44H27L30 52H-30Z" fill="url(#mGoldD)"/>
    <path d="M-30 52H30L26 100H-26Z" fill="#3a1606"/>
  </g>
  <path d="M-14 40C-13 34 -8 31 -2 30" stroke="#fff6d0" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <g fill="#5a2406"><circle cx="-12" cy="38.5" r="1.8"/><circle cx="-4" cy="35" r="1.8"/><circle cx="4" cy="35" r="1.8"/><circle cx="12" cy="38.5" r="1.8"/></g>
  <defs><clipPath id="${g}"><path d="M-30 52H30L26 100H-26Z"/></clipPath></defs>
  <g clip-path="url(#${g})">
    <path d="M-30 52H-12V100H-26Z" fill="url(#${glass[0]})"/><path d="M-12 52H12V100H-12Z" fill="url(#${glass[1]})"/><path d="M12 52H30L26 100H12Z" fill="url(#${glass[2]})"/>
    <ellipse cx="0" cy="80" rx="20" ry="26" fill="url(#mFlame)" opacity=".9"/>
    <path d="M0 64C6 72 8 78 8 82A8 8 0 0 1 -8 82C-8 78 -6 72 0 64Z" fill="#fffbe8"/><path d="M0 72C3 77 4 80 4 82A4 4 0 0 1 -4 82C-4 80 -3 77 0 72Z" fill="#ffd040"/>
    <path d="M-26 56L-20 90" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/><path d="M-8 56V66" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".7"/>
    <path d="M12 52H30L26 100H12Z" fill="#2a0a20" opacity=".22"/>
    ${[
		60,
		76,
		92
	].map((y) => `<path d="M-30 ${y}Q0 ${y + 4} 30 ${y}" stroke="${GOLD_OL}" stroke-width="1" fill="none" opacity=".35"/>`).join("")}
  </g>
  <g stroke="${GOLD_OL}" stroke-width="5" fill="none" stroke-linejoin="round"><path d="M-30 52H30L26 100H-26Z"/><path d="M-12 52V100M12 52V100"/></g>
  <g stroke="url(#mGold)" stroke-width="2.6" fill="none" stroke-linejoin="round"><path d="M-30 52H30L26 100H-26Z"/><path d="M-12 52V100M12 52V100"/></g>
  <g stroke="${GOLD_OL}" stroke-width="3" stroke-linejoin="round">
    <path d="M-28 100H28L24 108H-24Z" fill="url(#mGoldD)"/>
    <path d="M-24 108H24L10 122H-10Z" fill="url(#mGold)"/>
    <path d="M-5 122H5L3 128H-3Z" fill="url(#mGold)"/>
  </g>
  <circle cx="0" cy="132" r="4.6" fill="url(#mGold)" stroke="${GOLD_OL}" stroke-width="2.6"/><circle cx="-1.4" cy="130.6" r="1.4" fill="#fff"/>
  <path d="M-16 110L-8 118" stroke="#fff6d0" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>`;
}
/** Painted texture and grain laid over a shape (drawn once, so free after the first paint). */
var paint = (shape, o = .35) => `<g opacity="${o}" filter="url(#paint)" style="mix-blend-mode:soft-light">${shape}</g><g opacity=".07" filter="url(#grain)">${shape}</g>`;
/** A cloud layer with painted texture. */
function paintedClouds(puffs, base, rim) {
	const shape = puffs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("");
	return `${cloudBank(puffs, base, rim)}<g>${paint(`<g fill="#fff">${shape}</g>`, .5)}</g>`;
}
/** Test ids 100+ while the illustrated style is reviewed. */
function hqPieces(fr) {
	switch (fr) {
		case 109: return [
			{
				z: "back",
				svg: `<g filter="url(#b10)">${halo(120, 120, 118, "mHaloV")}</g>`,
				box: [
					-20,
					-20,
					280,
					280
				],
				anim: "pulse",
				origin: [120, 120]
			},
			{
				z: "back",
				svg: `<g filter="url(#b10)">${halo(66, 66, 70)}</g>`,
				box: [
					-30,
					-30,
					200,
					200
				],
				anim: "pulse",
				delay: 1,
				origin: [66, 66]
			},
			{
				z: "front",
				svg: `<g filter="url(#ds)">${bigMoon(54, 56, 56, 26, -20, 48)}</g><g>${twinkle(90, 22, 6)}</g>`,
				box: [
					-6,
					-6,
					150,
					150
				],
				anim: "bob"
			},
			{
				z: "front",
				svg: hangingStar(160, -10, 30, 11),
				box: [
					140,
					-12,
					40,
					60
				],
				anim: "sway",
				origin: [160, -10]
			},
			{
				z: "front",
				svg: hangingStar(186, -10, 50, 9),
				box: [
					168,
					-12,
					36,
					76
				],
				anim: "sway",
				delay: 1.3,
				origin: [186, -10]
			},
			{
				z: "front",
				svg: hangingStar(210, -10, 22, 7.5),
				box: [
					194,
					-12,
					32,
					46
				],
				anim: "sway",
				delay: 2.6,
				origin: [210, -10]
			},
			{
				z: "front",
				svg: `<g filter="url(#ds)">${cloudBank([
					[
						150,
						222,
						22
					],
					[
						178,
						206,
						28
					],
					[
						210,
						218,
						22
					],
					[
						232,
						230,
						16
					],
					[
						128,
						236,
						14
					]
				], 246)}</g>`,
				box: [
					100,
					170,
					160,
					82
				],
				anim: "bob",
				delay: 2
			},
			{
				z: "front",
				svg: `<g filter="url(#ds)">${cloudBank([
					[
						10,
						226,
						16
					],
					[
						32,
						216,
						20
					],
					[
						56,
						230,
						14
					]
				], 244)}</g>`,
				box: [
					-12,
					190,
					90,
					60
				],
				anim: "bob",
				delay: .6
			},
			tw$1(226, 120, 9, 0),
			tw$1(20, 160, 7, 1.1),
			tw$1(140, 14, 5, 2.2),
			tw$1(214, 168, 5, 3),
			mote(70, 210, 2.2, 0),
			mote(200, 120, 1.8, 1.6),
			mote(110, 230, 2, 2.8)
		];
		case 112: {
			const garland = `<path d="M-6 4Q120 58 246 4" stroke="#3a1606" stroke-width="2.6" fill="none"/>${Array.from({ length: 7 }, (_, k) => {
				return [8 + k * 30, 8 + Math.sin(k / 6 * Math.PI) * 18];
			}).map(([x, y], k) => `<circle cx="${f(x)}" cy="${f(y + 4)}" r="11" fill="${[
				"#ffd040",
				"#ff5a7a",
				"#5affd8"
			][k % 3]}" opacity=".7" filter="url(#b5)"/><path d="M${f(x - 3)} ${f(y - 1)}H${f(x + 3)}V${f(y + 2)}H${f(x - 3)}Z" fill="${GOLD_OL}"/><ellipse cx="${f(x)}" cy="${f(y + 6)}" rx="5.4" ry="6.8" fill="${[
				"#ffe680",
				"#ff8aa0",
				"#a0fff0"
			][k % 3]}" stroke="#3a1606" stroke-width="1.4"/><circle cx="${f(x - 1.4)}" cy="${f(y + 4.4)}" r="1.3" fill="#fff"/>`).join("")}`;
			return [
				{
					z: "back",
					svg: `<g filter="url(#b10)">${halo(120, 130, 116)}</g>`,
					box: [
						-20,
						-20,
						280,
						280
					],
					anim: "pulse",
					origin: [120, 130]
				},
				{
					z: "back",
					svg: garland,
					box: [
						-10,
						-6,
						260,
						56
					]
				},
				{
					z: "back",
					svg: `<g transform="translate(40 -6) scale(.62)" filter="url(#ds)">${bigFanous([
						"mTealG",
						"mAmberG",
						"mVioletG"
					])}</g>`,
					box: [
						14,
						-8,
						52,
						96
					],
					anim: "sway",
					delay: 2,
					origin: [40, -6]
				},
				{
					z: "front",
					svg: `<g filter="url(#b10)">${halo(200, 136, 44)}</g>`,
					box: [
						140,
						76,
						120,
						120
					],
					anim: "pulse",
					origin: [200, 136]
				},
				{
					z: "front",
					svg: `<g transform="translate(200 -10) scale(1.02)" filter="url(#ds)">${bigFanous([
						"mRedG",
						"mAmberG",
						"mTealG"
					])}</g>`,
					box: [
						164,
						-12,
						74,
						154
					],
					anim: "sway",
					origin: [200, -10]
				},
				tw$1(30, 150, 8, 0),
				tw$1(150, 228, 6, 1.4),
				tw$1(226, 196, 7, 2.6),
				tw$1(100, 10, 5, .8),
				mote(60, 220, 2.2, 0),
				mote(150, 214, 2, 1.3),
				mote(200, 222, 2.4, 2.4),
				mote(30, 200, 1.8, 3.2)
			];
		}
		case 126: {
			const beams = [
				[
					64,
					14,
					-.14
				],
				[
					120,
					18,
					0
				],
				[
					176,
					14,
					.14
				]
			].map(([x, w, s]) => `<path d="M${x - w} -24L${x + w} -24L${f(x + w * 2.4 + s * 260)} 250L${f(x - w * 2.4 + s * 260)} 250Z" fill="url(#mBeam)"/>`).join("");
			return [
				{
					z: "back",
					svg: `<g filter="url(#b10)">${halo(120, 120, 120, "mHaloV")}</g>`,
					box: [
						-24,
						-24,
						288,
						288
					],
					anim: "pulse",
					origin: [120, 120]
				},
				{
					z: "back",
					svg: `<g filter="url(#b5)" opacity=".75">${beams}</g>`,
					box: [
						-20,
						-30,
						280,
						290
					],
					anim: "pulse",
					delay: 1,
					origin: [120, -24]
				},
				{
					z: "back",
					svg: `<g filter="url(#b10)">${halo(196, 50, 50)}</g><g filter="url(#ds)">${bigMoon(196, 50, 38, -18, -12, 32)}</g>`,
					box: [
						140,
						-10,
						110,
						110
					],
					anim: "bob",
					delay: 1.5
				},
				{
					z: "front",
					svg: `<rect x="-10" y="176" width="260" height="70" fill="url(#mNight)" filter="url(#b5)"/>`,
					box: [
						-20,
						166,
						280,
						90
					]
				},
				{
					z: "front",
					svg: `<g filter="url(#ds)">${cloudBank([
						[
							8,
							218,
							20
						],
						[
							36,
							202,
							26
						],
						[
							70,
							214,
							22
						],
						[
							100,
							224,
							16
						]
					], 244, "#ffe9a8")}</g>`,
					box: [
						-16,
						170,
						140,
						80
					],
					anim: "bob",
					delay: .4
				},
				{
					z: "front",
					svg: `<g filter="url(#ds)">${cloudBank([
						[
							136,
							226,
							16
						],
						[
							166,
							208,
							26
						],
						[
							200,
							200,
							30
						],
						[
							232,
							216,
							22
						]
					], 246, "#ffe9a8")}</g>`,
					box: [
						114,
						164,
						144,
						88
					],
					anim: "bob",
					delay: 2.4
				},
				{
					z: "front",
					svg: `<g filter="url(#ds)"><path d="M120 -12V8" stroke="${GOLD_OL}" stroke-width="2.6"/><path d="M120 -12V8" stroke="#ffd85a" stroke-width="1.2"/>${halo(120, 22, 22)}<path d="${star(120, 22, 15.5, 8, .76)}" fill="${GOLD_OL}"/><path d="${star(120, 22, 13, 8, .76)}" fill="url(#mGold)"/><path d="${star(120, 22, 7, 8, .76)}" fill="#fff6c4"/><path d="${star(122, 25, 9, 8, .76)}" fill="#e88a10" opacity=".3"/></g>`,
					box: [
						96,
						-14,
						48,
						62
					],
					anim: "sway",
					origin: [120, -12]
				},
				tw$1(40, 60, 8, 0),
				tw$1(18, 130, 6, 1),
				tw$1(224, 130, 7, 2),
				tw$1(150, 8, 5, 3),
				tw$1(80, 20, 4, 2.5),
				mote(40, 230, 2.4, 0),
				mote(90, 236, 2, 1),
				mote(150, 234, 2.6, 2),
				mote(200, 236, 2, 3),
				mote(120, 230, 1.8, .5)
			];
		}
		case 226: {
			const starsA = Array.from({ length: 22 }, (_, k) => {
				const a = k * 137.5, r = 40 + k * 53 % 76;
				const [x, y] = [120 + r * Math.cos(a), 120 + r * Math.sin(a)];
				return `<circle cx="${f(x)}" cy="${f(y)}" r="${k % 5 ? .9 : 1.6}" fill="#fff"/>`;
			}).join("");
			const starsB = Array.from({ length: 22 }, (_, k) => {
				const a = k * 137.5 + 60, r = 44 + k * 37 % 72;
				const [x, y] = [120 + r * Math.cos(a), 120 + r * Math.sin(a)];
				return `<circle cx="${f(x)}" cy="${f(y)}" r="${k % 4 ? .8 : 1.4}" fill="#fff4c8"/>`;
			}).join("");
			const beam = (x, w, s2) => `<path d="M${x - w} -24L${x + w} -24L${f(x + w * 2.6 + s2 * 260)} 250L${f(x - w * 2.6 + s2 * 260)} 250Z" fill="url(#mBeam)"/>`;
			const moon = `${bigMoon(190, 50, 40, -19, -13, 34)}`;
			const pend = `<path d="M120 -14V6" stroke="${GOLD_OL}" stroke-width="2.8"/><path d="M120 -14V6" stroke="#ffd85a" stroke-width="1.3"/>
        <path d="${star(120, 24, 17, 8, .76)}" fill="${GOLD_OL}"/><path d="${star(120, 24, 14.5, 8, .76)}" fill="url(#mGold)"/>
        <path d="${star(122, 27, 10, 8, .76)}" fill="#c46a08" opacity=".35"/><path d="${star(118.5, 21.5, 8, 8, .76)}" fill="#fff6c4" opacity=".95"/>
        <circle cx="120" cy="24" r="4" fill="url(#mTealG)" stroke="${GOLD_OL}" stroke-width="1.4"/><circle cx="118.8" cy="22.8" r="1.3" fill="#fff"/>
        <path d="M120 41L123 47L120 53L117 47Z" fill="url(#mGold)" stroke="${GOLD_OL}" stroke-width="1.4"/>`;
			return [
				{
					z: "back",
					svg: `<circle cx="120" cy="120" r="122" fill="url(#mSky)"/><g filter="url(#neb)"><circle cx="120" cy="120" r="118" fill="#fff"/></g>`,
					box: [
						-6,
						-6,
						252,
						252
					]
				},
				{
					z: "back",
					svg: starsA,
					anim: "pulse",
					origin: [120, 120]
				},
				{
					z: "back",
					svg: starsB,
					anim: "pulse",
					delay: 1,
					origin: [120, 120]
				},
				{
					z: "back",
					svg: `<g filter="url(#b10)">${halo(120, 120, 124, "mHaloV")}</g>`,
					box: [
						-30,
						-30,
						300,
						300
					],
					anim: "pulse",
					delay: .5,
					origin: [120, 120]
				},
				{
					z: "back",
					svg: `<g filter="url(#b5)" opacity=".7">${beam(120, 18, 0)}</g>`,
					box: [
						-30,
						-30,
						300,
						290
					],
					anim: "pulse",
					origin: [120, -24]
				},
				{
					z: "back",
					svg: `<g filter="url(#b5)" opacity=".55">${beam(60, 12, -.16)}</g>`,
					box: [
						-60,
						-30,
						220,
						290
					],
					anim: "pulse",
					delay: .7,
					origin: [60, -24]
				},
				{
					z: "back",
					svg: `<g filter="url(#b5)" opacity=".55">${beam(180, 12, .16)}</g>`,
					box: [
						80,
						-30,
						220,
						290
					],
					anim: "pulse",
					delay: 1.4,
					origin: [180, -24]
				},
				{
					z: "back",
					svg: `<g filter="url(#b10)">${halo(190, 50, 62)}</g><g filter="url(#bloom)"><g filter="url(#ds)">${moon}</g></g>${paint(`<g>${moon}</g>`, .45)}`,
					box: [
						120,
						-20,
						130,
						130
					],
					anim: "bob",
					delay: 1.5
				},
				{
					z: "back",
					svg: `<g filter="url(#ds)">${paintedClouds([
						[
							20,
							200,
							18
						],
						[
							52,
							188,
							24
						],
						[
							88,
							196,
							20
						],
						[
							150,
							194,
							20
						],
						[
							186,
							186,
							24
						],
						[
							220,
							198,
							18
						]
					], 214, "#ffe9a8")}</g>`,
					box: [
						-10,
						150,
						260,
						70
					],
					anim: "bob",
					delay: 3
				},
				{
					z: "front",
					svg: `<rect x="-10" y="180" width="260" height="70" fill="url(#mNight)" filter="url(#b5)"/>`,
					box: [
						-20,
						170,
						280,
						84
					]
				},
				{
					z: "front",
					svg: `<g filter="url(#ds)">${paintedClouds([
						[
							4,
							222,
							20
						],
						[
							34,
							206,
							27
						],
						[
							70,
							218,
							22
						],
						[
							102,
							230,
							15
						]
					], 246, "#ffe9a8")}</g>`,
					box: [
						-20,
						170,
						140,
						80
					],
					anim: "bob",
					delay: .4
				},
				{
					z: "front",
					svg: `<g filter="url(#ds)">${paintedClouds([
						[
							136,
							230,
							15
						],
						[
							166,
							212,
							26
						],
						[
							202,
							202,
							31
						],
						[
							236,
							218,
							22
						]
					], 248, "#ffe9a8")}</g>`,
					box: [
						114,
						164,
						146,
						88
					],
					anim: "bob",
					delay: 2.4
				},
				{
					z: "front",
					svg: `<g filter="url(#b10)">${halo(120, 26, 30)}</g>`,
					box: [
						84,
						-10,
						72,
						72
					],
					anim: "pulse",
					origin: [120, 26]
				},
				{
					z: "front",
					svg: `<g filter="url(#bloom)"><g filter="url(#ds)">${pend}</g></g>`,
					box: [
						94,
						-16,
						52,
						74
					],
					anim: "sway",
					origin: [120, -14]
				},
				{
					z: "front",
					svg: `<path d="M0 0L46 18" stroke="url(#mBeam)" stroke-width="3" stroke-linecap="round" transform="rotate(180 23 9)"/><circle cx="46" cy="18" r="2.6" fill="#fff" filter="url(#b2)"/><circle cx="46" cy="18" r="1.4" fill="#fff"/>`,
					box: [
						10,
						6,
						50,
						26
					],
					anim: "shoot"
				},
				tw$1(36, 56, 9, 0),
				tw$1(16, 128, 6, 1),
				tw$1(226, 128, 8, 2),
				tw$1(150, 6, 5, 3),
				tw$1(78, 18, 4.5, 2.5),
				tw$1(206, 100, 4, .7),
				tw$1(56, 150, 4, 1.7),
				tw$1(232, 170, 5, 3.4),
				mote(40, 230, 2.6, 0),
				mote(90, 236, 2, 1),
				mote(150, 234, 2.8, 2),
				mote(200, 236, 2, 3),
				mote(120, 230, 1.8, .5),
				mote(66, 226, 1.6, 2.5),
				mote(178, 228, 1.8, 1.5),
				mote(226, 232, 1.6, 3.5)
			];
		}
	}
	return null;
}
//#endregion
//#region src/ui/deco/hqframes.ts
var P = (x, y) => `${f(x)} ${f(y)}`;
var at = (r, deg, cx = 120, cy = 120) => {
	const a = deg * Math.PI / 180;
	return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
};
/** A solid shaded object: hue-matched outline, gradient body, shadow on the bottom-right rim, rim light on the top-left. */
function solid(d, grad, ol, k = 3, sw = 3.2, eo = false) {
	const c = id("s"), rule = eo ? " fill-rule=\"evenodd\" clip-rule=\"evenodd\"" : "";
	return `<defs><clipPath id="${c}"><path d="${d}"${rule}/></clipPath></defs>
  <path d="${d}" fill="${ol}" stroke="${ol}" stroke-width="${sw * 2}" stroke-linejoin="round"${rule}/>
  <g clip-path="url(#${c})"><path d="${d}" fill="${ol}" opacity=".55"${rule}/><path d="${d}" fill="url(#${grad})" transform="translate(${-k * .7} ${-k})"${rule}/>
  <path d="${d}" fill="none" stroke="#fff" stroke-width="${k * 1.1}" opacity=".7" transform="translate(${k * .8} ${k})" filter="url(#b2)"/></g>`;
}
/** Sun rays from (x, y) that fade out with distance (not grey on a dark page). */
function rays(x, y, n, R, half, c = "#ffe08a", o = .5) {
	const m = id("rf");
	return `<defs><mask id="${m}" maskUnits="userSpaceOnUse" x="-200" y="-200" width="640" height="640"><circle cx="${x}" cy="${y}" r="${R}" fill="url(#mFade)"/></mask></defs><g mask="url(#${m})" opacity="${o}">${Array.from({ length: n }, (_, k) => `<path d="M${P(x, y)}L${P(...at(R, k * 360 / n - half, x, y))}L${P(...at(R, k * 360 / n + half, x, y))}Z" fill="${c}"/>`).join("")}</g>`;
}
/** A shaded sphere (pearl, planet, bead). */
function sphere(x, y, r, grad, ol) {
	return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r + 1.6)}" fill="${ol}"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="url(#${grad})"/>
  <circle cx="${f(x + r * .25)}" cy="${f(y + r * .3)}" r="${f(r * .7)}" fill="${ol}" opacity=".25" filter="url(#b2)"/>
  <ellipse cx="${f(x - r * .35)}" cy="${f(y - r * .4)}" rx="${f(r * .32)}" ry="${f(r * .22)}" fill="#fff" opacity=".95" transform="rotate(-35 ${f(x - r * .35)} ${f(y - r * .4)})"/>`;
}
/** A faceted gem in a gold collet. */
function gemHQ(x, y, r, grad) {
	const oct = (R) => `M${Array.from({ length: 8 }, (_, k) => P(...at(R, k * 45 + 22.5, x, y))).join("L")}Z`;
	return `${solid(oct(r + 4), "mGold", GOLD_OL, 1.6, 2)}<path d="${oct(r)}" fill="url(#${grad})" stroke="${GOLD_OL}" stroke-width="1.4"/>
  <path d="${oct(r * .5)}" fill="#fff" opacity=".28"/>${Array.from({ length: 8 }, (_, k) => `<path d="M${P(...at(r * .5, k * 45 + 22.5, x, y))}L${P(...at(r, k * 45 + 22.5, x, y))}" stroke="#fff" stroke-width=".8" opacity=".4"/>`).join("")}
  <path d="M${P(x - r * .55, y - r * .15)}L${P(x - r * .15, y - r * .6)}" stroke="#fff" stroke-width="${f(r * .28)}" stroke-linecap="round" opacity=".95"/>`;
}
/** A leaf shape from (x, y) pointing at angle a (deg), length L, width w. */
var leafD = (x, y, a, L, w) => {
	const r = a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), q = (u, v) => P(x + u * c - v * s, y + u * s + v * c);
	return `M${q(0, 0)}C${q(L * .3, -w)} ${q(L * .75, -w * .8)} ${q(L, 0)}C${q(L * .75, w * .8)} ${q(L * .3, w)} ${q(0, 0)}Z`;
};
var leafVein = (x, y, a, L, c = "#fff") => {
	const r = a * Math.PI / 180;
	return `<path d="M${P(x + Math.cos(r) * L * .12, y + Math.sin(r) * L * .12)}L${P(x + Math.cos(r) * L * .85, y + Math.sin(r) * L * .85)}" stroke="${c}" stroke-width="1.3" opacity=".55" stroke-linecap="round"/>`;
};
var leafHQ = (x, y, a, L, w, grad = "mLeaf", ol = "#0a4a22") => `${solid(leafD(x, y, a, L, w), grad, ol, 2, 2.2)}${leafVein(x, y, a, L)}`;
/** A wreath of leaves round the avatar from angle a0 to a1 (deg, clockwise), leaves pointing along it. */
function wreath(a0, a1, n, r, grad, ol, L = 22, w = 8) {
	let s = "";
	for (let i = 0; i < n; i++) {
		const a = a0 + (a1 - a0) * i / (n - 1), dir = a1 > a0 ? 90 : -90, [x, y] = at(r, a);
		s += leafHQ(x, y, a + dir - (a1 > a0 ? 28 : -28), L, w, grad, ol) + leafHQ(x, y, a + dir + (a1 > a0 ? 28 : -28) + 180 - 180 + (a1 > a0 ? -0 : 0) + (a1 > a0 ? 56 : -56), L * .85, w * .9, grad, ol);
	}
	return s;
}
/** A ribbon bow at (x, y). */
function bow(x, y, grad, ol, s = 1) {
	const g = (d) => solid(d, grad, ol, 2, 2.4);
	return `<g transform="translate(${x} ${y}) scale(${s})">${g("M-4 4L-16 34L-8 30L-2 38L4 8Z")}${g("M4 4L16 34L8 30L2 38L-4 8Z")}${g("M0 0C-10 -14 -30 -14 -30 -2C-30 10 -12 8 0 2Z")}${g("M0 0C10 -14 30 -14 30 -2C30 10 12 8 0 2Z")}${g("M-6 -6H6V6H-6Z")}</g>`;
}
/** A glossy band round the avatar (the plain-ring frames). */
var band = (r, w, grad, ol) => solid(`M${P(120 - r - w / 2, 120)}A${r + w / 2} ${r + w / 2} 0 1 0 ${P(120 + r + w / 2, 120)}A${r + w / 2} ${r + w / 2} 0 1 0 ${P(120 - r - w / 2, 120)}ZM${P(120 - r + w / 2, 120)}A${r - w / 2} ${r - w / 2} 0 1 1 ${P(120 + r - w / 2, 120)}A${r - w / 2} ${r - w / 2} 0 1 1 ${P(120 - r + w / 2, 120)}Z`, grad, ol, 2, 2.4, true);
/** A five-point gold star with shading. */
var goldStar = (x, y, R, k = 5) => solid(star(x, y, R, k, .5), "mGold", GOLD_OL, R * .14, 2.2);
var tierGrad$1 = (c) => {
	const g = id("tg");
	return {
		g,
		d: `<defs><linearGradient id="${g}" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity=".7"/></linearGradient></defs>`
	};
};
var TIER = [
	"#c47a4c",
	"#a9b0f2",
	"#5fcfc0",
	"#e891aa",
	"#f2c14e"
];
var TIER_OL = [
	"#5a2a10",
	"#3a3a8a",
	"#0a5a52",
	"#8a2a4a",
	GOLD_OL
];
var back = (svg, box, extra = {}) => ({
	z: "back",
	svg,
	box,
	...extra
});
var front = (svg, box, extra = {}) => ({
	z: "front",
	svg,
	box,
	...extra
});
var glowP = (grad, r = 118, x = 120, y = 120) => back(`<g filter="url(#b10)">${halo(x, y, r, grad)}</g>`, [
	x - r - 24,
	y - r - 24,
	2 * r + 48,
	2 * r + 48
], {
	anim: "pulse",
	origin: [x, y]
});
function hqFrame(fr, tier = 0) {
	switch (fr) {
		case 0: {
			const t = Math.max(0, Math.min(4, tier)), g = tierGrad$1(TIER[t]);
			return [
				front(`${g.d}${band(86, 9, g.g, TIER_OL[t])}`),
				tw$1(196, 50, 6, 0),
				tw$1(40, 190, 5, 1.2)
			];
		}
		case 1: return [
			glowP("mHalo", 120),
			front(band(86, 8, "mGold", GOLD_OL)),
			tw$1(200, 40, 9, 0),
			tw$1(30, 70, 6, .8),
			tw$1(210, 190, 6, 1.6),
			mote(60, 220, 2, 0),
			mote(180, 226, 2, 2)
		];
		case 2: return [
			glowP("mHaloG", 116),
			front(`${band(86, 8, "mGold", GOLD_OL)}`),
			front(`${leafHQ(54, 196, 150, 30, 10, "mEmerald", "#05402a")}${leafHQ(54, 196, 200, 26, 9, "mEmerald", "#05402a")}${leafHQ(186, 196, 30, 30, 10, "mEmerald", "#05402a")}${leafHQ(186, 196, -20, 26, 9, "mEmerald", "#05402a")}${gemHQ(46, 120, 9, "mEmerald")}${gemHQ(194, 120, 9, "mEmerald")}`),
			front(`<path d="M120 12V26" stroke="${GOLD_OL}" stroke-width="3"/>${gemHQ(120, 36, 15, "mEmerald")}`, [
				96,
				6,
				48,
				56
			], {
				anim: "sway",
				origin: [120, 12]
			}),
			tw$1(150, 18, 6, 0),
			tw$1(30, 160, 5, 1.4)
		];
		case 3: {
			const stars = [
				0,
				72,
				144,
				216,
				288
			].map((a) => goldStar(...at(100, a), 9)).join("");
			return [
				glowP("mHaloV", 118),
				front(band(86, 8, "mVioletG", "#2a1a6a")),
				front(stars, [
					0,
					0,
					240,
					240
				], {
					anim: "orbit",
					origin: [120, 120]
				}),
				front(`<g filter="url(#ds)">${bigMoon(196, 44, 26, -11, -8, 22)}</g>`, [
					160,
					8,
					72,
					72
				], { anim: "bob" }),
				tw$1(30, 40, 7, 0),
				tw$1(214, 200, 6, 1.1),
				tw$1(30, 200, 5, 2.2)
			];
		}
		case 4: {
			const rays = Array.from({ length: 16 }, (_, k) => {
				const a = k * 22.5;
				return solid(`M${P(...at(84, a - 7))}L${P(...at(k % 2 ? 108 : 120, a))}L${P(...at(84, a + 7))}Z`, "mSun", GOLD_OL, 1.6, 2);
			}).join("");
			return [
				glowP("mHalo", 120),
				back(rays, [
					-10,
					-10,
					260,
					260
				], {
					anim: "orbitSlow",
					origin: [120, 120]
				}),
				front(band(86, 8, "mGold", GOLD_OL)),
				front(`<g filter="url(#ds)">${sphere(120, 24, 15, "mSun", GOLD_OL)}</g>`, [
					96,
					0,
					48,
					50
				], { anim: "bob" }),
				tw$1(40, 40, 7, 0),
				tw$1(200, 200, 6, 1.5)
			];
		}
		case 5:
		case 6:
		case 7: {
			const m = [
				"mGold",
				"mSilver",
				"mBronze"
			][fr - 5], ol = [
				GOLD_OL,
				"#3a4458",
				"#5a2a10"
			][fr - 5], rib = [
				"mRuby",
				"mSapph",
				"mEmerald"
			][fr - 5], rol = [
				"#6a0420",
				"#0a1f6a",
				"#05402a"
			][fr - 5];
			return [
				fr === 5 ? glowP("mHalo", 116) : glowP(fr === 6 ? "mHaloB" : "mHaloR", 112),
				front(`${wreath(115, 255, 8, 92, m, ol)}${wreath(65, -75, 8, 92, m, ol)}`, [
					-10,
					-10,
					260,
					260
				]),
				front(bow(120, 206, rib, rol, 1), [
					86,
					190,
					68,
					56
				]),
				front(goldStar(120, 22, 13), [
					100,
					2,
					40,
					40
				], {
					anim: "pop",
					origin: [120, 22]
				}),
				tw$1(200, 40, 6, 0),
				tw$1(36, 50, 5, 1.3)
			];
		}
		case 8: {
			const pearls = Array.from({ length: 26 }, (_, k) => sphere(...at(90, k * (360 / 26)), 6, "mPearl", "#6a5a8a")).join("");
			return [
				glowP("mHaloV", 110),
				front(pearls),
				front(`<path d="M120 196V206" stroke="#8a7aa8" stroke-width="2"/>${solid("M120 204C130 216 134 226 134 232A14 14 0 0 1 106 232C106 226 110 216 120 204Z", "mPearl", "#6a5a8a", 2.4, 2.4)}`, [
					102,
					192,
					36,
					60
				], {
					anim: "sway",
					origin: [120, 196]
				}),
				tw$1(200, 40, 7, 0),
				tw$1(36, 60, 5, 1)
			];
		}
		case 9: return hqPieces(109);
		case 10: {
			const tiles = Array.from({ length: 16 }, (_, k) => {
				const a = k * 22.5;
				return solid(`M${P(...at(86, a - 9))}L${P(...at(116, a))}L${P(...at(86, a + 9))}L${P(...at(98, a))}Z`, [
					"mTealG",
					"mCobalt",
					"mAmberG",
					"mRuby"
				][k % 4], "#1a1a4a", 1.4, 1.8);
			}).join("");
			return [
				glowP("mHaloT", 118),
				back(tiles, [
					-10,
					-10,
					260,
					260
				], {
					anim: "orbitSlow",
					origin: [120, 120]
				}),
				front(`${band(86, 8, "mGlaze", "#1a2a6a")}${[
					0,
					90,
					180,
					270
				].map((a) => solid(khatam(...at(86, a - 90), 10), "mTealG", "#0a3a4a", 1.4, 2)).join("")}`),
				tw$1(206, 30, 7, 0),
				tw$1(30, 210, 6, 1.2)
			];
		}
		case 11: {
			const cur = (y, a, grad, w) => `<path d="M-20 ${y}C30 ${y - a} 70 ${y + a} 120 ${y - a * .4}C170 ${y - a * 1.4} 210 ${y + a * .6} 260 ${y - a * .6}" stroke="url(#${grad})" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
			const fade = (cy, rx, ry, inner) => {
				const m = id("af");
				return `<defs><mask id="${m}" maskUnits="userSpaceOnUse" x="-200" y="-200" width="640" height="640"><ellipse cx="120" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#mFade)"/></mask></defs><g mask="url(#${m})">${inner}</g>`;
			};
			return [
				back(fade(50, 170, 110, `<g filter="url(#b5)">${cur(40, 30, "mAurora2", 34)}${cur(40, 30, "mAurora2", 20)}</g><g filter="url(#b10)">${cur(60, 26, "mAurora2", 50)}</g>`), [
					-60,
					-70,
					360,
					240
				], { anim: "bob" }),
				back(fade(40, 150, 70, `<g filter="url(#b5)" opacity=".9">${cur(40, 22, "mAurora2", 18)}</g>`), [
					-40,
					-40,
					320,
					160
				], {
					anim: "bob",
					delay: 2
				}),
				glowP("mHaloT", 114),
				front(band(86, 7, "mSilver", "#3a4458")),
				front(`<g filter="url(#ds)">${[
					[
						40,
						210,
						9
					],
					[
						200,
						214,
						8
					],
					[
						120,
						226,
						6
					]
				].map(([x, y, r]) => solid(star(x, y, r, 6, .45), "mCrystal", "#3a4a9a", 1.4, 1.8)).join("")}</g>`, [
					20,
					190,
					200,
					50
				]),
				tw$1(30, 30, 7, 0),
				tw$1(210, 40, 6, .9),
				tw$1(206, 170, 6, 1.8),
				tw$1(40, 160, 5, 2.6),
				mote(80, 220, 1.8, 0, "#b8fff0"),
				mote(170, 226, 1.8, 2, "#e8c8ff")
			];
		}
		case 12: return hqPieces(112);
		case 13: {
			const petals = Array.from({ length: 16 }, (_, k) => solid(leafD(...at(78, k * 22.5), k * 22.5, 44, 13), k % 2 ? "mGold" : "mAmberG", GOLD_OL, 2, 2)).join("");
			return [
				glowP("mHalo", 120),
				back(petals, [
					-10,
					-10,
					260,
					260
				], {
					anim: "orbitSlow",
					origin: [120, 120]
				}),
				front(band(86, 8, "mGold", GOLD_OL)),
				front(`${solid("M100 196L84 246L98 238L106 250L116 200Z", "mRuby", "#6a0420", 2, 2.4)}${solid("M140 196L156 246L142 238L134 250L124 200Z", "mRuby", "#6a0420", 2, 2.4)}${gemHQ(120, 200, 12, "mRuby")}`, [
					76,
					180,
					88,
					74
				], {
					anim: "sway",
					origin: [120, 196]
				}),
				tw$1(30, 40, 7, 0),
				tw$1(210, 40, 6, 1.3)
			];
		}
		case 14: {
			const crown = `<g transform="rotate(-10 120 36)">${solid("M70 58L64 14L90 34L104 4L120 28L136 4L150 34L176 14L170 58Z", "mGold", GOLD_OL, 3, 3)}${solid("M68 52H172V66H68Z", "mGoldD", GOLD_OL, 2, 2.6)}${[
				[64, 14],
				[104, 4],
				[136, 4],
				[176, 14]
			].map(([x, y]) => sphere(x, y - 3, 5, "mPearl", "#6a5a8a")).join("")}${gemHQ(120, 40, 9, "mRuby")}${gemHQ(90, 46, 5.5, "mSapph")}${gemHQ(150, 46, 5.5, "mSapph")}${[
				84,
				100,
				140,
				156
			].map((x) => sphere(x, 59, 3, "mRuby", "#6a0420")).join("")}</g>`;
			return [
				glowP("mHaloR", 116),
				front(band(86, 8, "mRuby", "#6a0420")),
				front(`<g filter="url(#ds)">${crown}</g>`, [
					50,
					-14,
					140,
					92
				], { anim: "bob" }),
				tw$1(196, 20, 8, 0),
				tw$1(40, 40, 6, 1.2),
				tw$1(210, 190, 6, 2.2),
				mote(60, 220, 2, 0),
				mote(190, 220, 2, 2)
			];
		}
		case 15: {
			const shard = (x, y, a, L, w) => {
				const r = a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), q = (u, v) => P(x + u * c - v * s, y + u * s + v * c);
				return solid(`M${q(0, -w)}L${q(L * .8, -w * .8)}L${q(L, 0)}L${q(L * .8, w * .8)}L${q(0, w)}Z`, "mSapph", "#0a1f6a", 2, 2.4) + `<path d="M${q(L * .1, 0)}L${q(L * .9, 0)}" stroke="#fff" stroke-width="1.4" opacity=".6"/>`;
			};
			return [
				glowP("mHaloB", 120),
				front(band(86, 7, "mCrystal", "#2a3a8a")),
				front(`<g filter="url(#ds)">${shard(40, 236, -100, 54, 10)}${shard(30, 236, -125, 40, 8)}${shard(54, 236, -78, 36, 7)}${shard(200, 236, -80, 54, 10)}${shard(210, 236, -55, 40, 8)}${shard(186, 236, -102, 36, 7)}</g>`, [
					0,
					160,
					240,
					84
				]),
				front(`<g filter="url(#ds)">${shard(120, 30, -90, 30, 7)}</g>`, [
					104,
					-6,
					32,
					40
				], { anim: "bob" }),
				tw$1(40, 150, 7, 0),
				tw$1(204, 140, 7, 1),
				tw$1(120, 8, 6, 2),
				mote(70, 210, 2, 0, "#c8e4ff"),
				mote(170, 214, 2, 2, "#c8e4ff")
			];
		}
		case 16: {
			const roseHQ = (x, y, r) => `${sphere(x, y, r, "mRose", "#7a0a34")}<path d="M${P(x - r * .5, y)}C${P(x - r * .5, y - r * .6)} ${P(x + r * .5, y - r * .6)} ${P(x + r * .45, y + r * .1)}M${P(x - r * .25, y + r * .1)}C${P(x - r * .2, y - r * .3)} ${P(x + r * .25, y - r * .25)} ${P(x + r * .2, y + r * .2)}M${P(x - r * .7, y + r * .35)}C${P(x - r * .2, y + r * .75)} ${P(x + r * .4, y + r * .7)} ${P(x + r * .7, y + r * .3)}" stroke="#7a0a34" stroke-width="1.6" fill="none" opacity=".75"/>`;
			return [
				glowP("mHaloR", 112),
				back(`<path d="M30 220C10 150 30 70 90 30" stroke="#0a4a22" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M30 220C10 150 30 70 90 30" stroke="#3ab84a" stroke-width="3.4" fill="none" stroke-linecap="round"/>${leafHQ(22, 150, 190, 22, 8)}${leafHQ(36, 92, 220, 22, 8)}${leafHQ(62, 52, 250, 20, 7)}`),
				front(`<g filter="url(#ds)">${leafHQ(50, 214, 160, 30, 11)}${leafHQ(64, 222, 110, 28, 10)}${leafHQ(84, 206, 60, 26, 9)}${roseHQ(44, 196, 18)}${roseHQ(76, 214, 15)}${roseHQ(30, 226, 12)}</g>`, [
					0,
					160,
					120,
					84
				]),
				front(`<g filter="url(#ds)">${leafHQ(196, 50, -30, 20, 8)}${roseHQ(196, 40, 12)}</g>`, [
					170,
					14,
					60,
					56
				], {
					anim: "bloom",
					origin: [196, 40]
				}),
				front(solid("M0 -7C6 -7 8 -2 8 0C8 5 3 8 0 8C-3 5 -5 0 0 -7Z", "mRose", "#7a0a34", 1.4, 1.6).replace(/M0 -7/, "M0 -7"), void 0, {}) && front(`<g transform="translate(206 70)">${solid("M0 -7C6 -7 8 -2 8 0C8 5 3 8 0 8C-3 5 -5 0 0 -7Z", "mRose", "#7a0a34", 1.4, 1.6)}</g>`, [
					194,
					58,
					24,
					24
				], {
					anim: "fall",
					delay: 0,
					origin: [206, 70]
				}),
				front(`<g transform="translate(150 20)">${solid("M0 -7C6 -7 8 -2 8 0C8 5 3 8 0 8C-3 5 -5 0 0 -7Z", "mRose", "#7a0a34", 1.4, 1.6)}</g>`, [
					138,
					8,
					24,
					24
				], {
					anim: "fall",
					delay: 2,
					origin: [150, 20]
				}),
				tw$1(210, 140, 6, .6),
				tw$1(120, 10, 5, 1.8)
			];
		}
		case 17: return [
			back(rays(186, 150, 12, 170, 3.4, "#ffd68a", .6), [
				0,
				-40,
				360,
				360
			], {
				anim: "orbitSlow",
				origin: [186, 150]
			}),
			back(`<g filter="url(#b10)">${halo(186, 150, 70)}</g>${sphere(186, 150, 40, "mSun", "#a04a0a")}`, [
				120,
				84,
				132,
				132
			], {
				anim: "pulse",
				origin: [186, 150]
			}),
			front(`<g filter="url(#ds)">${cloudBank([
				[
					100,
					228,
					18
				],
				[
					130,
					212,
					24
				],
				[
					166,
					204,
					30
				],
				[
					204,
					214,
					26
				],
				[
					236,
					228,
					16
				]
			], 246, "#ffd0a0")}</g>`, [
				70,
				166,
				186,
				86
			], { anim: "bob" }),
			front(`<g filter="url(#ds)">${cloudBank([
				[
					6,
					214,
					16
				],
				[
					30,
					200,
					22
				],
				[
					58,
					214,
					16
				]
			], 232, "#ffd0a0")}</g>`, [
				-16,
				172,
				96,
				66
			], {
				anim: "bob",
				delay: 2
			}),
			tw$1(40, 40, 7, 0),
			tw$1(70, 14, 5, 1.2),
			tw$1(150, 30, 5, 2.4)
		];
		case 18: {
			const arch = solid("M14 240V112C14 52 62 14 120 -6C178 14 226 52 226 112V240H200V112C200 66 164 38 120 22C76 38 40 66 40 112V240Z", "mJade", "#0a4a36", 3, 3);
			return [
				glowP("mHaloG", 116),
				back(`<g filter="url(#ds)">${arch}${[
					[27, 150],
					[213, 150],
					[120, 6]
				].map(([x, y]) => solid(khatam(x, y, 7), "mGold", GOLD_OL, 1.4, 1.8)).join("")}</g>`, [
					0,
					-14,
					240,
					260
				]),
				front(`<g transform="translate(46 34) scale(.46)" filter="url(#ds)">${bigFanous([
					"mTealG",
					"mAmberG",
					"mRedG"
				])}</g>`, [
					30,
					32,
					34,
					66
				], {
					anim: "sway",
					origin: [46, 34]
				}),
				front(`<g transform="translate(194 34) scale(.46)" filter="url(#ds)">${bigFanous([
					"mRedG",
					"mAmberG",
					"mTealG"
				])}</g>`, [
					178,
					32,
					34,
					66
				], {
					anim: "sway",
					delay: 2,
					origin: [194, 34]
				}),
				tw$1(120, 30, 7, 0),
				tw$1(20, 60, 5, 1.4),
				mote(80, 220, 2, 0),
				mote(160, 222, 2, 2)
			];
		}
		case 19: {
			const arch = solid("M14 240V112C14 52 62 14 120 -6C178 14 226 52 226 112V240H202V112C202 66 166 38 120 22C74 38 38 66 38 112V240Z", "mCrystal", "#3a4a9a", 3, 3);
			return [
				glowP("mHaloB", 120),
				back(`<g filter="url(#ds)">${arch}</g><path d="M20 140C20 80 60 30 110 8" stroke="#fff" stroke-width="3" fill="none" opacity=".8" filter="url(#b2)"/>`, [
					0,
					-14,
					240,
					260
				]),
				front(`<g filter="url(#ds)">${solid("M120 -6L138 14L120 42L102 14Z", "mCrystal", "#3a4a9a", 2.4, 2.6)}<path d="M102 14H138M120 -6L114 14L120 42L126 14Z" stroke="#fff" stroke-width="1" fill="none" opacity=".6"/></g>`, [
					96,
					-12,
					48,
					60
				], { anim: "bob" }),
				tw$1(120, -2, 10, 0, "#e8f6ff"),
				tw$1(30, 100, 7, 1, "#e8f6ff"),
				tw$1(210, 150, 7, 2, "#e8f6ff"),
				tw$1(60, 20, 5, 3, "#e8f6ff"),
				mote(70, 220, 2, 0, "#e0f0ff"),
				mote(170, 220, 2, 2, "#e0f0ff")
			];
		}
		case 20: {
			const emb = Array.from({ length: 7 }, (_, k) => `<path d="${khatam(30 + k * 30, 38, 7)}" fill="none" stroke="url(#mGold)" stroke-width="1.6"/><circle cx="${45 + k * 30}" cy="38" r="2" fill="url(#mGold)"/>`).join("");
			const drape = solid("M0 20C40 10 80 6 120 6C160 6 200 10 240 20V244H206C206 170 176 112 120 112C64 112 34 170 34 244H0Z", "mKiswah", "#000000", 3, 2.6);
			return [
				glowP("mHalo", 112, 120, 120),
				back(`<g filter="url(#ds)">${drape}</g>${[
					24,
					52,
					188,
					216
				].map((x) => `<path d="M${x} 60V236" stroke="#000" stroke-width="2" opacity=".35"/><path d="M${x + 3} 60V236" stroke="#6a6878" stroke-width="1" opacity=".35"/>`).join("")}`, [
					-4,
					0,
					248,
					250
				]),
				back(`${solid("M0 24C40 14 80 10 120 10C160 10 200 14 240 24V52C200 42 160 38 120 38C80 38 40 42 0 52Z", "mGold", GOLD_OL, 2, 2.4)}<g transform="translate(0 0)">${emb}</g>`, [
					-4,
					4,
					248,
					54
				]),
				front(`<g filter="url(#ds)">${solid(khatam(120, 30, 22), "mGold", GOLD_OL, 2.4, 2.6)}${solid(khatam(120, 30, 12), "mKiswah", "#000", 1.4, 1.4)}${sphere(120, 30, 5, "mGold", GOLD_OL)}</g>`, [
					94,
					4,
					52,
					52
				]),
				tw$1(200, 60, 7, 0),
				tw$1(40, 70, 6, 1.4),
				mote(60, 224, 2, 0),
				mote(180, 228, 2, 2)
			];
		}
		case 21: {
			const minaret = (x) => `${solid(`M${x - 8} 244V70H${x + 8}V244Z`, "mGold", GOLD_OL, 2, 2.6)}${solid(`M${x - 12} 72H${x + 12}V82H${x - 12}Z`, "mTealG", "#0a4a4a", 1.4, 2)}${solid(`M${x - 8} 70C${x - 8} 54 ${x} 40 ${x} 30C${x} 40 ${x + 8} 54 ${x + 8} 70Z`, "mGold", GOLD_OL, 1.6, 2.4)}${solid(`M${x - 12} 150H${x + 12}V158H${x - 12}Z`, "mTealG", "#0a4a4a", 1.4, 2)}`;
			const dome = `${solid("M56 96C56 38 86 6 120 0C154 6 184 38 184 96Z", "mGold", GOLD_OL, 3.4, 3)}${solid("M50 92H190V104H50Z", "mTealG", "#0a4a4a", 1.6, 2.4)}${[
				78,
				102,
				138,
				162
			].map((x) => `<path d="M${x} 58V86" stroke="${GOLD_OL}" stroke-width="1.4" opacity=".4"/>`).join("")}<path d="M120 0V-14" stroke="${GOLD_OL}" stroke-width="3"/>`;
			return [
				glowP("mHaloT", 118),
				back(`<g filter="url(#ds)">${minaret(20)}${minaret(220)}${dome}</g>`, [
					0,
					-20,
					240,
					264
				]),
				back(`<g filter="url(#ds)">${bigMoon(122, -24, 10, 5, -4, 8.6)}</g>`, [
					104,
					-40,
					34,
					32
				], { anim: "bob" }),
				tw$1(60, 20, 6, 0),
				tw$1(180, 20, 6, 1.2),
				mote(70, 226, 2, 0, "#b8fff2"),
				mote(170, 226, 2, 2, "#b8fff2")
			];
		}
		case 22: {
			const tulip = (x, y, a, s, grad, ol) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${solid("M0 0C-4 -10 -2 -22 0 -32", "mLeaf", "#0a4a22", 1, 1)}<path d="M0 0V-30" stroke="#0a4a22" stroke-width="4"/><path d="M0 0V-30" stroke="#3ab84a" stroke-width="2"/>${leafHQ(0, -6, -120, 22, 6)}${solid("M0 -28C-12 -30 -15 -44 -11 -56L-5 -46L0 -60L5 -46L11 -56C15 -44 12 -30 0 -28Z", grad, ol, 2, 2.4)}</g>`;
			return [
				glowP("mHaloB", 114),
				front(band(86, 9, "mGlaze", "#1a2a6a")),
				front(`<g filter="url(#ds)">${tulip(40, 234, -28, 1.05, "mCobalt", "#0a1a5a")}${tulip(58, 238, -8, .9, "mRedG", "#7a0a2a")}${tulip(22, 232, -52, .8, "mRedG", "#7a0a2a")}${tulip(200, 234, 28, 1.05, "mCobalt", "#0a1a5a")}${tulip(182, 238, 8, .9, "mRedG", "#7a0a2a")}${tulip(218, 232, 52, .8, "mRedG", "#7a0a2a")}</g>`, [
					-10,
					150,
					260,
					94
				], { anim: "bob" }),
				front(`<g filter="url(#ds)">${tulip(120, 34, 0, .6, "mCobalt", "#0a1a5a")}</g>`, [
					104,
					-6,
					32,
					44
				], {
					anim: "bloom",
					origin: [120, 34]
				}),
				tw$1(200, 40, 7, 0, "#e0ecff"),
				tw$1(40, 50, 6, 1.2, "#e0ecff")
			];
		}
		case 23: {
			const sky = `<circle cx="120" cy="120" r="116" fill="url(#mSunset)"/>`;
			const masjid = `<path d="M-6 244V206H24V170L30 156L36 170V206H70Q70 170 100 160Q130 170 130 206H150V188H160V180L164 172L168 180V188H178V206H246V244Z" fill="#2a1240" stroke="#14061e" stroke-width="2.4" stroke-linejoin="round"/>${[
				44,
				100,
				196,
				220
			].map((x) => `<path d="M${x - 4} 228V218Q${x} 212 ${x + 4} 218V228Z" fill="#ffcf6b" opacity=".9"/>`).join("")}<path d="M100 160V150" stroke="#2a1240" stroke-width="2.4"/>`;
			return [
				back(`<g filter="url(#b5)">${sky}</g>`, [
					-10,
					-10,
					260,
					260
				]),
				back(`<g filter="url(#b10)">${halo(120, 196, 60)}</g>${sphere(120, 196, 32, "mSun", "#a04a0a")}`, [
					70,
					140,
					100,
					100
				], {
					anim: "pulse",
					origin: [120, 196]
				}),
				front(`<g filter="url(#ds)">${masjid}</g>`, [
					-10,
					140,
					260,
					108
				]),
				front(`<path d="M0 0Q5 -5 10 0Q15 -5 20 0" stroke="#2a1240" stroke-width="2.6" fill="none" stroke-linecap="round" transform="translate(170 40)"/><path d="M0 0Q4 -4 8 0Q12 -4 16 0" stroke="#2a1240" stroke-width="2.2" fill="none" stroke-linecap="round" transform="translate(194 60)"/>`, [
					164,
					30,
					56,
					40
				], { anim: "drift" }),
				tw$1(50, 40, 6, 0),
				tw$1(30, 90, 4, 1.4)
			];
		}
		case 24: {
			const big = solid(khatam(120, 120, 118), "mTealG", "#0a3a4a", 3, 3) + `<path d="${khatam(120, 120, 104)}" fill="none" stroke="url(#mGold)" stroke-width="3"/>`;
			const small = [
				0,
				45,
				90,
				135,
				180,
				225,
				270,
				315
			].map((a) => solid(khatam(...at(98, a), 10), "mGold", GOLD_OL, 1.4, 2) + sphere(...at(98, a), 3.4, "mTealG", "#0a3a4a")).join("");
			return [
				glowP("mHaloT", 120),
				back(`<g filter="url(#ds)">${big}</g>`, [
					-6,
					-6,
					252,
					252
				], {
					anim: "orbitSlow",
					origin: [120, 120]
				}),
				front(band(86, 8, "mGold", GOLD_OL)),
				front(small, [
					0,
					0,
					240,
					240
				], {
					anim: "orbitRev",
					origin: [120, 120]
				}),
				tw$1(214, 20, 8, 0),
				tw$1(26, 220, 7, 1.4)
			];
		}
		case 25: {
			const pearls = Array.from({ length: 24 }, (_, k) => sphere(...at(90, k * 15), 5.4, "mPearl", "#6a5a8a")).join("");
			const roseHQ = (x, y, r) => `${sphere(x, y, r, "mRose", "#7a0a34")}<path d="M${P(x - r * .5, y)}C${P(x - r * .5, y - r * .6)} ${P(x + r * .5, y - r * .6)} ${P(x + r * .45, y + r * .1)}M${P(x - r * .7, y + r * .35)}C${P(x - r * .2, y + r * .75)} ${P(x + r * .4, y + r * .7)} ${P(x + r * .7, y + r * .3)}" stroke="#7a0a34" stroke-width="1.6" fill="none" opacity=".75"/>`;
			return [
				glowP("mHaloR", 114),
				front(pearls),
				front(`<g filter="url(#ds)">${leafHQ(96, 212, 170, 24, 9)}${leafHQ(144, 212, 10, 24, 9)}${roseHQ(104, 208, 13)}${roseHQ(136, 208, 13)}${roseHQ(120, 220, 15)}</g>`, [
					66,
					186,
					108,
					56
				]),
				front(`<path d="M120 8V22" stroke="#8a7aa8" stroke-width="2"/>${solid("M120 20L130 34L120 48L110 34Z", "mRoseGold", "#7a3a2a", 2, 2.2)}${sphere(120, 34, 4, "mRose", "#7a0a34")}`, [
					104,
					4,
					32,
					50
				], {
					anim: "sway",
					origin: [120, 8]
				}),
				tw$1(200, 50, 7, 0),
				tw$1(40, 60, 6, 1.2)
			];
		}
		case 26: return hqPieces(126);
		case 27: {
			const rr = rays(120, 120, 14, 170, 4, "#fff0b0", .6);
			const door = (x, flip) => `<g transform="translate(${x} 0) scale(${flip} 1)">${solid("M0 244V96C0 58 26 30 60 16V244Z", "mGold", GOLD_OL, 3, 3)}${[
				56,
				100,
				144,
				188
			].map((y) => solid(khatam(30, y, 12), "mAmberG", GOLD_OL, 1.4, 1.8) + sphere(30, y, 3.6, "mTealG", "#0a3a4a")).join("")}</g>`;
			const flower = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${[
				0,
				72,
				144,
				216,
				288
			].map((a) => `<g transform="rotate(${a})">${solid("M0 0C-8 -6 -7 -20 0 -22C7 -20 8 -6 0 0Z", "mPearl", "#8a6a8a", 1.4, 1.6)}</g>`).join("")}${sphere(0, 0, 4.4, "mGold", GOLD_OL)}</g>`;
			return [
				back(rr, [
					-60,
					-60,
					360,
					360
				], {
					anim: "orbitSlow",
					origin: [120, 120]
				}),
				glowP("mHalo", 120),
				back(`<g filter="url(#ds)">${door(-2, 1)}${door(242, -1)}</g>`, [
					-8,
					8,
					256,
					240
				]),
				front(`<g filter="url(#ds)">${leafHQ(34, 214, 200, 26, 9)}${leafHQ(206, 214, -20, 26, 9)}${flower(30, 206, 1.1)}${flower(210, 206, 1.1)}</g>`, [
					0,
					176,
					240,
					60
				]),
				front(`<g filter="url(#ds)">${flower(120, 22, 1.25)}</g>`, [
					90,
					-8,
					60,
					60
				], {
					anim: "bloom",
					origin: [120, 22]
				}),
				tw$1(60, 40, 8, 0),
				tw$1(180, 40, 8, 1.2),
				tw$1(120, 230, 6, 2.4),
				mote(80, 226, 2.2, 0, "#fff"),
				mote(160, 226, 2.2, 2, "#fff"),
				mote(120, 230, 1.8, 1, "#fff")
			];
		}
		case 28: {
			const swirl = `<g filter="url(#b5)">${[
				0,
				90,
				180,
				270
			].map((a) => `<path d="M120 120C${P(...at(70, a))} ${P(...at(118, a + 50))} ${P(...at(124, a + 100))}" stroke="${a % 180 ? "#7a5aff" : "#ff7ad8"}" stroke-width="20" fill="none" stroke-linecap="round" opacity=".55"/>`).join("")}</g>`;
			const planet = (x, y, r, g, ol, ringd = false) => `${ringd ? `<ellipse cx="${x}" cy="${y}" rx="${r * 1.9}" ry="${r * .55}" fill="none" stroke="${ol}" stroke-width="4.6" transform="rotate(-20 ${x} ${y})"/><ellipse cx="${x}" cy="${y}" rx="${r * 1.9}" ry="${r * .55}" fill="none" stroke="url(#mGold)" stroke-width="2.4" transform="rotate(-20 ${x} ${y})"/>` : ""}${sphere(x, y, r, g, ol)}`;
			return [
				back(`${halo(120, 120, 120, "mHaloV")}${swirl}`, [
					-10,
					-10,
					260,
					260
				], {
					anim: "orbitSlow",
					origin: [120, 120]
				}),
				back(`<circle cx="120" cy="120" r="104" fill="none" stroke="#c8b8ff" stroke-width="1.4" stroke-dasharray="3 7" opacity=".7"/>`),
				front(`<g filter="url(#ds)">${planet(...at(104, 200), 13, "mAmberG", GOLD_OL, true)}${planet(...at(104, 20), 9, "mTealG", "#0a3a4a")}${planet(...at(104, 110), 7, "mRose", "#7a0a34")}${planet(...at(104, 290), 6, "mSapph", "#0a1f6a")}</g>`, [
					-20,
					-20,
					280,
					280
				], {
					anim: "orbit",
					origin: [120, 120]
				}),
				front(band(86, 7, "mVioletG", "#2a1a6a")),
				tw$1(20, 30, 8, 0, "#e8dcff"),
				tw$1(224, 46, 6, 1, "#e8dcff"),
				tw$1(226, 206, 7, 2, "#e8dcff"),
				tw$1(14, 206, 5, 3, "#e8dcff"),
				mote(70, 226, 2, 0, "#e8dcff"),
				mote(170, 226, 2, 2, "#e8dcff")
			];
		}
		case 29: {
			const minaret = (x) => `${solid(`M${x - 9} 244V64H${x + 9}V244Z`, "mGold", GOLD_OL, 2, 2.6)}${solid(`M${x - 13} 66H${x + 13}V76H${x - 13}Z`, "mGoldD", GOLD_OL, 1.4, 2)}${solid(`M${x - 9} 64C${x - 9} 46 ${x} 32 ${x} 20C${x} 32 ${x + 9} 46 ${x + 9} 64Z`, "mGold", GOLD_OL, 1.6, 2.4)}${[120, 180].map((y) => solid(`M${x - 13} ${y}H${x + 13}V${y + 8}H${x - 13}Z`, "mGoldD", GOLD_OL, 1.4, 2)).join("")}`;
			const hall = `${solid("M30 244V150H210V244Z", "mGold", GOLD_OL, 2.4, 3)}${[
				52,
				86,
				154,
				188
			].map((x) => `<path d="M${x - 10} 236V196Q${x} 180 ${x + 10} 196V236Z" fill="#5a2406"/><path d="M${x - 7} 232V198Q${x} 186 ${x + 7} 198V232Z" fill="url(#mFlame)" opacity=".85"/>`).join("")}`;
			const dome = `${solid("M40 120C40 50 80 8 120 -6C160 8 200 50 200 120Z", "mGold", GOLD_OL, 4, 3.4)}${solid("M34 116H206V130H34Z", "mGoldD", GOLD_OL, 1.6, 2.6)}<path d="M120 -6V-20" stroke="${GOLD_OL}" stroke-width="3"/>`;
			return [
				glowP("mHalo", 124),
				back(`<g filter="url(#ds)">${minaret(14)}${minaret(226)}${dome}${hall}</g>`, [
					-8,
					-24,
					256,
					270
				]),
				back(`<g filter="url(#ds)">${bigMoon(124, -32, 13, 6, -5, 11)}</g>`, [
					102,
					-52,
					40,
					40
				], { anim: "bob" }),
				tw$1(60, 16, 7, 0),
				tw$1(180, 16, 7, 1.2),
				tw$1(14, 0, 5, 2.2),
				tw$1(226, 0, 5, 3),
				mote(70, 226, 2.2, 0),
				mote(120, 230, 2, 1.3),
				mote(170, 226, 2.2, 2.6)
			];
		}
		case 30: {
			const burst = (x, y, R, c) => `<g filter="url(#b2)" opacity=".8">${Array.from({ length: 14 }, (_, k) => {
				const a = k * 360 / 14;
				return `<path d="M${P(...at(R * .3, a, x, y))}L${P(...at(R, a, x, y))}" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`;
			}).join("")}</g>${Array.from({ length: 14 }, (_, k) => {
				const a = k * 360 / 14;
				return `<path d="M${P(...at(R * .35, a, x, y))}L${P(...at(R * .95, a, x, y))}" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><circle cx="${f(at(R, a, x, y)[0])}" cy="${f(at(R, a, x, y)[1])}" r="2.6" fill="#fff"/>`;
			}).join("")}`;
			const fw = [
				[
					44,
					44,
					38,
					"#ff5a7a",
					0
				],
				[
					198,
					48,
					42,
					"#5affd8",
					.7
				],
				[
					26,
					168,
					28,
					"#c88aff",
					1.4
				],
				[
					214,
					172,
					32,
					"#ffd040",
					1
				],
				[
					120,
					6,
					26,
					"#ff9a5a",
					1.7
				]
			].map(([x, y, R, c, d]) => back(burst(x, y, R, c), [
				x - R - 8,
				y - R - 8,
				2 * R + 16,
				2 * R + 16
			], {
				anim: "burst",
				delay: d,
				origin: [x, y]
			}));
			const cols = [
				"mRedG",
				"mAmberG",
				"mTealG",
				"mVioletG"
			];
			const flags = Array.from({ length: 9 }, (_, k) => {
				const x = 22 + k * 24.5, y = 196 + Math.sin(k / 8 * Math.PI) * 26;
				return solid(`M${P(x - 10, y)}L${P(x + 10, y)}L${P(x, y + 20)}Z`, cols[k % 4], "#2a0a3a", 1.6, 2);
			}).join("");
			return [
				...fw,
				glowP("mHalo", 110),
				front(`<path d="M6 192Q120 250 234 192" stroke="#2a0a3a" stroke-width="3" fill="none"/>${flags}`, [
					0,
					180,
					240,
					64
				], { anim: "bob" }),
				front(`<g transform="translate(26 92) scale(.42)" filter="url(#ds)">${bigFanous([
					"mRedG",
					"mAmberG",
					"mTealG"
				])}</g>`, [
					10,
					90,
					34,
					62
				], {
					anim: "sway",
					origin: [26, 92]
				}),
				front(`<g transform="translate(214 92) scale(.42)" filter="url(#ds)">${bigFanous([
					"mTealG",
					"mAmberG",
					"mVioletG"
				])}</g>`, [
					198,
					90,
					34,
					62
				], {
					anim: "sway",
					delay: 2,
					origin: [214, 92]
				}),
				tw$1(120, 236, 7, 0),
				tw$1(80, 20, 5, 1)
			];
		}
		case 31: {
			const palm = (x, flip) => `<g transform="translate(${x} 0) scale(${flip} 1)">${Array.from({ length: 8 }, (_, k) => solid(`M${P(6 + k * 1.6, 244 - k * 22)}L${P(18 + k * 1.6, 244 - k * 22)}L${P(19 + k * 1.8, 222 - k * 22)}L${P(7 + k * 1.8, 222 - k * 22)}Z`, "mWood", "#4a2408", 1.4, 2)).join("")}
        ${[
				[-150, 50],
				[-115, 54],
				[-75, 52],
				[-35, 46],
				[-185, 40],
				[10, 40]
			].map(([a, L]) => leafHQ(27, 66, a, L, 11)).join("")}${sphere(22, 74, 5.5, "mBronze", "#4a2408")}${sphere(32, 76, 5.5, "mBronze", "#4a2408")}</g>`;
			return [
				back(`<g filter="url(#b10)">${halo(120, 160, 90)}</g>${sphere(120, 170, 48, "mSun", "#a04a0a")}`, [
					20,
					60,
					200,
					200
				], {
					anim: "pulse",
					origin: [120, 170]
				}),
				front(band(86, 7, "mTealG", "#0a4a4a")),
				front(`<g filter="url(#ds)">${palm(-6, 1)}${palm(246, -1)}</g>`, [
					-30,
					0,
					300,
					246
				]),
				front(`<g filter="url(#ds)">${solid("M4 222C50 208 190 208 236 222C206 240 34 240 4 222Z", "mWater", "#0a4a5a", 2, 2.6)}</g><path d="M40 222H86M124 226H176M96 230H112" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>`, [
					-4,
					200,
					248,
					44
				], { anim: "bob" }),
				tw$1(90, 222, 5, 0),
				tw$1(160, 220, 5, 1.3),
				tw$1(120, 20, 7, 2),
				tw$1(196, 110, 5, 3)
			];
		}
		case 32: {
			const big = `<path d="${khatam(120, 120, 122)}" fill="url(#mHaloV)" opacity=".6"/><path d="${khatam(120, 120, 118)}" fill="none" stroke="url(#mAurora2)" stroke-width="5"/><path d="${khatam(120, 120, 108)}" fill="none" stroke="#fff" stroke-width="1.4" opacity=".6"/>`;
			const shards = [
				0,
				60,
				120,
				180,
				240,
				300
			].map((a) => {
				const [x, y] = at(104, a);
				return `<g transform="rotate(${a + 90} ${f(x)} ${f(y)})">${solid(`M${P(x, y - 12)}L${P(x + 6, y)}L${P(x, y + 12)}L${P(x - 6, y)}Z`, "mCrystal", "#3a4a9a", 1.4, 1.8)}</g>`;
			}).join("");
			return [
				glowP("mHaloV", 124),
				back(`<g filter="url(#bloom)">${big}</g>`, [
					-10,
					-10,
					260,
					260
				], {
					anim: "orbitSlow",
					origin: [120, 120]
				}),
				back((() => {
					const m = id("af");
					return `<defs><mask id="${m}" maskUnits="userSpaceOnUse" x="-200" y="-200" width="640" height="640"><ellipse cx="120" cy="30" rx="150" ry="70" fill="url(#mFade)"/></mask></defs><g mask="url(#${m})"><g filter="url(#b5)"><path d="M-20 60C40 0 90 80 130 20C170 -30 220 40 260 0" stroke="url(#mAurora2)" stroke-width="30" fill="none" opacity=".8"/></g></g>`;
				})(), [
					-30,
					-50,
					300,
					160
				], { anim: "bob" }),
				front(band(86, 8, "mCrystal", "#3a4a9a")),
				front(`<g filter="url(#ds)">${shards}</g>`, [
					-6,
					-6,
					252,
					252
				], {
					anim: "orbit",
					origin: [120, 120]
				}),
				front(`<g filter="url(#bloom)"><g filter="url(#ds)">${solid(khatam(120, 20, 16), "mCrystal", "#3a4a9a", 2, 2.4)}${sphere(120, 20, 5, "mVioletG", "#2a1a6a")}</g></g>`, [
					96,
					-6,
					48,
					52
				], { anim: "bob" }),
				tw$1(26, 40, 9, 0, "#e8dcff"),
				tw$1(214, 60, 7, 1, "#e8dcff"),
				tw$1(222, 196, 8, 2, "#e8dcff"),
				tw$1(18, 200, 6, 3, "#e8dcff"),
				mote(60, 226, 2.4, 0, "#e8dcff"),
				mote(120, 230, 2, 1.3, "#e8dcff"),
				mote(180, 226, 2.4, 2.6, "#e8dcff")
			];
		}
		case 33: {
			const vine = (flip) => `<g transform="translate(${flip < 0 ? 240 : 0} 0) scale(${flip} 1)"><path d="M28 236C10 170 20 90 70 40C90 22 108 14 120 12" stroke="#0a4a22" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M28 236C10 170 20 90 70 40C90 22 108 14 120 12" stroke="#3ab84a" stroke-width="4" fill="none" stroke-linecap="round"/>${[
				[
					18,
					190,
					200
				],
				[
					16,
					140,
					170
				],
				[
					26,
					96,
					220
				],
				[
					48,
					60,
					240
				],
				[
					84,
					30,
					260
				],
				[
					34,
					110,
					10
				],
				[
					60,
					48,
					40
				]
			].map(([x, y, a]) => leafHQ(x, y, a, 22, 8)).join("")}</g>`;
			const jas = (x, y, s2) => `<g transform="translate(${x} ${y}) scale(${s2})">${[
				0,
				72,
				144,
				216,
				288
			].map((a) => `<g transform="rotate(${a})">${solid("M0 0C-6 -5 -6 -16 0 -18C6 -16 6 -5 0 0Z", "mPearl", "#8a6a8a", 1.2, 1.4)}</g>`).join("")}${sphere(0, 0, 3.6, "mGold", GOLD_OL)}</g>`;
			const roseHQ = (x, y, r) => `${sphere(x, y, r, "mRose", "#7a0a34")}<path d="M${P(x - r * .5, y)}C${P(x - r * .5, y - r * .6)} ${P(x + r * .5, y - r * .6)} ${P(x + r * .45, y + r * .1)}M${P(x - r * .7, y + r * .35)}C${P(x - r * .2, y + r * .75)} ${P(x + r * .4, y + r * .7)} ${P(x + r * .7, y + r * .3)}" stroke="#7a0a34" stroke-width="1.6" fill="none" opacity=".75"/>`;
			const petal = (x, y, d) => front(`<g transform="translate(${x} ${y})">${solid("M0 -6C5 -6 7 -2 7 0C7 4 3 7 0 7C-3 4 -4 0 0 -6Z", "mRose", "#7a0a34", 1.2, 1.4)}</g>`, [
				x - 10,
				y - 10,
				20,
				20
			], {
				anim: "fall",
				delay: d,
				origin: [x, y]
			});
			return [
				glowP("mHaloG", 124),
				back(`<g filter="url(#ds)">${vine(1)}${vine(-1)}</g>`, [
					-4,
					0,
					248,
					244
				]),
				front(`<g filter="url(#ds)">${roseHQ(22, 150, 12)}${roseHQ(218, 120, 12)}${roseHQ(56, 52, 10)}</g>`, [
					0,
					30,
					240,
					140
				]),
				...[
					[
						26,
						104,
						0
					],
					[
						214,
						170,
						1.3
					],
					[
						180,
						46,
						2.6
					],
					[
						120,
						10,
						2
					]
				].map(([x, y, d]) => front(`<g filter="url(#ds)">${jas(x, y, 1.1)}</g>`, [
					x - 24,
					y - 24,
					48,
					48
				], {
					anim: "bloom",
					delay: d,
					origin: [x, y]
				})),
				front(`<g filter="url(#b5)"><path d="M0 226C60 214 180 214 240 226V244H0Z" fill="url(#mWater)"/></g><path d="M0 226C60 214 180 214 240 226" stroke="#e0fffa" stroke-width="2.4" fill="none" opacity=".9"/><path d="M40 232H90M140 234H200" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>`, [
					-6,
					206,
					252,
					42
				], { anim: "bob" }),
				petal(196, 70, 0),
				petal(60, 20, 1.3),
				petal(150, 10, 2.6),
				tw$1(90, 230, 5, 0),
				tw$1(170, 232, 5, 1.5),
				tw$1(30, 60, 7, 2),
				mote(70, 226, 2.2, .5, "#e0ffe8"),
				mote(170, 226, 2.2, 2.5, "#e0ffe8")
			];
		}
		case 34: {
			const arc = (side) => `<path d="M${120 + side * 30} 236C${120 + side * 120} 200 ${120 + side * 120} 40 ${120 + side * 16} 8" stroke="#3ad8c8" stroke-width="10" fill="none" stroke-linecap="round" opacity=".55" filter="url(#b5)"/><path d="M${120 + side * 30} 236C${120 + side * 120} 200 ${120 + side * 120} 40 ${120 + side * 16} 8" stroke="#c8fff6" stroke-width="3" fill="none" stroke-linecap="round"/>`;
			const drops = (k0) => Array.from({ length: 8 }, (_, k) => {
				const [x, y] = at(100, (k0 + k) * 40);
				return `<circle cx="${f(x)}" cy="${f(y)}" r="5" fill="#3ad8c8" opacity=".5" filter="url(#b2)"/><path d="M${f(x)} ${f(y - 5)}C${f(x + 4)} ${f(y)} ${f(x + 4)} ${f(y + 4)} ${f(x)} ${f(y + 4)}C${f(x - 4)} ${f(y + 4)} ${f(x - 4)} ${f(y)} ${f(x)} ${f(y - 5)}Z" fill="#e0fffa"/>`;
			}).join("");
			return [
				glowP("mHaloT", 124),
				back(`${arc(1)}${arc(-1)}`, [
					-10,
					-4,
					260,
					248
				], {
					anim: "pulse",
					origin: [120, 236]
				}),
				back(drops(0), [
					-6,
					-6,
					252,
					252
				], {
					anim: "orbit",
					origin: [120, 120]
				}),
				front(band(86, 8, "mWater", "#0a4a5a")),
				front(`<g filter="url(#ds)">${solid("M56 214H184C180 232 156 244 120 244C84 244 60 232 56 214Z", "mCrystal", "#2a3a8a", 2.4, 2.6)}${solid("M50 208H190V218H50Z", "mWater", "#0a4a5a", 1.4, 2)}</g>`, [
					40,
					200,
					160,
					50
				]),
				front(`<g filter="url(#bloom)">${drops(.5).split("</path>").join("")}</g>`, [
					-6,
					-6,
					252,
					252
				], {
					anim: "orbitRev",
					origin: [120, 120]
				}),
				tw$1(120, 6, 9, 0, "#e0fffa"),
				tw$1(30, 120, 7, 1, "#e0fffa"),
				tw$1(210, 120, 7, 2, "#e0fffa"),
				mote(80, 210, 2.4, 0, "#c8fff6"),
				mote(160, 210, 2.4, 2, "#c8fff6"),
				mote(120, 214, 2, 1, "#c8fff6")
			];
		}
		case 35: {
			const xs = [
				26,
				72,
				120,
				168,
				214
			], glass = [
				[
					"mTealG",
					"mAmberG",
					"mVioletG"
				],
				[
					"mRedG",
					"mAmberG",
					"mTealG"
				],
				[
					"mAmberG",
					"mRedG",
					"mAmberG"
				],
				[
					"mTealG",
					"mAmberG",
					"mRedG"
				],
				[
					"mVioletG",
					"mAmberG",
					"mTealG"
				]
			];
			const yAt = (x) => 30 - Math.sin((x - 6) / 228 * Math.PI) * 26;
			return [
				glowP("mHalo", 120),
				back(`<path d="M-4 40Q120 -40 244 40" stroke="${GOLD_OL}" stroke-width="4" fill="none"/><path d="M-4 40Q120 -40 244 40" stroke="url(#mGold)" stroke-width="2" fill="none"/>`, [
					-10,
					-10,
					260,
					60
				]),
				...xs.map((x, k) => front(`<g transform="translate(${x} ${f(yAt(x))}) scale(${k === 2 ? .5 : .4})" filter="url(#ds)">${bigFanous(glass[k])}</g><circle cx="${x}" cy="${f(yAt(x) + 34)}" r="14" fill="url(#mHalo)" filter="url(#b5)" opacity=".8"/>`, [
					x - 18,
					yAt(x) - 4,
					36,
					72
				], {
					anim: "sway",
					delay: k * .8,
					origin: [x, yAt(x)]
				})),
				front(band(86, 8, "mGold", GOLD_OL)),
				tw$1(50, 110, 6, 0),
				tw$1(190, 110, 6, 1.3),
				mote(60, 220, 2.2, 0),
				mote(120, 226, 2, 1.4),
				mote(180, 220, 2.2, 2.8)
			];
		}
		case 36: {
			const starsS = Array.from({ length: 18 }, (_, k) => `<circle cx="${20 + k * 61 % 200}" cy="${16 + k * 37 % 90}" r="${k % 4 ? 1 : 1.8}" fill="#fff4c8"/>`).join("");
			return [
				back(`<circle cx="120" cy="120" r="120" fill="url(#mSky)"/>`, [
					-4,
					-4,
					248,
					248
				]),
				back(starsS, [
					0,
					0,
					240,
					120
				], { anim: "pulse" }),
				back(`<g filter="url(#b10)">${halo(56, 50, 40)}</g><g filter="url(#bloom)">${bigMoon(56, 50, 26, 12, -8, 22)}</g>`, [
					0,
					0,
					112,
					104
				], { anim: "bob" }),
				front(`<g filter="url(#ds)">${solid("M-10 214C40 186 90 196 130 212C170 194 210 190 250 206V250H-10Z", "mSun", "#7a3a06", 3, 2.8)}${solid("M-10 230C50 210 120 224 160 236C190 222 220 220 250 228V250H-10Z", "mGold", GOLD_OL, 3, 2.8)}<path d="M20 200C50 190 80 194 104 204" stroke="#fff3c0" stroke-width="2.4" fill="none" opacity=".7"/></g>`, [
					-14,
					176,
					268,
					76
				]),
				front(`<g filter="url(#ds)"><path d="M206 214C206 190 204 168 198 150" stroke="#3a1a06" stroke-width="7" fill="none"/><path d="M206 214C206 190 204 168 198 150" stroke="url(#mWood)" stroke-width="3.6" fill="none"/>${[
					[-150, 30],
					[-115, 34],
					[-75, 32],
					[-35, 28],
					[-185, 24]
				].map(([a, L]) => leafHQ(198, 150, a, L, 8)).join("")}</g>`, [
					160,
					110,
					80,
					108
				], {
					anim: "sway",
					origin: [204, 214]
				}),
				front(band(86, 7, "mGold", GOLD_OL)),
				tw$1(200, 40, 7, 0),
				tw$1(150, 20, 5, 1.2),
				tw$1(20, 120, 5, 2.4)
			];
		}
		case 37: {
			const lattice = Array.from({ length: 7 }, (_, r) => Array.from({ length: 9 }, (_, k) => `<path d="${khatam(16 + k * 26 + r % 2 * 13, 30 + r * 30, 10)}" fill="none" stroke="#3a1606" stroke-width="3.6"/>`).join("")).join("");
			const m = id("ms");
			return [
				glowP("mHalo", 124),
				back(`<defs><clipPath id="${m}"><path d="M10 244V110C10 50 60 10 120 -4C180 10 230 50 230 110V244Z"/></clipPath></defs>${solid("M10 244V110C10 50 60 10 120 -4C180 10 230 50 230 110V244Z", "mWood", "#3a1606", 3, 3)}<g clip-path="url(#${m})"><rect x="0" y="-10" width="240" height="260" fill="url(#mHalo)" opacity=".85"/>${lattice}</g><path d="M10 244V110C10 50 60 10 120 -4C180 10 230 50 230 110V244" stroke="url(#mGold)" stroke-width="5" fill="none"/>`, [
					0,
					-12,
					240,
					258
				]),
				front(`<g filter="url(#ds)">${gemHQ(120, 8, 10, "mRuby")}${gemHQ(18, 130, 7, "mEmerald")}${gemHQ(222, 130, 7, "mEmerald")}</g>`, [
					0,
					-10,
					240,
					160
				]),
				front(band(86, 8, "mGold", GOLD_OL)),
				tw$1(60, 40, 7, 0),
				tw$1(180, 40, 7, 1.2),
				mote(70, 226, 2.2, 0),
				mote(170, 226, 2.2, 2)
			];
		}
	}
	return null;
}
//#endregion
//#region src/ui/deco/frames.ts
var TIER_RING = [
	"#c47a4c",
	"#a9b0f2",
	"#5fcfc0",
	"#e891aa",
	"#f2c14e"
];
var tw = (x, y, R, delay, c = "#fff") => ({
	z: "front",
	svg: sparkleD(x, y, R, c),
	box: [
		x - R - 2,
		y - R - 2,
		2 * R + 4,
		2 * R + 4
	],
	anim: "tw",
	delay,
	origin: [x, y]
});
var glow = (grad, r = 112) => ({
	z: "back",
	svg: `<circle cx="120" cy="120" r="${r}" fill="url(#${grad})"/>`,
	anim: "pulse",
	origin: [120, 120]
});
var sparkles = (pts, c = "#fff") => pts.map(([x, y, R], i) => tw(x, y, R, i * .55, i % 2 ? "#ffe680" : c));
function tierGrad(c) {
	return `<defs><linearGradient id="gTier" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity=".75"/></linearGradient></defs>`;
}
function laurel(metal, ribbon) {
	let leaves = "";
	for (const side of [-1, 1]) for (let k = 0; k < 8; k++) {
		const deg = 90 + side * (28 + k * 16), [x, y] = at$1(92, deg);
		leaves += leaf(x, y, deg + 180 + side * -60, .95, metal, "#fff");
	}
	const bow = `<path d="M120 206L96 222L100 196Z M120 206L144 222L140 196Z" fill="url(#${ribbon})" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M120 206L104 236L114 234L120 214L126 234L136 236Z" fill="url(#${ribbon})" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/>
    <circle cx="120" cy="206" r="7" fill="url(#${metal})" stroke="${OL}" stroke-width="2.4"/>`;
	return [
		glow(metal === "gGold" ? "gGlow" : "gGlowV", 110),
		{
			z: "front",
			svg: `${ring(84, 7, metal)}${leaves}${bow}`
		},
		{
			z: "front",
			svg: `<path d="${star(120, 26, 15, 5, .45)}" fill="url(#${metal})" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/><path d="M114 20L118 16" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`,
			box: [
				100,
				6,
				40,
				40
			],
			anim: "bob"
		},
		...sparkles([
			[
				34,
				70,
				6
			],
			[
				206,
				74,
				5
			],
			[
				40,
				168,
				4
			],
			[
				200,
				170,
				6
			]
		])
	];
}
function crescentD(cx, cy, R) {
	return `M${cx - R} ${cy}A${R} ${R} 0 0 0 ${cx + R} ${cy}A${R} ${R * .42} 0 0 1 ${cx - R} ${cy}Z`;
}
function archD(out, top) {
	return `M${120 - out} 232V120C${120 - out} 70 ${120 - out * .45} 40 120 ${top}C${120 + out * .45} 40 ${120 + out} 70 ${120 + out} 120V232`;
}
function framePieces(fr, tier = 0) {
	const hq = hqFrame(fr, tier) ?? hqPieces(fr);
	if (hq) return hq;
	switch (fr) {
		case 0: return [
			{
				z: "front",
				svg: `${tierGrad(TIER_RING[Math.max(0, Math.min(4, tier))])}${ring(84, 8, "gTier")}`
			},
			tw(186, 52, 6, 0),
			tw(48, 186, 4, 1.2)
		];
		case 1: {
			const studs = Array.from({ length: 8 }, (_, k) => {
				const [x, y] = at$1(84, k * 45 + 22.5);
				return `<circle cx="${f(x)}" cy="${f(y)}" r="5.4" fill="${OL}"/><circle cx="${f(x)}" cy="${f(y)}" r="3.8" fill="url(#gGold)"/><circle cx="${f(x - 1.2)}" cy="${f(y - 1.2)}" r="1.2" fill="#fff"/>`;
			}).join("");
			return [
				glow("gGlow", 118),
				{
					z: "front",
					svg: `${ring(84, 9, "gGold")}${studs}`
				},
				...sparkles([
					[
						200,
						48,
						7
					],
					[
						38,
						64,
						5
					],
					[
						204,
						190,
						5
					]
				])
			];
		}
		case 2: {
			const gems = [
				0,
				90,
				180,
				270
			].map((d, k) => {
				const [x, y] = at$1(84, d - 90);
				return gem(x, y, 7, k % 2 ? "gTeal" : "gRuby");
			}).join("");
			const sprig = (x, y, a) => `${leaf(x, y, a, 1)}${leaf(x, y, a - 40, .8)}${leaf(x, y, a + 40, .8)}`;
			return [
				glow("gGlowG", 112),
				{
					z: "front",
					svg: `${ring(84, 10, "gEmerald")}${sprig(54, 186, 150)}${sprig(186, 54, -30)}${gems}`
				},
				...[
					0,
					90,
					180,
					270
				].map((d, k) => {
					const [x, y] = at$1(84, d - 90);
					return tw(x + 5, y - 5, 5, k * .5);
				})
			];
		}
		case 3: {
			const orbit = Array.from({ length: 8 }, (_, k) => {
				const [x, y] = at$1(100, k * 45);
				return `<path d="${star(x, y, k % 2 ? 6 : 10, 4, .32)}" fill="url(#gGold)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>`;
			}).join("");
			const dots = Array.from({ length: 16 }, (_, k) => {
				const [x, y] = at$1(84, k * 22.5);
				return `<circle cx="${f(x)}" cy="${f(y)}" r="${k % 2 ? 1 : 1.8}" fill="#ffe680"/>`;
			}).join("");
			return [
				glow("gGlowV", 116),
				{
					z: "back",
					svg: orbit,
					anim: "orbit",
					origin: [120, 120]
				},
				{
					z: "front",
					svg: `${ring(84, 10, "gNight", "#b8b0ff")}${dots}`
				},
				{
					z: "front",
					svg: `<g filter="url(#sh)"><path d="M198 14C178 12 160 26 158 46C156 66 172 82 192 82C180 76 172 62 174 48C176 32 186 20 198 14Z" fill="url(#gMoon)" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/></g><path d="M186 22C176 30 170 42 172 54" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
					box: [
						150,
						6,
						56,
						84
					],
					anim: "bob"
				},
				...sparkles([
					[
						214,
						100,
						5
					],
					[
						28,
						120,
						4
					],
					[
						60,
						30,
						5
					]
				])
			];
		}
		case 4: {
			const rays = Array.from({ length: 16 }, (_, k) => {
				const a = k * 22.5, L = k % 2 ? 108 : 118, [x1, y1] = at$1(84, a - 5), [x2, y2] = at$1(L, a), [x3, y3] = at$1(84, a + 5);
				return `<path d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}L${f(x3)} ${f(y3)}Z" fill="url(#gGold)" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>`;
			}).join("");
			return [
				glow("gGlow", 118),
				{
					z: "back",
					svg: rays,
					anim: "orbitSlow",
					origin: [120, 120]
				},
				{
					z: "front",
					svg: `${ring(84, 10, "gGold")}<circle cx="120" cy="30" r="17" fill="${OL}"/><circle cx="120" cy="30" r="14" fill="url(#gGold)"/><circle cx="114" cy="24" r="4" fill="#fff" opacity=".9"/>`
				},
				...sparkles([
					[
						150,
						24,
						6
					],
					[
						40,
						60,
						5
					],
					[
						210,
						150,
						5
					]
				])
			];
		}
		case 5: return laurel("gGold", "gRed");
		case 6: return laurel("gSilver", "gBlue");
		case 7: return laurel("gBronze", "gEmerald");
		case 8: {
			const pearls = Array.from({ length: 28 }, (_, k) => {
				const [x, y] = at$1(88, k * (360 / 28));
				return `<circle cx="${f(x)}" cy="${f(y + 1.5)}" r="6.4" fill="${OL}"/><circle cx="${f(x)}" cy="${f(y)}" r="5.6" fill="url(#gPearl)" stroke="${OL}" stroke-width="1.4"/><circle cx="${f(x - 1.8)}" cy="${f(y - 1.8)}" r="1.6" fill="#fff"/>`;
			}).join("");
			return [
				glow("gGlowV", 112),
				{
					z: "front",
					svg: `${ring(82, 5, "gGold")}${pearls}`
				},
				{
					z: "front",
					svg: `<path d="M120 214V226" stroke="${OL}" stroke-width="3"/><path d="M120 214V226" stroke="#ffd45a" stroke-width="1.4"/><path d="M120 224C130 234 130 238 120 238C110 238 110 234 120 224Z" fill="url(#gPearl)" stroke="${OL}" stroke-width="2.4"/><circle cx="116" cy="232" r="2" fill="#fff"/>`,
					box: [
						104,
						208,
						32,
						32
					],
					anim: "sway",
					origin: [120, 214]
				},
				...sparkles([
					[
						62,
						46,
						5
					],
					[
						196,
						62,
						6
					],
					[
						40,
						150,
						4
					],
					[
						200,
						186,
						5
					]
				])
			];
		}
		case 9: return [
			glow("gGlow", 112),
			{
				z: "front",
				box: [
					0,
					-30,
					240,
					270
				],
				svg: `${ring(84, 9, "gGold")}<g filter="url(#sh)"><path d="${crescentD(120, 14, 40)}" fill="url(#gMoon)" stroke="${OL}" stroke-width="3.2" stroke-linejoin="round"/></g><path d="M88 26C98 42 118 48 136 44" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>${gem(120, 38, 6, "gTeal")}${gem(36, 120, 5, "gRuby")}${gem(204, 120, 5, "gRuby")}`
			},
			{
				z: "front",
				svg: `<path d="${star(120, -12, 11, 5, .45)}" fill="url(#gGold)" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>`,
				box: [
					104,
					-28,
					32,
					32
				],
				anim: "bob"
			},
			...sparkles([
				[
					170,
					20,
					6
				],
				[
					70,
					18,
					5
				],
				[
					210,
					170,
					5
				]
			])
		];
		case 10: {
			const cols = [
				"gTeal",
				"gGold",
				"gRuby",
				"gBlue"
			];
			return [
				glow("gGlowB", 110),
				{
					z: "front",
					svg: `${ring(84, 9, "gGold")}`
				},
				...Array.from({ length: 12 }, (_, k) => {
					const [x, y] = at$1(90, k * 30 - 90);
					return {
						z: "front",
						svg: `<path d="${khatam(x, y, 11)}" fill="url(#${cols[k % 4]})" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/><path d="${khatam(x, y, 4.5)}" fill="#fff" opacity=".85"/>`,
						box: [
							x - 14,
							y - 14,
							28,
							28
						],
						anim: "pop",
						delay: k / 12 * 4,
						origin: [x, y]
					};
				})
			];
		}
		case 11: {
			const wave = (y, amp, w) => {
				let d = `M-60 ${y}`;
				for (let k = 0; k < 13; k++) {
					const x = -60 + k * 35;
					d += `Q${x + 17.5} ${y + (k % 2 ? amp : -amp)} ${x + 35} ${y}`;
				}
				return `<path d="${d}" stroke="url(#gAurora)" stroke-width="${w}" fill="none" stroke-linecap="round" opacity=".85"/>`;
			};
			return [
				{
					z: "back",
					svg: `<defs><linearGradient id="af" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".25" stop-color="#fff"/><stop offset=".75" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="am"><rect x="-10" y="0" width="260" height="240" fill="url(#af)"/></mask></defs><g mask="url(#am)">${wave(50, 14, 16)}${wave(78, 10, 10)}${wave(176, 12, 12)}</g>`,
					anim: "bob"
				},
				{
					z: "back",
					svg: `<circle cx="120" cy="120" r="112" fill="url(#gGlowB)"/>`,
					anim: "pulse",
					origin: [120, 120]
				},
				{
					z: "front",
					svg: ring(84, 8, "gBlue", "#d8f0ff")
				},
				...sparkles([
					[
						200,
						40,
						7
					],
					[
						36,
						50,
						5
					],
					[
						214,
						140,
						4
					],
					[
						30,
						190,
						6
					],
					[
						170,
						214,
						4
					]
				])
			];
		}
		case 12: {
			const cols = [
				"gRed",
				"gGold",
				"gTeal",
				"gViolet"
			];
			let flags = "";
			for (let i = 0; i < 9; i++) {
				const t = (i + .5) / 9, x = (1 - t) ** 2 * 14 + 2 * (1 - t) * t * 120 + t * t * 226, y = (1 - t) ** 2 * 74 + 2 * (1 - t) * t * -6 + t * t * 74;
				flags += `<path d="M${f(x - 9)} ${f(y)}L${f(x + 9)} ${f(y)}L${f(x)} ${f(y + 20)}Z" fill="url(#${cols[i % 4]})" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/><path d="${khatam(x, y + 7, 3)}" fill="#fff" opacity=".85"/>`;
			}
			const rope = "M14 74Q120 -6 226 74";
			return [
				{
					z: "back",
					svg: `<circle cx="26" cy="126" r="34" fill="url(#gGlow)"/><g transform="translate(26 118) scale(1.05)">${fanous([
						"gTeal",
						"gGlass",
						"gViolet"
					])}</g>`,
					box: [
						-10,
						70,
						72,
						100
					],
					anim: "sway",
					delay: 1.2,
					origin: [26, 76]
				},
				{
					z: "front",
					svg: `<path d="${rope}" stroke="${OL}" stroke-width="5" fill="none"/><path d="${rope}" stroke="url(#gGold)" stroke-width="2.6" fill="none"/>${flags}`
				},
				{
					z: "front",
					svg: `<circle cx="196" cy="198" r="44" fill="url(#gGlow)"/><g transform="translate(196 186) scale(1.45)">${fanous()}</g>`,
					box: [
						150,
						120,
						92,
						120
					],
					anim: "sway",
					origin: [196, 128]
				},
				...sparkles([
					[
						30,
						200,
						5
					],
					[
						214,
						110,
						5
					],
					[
						60,
						214,
						4
					]
				])
			];
		}
		case 13: {
			const petals = Array.from({ length: 16 }, (_, k) => {
				const a = k * 22.5;
				return `<path d="M120 120C${f(at$1(70, a - 8)[0])} ${f(at$1(70, a - 8)[1])} ${f(at$1(112, a - 4)[0])} ${f(at$1(112, a - 4)[1])} ${f(at$1(116, a)[0])} ${f(at$1(116, a)[1])}C${f(at$1(112, a + 4)[0])} ${f(at$1(112, a + 4)[1])} ${f(at$1(70, a + 8)[0])} ${f(at$1(70, a + 8)[1])} 120 120Z" fill="url(#${k % 2 ? "gTeal" : "gGold"})" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>`;
			}).join("");
			const pts = Array.from({ length: 8 }, (_, k) => {
				const [x, y] = at$1(84, k * 45);
				return `<path d="${khatam(x, y, 6)}" fill="url(#gGold)" stroke="${OL}" stroke-width="1.6"/>`;
			}).join("");
			return [
				{
					z: "back",
					svg: petals,
					anim: "orbitSlow",
					origin: [120, 120]
				},
				{
					z: "front",
					svg: `${ring(84, 9, "gEmerald")}${pts}`
				},
				...sparkles([[
					206,
					40,
					6
				], [
					34,
					200,
					5
				]])
			];
		}
		case 14: {
			const crown = `<g filter="url(#sh)"><path d="M80 50L76 16L98 34L120 6L142 34L164 16L160 50Z" fill="url(#gGold)" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M78 44H162V58H78Z" fill="url(#gGold)" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/></g>
        ${gem(120, 51, 5, "gRuby")}${gem(98, 51, 4, "gTeal")}${gem(142, 51, 4, "gTeal")}${[
				76,
				120,
				164
			].map((x, k) => `<circle cx="${x}" cy="${[
				16,
				6,
				16
			][k]}" r="4" fill="url(#gRuby)" stroke="${OL}" stroke-width="1.8"/>`).join("")}
        <path d="M86 46L90 22" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>`;
			return [
				glow("gGlowR", 114),
				{
					z: "front",
					svg: `${ring(84, 10, "gRuby", "#ffd0dc")}${gem(36, 120, 5, "gRuby")}${gem(204, 120, 5, "gRuby")}${gem(120, 204, 6, "gRuby")}`
				},
				{
					z: "front",
					svg: crown,
					box: [
						70,
						0,
						100,
						64
					],
					anim: "bob"
				},
				...sparkles([
					[
						170,
						10,
						6
					],
					[
						60,
						26,
						5
					],
					[
						206,
						180,
						5
					]
				])
			];
		}
		case 15: {
			const crystals = [
				0,
				90,
				180,
				270
			].map((d) => {
				const [x, y] = at$1(100, d);
				return `<path d="M${f(x)} ${f(y - 13)}L${f(x + 8)} ${f(y)}L${f(x)} ${f(y + 13)}L${f(x - 8)} ${f(y)}Z" fill="url(#gCrystal)" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/><path d="M${f(x)} ${f(y - 13)}L${f(x + 3)} ${f(y)}L${f(x)} ${f(y + 13)}Z" fill="url(#gPrism)" opacity=".55"/>`;
			}).join("");
			return [
				glow("gGlowB", 118),
				{
					z: "back",
					svg: crystals,
					anim: "orbitSlow",
					origin: [120, 120]
				},
				{
					z: "front",
					svg: `${ring(84, 11, "gBlue", "#e0f2ff")}<circle cx="120" cy="120" r="92.5" fill="none" stroke="#bfe0ff" stroke-width="1.4" opacity=".8"/>${[
						45,
						135,
						225,
						315
					].map((d) => {
						const [x, y] = at$1(84, d);
						return gem(x, y, 5, "gCrystal");
					}).join("")}`
				},
				...sparkles([
					[
						204,
						50,
						7
					],
					[
						30,
						70,
						5
					],
					[
						200,
						200,
						5
					],
					[
						44,
						200,
						4
					]
				], "#e0f2ff")
			];
		}
		case 16: {
			const vineA = "M18 214C24 170 20 134 40 98C52 76 62 64 82 52", vineB = "M222 28C216 70 222 104 206 140C196 162 184 178 164 194";
			const vine = (d) => `<path d="${d}" stroke="${OL}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#3fbf5a" stroke-width="3.6" fill="none" stroke-linecap="round"/>`;
			const leaves = `${leaf(22, 182, -120)}${leaf(26, 150, -50, .9)}${leaf(36, 118, -140)}${leaf(54, 84, -30, .85)}${leaf(218, 60, 50)}${leaf(216, 96, 130, .9)}${leaf(208, 128, 40)}${leaf(194, 160, 140, .85)}`;
			const bloomAt = (x, y, s, d, kind) => ({
				z: "front",
				svg: `<g transform="translate(${x} ${y}) scale(${s})">${kind === "rose" ? rose() : flower5()}</g>`,
				box: [
					x - 24 * s,
					y - 24 * s,
					48 * s,
					48 * s
				],
				anim: "bloom",
				delay: d,
				origin: [x, y]
			});
			const petals = [
				[60, 0],
				[150, 1.3],
				[210, 2.6],
				[100, 3.4]
			].map(([x, d]) => ({
				z: "front",
				svg: `<path d="M${x} 6C${x - 5} 2 ${x - 4} -6 ${x} -8C${x + 4} -6 ${x + 5} 2 ${x} 6Z" fill="url(#gRose)" stroke="${OL}" stroke-width="1.4"/>`,
				box: [
					x - 8,
					-10,
					16,
					18
				],
				anim: "fall",
				delay: d
			}));
			return [
				{
					z: "front",
					svg: `${vine(vineA)}${vine(vineB)}${leaves}`
				},
				bloomAt(30, 200, 1.3, 0, "rose"),
				bloomAt(46, 106, 1, 1.3, "jasmine"),
				bloomAt(86, 48, 1.1, 2.6, "rose"),
				bloomAt(216, 40, 1.15, .8, "jasmine"),
				bloomAt(212, 118, 1.1, 2, "rose"),
				bloomAt(162, 196, 1, 3.2, "jasmine"),
				...petals
			];
		}
		case 17: {
			const rays = Array.from({ length: 12 }, (_, k) => {
				const a = k * 30, [x1, y1] = at$1(40, a - 7), [x2, y2] = at$1(130, a), [x3, y3] = at$1(40, a + 7);
				return `<path d="M${f(x1 + 60)} ${f(y1 + 60)}L${f(x2 + 60)} ${f(y2 + 60)}L${f(x3 + 60)} ${f(y3 + 60)}Z" fill="#ffd0a0" opacity=".35"/>`;
			}).join("");
			const clouds = [
				24,
				84,
				150,
				212
			].map((x, i) => cloud(x, 220 - i % 2 * 8, .72 + i % 3 * .1, "gDawnCloud")).join("");
			return [
				{
					z: "back",
					svg: rays,
					anim: "orbitSlow",
					origin: [180, 180]
				},
				{
					z: "back",
					svg: `<circle cx="180" cy="180" r="70" fill="url(#gGlow)"/><circle cx="184" cy="184" r="40" fill="${OL}"/><circle cx="184" cy="184" r="37" fill="url(#gGold)"/><circle cx="172" cy="170" r="9" fill="#fff" opacity=".8"/>`,
					anim: "pulse",
					origin: [184, 184]
				},
				{
					z: "front",
					svg: ring(84, 8, "gRoseGold", "#fff6f0")
				},
				{
					z: "front",
					svg: clouds,
					box: [
						0,
						180,
						240,
						60
					],
					anim: "bob"
				},
				...sparkles([
					[
						40,
						40,
						6
					],
					[
						200,
						40,
						5
					],
					[
						24,
						140,
						4
					]
				], "#ffe8f0")
			];
		}
		case 18: {
			const d = archD(104, 4);
			return [
				{
					z: "back",
					svg: `<path d="${d}" fill="none" stroke="${OL}" stroke-width="20"/><path d="${d}" fill="none" stroke="url(#gJade)" stroke-width="14"/><path d="${archD(97, 14)}" fill="none" stroke="url(#gGold)" stroke-width="2"/><path d="M24 104C26 70 50 44 86 22" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>`
				},
				{
					z: "front",
					svg: `${ring(84, 7, "gGold")}<path d="M8 226H232V238H8Z" fill="url(#gJade)" stroke="${OL}" stroke-width="3"/>${gem(120, 8, 6, "gRuby")}`
				},
				{
					z: "front",
					svg: `<g transform="translate(16 100) scale(.85)">${fanous([
						"gTeal",
						"gGlass",
						"gRed"
					])}</g>`,
					box: [
						-2,
						60,
						36,
						80
					],
					anim: "sway",
					origin: [16, 66]
				},
				{
					z: "front",
					svg: `<g transform="translate(224 100) scale(.85)">${fanous([
						"gRed",
						"gGlass",
						"gTeal"
					])}</g>`,
					box: [
						206,
						60,
						36,
						80
					],
					anim: "sway",
					delay: 2,
					origin: [224, 66]
				},
				...sparkles([
					[
						120,
						8,
						9
					],
					[
						60,
						30,
						4
					],
					[
						180,
						30,
						4
					]
				])
			];
		}
		case 19: {
			const d = archD(104, 2);
			return [
				glow("gGlowB", 120),
				{
					z: "back",
					svg: `<path d="${d}" fill="none" stroke="${OL}" stroke-width="20"/><path d="${d}" fill="none" stroke="url(#gCrystal)" stroke-width="14"/><path d="M22 120C22 74 48 44 92 18" stroke="url(#gPrism)" stroke-width="3" fill="none"/><path d="${archD(98, 12)}" fill="none" stroke="#fff" stroke-width="1.4" opacity=".8"/>`
				},
				{
					z: "front",
					svg: `${ring(84, 6, "gCrystal")}<path d="M8 226H232V238H8Z" fill="url(#gCrystal)" stroke="${OL}" stroke-width="3"/><g filter="url(#sh)"><path d="M120 -10L134 6L120 26L106 6Z" fill="url(#gCrystal)" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/><path d="M120 -10L126 6L120 26Z" fill="url(#gPrism)" opacity=".6"/></g>`
				},
				...sparkles([
					[
						120,
						6,
						11
					],
					[
						26,
						100,
						6
					],
					[
						214,
						140,
						5
					],
					[
						60,
						34,
						4
					],
					[
						180,
						34,
						5
					],
					[
						214,
						220,
						4
					]
				], "#e0f2ff")
			];
		}
		case 20: {
			const emb = Array.from({ length: 16 }, (_, k) => {
				const a = k * 22.5;
				const [x, y] = at$1(84, a);
				return `<path d="M-5 0Q-2.5 -5 0 0Q2.5 5 5 0" transform="translate(${f(x)} ${f(y)}) rotate(${a + 90})" stroke="url(#gGold)" stroke-width="1.8" fill="none"/>`;
			}).join("");
			return [
				glow("gGlow", 116),
				{
					z: "front",
					svg: `${ring(84, 20, "gKiswah", "#8a8696")}<circle cx="120" cy="120" r="92" fill="none" stroke="url(#gGold)" stroke-width="2.4"/><circle cx="120" cy="120" r="76" fill="none" stroke="url(#gGold)" stroke-width="2.4"/>${emb}`
				},
				{
					z: "front",
					svg: `<g filter="url(#sh)"><circle cx="120" cy="30" r="24" fill="url(#gGold)" stroke="${OL}" stroke-width="3.4"/><path d="${khatam(120, 30, 18)}" fill="url(#gKiswah)" stroke="${OL}" stroke-width="1.6"/><path d="${khatam(120, 30, 9)}" fill="url(#gGold)"/><circle cx="113" cy="22" r="3" fill="#fff" opacity=".8"/></g>`
				},
				{
					z: "front",
					svg: `<g filter="url(#sh)"><path d="M120 204V222" stroke="url(#gGold)" stroke-width="3"/><circle cx="120" cy="224" r="6" fill="url(#gGold)" stroke="${OL}" stroke-width="2.4"/><path d="M113 228L111 250H129L127 228Z" fill="url(#gGold)" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/><path d="M115 232V248M120 232V248M125 232V248" stroke="#a8600a" stroke-width="1.2"/></g>`,
					box: [
						104,
						200,
						32,
						54
					],
					anim: "sway",
					origin: [120, 204]
				},
				...sparkles([
					[
						120,
						10,
						8
					],
					[
						40,
						60,
						5
					],
					[
						204,
						66,
						6
					],
					[
						210,
						186,
						4
					]
				])
			];
		}
		case 21: {
			const min = (x) => `<g filter="url(#sh)"><path d="M${x - 6} 110V40H${x + 6}V110Z" fill="url(#gTeal)" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><path d="M${x - 9} 42H${x + 9}V48H${x - 9}Z" fill="url(#gGold)" stroke="${OL}" stroke-width="2.4"/><path d="M${x - 6} 40L${x} 18L${x + 6} 40Z" fill="url(#gGold)" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/><path d="M${x} 18V10" stroke="url(#gGold)" stroke-width="2"/><circle cx="${x}" cy="9" r="2" fill="#ffe680"/></g>`;
			return [
				glow("gGlowG", 116),
				...motes([
					44,
					96,
					150,
					200
				], "#b8fff2"),
				{
					z: "back",
					svg: `${min(26)}${min(214)}`
				},
				{
					z: "front",
					svg: `${ring(84, 11, "gTeal", "#d8fff8")}${Array.from({ length: 12 }, (_, k) => {
						const [x, y] = at$1(84, k * 30 + 15);
						return `<path d="${star(x, y, 4, 8, .55)}" fill="url(#gGold)"/>`;
					}).join("")}`
				},
				{
					z: "front",
					svg: `<g filter="url(#sh)"><path d="M86 48Q86 6 120 -4Q154 6 154 48Z" fill="url(#gGold)" stroke="${OL}" stroke-width="3.6" stroke-linejoin="round"/><path d="M80 46H160V56H80Z" fill="url(#gTeal)" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><path d="M98 40Q98 14 116 4" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".85"/><path d="M120 -4V-16" stroke="url(#gGold)" stroke-width="3"/><path d="${crescentD(120, -22, 7)}" fill="url(#gMoon)" stroke="${OL}" stroke-width="1.6"/></g>`,
					box: [
						0,
						-34,
						240,
						274
					]
				},
				...sparkles([
					[
						166,
						6,
						7
					],
					[
						70,
						16,
						5
					],
					[
						214,
						140,
						4
					]
				])
			];
		}
		case 22: {
			const tulip = (deg, i) => {
				const [x, y] = at$1(104, deg);
				return {
					z: "front",
					svg: `<g transform="translate(${f(x)} ${f(y)}) rotate(${deg + 90}) scale(1.5)" filter="url(#sh)"><path d="M0 14V2" stroke="url(#gLeaf)" stroke-width="3"/><path d="M0 2C-9 0 -11 -10 -8 -18L-3 -11L0 -20L3 -11L8 -18C11 -10 9 0 0 2Z" fill="url(#gCobalt)" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/><path d="M-3 -6C-3 -10 -1 -13 0 -14" stroke="#fff" stroke-width="1.6" fill="none" opacity=".8"/></g>`,
					box: [
						x - 26,
						y - 26,
						52,
						52
					],
					anim: "pop",
					delay: i * .5,
					origin: [x, y]
				};
			};
			const buds = Array.from({ length: 6 }, (_, k) => {
				const [x, y] = at$1(84, k * 60 + 30);
				return `<circle cx="${f(x)}" cy="${f(y)}" r="4.4" fill="url(#gCoral)" stroke="${OL}" stroke-width="1.6"/>`;
			}).join("");
			return [
				glow("gGlowB", 114),
				{
					z: "front",
					svg: `${ring(84, 13, "gGlaze")}<circle cx="120" cy="120" r="89" fill="none" stroke="url(#gCobalt)" stroke-width="2"/><circle cx="120" cy="120" r="79" fill="none" stroke="url(#gCobalt)" stroke-width="2"/>${buds}`
				},
				...[
					0,
					60,
					120,
					180,
					240,
					300
				].map((d, i) => tulip(d - 90, i)),
				...sparkles([[
					200,
					26,
					6
				], [
					36,
					200,
					5
				]], "#e0ecff")
			];
		}
		case 23: return [
			{
				z: "back",
				svg: Array.from({ length: 12 }, (_, k) => `<path d="M120 120L${at$1(150, k * 30 - 4).map(f).join(" ")}L${at$1(150, k * 30 + 4).map(f).join(" ")}Z" fill="#ffcf6b" opacity=".1"/>`).join(""),
				box: [
					-30,
					-30,
					300,
					300
				],
				anim: "orbitSlow",
				origin: [120, 120]
			},
			{
				z: "back",
				svg: `<circle cx="120" cy="120" r="116" fill="url(#gGlow)"/>`,
				anim: "pulse",
				origin: [120, 120]
			},
			{
				z: "front",
				svg: ring(84, 12, "gSunset", "#fff0c8")
			},
			{
				z: "front",
				svg: `<g filter="url(#sh)"><circle cx="120" cy="30" r="28" fill="url(#gSun)" stroke="${OL}" stroke-width="3.4"/><path d="M84 52V40H92V14L96 4L100 14V40H104Q104 22 122 18Q140 22 140 40H156V52Z" fill="#3a1a4a" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/><path d="M122 18V10" stroke="#3a1a4a" stroke-width="2.4"/><path d="${crescentD(122, 6, 5)}" fill="url(#gMoon)"/><path d="M80 52H160" stroke="${OL}" stroke-width="3" stroke-linecap="round"/></g>`
			},
			{
				z: "front",
				svg: `<path d="M0 0Q4 -4 8 0Q12 -4 16 0" stroke="#3a1a4a" stroke-width="2.2" fill="none" stroke-linecap="round" transform="translate(176 40)"/><path d="M0 0Q3 -3 6 0Q9 -3 12 0" stroke="#3a1a4a" stroke-width="2" fill="none" stroke-linecap="round" transform="translate(196 58)"/>`,
				box: [
					170,
					30,
					44,
					36
				],
				anim: "drift"
			},
			...sparkles([
				[
					40,
					50,
					6
				],
				[
					206,
					170,
					5
				],
				[
					30,
					170,
					4
				]
			], "#ffe0c0")
		];
		case 24: {
			const stars = Array.from({ length: 8 }, (_, k) => {
				const [x, y] = at$1(92, k * 45 - 90);
				return `<g filter="url(#sh)"><path d="${khatam(x, y, 13)}" fill="url(#gTeal)" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/><path d="${khatam(x, y, 6)}" fill="url(#gGold)"/><circle cx="${f(x - 4)}" cy="${f(y - 5)}" r="2" fill="#fff" opacity=".9"/></g>`;
			}).join("");
			return [
				glow("gGlow", 118),
				{
					z: "back",
					svg: `<path d="${khatam(120, 120, 112)}" fill="none" stroke="url(#gGold)" stroke-width="3" opacity=".7"/>`,
					box: [
						4,
						4,
						232,
						232
					],
					anim: "orbitRev",
					origin: [120, 120]
				},
				{
					z: "front",
					svg: ring(84, 11, "gGold")
				},
				{
					z: "front",
					svg: stars,
					box: [
						8,
						8,
						224,
						224
					],
					anim: "orbitSlow",
					origin: [120, 120]
				},
				...sparkles([
					[
						200,
						20,
						7
					],
					[
						30,
						40,
						5
					],
					[
						214,
						210,
						5
					],
					[
						24,
						200,
						4
					]
				])
			];
		}
		case 25: {
			const lz = Array.from({ length: 6 }, (_, k) => {
				const a = k * 60 - 90;
				const [x, y] = at$1(86, a);
				return `<g transform="translate(${f(x)} ${f(y)}) rotate(${a + 90})" filter="url(#sh)"><path d="M0 -13L9 0L0 13L-9 0Z" fill="url(#gSilver)" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/><path d="M0 -8L5.5 0L0 8L-5.5 0Z" fill="url(#gRose)"/><circle cx="-1.6" cy="-3" r="1.4" fill="#fff"/></g>`;
			}).join("");
			const pearls = Array.from({ length: 30 }, (_, k) => {
				const [x, y] = at$1(84, k * 12 + 6);
				return k % 5 === 2 ? "" : `<circle cx="${f(x)}" cy="${f(y)}" r="3.4" fill="url(#gPearl)" stroke="${OL}" stroke-width="1"/>`;
			}).join("");
			const strand = Array.from({ length: 7 }, (_, k) => {
				const x = 92 + k * 9.3, y = 214 + Math.sin(k / 6 * Math.PI) * 18;
				return `<circle cx="${f(x)}" cy="${f(y)}" r="${k === 3 ? 6 : 3.6}" fill="url(#gPearl)" stroke="${OL}" stroke-width="1.4"/>`;
			}).join("");
			return [
				glow("gGlowR", 114),
				{
					z: "front",
					svg: `${ring(84, 10, "gRoseGold")}${pearls}${lz}`
				},
				{
					z: "front",
					svg: `<g filter="url(#sh)">${strand}</g>`,
					box: [
						84,
						204,
						72,
						44
					],
					anim: "sway",
					origin: [120, 206]
				},
				{
					z: "front",
					svg: `<path d="M0 -6C4 -6 6 -2 6 0C6 4 2 6 0 6C-2 4 -4 0 0 -6Z" fill="url(#gRose)" stroke="${OL}" stroke-width="1.4" transform="translate(196 40)"/>`,
					box: [
						186,
						30,
						20,
						20
					],
					anim: "fall",
					delay: 0,
					origin: [196, 40]
				},
				{
					z: "front",
					svg: `<path d="M0 -6C4 -6 6 -2 6 0C6 4 2 6 0 6C-2 4 -4 0 0 -6Z" fill="url(#gRose)" stroke="${OL}" stroke-width="1.4" transform="translate(44 60)"/>`,
					box: [
						34,
						50,
						20,
						20
					],
					anim: "fall",
					delay: 2,
					origin: [44, 60]
				},
				...sparkles([
					[
						120,
						14,
						7
					],
					[
						210,
						120,
						5
					],
					[
						30,
						120,
						4
					]
				])
			];
		}
	}
	return premiumPieces(fr);
}
/** Rising specks of light (mythic touch). */
var motes = (xs, c = "#fff3b0") => xs.map((x, i) => ({
	z: "back",
	svg: `<circle cx="${x}" cy="230" r="9" fill="url(#gGlow)"/><circle cx="${x}" cy="230" r="2.6" fill="${c}"/>`,
	box: [
		x - 10,
		220,
		20,
		20
	],
	anim: "rise",
	delay: i * 1.37 % 4
}));
function premiumPieces(fr) {
	switch (fr) {
		case 26: {
			const beams = [
				70,
				120,
				170
			].map((x, i) => `<path d="M${x - 10} -20L${x + 10} -20L${x + 26} 240L${x - 26} 240Z" fill="#fff3b0" opacity="${[
				.18,
				.26,
				.18
			][i]}"/>`).join("");
			return [
				{
					z: "back",
					svg: `<circle cx="120" cy="120" r="116" fill="url(#gGlowV)"/>`,
					anim: "pulse",
					origin: [120, 120]
				},
				{
					z: "back",
					svg: `<path d="${khatam(120, 120, 118)}" fill="none" stroke="url(#gGold)" stroke-width="5"/><path d="${khatam(120, 120, 118)}" fill="none" stroke="${OL}" stroke-width="1.4" opacity=".6"/>`,
					box: [
						-4,
						-4,
						248,
						248
					],
					anim: "orbitSlow",
					origin: [120, 120]
				},
				{
					z: "back",
					svg: beams,
					anim: "pulse",
					delay: 1,
					origin: [120, 0]
				},
				{
					z: "front",
					svg: `${ring(84, 10, "gNight", "#b8b0ff")}${Array.from({ length: 24 }, (_, k) => {
						const [x, y] = at$1(84, k * 15);
						return `<circle cx="${f(x)}" cy="${f(y)}" r="${k % 3 ? 1.2 : 2.2}" fill="#ffe680"/>`;
					}).join("")}`
				},
				{
					z: "front",
					svg: `<g filter="url(#sh)"><path d="M222 0C196 2 178 22 180 46C182 68 202 84 226 82C210 74 200 58 202 42C204 22 214 8 222 0Z" fill="url(#gMoon)" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/></g>${gem(208, 64, 5, "gTeal")}<path d="M210 10C200 18 194 30 194 42" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
					box: [
						174,
						-6,
						60,
						96
					],
					anim: "bob"
				},
				{
					z: "front",
					svg: [
						10,
						80,
						150,
						220
					].map((x, i) => cloud(x, 224 - i % 2 * 6, .8, "gCloud")).join(""),
					box: [
						-40,
						196,
						320,
						44
					],
					anim: "bob",
					delay: 2
				},
				...motes([
					40,
					90,
					150,
					200
				]),
				...sparkles([
					[
						30,
						40,
						8
					],
					[
						210,
						30,
						6
					],
					[
						220,
						110,
						7
					],
					[
						20,
						130,
						5
					],
					[
						196,
						180,
						6
					]
				], "#fff")
			];
		}
		case 27: {
			const rays = Array.from({ length: 12 }, (_, k) => {
				const a = k * 30, [x1, y1] = at$1(60, a - 6), [x2, y2] = at$1(150, a), [x3, y3] = at$1(60, a + 6);
				return `<path d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}L${f(x3)} ${f(y3)}Z" fill="#fff6c8" opacity=".4"/>`;
			}).join("");
			const door = (x, flip) => `<g transform="translate(${x} 0) scale(${flip} 1)"><path d="M0 232V96C0 60 24 34 54 22V232Z" fill="url(#gGold)" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>
        ${[
				60,
				100,
				140,
				180
			].map((y) => `<path d="${khatam(28, y, 9)}" fill="#fff3b0" stroke="${OL}" stroke-width="1.6"/>`).join("")}<path d="M8 220V100C8 74 22 52 40 40" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".7"/></g>`;
			return [
				{
					z: "back",
					svg: rays,
					anim: "orbitSlow",
					origin: [120, 120]
				},
				{
					z: "back",
					svg: `<circle cx="120" cy="120" r="110" fill="url(#gGlow)"/>`,
					anim: "pulse",
					origin: [120, 120]
				},
				{
					z: "back",
					svg: `${door(6, 1)}${door(234, -1)}<path d="M6 232H234V240H6Z" fill="url(#gGold)" stroke="${OL}" stroke-width="3"/>`
				},
				{
					z: "front",
					svg: `${ring(84, 8, "gGold")}${leaf(34, 220, -100)}${leaf(206, 220, -80)}${leaf(46, 206, -40, .8)}${leaf(194, 206, -140, .8)}`
				},
				...[
					[
						30,
						200,
						0
					],
					[
						210,
						200,
						1.4
					],
					[
						120,
						20,
						2.6
					]
				].map(([x, y, d]) => ({
					z: "front",
					svg: `<g transform="translate(${x} ${y}) scale(1.2)">${flower5()}</g>`,
					box: [
						x - 26,
						y - 26,
						52,
						52
					],
					anim: "bloom",
					delay: d,
					origin: [x, y]
				})),
				...motes([
					60,
					120,
					180
				], "#fff"),
				...sparkles([
					[
						60,
						40,
						7
					],
					[
						180,
						40,
						7
					],
					[
						12,
						120,
						5
					],
					[
						228,
						120,
						5
					]
				])
			];
		}
		case 28: {
			const swirl = Array.from({ length: 4 }, (_, k) => `<path d="M120 120C${f(at$1(60, k * 90)[0])} ${f(at$1(60, k * 90)[1])} ${f(at$1(110, k * 90 + 40)[0])} ${f(at$1(110, k * 90 + 40)[1])} ${f(at$1(118, k * 90 + 80)[0])} ${f(at$1(118, k * 90 + 80)[1])}" stroke="url(#gViolet)" stroke-width="14" fill="none" stroke-linecap="round" opacity=".55"/>`).join("");
			const orb = (r, d, g, s) => {
				const [x, y] = at$1(r, d);
				return `<circle cx="${f(x)}" cy="${f(y)}" r="${s * 2.2}" fill="url(#gGlowB)"/><circle cx="${f(x)}" cy="${f(y)}" r="${s}" fill="url(#${g})" stroke="${OL}" stroke-width="2"/><circle cx="${f(x - s * .35)}" cy="${f(y - s * .35)}" r="${f(s * .3)}" fill="#fff"/>`;
			};
			return [
				{
					z: "back",
					svg: `<circle cx="120" cy="120" r="118" fill="url(#gGlowV)"/>${swirl}`,
					anim: "orbitSlow",
					origin: [120, 120]
				},
				{
					z: "back",
					svg: `<circle cx="120" cy="120" r="104" fill="none" stroke="#b8b0ff" stroke-width="1.2" stroke-dasharray="2 6"/>${[
						0,
						90,
						180,
						270
					].map((d, k) => orb(104, d, [
						"gGold",
						"gTeal",
						"gRose",
						"gBlue"
					][k], k % 2 ? 6 : 9)).join("")}`,
					box: [
						0,
						0,
						240,
						240
					],
					anim: "orbit",
					origin: [120, 120]
				},
				{
					z: "front",
					svg: `${ring(84, 9, "gViolet", "#e6d8ff")}`
				},
				{
					z: "front",
					svg: `${[
						45,
						135,
						225,
						315
					].map((d) => orb(96, d, "gPearl", 4)).join("")}`,
					anim: "orbitRev",
					origin: [120, 120]
				},
				...sparkles([
					[
						20,
						30,
						7
					],
					[
						220,
						40,
						6
					],
					[
						226,
						200,
						7
					],
					[
						14,
						206,
						5
					],
					[
						120,
						6,
						6
					]
				], "#e6d8ff")
			];
		}
		case 29: {
			const minaret = (x) => `<path d="M${x - 7} 232V96H${x + 7}V232Z" fill="url(#gGold)" stroke="${OL}" stroke-width="3"/><path d="M${x - 10} 96H${x + 10}V90H${x - 10}Z" fill="url(#gGold)" stroke="${OL}" stroke-width="2.4"/><path d="M${x - 7} 90C${x - 7} 76 ${x} 64 ${x} 56C${x} 64 ${x + 7} 76 ${x + 7} 90Z" fill="url(#gGold)" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/><path d="M${x - 3} 110V220" stroke="#fff" stroke-width="2" opacity=".6"/>`;
			return [
				{
					z: "back",
					svg: `<circle cx="120" cy="120" r="114" fill="url(#gGlow)"/>`,
					anim: "pulse",
					origin: [120, 120]
				},
				{
					z: "back",
					svg: `${minaret(18)}${minaret(222)}<path d="M26 130C26 50 70 6 120 -8C170 6 214 50 214 130Z" fill="url(#gGold)" stroke="${OL}" stroke-width="3.4" stroke-linejoin="round"/><path d="M48 80C60 44 86 18 112 6" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".75"/>${[
						[60, 70],
						[180, 70],
						[120, 20]
					].map(([x, y]) => `<path d="${khatam(x, y, 7)}" fill="#fff3b0" stroke="${OL}" stroke-width="1.4"/>`).join("")}`,
					box: [
						0,
						-30,
						240,
						270
					]
				},
				{
					z: "front",
					svg: `${ring(84, 8, "gGold")}<path d="M0 222H240V240H0Z" fill="url(#gGold)" stroke="${OL}" stroke-width="3"/>${[
						30,
						70,
						110,
						150,
						190
					].map((x) => `<path d="M${x} 240V230C${x} 224 ${x + 10} 224 ${x + 10} 230V240Z" fill="${OL}"/>`).join("")}`
				},
				{
					z: "back",
					svg: `<path d="M120 -8V-18" stroke="${OL}" stroke-width="3"/><path d="M129 -44C116 -44 108 -34 108 -26C108 -16 116 -8 129 -8C122 -12 118 -18 118 -26C118 -34 122 -40 129 -44Z" fill="url(#gMoon)" stroke="${OL}" stroke-width="2.6"/>`,
					box: [
						100,
						-50,
						40,
						46
					],
					anim: "bob"
				},
				...motes([50, 190]),
				...sparkles([
					[
						56,
						20,
						6
					],
					[
						186,
						20,
						6
					],
					[
						18,
						40,
						5
					],
					[
						222,
						40,
						5
					]
				])
			];
		}
		case 30: {
			const burst = (x, y, R, g) => `${Array.from({ length: 12 }, (_, k) => {
				const a = k * 30 * Math.PI / 180;
				return `<path d="M${f(x + Math.cos(a) * R * .3)} ${f(y + Math.sin(a) * R * .3)}L${f(x + Math.cos(a) * R)} ${f(y + Math.sin(a) * R)}" stroke="url(#${g})" stroke-width="4" stroke-linecap="round"/><circle cx="${f(x + Math.cos(a) * R)}" cy="${f(y + Math.sin(a) * R)}" r="3" fill="#fff"/>`;
			}).join("")}`;
			const fw = [
				[
					44,
					44,
					36,
					"gRed",
					0
				],
				[
					196,
					50,
					40,
					"gTeal",
					.7
				],
				[
					30,
					170,
					28,
					"gViolet",
					1.4
				],
				[
					210,
					176,
					32,
					"gGold",
					1
				],
				[
					120,
					14,
					26,
					"gRose",
					1.7
				]
			].map(([x, y, R, g, d]) => ({
				z: "back",
				svg: burst(x, y, R, g),
				box: [
					x - R - 4,
					y - R - 4,
					2 * R + 8,
					2 * R + 8
				],
				anim: "burst",
				delay: d,
				origin: [x, y]
			}));
			const cols = [
				"gRed",
				"gGold",
				"gTeal",
				"gViolet"
			];
			let flags = "";
			for (let i = 0; i < 11; i++) {
				const [x, y] = at$1(92, 200 + i * 14);
				flags += `<path d="M${f(x - 8)} ${f(y)}L${f(x + 8)} ${f(y)}L${f(x)} ${f(y + 16)}Z" fill="url(#${cols[i % 4]})" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round" transform="rotate(${200 + i * 14 + 90} ${f(x)} ${f(y)})"/>`;
			}
			return [
				...fw,
				{
					z: "front",
					svg: `${ring(84, 9, "gGold")}${flags}`
				},
				...sparkles([
					[
						120,
						226,
						7
					],
					[
						70,
						214,
						5
					],
					[
						170,
						214,
						5
					]
				])
			];
		}
		case 31: {
			const palm = (x, flip) => `<g transform="translate(${x} 0) scale(${flip} 1)"><path d="M4 236C6 180 10 120 20 64" stroke="${OL}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M4 236C6 180 10 120 20 64" stroke="#c8833a" stroke-width="7" fill="none" stroke-linecap="round"/>
        ${[
				[-60, 1.3],
				[-20, 1.2],
				[20, 1.25],
				[60, 1.1],
				[-100, 1],
				[100, 1]
			].map(([a, s]) => leaf(20, 64, a - 90 + 30 + (a > 0 ? 40 : 0), s * 1.35)).join("")}<circle cx="16" cy="74" r="5" fill="#a5521a" stroke="${OL}" stroke-width="1.6"/><circle cx="24" cy="76" r="5" fill="#a5521a" stroke="${OL}" stroke-width="1.6"/></g>`;
			return [
				{
					z: "back",
					svg: `<circle cx="120" cy="150" r="104" fill="url(#gGlow)"/><circle cx="120" cy="170" r="54" fill="${OL}"/><circle cx="120" cy="170" r="51" fill="url(#gGold)"/>`,
					anim: "pulse",
					origin: [120, 170]
				},
				{
					z: "front",
					svg: `${ring(84, 8, "gTeal", "#d8fff8")}`
				},
				{
					z: "front",
					svg: `${palm(0, 1)}${palm(240, -1)}`,
					box: [
						-20,
						0,
						280,
						240
					]
				},
				{
					z: "front",
					svg: `<path d="M10 222C50 212 190 212 230 222C200 236 40 236 10 222Z" fill="url(#gTeal)" stroke="${OL}" stroke-width="3"/><path d="M40 222H80M120 226H170M90 230H110" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>`,
					box: [
						4,
						206,
						232,
						34
					],
					anim: "bob"
				},
				...sparkles([
					[
						90,
						224,
						5
					],
					[
						160,
						222,
						4
					],
					[
						200,
						40,
						6
					],
					[
						40,
						30,
						5
					]
				])
			];
		}
	}
	return [];
}
Array.from({ length: 38 }, (_, i) => i);
var PREMIUM = {
	26: {
		r: "mythic",
		name: "Laylat al-Qadr"
	},
	27: {
		r: "mythic",
		name: "Gates of light"
	},
	28: {
		r: "mythic",
		name: "Celestial orbit"
	},
	29: {
		r: "legendary",
		name: "Golden masjid"
	},
	30: {
		r: "legendary",
		name: "Eid fireworks"
	},
	31: {
		r: "legendary",
		name: "Oasis"
	},
	32: {
		r: "mythic",
		name: "Celestial khatam"
	},
	33: {
		r: "mythic",
		name: "Eternal garden"
	},
	34: {
		r: "mythic",
		name: "Zamzam of light"
	},
	35: {
		r: "legendary",
		name: "Lantern bridge"
	},
	36: {
		r: "legendary",
		name: "Desert night"
	},
	37: {
		r: "legendary",
		name: "Royal mashrabiya"
	}
};
/** One piece as a standalone SVG image (its own defs, cropped to its box). */
function pieceSvg(p) {
	const [x, y, w, h] = p.box ?? [
		0,
		0,
		240,
		240
	];
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w}" height="${h}" overflow="visible">${defsFor(p.svg)}${p.svg}</svg>`;
}
var defMap = null;
var refs = (s) => Array.from(s.matchAll(/(?:url\(#|href="#)([\w-]+)/g), (m) => m[1]);
function defsFor(svg) {
	if (!defMap) {
		defMap = /* @__PURE__ */ new Map();
		for (const src of [DEFS, HQ_DEFS]) {
			const body = src.replace(/^\s*<defs>/, "").replace(/<\/defs>\s*$/, "");
			for (const m of body.matchAll(/<(linearGradient|radialGradient|filter|pattern|clipPath|mask|symbol)\b[^>]*\bid="([\w-]+)"[\s\S]*?<\/\1>/g)) defMap.set(m[2], m[0]);
		}
	}
	const want = /* @__PURE__ */ new Set(), todo = refs(svg);
	while (todo.length) {
		const k = todo.pop();
		const d = defMap.get(k);
		if (!d || want.has(k)) continue;
		want.add(k);
		todo.push(...refs(d));
	}
	return want.size ? `<defs>${Array.from(want, (k) => defMap.get(k)).join("")}</defs>` : "";
}
//#endregion
//#region src/ui/deco/deco.ts
var urls = /* @__PURE__ */ new Map();
function pieceUrl(key, p) {
	let u = urls.get(key);
	if (!u) {
		u = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(pieceSvg(p))}`;
		if (urls.size > 600) urls.clear();
		urls.set(key, u);
	}
	return u;
}
/** `avatar` is the round avatar picture; `size` the avatar's diameter in px. */
function decorated(avatar, frame, tier, size, live = false) {
	const box = document.createElement("span");
	box.className = `dk${live ? " live" : ""}`;
	const S = size * 1.5;
	box.style.width = box.style.height = `${S}px`;
	box.style.margin = `${-size / 4}px`;
	layPieces(box, framePieces(frame, tier), `${frame}|${tier}`, 240, 240, avatar);
	return box;
}
/** An item drawn on its own (shop card, room, profile effect): pieces in a w × h box shown at `width` px. */
function stage(pieces, key, width, w = 240, h = 240, live = false, only) {
	const box = document.createElement("span");
	box.className = `dk${live ? " live" : ""}`;
	box.style.width = `${width}px`;
	box.style.height = `${width * h / w}px`;
	layPieces(box, pieces, key, w, h, void 0, only);
	return box;
}
function layPieces(box, pieces, key, W, H, avatar, only) {
	const px = (n) => `${(n / W * 100).toFixed(3)}%`, py = (n) => `${(n / H * 100).toFixed(3)}%`;
	const add = (p, i) => {
		const [x, y, w, h] = p.box ?? [
			0,
			0,
			W,
			H
		];
		const img = document.createElement("img");
		img.alt = "";
		img.draggable = false;
		img.decoding = "async";
		img.src = pieceUrl(`${key}|${i}`, {
			...p,
			box: [
				x,
				y,
				w,
				h
			]
		});
		Object.assign(img.style, {
			left: px(x),
			top: py(y),
			width: px(w),
			height: py(h)
		});
		if (p.anim) {
			img.dataset.a = p.anim;
			if (p.delay) img.style.animationDelay = `-${p.delay}s`;
			const [ox, oy] = p.origin ?? [x + w / 2, y + h / 2];
			img.style.transformOrigin = `${((ox - x) / w * 100).toFixed(2)}% ${((oy - y) / h * 100).toFixed(2)}%`;
		}
		box.append(img);
	};
	if (only !== "front") pieces.forEach((p, i) => {
		if (p.z === "back") add(p, i);
	});
	if (avatar) {
		const av = document.createElement("span");
		av.className = "dk-av";
		av.append(avatar);
		box.append(av);
	}
	if (only !== "back") pieces.forEach((p, i) => {
		if (p.z === "front") add(p, i);
	});
}
//#endregion
export { khatam as _, leafHQ as a, GOLD_OL as c, cloudBank as d, halo as f, f as g, tw$1 as h, gemHQ as i, bigFanous as l, mote as m, stage as n, solid as o, id as p, PREMIUM as r, sphere as s, decorated as t, bigMoon as u, star as v };
