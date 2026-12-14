# Store screenshots

```bash
node compose.js
```

Writes framed screenshots to `out/`: App Store 6.9" (1320×2868), Google Play
phone (1080×1920), and the Play feature graphic (1024×500).

**Before you submit, replace the replicas with real captures.** Apple and
Google require screenshots to show the actual app. The images built from
`screens.js` are faithful HTML replicas for drafting only. Drop real captures
into `raw/` and they are used automatically:

| File | Screen | How to get it |
| --- | --- | --- |
| `raw/track.png` | Track tab, trip in progress | iOS Simulator (iPhone 16 Pro Max) → Features › Location › Freeway Drive, then ⌘S |
| `raw/review.png` | Review tab with a few labeled trips | same |
| `raw/export.png` | Export tab, Year to date | same |
| `raw/privacy.png` | Settings tab | same |

Captures are cropped to the phone's screen shape. For Android, take captures
with `adb exec-out screencap -p > raw/track.png` and re-run.

Headlines and subtitles are in `SHOTS` at the top of `compose.js`.
