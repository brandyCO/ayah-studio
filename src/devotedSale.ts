// Whether Devoted is on sale in this build. Nothing can be bought until there is a store account to be paid into and
// the products exist, so a public build shows no Devoted anywhere: no chip, no offers, no locked pieces or personalities,
// no Devoted page or settings row, and no tasbih picture teaser (Devoted thread 2026-12-24; waits for Marwan's yes).
// A member (a family plan, a test account) still sees everything they have. Builds that sell it set VITE_DEVOTED_SALE=1;
// the dev server shows it so the screens can be worked on.
export const DEVOTED_SALE = import.meta.env.DEV || import.meta.env.VITE_DEVOTED_SALE === '1';
