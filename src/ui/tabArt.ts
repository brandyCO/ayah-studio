// The tab bar's pictures (owner request 2026-12-02, "Duolingo style bottom nav icons"): chunky, full-colour drawings in
// the app's own style — flat shapes, a darker shade on the lower side, a soft light on top, no outlines. Read is an open
// mushaf on its rahl, Goals a lit lantern, Learn a domed madrasa, Ranks a trophy; Me is the user's own avatar (meTabAv),
// this drawing only until it is made. Every icon stays in colour; the tab shown sits in a rounded outlined box.
// One source for both bars: the page's (tabs.ts) and the phone's (native/shellBar.ts draws these on its own canvas).

export type TabId = 'read' | 'goals' | 'learn' | 'ranks' | 'me';
/** Each tab's colour (the selected box's line and fill). */
export const TAB_COLOR: Record<TabId, string> = { read: '#12a594', goals: '#ff9600', learn: '#58a700', ranks: '#7c5cff', me: '#e08600' };

const ART: Record<TabId, string> = {
  read: `
    <path d="M10 41 L38 41 L33 34 L15 34 Z" fill="#a8592a"/>
    <path d="M12 44 L22 33 L26 33 L16 44 Z M36 44 L26 33 L22 33 L32 44 Z" fill="#c9773b"/>
    <path d="M12 44 L22 33 L24 33 L14.5 44 Z" fill="#8f4a20"/>
    <path d="M5 13 Q15 9 24 14 L24 36 Q15 31 5 35 Z" fill="#0f8f80"/>
    <path d="M43 13 Q33 9 24 14 L24 36 Q33 31 43 35 Z" fill="#12a594"/>
    <path d="M7 12 Q15 8 23 13 L23 33 Q15 29 7 32 Z" fill="#fff6e2"/>
    <path d="M41 12 Q33 8 25 13 L25 33 Q33 29 41 32 Z" fill="#fffbf1"/>
    <path d="M7 27 Q15 24 23 28 L23 33 Q15 29 7 32 Z" fill="#f3dfb4"/>
    <path d="M41 27 Q33 24 25 28 L25 33 Q33 29 41 32 Z" fill="#f7e7c4"/>
    <path d="M11 16 Q16 14 20 16.5 M11 20 Q16 18 20 20.5 M28 16.5 Q32 14 37 16 M28 20.5 Q32 18 37 20" stroke="#d9b98a" stroke-width="2" stroke-linecap="round" fill="none"/>
    <path d="M24 4 l1.6 3.2 3.5.5-2.5 2.5.6 3.5-3.2-1.7-3.2 1.7.6-3.5-2.5-2.5 3.5-.5z" fill="#ffc800"/>`,
  goals: `
    <circle cx="24" cy="5.5" r="3" fill="none" stroke="#d98a00" stroke-width="2.4"/>
    <path d="M14 15 Q24 4 34 15 Z" fill="#ffb020"/>
    <path d="M24 8.5 Q30 10 34 15 L24 15 Z" fill="#e59400"/>
    <rect x="12" y="14" width="24" height="4" rx="2" fill="#d98a00"/>
    <path d="M14 18 L34 18 L32 37 L16 37 Z" fill="#ffd84d"/>
    <path d="M27 18 L34 18 L32 37 L27 37 Z" fill="#ffc21a"/>
    <path d="M24 22 Q30 28 27 33 Q24 36 21 33 Q18 28 24 22 Z" fill="#ff7a1a"/>
    <path d="M24 27 Q27 30 25.5 32.5 Q24 34 22.5 32.5 Q21 30 24 27 Z" fill="#fff3b0"/>
    <path d="M19.5 18 L18.5 37 M28.5 18 L29.5 37" stroke="#e59400" stroke-width="1.8"/>
    <path d="M13 37 L35 37 L33 42 L15 42 Z" fill="#e59400"/>
    <rect x="13" y="36" width="22" height="3" rx="1.5" fill="#ffb020"/>
    <path d="M17 19.5 L16.3 27" stroke="#fff6cf" stroke-width="2.2" stroke-linecap="round"/>`,
  learn: `
    <path d="M24 3 a3 3 0 1 0 2.6 4.6 a2.4 2.4 0 1 1 0-3.2 A3 3 0 0 0 24 3z" fill="#ffc800"/>
    <rect x="23" y="8" width="2" height="5" rx="1" fill="#ffc800"/>
    <path d="M10 25 Q10 11 24 11 Q38 11 38 25 Z" fill="#58cc02"/>
    <path d="M24 11 Q38 11 38 25 L28 25 Q30 15 24 11 Z" fill="#46a302"/>
    <path d="M15 17 Q17 13.5 21 12.8" stroke="#a5ed6e" stroke-width="2.4" stroke-linecap="round" fill="none"/>
    <rect x="7" y="24" width="34" height="4" rx="2" fill="#3f8f02"/>
    <rect x="9" y="27" width="30" height="16" fill="#fff4dc"/>
    <rect x="30" y="27" width="9" height="16" fill="#f3dfb4"/>
    <path d="M19 43 L19 35 Q19 30 24 30 Q29 30 29 35 L29 43 Z" fill="#12a594"/>
    <path d="M24 30 Q29 30 29 35 L29 43 L25.5 43 L25.5 34 Q25.5 31 24 30 Z" fill="#0f8f80"/>
    <path d="M12.5 35 L12.5 32 Q12.5 30 14.5 30 Q16.5 30 16.5 32 L16.5 35 Z M31.5 35 L31.5 32 Q31.5 30 33.5 30 Q35.5 30 35.5 32 L35.5 35 Z" fill="#ffb020"/>
    <rect x="6" y="42" width="36" height="3.5" rx="1.75" fill="#c9a26b"/>`,
  ranks: `
    <path d="M12 10 Q4 10 5 17 Q6 24 15 25" fill="none" stroke="#e5a400" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M36 10 Q44 10 43 17 Q42 24 33 25" fill="none" stroke="#d18f00" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M11 6 L37 6 L37 13 Q37 29 24 30 Q11 29 11 13 Z" fill="#ffc800"/>
    <path d="M27 6 L37 6 L37 13 Q37 29 24 30 Q31 23 30 6 Z" fill="#f0ad00"/>
    <path d="M15 9.5 L15 15 Q15.5 20 18 23" stroke="#fff1a8" stroke-width="2.6" stroke-linecap="round" fill="none"/>
    <path d="M24 11.5 l1.9 3.8 4.2.6-3 3 .7 4.2-3.8-2-3.8 2 .7-4.2-3-3 4.2-.6z" fill="#fffbe6"/>
    <path d="M21 30 L27 30 L26.5 35 L21.5 35 Z" fill="#e5a400"/>
    <rect x="15" y="34" width="18" height="10" rx="3" fill="#7c5cff"/>
    <rect x="15" y="40" width="18" height="4" rx="2" fill="#5f43d9"/>
    <rect x="19" y="37" width="10" height="2.4" rx="1.2" fill="#ffc800"/>`,
  me: `
    <circle cx="24" cy="25" r="19" fill="#ffd07a"/>
    <path d="M24 6 A19 19 0 0 1 43 25 A19 19 0 0 1 24 44 Q36 36 36 25 Q36 13 24 6 Z" fill="#f5b452"/>
    <path d="M12 21 Q12 9 24 9 Q36 9 36 21 Z" fill="#ffffff"/>
    <path d="M24 9 Q36 9 36 21 L30 21 Q31 12 24 9 Z" fill="#e8e3da"/>
    <circle cx="18.5" cy="27" r="2.6" fill="#3b2a1a"/><circle cx="29.5" cy="27" r="2.6" fill="#3b2a1a"/>
    <circle cx="19.3" cy="26.2" r=".9" fill="#fff"/><circle cx="30.3" cy="26.2" r=".9" fill="#fff"/>
    <path d="M19.5 33 Q24 37 28.5 33" stroke="#3b2a1a" stroke-width="2.4" stroke-linecap="round" fill="none"/>`,
};

/** A tab's drawing as a whole <svg> (48 box). */
export const tabSvg = (id: TabId, size = 38) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="${size}" height="${size}" aria-hidden="true">${ART[id]}</svg>`;

/** Sizes shared by both bars (CSS px): the bar's button row, the box round the tab shown, the drawing. */
export const BAR = { row: 64, max: 120, pad: 8, icon: 38, boxW: 60, boxH: 50, boxR: 14, line: 2.5 };
