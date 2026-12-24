# Monaya Class

A Quran teacher's class in the phone: who needs me first, one tap to mark a recitation, the next portion ready, and all of
it with no internet. Owner decision 2026-12-24 (10 teachers asked, 5 said yes to about $5 a month). Built beside Family
(`docs/family-server.md`), with some of its helpers; nothing in `fam_*` changes for families.

## Rules (owner)

- The app is for 13 and over. **Students under 13 never sign in**: the teacher keeps a first name or nickname and their own
  marks. No age, photo, recording or contact.
- Students of 13 and over join with the class code or link. What they do in the app is shared only while they say so.
- No free text between teacher and students (fixed lines only, the server keeps an index), students never see each other,
  no ranking of students, no machine marking of a recitation.
- Sold only through Google Play and the App Store, never by a code or a payment outside. The teacher pays, students never.
- "It should be monaya driven" (2026-12-24): a class looks like the rest of Monaya, never like a work tool
  (`src/native/screens/classLook.ts`): students are Monaya characters (their own when they share it, one the teacher picks
  for a kept child), a portion is a card in its surah's colour with the student on it, a class's day is an
  evening sky over the teacher's character: a point of light for each student, a star once they are heard, joined to the
  one before (stars, not lanterns: a lantern is what a mistake costs elsewhere; which star is whose is never said). After
  Good the new star springs up over the student, and on the student's own page a star stands for each Good. Reviews come
  one at a time. Green tick = Good, orange = to revise. Orange words only for someone really late. One green button a page
  (docs/style.md).
- No two students stand alike (Marwan 2026-12-24 16:33Z "all have the same attitude or the same angle"): each has their own
  of the ten shared attitudes (`src/ui/attitudes.ts`, `meet()` in `classLook.ts`), none twice until all ten are used; one
  who is late never laughs; after Good proud, after Again calm; joining a hand on the heart; reciting for the teacher with
  the eyes closed. New students are drawn in colours the ones beside them do not have.
- A page's buttons go in `foot()`: the page then ends above them and clear of the phone's bar at any text size.
- English and Arabic for now; the other languages show English until they are translated.

## Switches

| Switch | Where | Now |
|---|---|---|
| The feature | `VITE_CLASS=1` in a build, or `flag:class` = `on` in localStorage on one phone (`classOn()`) | off |
| Selling | `select class_selling(true);` in the Supabase SQL editor | off: 60 students for every teacher, no word about plans |

Turn selling on only when the store products exist, the `billing` function is deployed and a real purchase was tested. The
free month of everyone who teaches already starts that day.

## Server: `supabase/migrations/20261224400000_class.sql`

Tables (no table access, every call is a function): `classes`, `class_people` (joined, or kept with a `k…` id),
`class_portions`, `class_heard`, `class_cheers`, `class_recordings`, `class_reports`, `class_tries`, `class_teachers`,
`class_store`, `class_config`. Needs the Family migration before it. Tests: `supabase/tests/class.test.sql` (117).

- `class_apply(class, ops)` takes everything done at a lesson as small operations with ids made on the phone: the same ones
  sent twice change nothing. What it refuses comes back by op with a reason (`full`, `left`, `elsewhere`, `paused`, `often`).
- `class_roster(class)` is all the teacher's screens need in one answer; `class_state()` the classes taught and studied in.
- Joining: a 6-digit code (7 days) or a link token (30 days); 10 wrong codes a day, then only the link works.
- Limits: 3 open classes a teacher, one class a student, 10 recordings a day, 3 cheers a day for one student.
- Someone taken off, or a closed class, can be put back for 30 days; `class_tidy()` deletes it after 31 (nightly, pg_cron).
- Reports of a class land in `class_reports`; the owner reads them, and how teachers use it, in the SQL editor
  (`class_reports`, `class_use`).

**Seats** (`class_seats`): 5 always free; 30 in the free month (30 days from the first class, or from the day selling
began); then what the store subscription gives. Over it, the last to arrive are `paused`: nothing is removed, they come back
as soon as there is room.

**Recordings**: private bucket `class-recordings`, `{user}/{class}/{random}.{ext}`, ≤ 4 MB, deleted after 14 days, at
once when the student deletes them, turns sharing off, leaves or deletes the account. The database cannot delete a file: the phones do
(`class_recordings_gone` → remove → `class_recordings_purged`); `class_orphan_files()` lists what is left for a
sweep with the service key. The bucket has no update policy, so an upload is never an upsert: "already exists" means sent.

## Store products (nothing created yet)

Google Play: subscription `class` with monthly base plans `month` (30 students) and `big` (60). Apple: `class.month` and
`class.big.month` in one group of their own, `big` as the higher level. The `billing` function's op `class` checks a
purchase with the store and calls `class_store_keep`; renewals and lapses go through `class_store_update`. From 30 to 60
on Android replaces the running base plan (`replace` in `BillingPlugin.java`, the difference is charged at once). Prices
on screen are always the store's own text. Left to test with a real store account: a purchase, the change to 60, a cancel, a payment that fails.

## App

| File | What |
|---|---|
| `src/data/classPlan.ts` | pure: what a tap does to the roster, who needs the teacher first, reviews due, the next portion, the plan (`scripts/check-class.mjs`) |
| `src/together/cls.ts` | the calls, what this phone keeps per account, the queue of taps (`clsQ:`), the student's unsent progress (`clsOut:`) |
| `src/together/clsRec.ts` | recordings: sent, waiting for internet, played, cleared |
| `src/together/clsNotes.ts` | the bell, the reminder the day before a portion is due, marks the server refused |
| `src/native/screens/classDoor.ts` | every address: `#/class`, `#/class/{who}`, `#/class/join`, `#/cj/{token}`, `#/class/study` |
| `classTeach.ts`, `classStudy.ts`, `classRecite.ts`, `classRecs.ts`, `classCards.ts`, `classBuy.ts`, `classParts.ts` | teacher, student, recording page, players, the cards on Goals, the plan, shared pieces |
| `src/i18n/classroom.ts` | `cl()`, English and Arabic |

A student's portion opens Learn's own lesson on those ayat, and what they learn there counts for the portion.

## Store forms

- Data safety: name (first name or nickname), other user content (marks; voice recordings, optional), purchase history; encrypted in transit,
  can be deleted, not shared, not for ads. Audience stays 13 and over.
- Privacy page: `public/privacy.html#class`. Account deletion and Export my data cover the class (`removeMyFiles()`,
  `class_my_data()`).
- Not checked by a lawyer: a teacher keeping nicknames and marks of children under 13 (GDPR, COPPA). Ask before selling to
  schools or in the EU.

## Not in this version

Push notifications (the app tells students and teachers only when it is opened, plus the reminder set on the phone), attendance, more
than one teacher in a class, a page for parents, the class on the web.

## When this branch is merged

- `src/ui/attitudes.ts`, `turnWarp.ts`, `hands.ts` and `figure.ts` come from `claude/char-moments` (710ee8e1). One line
  differs: `ANIME` in `figure.ts` is `false` here, so every character looks exactly as in the app today (60 looks compared,
  no pixel changed). On `claude/char-moments` it is `true`, together with the living characters drawn to match on both
  phones: merging that branch, keep its line. Merging the costume branch, keep its last line in `figure.ts` (`COSTUME_KIT`).
- `keepsRoom()` in `base.ts` and the bench's dock are the Family branch's (806395384), taken word for word.
- The first load is 0.1 KB over its budget (118.6 of 118.5 KB): settle it when the branches are put together.
