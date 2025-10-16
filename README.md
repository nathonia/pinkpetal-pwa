# PinkPetal Web (PWA)

A cute web version of PinkPetal you can install to your iPhone home screen.

## Run locally
1. Open this folder in VS Code.
2. Use a simple HTTP server (e.g., VS Code Live Server, or Python):
   - Python: `python -m http.server 5173` then open `http://localhost:5173/PinkPetalWeb/`
3. Open in Safari (iPhone) or any browser.

## Install on iPhone (as app)
1. Open the served URL in Safari on iPhone.
2. Tap Share.
3. Add to Home Screen.

## Features
- Track: schedule, sleep, food, drinks, work
- Games: Memory Match, Pattern Sequence, Word Scramble
- Achievements and streaks
- Cute themes (Rose, Mint, Lavender)
- Browser notifications (if supported)
- Offline capable via service worker

## Files
- `index.html` – App shell and tabs
- `styles.css` – Cute theme
- `app.js` – Logic, storage, games, UI
- `manifest.webmanifest` – PWA manifest
- `service-worker.js` – Offline caching
