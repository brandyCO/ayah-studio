// The region of the drawing's units a bendy character's canvas covers (x, y, width, height), shared by the page
// (actor.ts) and the player (bendyStage.ts) without either loading the other: room round the 200 × 262 box for a hop
// and raised arms. Calm characters get a little; the big moments (a chest, a level, a new league) more.
export type Region = [number, number, number, number];
export const CALM_BOX: Region = [-50, -46, 300, 330];
export const BOLD_BOX: Region = [-70, -110, 340, 395];
