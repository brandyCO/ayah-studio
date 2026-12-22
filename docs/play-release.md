# Google Play releases and staged rollout

## One-time setup (owner, ~10 minutes)
1. Google Cloud console, project `ayah-studio-f2d95` → IAM & Admin → Service accounts → Create: name `play-release`, no roles.
   Open it → Keys → Add key → JSON. A file downloads.
2. Enable the "Google Play Android Developer API" in the same project (APIs & Services → Library).
3. Play Console → Users and permissions → Invite new users → the service account's email → App permissions: Monaya →
   "Release apps to testing tracks", "Release to production, exclude devices, and use Play App Signing", "View app information".
4. GitHub → repo Settings → Secrets and variables → Actions → New secret `PLAY_SERVICE_ACCOUNT_JSON` = the whole JSON file.
   Then delete the downloaded file.

## A release
Actions → **Play Store release** → Run workflow: version, `track` (`none` = build only, `internal`, `alpha` = closed test,
`production`), `rollout` (production only) and What's new. The bundle is still kept as an artifact.

Play's first production release of an app cannot be staged: it goes to everyone once reviewed. From the second on:

| Step | When | Check first |
|---|---|---|
| 10 % | the release (`rollout` = 10) | — |
| 25 % | after ~1 day | Sentry: no new crash issue, crash-free sessions ≥ 99.5 %. Play Console → Android vitals: crash rate < 1.09 %, ANR < 0.47 % (Google's bad-behaviour lines) |
| 50 % | after ~2 more days | the same |
| 100 % | after ~2 more days | the same |

Each step: Actions → **Play rollout** → `25` / `50` / `100` (seconds, no build). A problem: **Play rollout** → `halt`
(nobody new gets it; people who have it keep it), fix, release a new version. `status` lists every track.

iPhone: App Store Connect → the version → "Phased release for automatic updates" (7 days, 1 → 100 %), pause there if needed.
