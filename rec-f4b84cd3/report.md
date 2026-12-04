# Full-app emulator check

Android 14 emulator (software GPU: frame times are slower than a real phone; only freezes ≥ 150 ms are flagged).

## Problems (23)

- **en s/2** (en-s-2.png): blank screen (92 % one colour); frozen frames (99th percentile 1750 ms)
- **en surah list** (en-.png): frozen frames (99th percentile 450 ms)
- **en goals** (en-goals.png): slow to show (3456 ms); frozen frames (99th percentile 400 ms)
- **en learn** (en-learn.png): slow to show (8932 ms); frozen frames (99th percentile 700 ms)
- **en ranks** (en-ranks.png): frozen frames (99th percentile 400 ms)
- **en me** (en-me.png): slow to show (5775 ms); frozen frames (99th percentile 250 ms)
- **en news** (en-news.png): frozen frames (99th percentile 200 ms)
- **en notifications** (en-notifications.png): frozen frames (99th percentile 150 ms)
- **en me/settings** (en-me-settings.png): frozen frames (99th percentile 150 ms)
- **en me/streak** (en-me-streak.png): frozen frames (99th percentile 250 ms)
- **en me/stats** (en-me-stats.png): frozen frames (99th percentile 250 ms)
- **en me/library** (en-me-library.png): frozen frames (99th percentile 150 ms)
- **en me/prayer** (en-me-prayer.png): frozen frames (99th percentile 150 ms)
- **en me/room** (en-me-room.png): blank screen (95 % one colour)
- **en me/level** (en-me-level.png): frozen frames (99th percentile 200 ms)
- **en me/badges** (en-me-badges.png): frozen frames (99th percentile 150 ms)
- **en me/wardrobe** (en-me-wardrobe.png): frozen frames (99th percentile 150 ms)
- **en learn/hifz** (en-learn-hifz.png): frozen frames (99th percentile 150 ms)
- **en learn/pages** (en-learn-pages.png): frozen frames (99th percentile 200 ms)
- **en drafts** (en-drafts.png): blank screen (90 % one colour); frozen frames (99th percentile 150 ms)
- **en search** (en-search.png): frozen frames (99th percentile 300 ms)
- **en season** (en-season.png): no native screen reached the phone in 10 s; frozen frames (99th percentile 650 ms)
- **en hadith** (en-hadith.png): no native screen reached the phone in 10 s; frozen frames (99th percentile 450 ms)

## Every visit

| lang | what | ready ms | frames | janky | p90 ms | result |
|---|---|---|---|---|---|---|
| en | s/2 | – | 17 | 100 % | 1050 | ⚠ 2 |
| en | surah list | 721 | 8 | 100 % | 450 | ⚠ 1 |
| en | goals | 3456 | 107 | 99.07 % | 200 | ⚠ 2 |
| en | learn | 8932 | 124 | 95.97 % | 250 | ⚠ 2 |
| en | ranks | 2113 | 107 | 100 % | 200 | ⚠ 1 |
| en | me | 5775 | 117 | 99.15 % | 200 | ⚠ 2 |
| en | news | 830 | 17 | 100 % | 200 | ⚠ 1 |
| en | notifications | 313 | 14 | 92.86 % | 150 | ⚠ 1 |
| en | me/settings | 913 | 13 | 100 % | 150 | ⚠ 1 |
| en | me/streak | 686 | 99 | 100 % | 200 | ⚠ 1 |
| en | me/stats | 668 | 11 | 100 % | 200 | ⚠ 1 |
| en | me/library | 664 | 12 | 91.67 % | 150 | ⚠ 1 |
| en | me/prayer | 420 | 8 | 87.5 % | 150 | ⚠ 1 |
| en | me/room | 645 | 12 | 100 % | 101 | ⚠ 1 |
| en | me/level | 678 | 12 | 100 % | 200 | ⚠ 1 |
| en | me/badges | 255 | 10 | 100 % | 150 | ⚠ 1 |
| en | me/wardrobe | 1216 | 14 | 78.57 % | 125 | ⚠ 1 |
| en | learn/hifz | 295 | 13 | 100 % | 150 | ⚠ 1 |
| en | learn/pages | 660 | 11 | 100 % | 150 | ⚠ 1 |
| en | drafts | 644 | 13 | 92.31 % | 150 | ⚠ 2 |
| en | search | 596 | 18 | 100 % | 250 | ⚠ 1 |
| en | season | – | 560 | 99.64 % | 250 | ⚠ 2 |
| en | hadith | – | 19 | 100 % | 350 | ⚠ 2 |
