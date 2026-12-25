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
`class_store`, `class_notice_keys`, `class_config`. Needs the Family migration before it. Tests:
`supabase/tests/class.test.sql` (135).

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
| `src/together/clsCheck.ts`, `ClassCheckPlugin.java` | notices with the app closed: the switch, the key, the words ("Notices" below) |
| `src/native/screens/classDoor.ts` | every address: `#/class`, `#/class/{who}`, `#/class/join`, `#/cj/{token}`, `#/class/study` |
| `classTeach.ts`, `classStudy.ts`, `classRecite.ts`, `classRecs.ts`, `classCards.ts`, `classBuy.ts`, `classParts.ts` | teacher, student, recording page, players, the cards on Goals, the plan, shared pieces |
| `src/i18n/classroom.ts` | `cl()`, English and Arabic |

A student's portion opens Learn's own lesson on those ayat, and what they learn there counts for the portion.

## Notices

Few and kind: for a student a new portion, the teacher's answer to a recording, and a portion due tomorrow; for a teacher one
notice when recordings are waiting, never one for each. The text says what kind of news it is and the teacher's name, never a
mark, a mistake, a student's name or which surah. One notice of a kind until the app is opened. A switch sits with the class's
settings (student and teacher); the phone's leave is asked only where someone is waiting for the answer ("Tell me when
… answers"), never at the start. The app never promises a time.

- **Due tomorrow** is set on the phone itself (Android and iPhone, `@capacitor/local-notifications`), no server.
- **The rest, Android only, until the app has real push**: `ClassCheckPlugin.java` asks the server every two hours
  (WorkManager: only with a connection, not on a low battery, never in the user's quiet hours or 22:00–07:00 when they have
  none), only for people in a class with the switch on. Two hours is the best case: phones that stop background work (Tecno,
  Xiaomi…) bring it late or not at all, so the app also asks the class each time it is opened, and the bell has everything.
  On an iPhone only "due tomorrow" comes by itself.
- **The key** (`class_notice_key()`): 32 random bytes made for this phone, kept on the server as a hash. `class_notice(key,
  since)` works without signing in and answers only `{now, new: ["portion", "answer", "rec"]}`, or nothing for a dead key.
  A key stops working when its owner is in no class any more, switches notices off, signs out or deletes the account, or after
  120 days; the phone then asks no more. At most 4 for one person.
- **Load**: 100 classes of 20 students with their teachers, all with their own phones, are 2,100 phones × 8 checks a day =
  about 16,800 calls a day (0.3 a second; the free server slows down at 40 to 70 a second) and about 0.5 GB of the free
  plan's 5 GB a month (an answer is about 1 KB with its headers). Every hour would be 31,500 calls and 0.95 GB.

**Real push** takes the place of the check and keeps the kinds (`class_news()`), the words and the notice itself
(`ClassCheckPlugin.tell()`). What it needs from the owner, once, about ten minutes at a computer:

1. Firebase console → project "Ayah Studio" → Project settings → Your apps → add an Android app with the package
   `com.brandyco.ayahstudio` (if it is not there yet) → download `google-services.json`. For the iPhone add an Apple app with the
   same bundle id and download `GoogleService-Info.plist`.
2. Same settings → Service accounts → Generate new private key. The file is a password: it goes into Supabase → Edge
   Functions → Secrets as `FCM_SERVICE_ACCOUNT`, never into the repository or a chat.
3. iPhone only: Apple Developer → Keys → new key with "Apple Push Notifications service" → download the `.p8` once → Firebase →
   Project settings → Cloud Messaging → Apple app configuration → upload it with its key id and the team id.
4. Supabase → Account → Access tokens → a new token with Edge Functions "Read and write" → the GitHub secret
   `SUPABASE_ACCESS_TOKEN` (today's token cannot deploy a function).

Then the build side: `@capacitor-firebase/messaging`, a table of push tokens beside `class_notice_keys`, an Edge Function called
when a portion is set, a recording answered or sent, the push entitlement on the iPhone, and Data safety's "device ids".

## Store forms

- Data safety: name (first name or nickname), other user content (marks; voice recordings, optional), purchase history; encrypted in transit,
  can be deleted, not shared, not for ads. Audience stays 13 and over.
- Privacy page: `public/privacy.html#class`. Account deletion and Export my data cover the class (`removeMyFiles()`,
  `class_my_data()`).
- Not checked by a lawyer: a teacher keeping nicknames and marks of children under 13 (GDPR, COPPA). Ask before selling to
  schools or in the EU.

## Not in this version

Real push (see "Notices"), attendance, more than one teacher in a class, a page for parents, the class on the web.

## Going live and the way back

The server part goes first, on its own (a pull request with only the migration, its test, this file and
`supabase/way-back/class-pause.sql`), then `supabase.yml` on main: look for "Applying migration 20261224400000_class.sql" in
its log (the deploy job always ends red at the Edge Functions step). Nothing in the app calls it until a build has `VITE_CLASS=1`
(android.yml input `class`). Checked on a copy of the database (2026-12-25): the 287 functions, 88 tables and the storage rules
that were there before are the same after it, letter for letter.

To pause it without a build: run `supabase/way-back/class-pause.sql` in the SQL editor. Every class call and recording stops,
the app says "could not do that, try again", nothing is deleted, and an account can still be deleted with its classes. Running the
migration file again opens it with everything as it was (checked on the same copy).

## Putting it with the other branches

It was grown on the screens upgrade and Devoted branches and then carried over alone onto `claude/next-update` as one commit.

- `src/ui/figure.ts` is untouched: the class's people standing their own way are drawn by `src/ui/figureStand.ts`, a cut-down copy
  from the character branch, used only by `src/ui/attitudes.ts` (924 pictures compared with the class branch: the same). When the
  character branch is merged, point `attitudes.ts` at its `figure.ts` and delete the copy; keep `turnWarp.ts` and `hands.ts` from it.
- `peopleParts.ts` is Family's version, whole.
- The plan page (`classBuy.ts`, off) links only the privacy policy: add the terms of use from the screens upgrade
  (`src/legal.ts`) before anything is sold.
- The class part of the `billing` function (not deployed) waits on `claude/devoted-critical` with Support Monaya's.
- `base.ts`: `Built.before` and the changed `drawn` are the class's.
