# App icon

The road is the speedometer needle: a road in perspective runs through the
gauge's pivot and its tip lands where the amber progress arc ends — driving,
measured. Teal and amber are the app's business/personal colours.

`generate.py` builds every variant as SVG from one set of geometry constants
(gauge centre, radius, progress angle, road widths); `render.js` rasterises them
to 1024×1024 PNGs with the preinstalled Playwright Chromium. Open
`review-sheet.html` next to the PNGs to see them on wallpapers, in Android mask
shapes, and at small sizes.

```bash
cd design/icon
python3 generate.py && node render.js
cp icon.png ios-dark.png ios-tinted.png adaptive-*.png splash-icon.png ../../assets/
```

| File | Used for |
| --- | --- |
| `icon.png` | iOS light icon and App Store (opaque, square, no rounded corners) |
| `ios-dark.png`, `ios-tinted.png` | iOS 18 dark and tinted home screens (transparent) |
| `adaptive-foreground.png` / `-background.png` | Android adaptive icon; artwork scaled to the 72dp visible area of the 108dp canvas |
| `adaptive-monochrome.png` | Android 13+ themed icon |
| `splash-icon.png` | Launch screen |
