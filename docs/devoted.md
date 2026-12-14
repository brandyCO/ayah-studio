# Devoted (the paid plan)

Owner decisions 10 + 13 Dec 2026. Learning stays free; Devoted adds unlimited voice checks and lanterns, the tasbih
growing pictures, streak care (2 freezes + 1 repair a month), a frame/badge/monthly outfit (never XP), more character
personalities, Hifz mode + personal progress and Studio Pro. Family plan: one payment, up to 6 people, family hifz board.
Ramadan offer: a discounted year from 15 Sha'ban to the end of Ramadan, shown once a year. Legendary is free (courses).

## How it works
- `src/data/devoted.ts` keeps what the server last said (works offline, never past its end date); perks read `isDevoted()`.
- `src/cloud/billing.ts` buys through the native `Billing` plugin (`BillingPlugin.java`, Play Billing 8;
  `BillingPlugin.swift`, StoreKit 2) and sends the proof to `supabase/functions/billing`, which checks it with Google /
  Apple and records it (`devoted_keep`, migration `20261214100000_devoted.sql`). The app can never grant itself Devoted.
  Each purchase carries the account (Play obfuscatedAccountId = sha-256 of the user id, Apple appAccountToken = user id).
- Screens: `src/native/screens/devoted.ts` (`#/me/devoted`, `#/me/devoted/{CODE}` = family invite), web `src/ui/devotedWeb.ts`.
- Offers: `src/data/offers.ts` (after a reward moment only, once a day, not the first 2 days, never in lessons, reading,
  Kids, studio; 3 × "Not now" → 14 days rest). Trial reminder: local notification 2 days before the first charge.
- Conversion (Marwan 2026-12-14): the first screen speaks from the person's own streak or hifz pages (`data/devotedPitch.ts`,
  true numbers only); right-moment offers say why (lanterns ran out → shown back on the path; a streak fire day ≥ 7) and
  start the free week at once ("Start 7 days free", price + reminder under it); a one-time win-back (`devotedWinback`): 3
  days after the plans were left without joining, a discounted first year, shown once ever, only if the store sells it.
  No social proof of any kind.

## Store setup (once the owner's merchant profile exists)
Play Console → Monetize → Subscriptions:
- `devoted`: base plans `month` ($5) and `year` ($39.99), each with a free-trial offer `trial7` (7 days, new customers);
  on `year` an offer `ramadan` (discounted first year, eligibility: developer determined) and an offer `winback`
  (discounted first year, e.g. 50 %, eligibility: developer determined). Regional prices: Play's
  suggested local prices, lowered to about $1.50–2 a month in lower-income countries.
- `devoted_family`: base plan `year` with offer `trial7`.
App Store Connect, one subscription group: `devoted.month`, `devoted.year`, `devoted.family.year`, `devoted.year.ramadan`,
`devoted.year.winback` (the one-time win-back year)
(7-day free-trial introductory offers).

## Secrets (never in chat or the repo)
Supabase → Edge Functions → Secrets: `PLAY_SERVICE_ACCOUNT` (JSON key of a service account invited in Play Console with
financial data + orders permissions), `NOTIFY_KEY` (random), `APPLE_APP_ID`. Real-time notifications:
Play → Monetization setup → Pub/Sub topic with a push subscription to
`https://jposubjybzstfmnngews.supabase.co/functions/v1/billing?rtdn=NOTIFY_KEY`; App Store Server Notifications v2 URL
`…/functions/v1/billing?apple=NOTIFY_KEY`.

## Not built here
Studio Pro (Studio work is paused by the owner), the monthly outfit art, extra character personalities, Hifz mode and
personal progress belong to their own threads; they read `isDevoted()`. The harakat voice check (not live yet) must call
`useVoiceCheck()` before each check.

## The badge, worn (owner 2026-12-14, "approved": the jewel v2)
- **Art** `src/ui/devotedCrest.ts`: the ayah marker in a thick gold rim on a deep violet base, the hilal inside (Devoted runs on
  Hijri months). Flat tones only (rim bevel, lit top of the face, the moon's own edge). 18 px and under drops the shine and bevel
  lines; drawn at its exact pixel size (`crestArt(size)`). Bench `bench/zcrest9.html`.
- **Tenure**: the moon fills with time in Devoted: hilal, fuller at 3 and 6 months, the full moon (badr) at 12 (`devoted_months()`,
  migration `20261214120000_devoted_tenure.sql`; `my_devoted().months`, `rank_face.dvm`; pgTAP `devoted_tenure.test.sql`).
- **Motion**: kit animation `sheen` (Android `NativeUi.java`, iPhone `NativeUiPlugin.swift`): a soft light passes over it every 7 s
  (0.9 s), clipped to its own shape; the view sleeps between passes and draws nothing off screen; none when the phone's animations
  are off / Reduce Motion. No flip or spin (Marwan: rotation reads as cheap 2D).
- **Tap**: a member's badge in the top bar says "Devoted member"; the violet tag of someone without Devoted opens the Devoted page.
