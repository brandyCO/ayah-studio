# Monaya Family (13+): server side

Owner decision 2026-12-24: Family ships with the public launch, for people aged 13 and up only, free, no under-13
accounts, no teachers. Spec: the section "Launch version: Family for 13 and up" in the Claude Doc "Monaya Family:
the parent and child plan, A to Z". If it isn't ready and checked in time, the app launches without it.

Migration `supabase/migrations/20261224100000_family.sql`, tests `supabase/tests/family13.test.sql` (59 checks).
Not live: it goes in only on Marwan's go (supabase.yml).

## Rules the server keeps

- A family is up to 6 people. One family per person. The organiser invites by a 6-digit code (valid 48 hours)
  or a link token (16 letters, valid 14 days); `fam_renew_invite()` makes new ones and the old ones stop.
  Each person joins for themselves. 10 wrong codes a day per account, then it stops answering.
- Each member says their age band when they join (`13-15`, `16-17`, `18+`) and whether they live where the
  consent age is 16 (`eu`). There is no under-13 band.
- Sharing is off when someone joins. Others see a member's character, streak, week, goals and recordings only
  while that member has "Share my week with my family" on. A teen sees exactly what a parent sees: everyone gets
  the same report of everyone else.
- Cheers and du'a are an index into the app's fixed lists (`line` 0–99), never free text. 30 a day sent.
  One heart (cheer) or Ameen (du'a) back per message.
- Goals: one open goal per member, offered by another member, accepted or declined by the member. The only free
  text is the sender's promise (≤ 80 characters). A missed goal goes quietly two days after its due day.
- Recordings: only while sharing; an EU member aged 13–15 only once someone 18+ is in the family. Files go in the
  private bucket `family-recordings` at `{user id}/{family id}/{random}.ogg|opus|webm|m4a`, ≤ 4 MB, ≤ 30 min,
  10 a day. The first recording of each surah is kept; any other is kept 14 days. Only the family's current
  members can play a file (signed link, set it to 10 minutes in the app). Never sent to the voice-check server,
  never used for training.
- Leaving: a member leaves any time; their recordings leave the album at once and stay downloadable by their owner
  for 30 days. Back in the same family within those 30 days, they come back as they were (firsts kept again).
  A rejoin gets a new `mid`. The organiser names who takes over, otherwise the family closes.
- The organiser's account deleted (or removed in any way): the earliest member takes over; the last one out closes
  the family. A closed family's recordings stay downloadable by their owners for 30 days.
- A seventh person is refused ("This family is full"); the check holds the family row, so two at once can't both pass.
- Blocked players can't join a family with each other, and can't cheer or set goals for each other inside one.
- Account deletion: rows go with the account. Files can't be deleted by the database: the app deletes the user's
  folder first; `fam_orphan_files()` (owner only) lists any left behind for a sweep with the service key.
- A report is still made when nobody else shares: `members` is empty and `hidden` says how many don't share.
- Time zones: the report is due 15 min after the viewer's own Friday Maghrib: Ranks' time if they report to Ranks,
  else the Maghrib their phone sent with `fam_set_clock(utc_off, next_friday_maghrib)` (call it when Family opens
  and after each Friday), else 18:00 on their clock. "Saturday morning" = 08:00 on their clock. A report stays fresh
  for 30 h until read, so members in later time zones who finish their Friday afterwards are still counted.
- A `days` goal is marked done by itself once the member's days with points reach it.

## Data shape (for the screens)

All calls are Supabase RPCs, signed in with Google or Apple. Members are named by `mid` (8 letters), never by
account id. `fam_state()` is the one answer the Family screens paint from (keep it on the phone, paint first,
refresh quietly).

| Call | Who | Returns |
|---|---|---|
| `fam_create(name, age_band, eu?, kept?)` | anyone not in a family | state |
| `fam_preview(code_or_token)` | anyone | `{name, organiser, members, full}` or null |
| `fam_join(code_or_token, age_band, eu?, kept?)` | anyone not in a family | state, or `{"error": "code"}` for a wrong or expired code (read `error` first; raised errors: already in a family, too many tries, full) |
| `fam_state()` | member | see below, or null when not in a family |
| `fam_set_share(on)` | member | state |
| `fam_set_push(0 off / 1 Friday / 2 Saturday morning)` | member | – |
| `fam_set_clock(utc_off_minutes, next_friday_maghrib)` | member | – |
| `fam_renew_invite()`, `fam_rename(name)`, `fam_remove(mid)`, `fam_close()` | organiser | state / null |
| `fam_leave(next_mid?)` | member (organiser names who takes over) | null |
| `fam_cheer(to_mid, 'cheer' \| 'dua', line)` | member | id |
| `fam_cheers_seen(ids[])`, `fam_back(id)` | receiver | – / true once |
| `fam_goal_offer(to_mid, kind, target, due, ref?, promise?)` | member | id |
| `fam_goal_set(id, 'accepted' \| 'declined' \| 'done' \| 'gone')` | member (gone: sender too) | true if it changed |
| `fam_week_note(week, body)` | member while sharing | – |
| `fam_recording_add(path, surah, from, to, secs)` | member, after uploading the file | `{id, first}` |
| `fam_recordings()` | member | album, newest first (≤ 200) |
| `fam_fav(id, on)`, `fam_recording_delete(id)` | member / owner | – / path to delete |
| `fam_recordings_gone()`, `fam_recordings_purged(paths[])` | owner's app | paths to delete; confirm |
| `fam_reports()`, `fam_report_read(week)` | member | last 8 reports, newest first |
| `fam_my_data()` | member | for Export my data |

`fam_state()`:

```json
{
  "family": {"id": "uuid (upload path)", "name": "Our family", "created_at": "…", "code": "123456", "code_until": "…", "token": "…", "token_until": "…"},
  "me": {"mid": "k3m9…", "role": "organiser", "share": true, "report_push": 1, "may_record": true, "age_band": "18+"},
  "members": [{"mid": "…", "role": "member", "share": true, "joined_at": "…", "name": "Bilal",
               "figure": "…", "streak": 3, "days": 37, "today": true, "me": false}],   // streak, days, today: null unless sharing; the figure always
  "goals": [{"id": 7, "member": "mid", "set_by": "mid", "kind": "surah", "target": 113, "ref": null,
             "promise": "Park on Saturday", "due": "2027-01-01", "state": "accepted", "done_at": null}],
  "cheers": [{"id": 4, "kind": "cheer", "line": 3, "at": "…", "from": "mid", "seen": false, "back": false}],
  "sent": [{"id": 4, "kind": "cheer", "line": 3, "at": "…", "to": "mid", "back": true}]
}
```

`code` and `token` are filled for the organiser only. `streak`, `days` and `today` are null for anyone not sharing;
the name and the character always show (24 Dec 2026: nobody stands in their own family as an empty shape).
Goal kinds: `surah` (target = surah number), `days` (days this week, 1–7), `unit` (target = unit, `ref` = course
id), `pages`. Share link: `#/fj/{token}` (screens thread picks the route).

Week note (the member's app sends it during the week and at Maghrib Friday, only what the server can't see;
≤ 4 KB): `{"kept": 14, "new": [112], "juzAmma": 12, "hadith": {"title": "…", "lessons": 3}, "nudged": 6}` where
`kept` = surahs memorised now (the measure reads it), `new` = memorised this week, `nudged` = a Saturday-bit-0
day mask of days that started from a reminder.

Report (`fam_reports()[i].body`), built for each viewer 15 minutes after their own Friday Maghrib (from Ranks,
else 18:00 on their clock):

```json
{"week": "2026-12-26", "last": "2027-01-01", "hidden": 1,
 "members": [{"mid": "…", "name": "Bilal", "figure": "…", "streak": 3,
   "days": 15, "lessons": 4, "pages": 8, "minutes": 22, "surahs_read": 0,
   "note": {…week note…}, "recording": {"id": 9, "surah": 112, "from": 1, "to": 4, "at": "…", "new": true},
   "goal": {"kind": "surah", "target": 113, "state": "done", "due": "…"},
   "state": "good"}]}
```

`days` = a mask, Saturday bit 0 … Friday bit 6. `state` = `first` (joined less than 7 days before the week ended),
`stopped` (nothing in 14 days), `quiet` (1–2 days), else `good`. Members are in the order they joined, never
sorted by results. `hidden` = members not sharing. The push and its one true line are made on the phone at
Maghrib + 15 min from this report (server push waits for Firebase, T2b).

Account deletion: before `delete_my_account()`, the app deletes the user's folder in `family-recordings` (as it
does for voice clips); the rows go with the account.

## The measure

`select * from family_effect;` (owner only, Supabase SQL editor): for everyone who joined a family 4+ weeks ago,
active days a week in the 4 weeks before vs after joining, surahs memorised at joining vs their latest week
note, and the same before/after days for players never in a family who were active before the same dates.
Marwan's paid plan waits until this shows families learn more.

## Storage on the free plan

Opus at 24 kbps is about 180 KB a minute; a Juz 'Amma recitation is about 1–2 minutes, ~270 KB on average.
The free plan has 1 GB of files, shared with the voice clips. The server stops new family uploads at 600 MB
(`fam_bucket_cap()`), so nothing else breaks, and the hourly limits watch already warns at 70 % of 1 GB.

| Members who record (about 1 new surah a week each) | 600 MB lasts about |
|---|---|
| 50 | 10 months |
| 100 | 5 months |
| 500 | 1 month |

The kept firsts grow by about 14 MB a member a year; the 14-day window adds about 1 MB a member. So the free plan
is passed once more than ~100 people record regularly. Options when that comes: Cloudflare R2 (10 GB free, no
download fees, through our existing proxy worker; ~10× the room) or Supabase Pro ($25 a month, 100 GB).

Files past 14 days are hidden at once and deleted by their owner's app (the database can't delete Storage files
by itself). A phone that never opens the app again leaves its expired files until a service key is added to the
watch worker to sweep them.

## Going live and the way back

The migration only adds: 10 tables and a view, the `fam_*` functions, the private bucket `family-recordings` with three file rules, and
two jobs (`fam-reports` every 15 minutes, `fam-tidy` nightly). It changes no table, function or rule that was there before.
It may go in before or after the other migrations of 24 December (rank look, month pass, support); the teacher's class needs
it first. Apps without the `family` switch never call it.

The way back is `supabase/way-back/family-pause.sql`: it closes every `fam_*` call, takes the three file rules and the two jobs
away, and keeps all families, choices, goals, cheers and recordings. Copy it into `supabase/migrations/` with a new version number, merge,
and run "Database rules" on main (or paste it into the Supabase SQL editor). Running the Family migration again the same way opens it as it was.
Tried 24 Dec on a local copy with all migrations and a family of two: off and on again with nothing lost; an account can still
be deleted while it is off.

## Data safety (Play Console) — draft, not saved

Under Data types → **Audio**:
- **Voice or sound recordings**: Collected: Yes. Shared: No. Processed ephemerally: No (stored).
  Required or optional: Optional (only when the user records and presses Send in Family).
  Purpose: App functionality.
- Keep the existing note: the voice-check path is processed ephemerally and is off in this version.

Under **App activity** → "Other user-generated content": add "family cheers, du'a, goals and weekly summaries,
shared only with members of the user's own family". Purpose: App functionality.

Data deletion: unchanged (the in-app Delete account and the privacy page's #delete also remove family data and
recordings).

## Privacy policy — draft section, not published

**Family**

You can make or join a family of up to 6 people aged 13 and up. The people in your family see your name and your
character. Nothing else about you is shown until you turn on "Share my week with my family", and you can turn it off
at any time. While it is on, your family also sees your streak, the days you used the app, lessons, pages and minutes listened, what you memorised
and your goals. Everyone in a family sees the same.

Cheers and du'a are chosen from fixed lists. The only words you can type are a short promise attached to a goal,
seen only by your family.

**Recordings**

A recitation is recorded on your phone and stays there unless you press Send. A sent recording is stored in a
private, encrypted storage area that only your family's current members can open. We keep the first recording of
each surah until you delete it, leave the family or delete your account, and every other recording for 14 days.
Recordings are never sent to our voice-checking service, never used to train any model and never shared outside
your family.

If you leave a family, your recordings leave its album. If a family is closed, its recordings are deleted after
30 days. Deleting your account deletes your recordings and family data.

Family is for people aged 13 and up. If you live in a country where the age of consent for online services is
16 and you are under 16, recordings stay off until an adult is in your family.
