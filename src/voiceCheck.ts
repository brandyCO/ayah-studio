// Voice checking stays out of public builds until it is proven (owner 2026-12-24: "i dont want to sell it or display
// it in the app until its proved"). That is Recite on the mushaf, Follow my voice in lessons, page memory and course
// "Say it aloud" cards, the harakat check, its clip sharing and the teachers' review, and the Devoted lines selling
// voice checks. Memorise mode and Record me (compare your recording with the reciter's) stay for everyone.
// Test APKs are built with VITE_VOICE_CHECK=1 (android.yml); Play, App Store and the website leave it off. The dev
// server has it on.
export const VOICE_CHECK = import.meta.env.DEV || import.meta.env.VITE_VOICE_CHECK === '1';
