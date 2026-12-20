# Limber: daily stretching

A calm, minimalist stretching app. It offers short routines, an illustrated guide for each stretch and optional personalisation. There is no sign-up, and everything is saved in your browser.

## Run it
- **Simplest:** open `stretch/index.html` in a browser. Everything works except offline caching.
- **With offline support:** serve the folder, for example run `python3 -m http.server` in the repo root, then open `http://localhost:8000/stretch/`. After the first visit it also works without a connection.
- **On a phone:** host it (for example on GitHub Pages), open it, then choose *Add to Home Screen*.

## What's inside
- 39 stretches. Each is tagged by area, difficulty, equipment (none, mat, wall, chair) and the joints it loads.
- 11 ready-made routines: Morning Loosener, Desk Break, Post-Workout Recovery, Evening Flexibility and Before Bed, plus one for each area (lower back, hips, hamstrings, calves, shoulders and neck, full body).
- "Today's stretch" in 5, 10 or 20 minutes. It's picked by goal, level, time of day and recent feedback.
- A guided player with a timer ring, pause/skip/back/end, rest choices (5–30 s or tap when ready) and hold length (Gentle/Standard/Deeper).
- A custom routine builder, flexibility self-checks with charts, a weekly goal, and backup export and import.

## Files
- `index.html`: the page shell
- `css/style.css`: styles
- `js/figure.js`: draws and animates the illustrated person from joint angles
- `js/data.js`: the stretch library and routines (edit here to add content)
- `js/core.js`: storage and the personalisation engine
- `js/app.js`: screens, player, builder, progress and settings
- `sw.js`, `manifest.webmanifest`, `icons/`: offline support and the home-screen icon

Limber is a general stretching guide, not medical advice.
