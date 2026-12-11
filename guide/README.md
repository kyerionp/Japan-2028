# Guide 2.0 source

The phone guide is one HTML file built from these parts, so each change shows up as a readable diff.

| File | What's in it |
|---|---|
| `src/data.json` | Everything the guide shows: days, stops, swaps, stamps, Near me spots (`near`), Recharge stops (`rest` on each day), help info |
| `src/app.js` | How it works: tabs, swaps, stamps, Near me, GPS |
| `src/style.css` | The daruma look |
| `src/body.html` | Page skeleton, icons, tab bar |
| `src/fonts.css` | Embedded fonts (big, rarely changes) |
| `src/sw.js`, `src/manifest.webmanifest`, `src/icon-*.png` | Home-screen app and offline cache |

Build: `python3 guide/build.py` writes `guide/dist/` (not committed). Publish `dist/index.html` to the artifact; the home-screen version also needs the other files in `dist/`.

Preview a day: add `?at=2028-04-08` to the URL.

Where the GPS works: in the home-screen app and in a normal browser tab. Not inside the Claude artifact, which blocks location; there Near me uses "pick an area".
