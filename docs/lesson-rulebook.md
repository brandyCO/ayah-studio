# Lesson rulebook

Every lesson design is checked against these rules before it is shown to the owner (Marwan, 22 Dec 2026, after the
phone test where Arba'in lessons repeated the same exercises). Gather teaching guidelines from strong sources first,
then design.

## The 12 rules

1. **Learn by doing.** The learner answers, builds, says; a card that only shows text is the exception.
2. **Test, don't re-show.** Meet a text once, then recall it (retrieval practice), never the same screen again.
3. **Spread practice over days.** Earlier material returns after about 1, 3 and 7 days (half-life model,
   `src/data/courseModel.ts` `dueLines`).
4. **Something new plus a little review in every lesson** (sabaq, sabqi, manzil): 2–3 due lines of earlier hadiths
   from the second lesson on.
5. **Mix to tell similar things apart; keep memorising focused.** Meaning questions interleave; the wording of one
   text is drilled on its own.
6. **About 85 % right.** The model (`tune()`) picks cards near the learner's level, but variety outranks "easy enough".
7. **No question twice in a short window.** A question seen in the last 5 lessons does not come back, unless it is a
   planned review or a missed question re-asked at the end of the same lesson. No format opens two lessons in a row.
   "Say it aloud" at most once every 3 lessons, on other words each time; "A moment" only on a hadith's first lesson;
   one reflection a unit. Code: `src/data/courseSeen.ts`; check: `node scripts/lesson-repeat-check.mjs`.
8. **One idea per screen** (Mayer). A new hadith arrives one line at a time; nothing hidden in a fixed window; every
   question area scrolls and the part asked about is on screen.
9. **A living character and friendly words.** The user's own character and the cast are big (~30 % of the width),
   alive (blink, idle, react to right and wrong) with a bubble beside them, 1–3 lines, normal weight.
10. **Bite-sized lessons of 2–4 minutes.** About 8 lessons a hadith: each path step one lesson with its own job, then
    the Boss.
11. **Delight, never delay.** Lesson complete shows on the last tap (league and quests fill in behind it), tiles drop
    in, numbers count up with a light tick; "5 in a row!" is a short full-screen moment between cards (3 only makes the
    bar glow).
12. **Respect stays first.** Calm amber on a miss on Quran or hadith text, no red and no buzzer; lanterns are lost only
    on word and memory cards; no timers and no jokes on sacred text; every graded card shows a one-line why; the first
    try is free and a hint comes after one miss; only sahih or hasan text, word for word; pictures never show Allah,
    prophets, Companions, angels, the Throne or the unseen, and no people in Quran pictures.

## Before a lesson change ships

- `node scripts/lesson-repeat-check.mjs arbain` (dev server on 5199) prints every lesson's formats and fails on any
  repeat.
- A phone or emulator recording of three lessons in a row.
- The QA gate at 6x and 12x CPU.
