# Forge — Strength Tracker

A premium, local-first gym workout tracker. Open it at the gym, pick your muscle groups and exercises, log weight × reps in a couple of taps, and get detailed progression analytics over time — no account, no backend, no signup.

## Features

- **No login, no backend.** Everything runs entirely in your browser.
- **Fast set logging.** Start a workout, pick exercises, and log weight/reps in ~2–3 taps. Your last performance for every exercise is pre-filled automatically.
- **Comprehensive exercise library.** 230+ built-in strength exercises across every major muscle group, organized by primary/secondary muscle, equipment, and movement type.
- **Custom exercises.** Can't find a movement? Add it inline, from any workout or search screen, without losing your place. Duplicate-name detection helps avoid near-duplicates of built-in exercises.
- **Workout timer + rest timer.** Tracks total workout duration (with pause/resume) and offers a configurable rest timer after each completed set.
- **Automatic PR detection.** New heaviest weight, best reps, or estimated 1RM triggers a small, non-intrusive celebration.
- **Deep progress analytics.** Per-exercise weight/1RM/volume trends, personal records, workout history, weekly volume, muscle-group volume, and a GitHub-style training frequency heatmap.
- **Body-weight tracking.** Log real measurements only — the chart never interpolates or invents data points.
- **Workout templates.** Save routines (Push Day, Leg Day, etc.) and start them in one tap.
- **JSON backup & restore.** Export your entire dataset to a file and re-import it at any time.
- **Installable PWA.** Add to your home screen; the app shell and core tracking flow work fully offline after first load.
- **Premium dark UI**, mobile-first, with a light theme option.

## Tech Stack

- [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/) + [vite-plugin-pwa](https://vite-pwa-org.netlify.app/)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [React Router](https://reactrouter.com/) (`HashRouter`, for zero-config static hosting)
- [Recharts](https://recharts.org/) for charts
- [Lucide React](https://lucide.dev/) for icons
- `localStorage` for all persisted data — no server, no database

## Getting Started

```bash
npm install
npm run dev
```

Open the printed local URL (typically `http://localhost:5173`).

## Building for Production

```bash
npm run build
npm run preview   # optional: serve the production build locally
```

The production build is written to `dist/`.

## Deploying to GitHub Pages

This repo includes a GitHub Actions workflow at `.github/workflows/deploy.yml` that builds and deploys automatically on every push to `main`.

To enable it:

1. Push this repository to GitHub.
2. In the repo settings, go to **Pages** and set the source to **GitHub Actions**.
3. Push to `main` — the workflow builds the app and deploys `dist/` to Pages.

The app uses a relative Vite `base` (`./`) and `HashRouter` for client-side routing, so it works out of the box on GitHub Pages project sites regardless of the repository name — no extra base-path configuration or `404.html` routing workaround needed.

## Data & Privacy

Your workout data stays on this device and is never uploaded to a server. Everything — workouts, body-weight logs, templates, custom exercises, and settings — is stored in your browser's `localStorage`. Nothing is sent to any external API.

Because the data lives only in this browser profile, back it up periodically:

- **Settings → Export** downloads a timestamped JSON file (`gym-tracker-backup-YYYY-MM-DD.json`) containing your full dataset.
- **Settings → Import** restores from a previously exported file (this replaces all current on-device data, with a confirmation before it happens).
- **Settings → Clear All Data** permanently wipes local data, with a confirmation.

Clearing your browser's site data, switching browsers, or switching devices will lose your data unless you've exported a backup first.

## Project Structure

```
src/
  types/       Core data model (Workout, Exercise, BodyWeightEntry, etc.)
  data/        Built-in exercise database (static, ships with the app)
  services/    Storage layer, exercise catalog helpers, analytics/PR calculations
  hooks/       App data context/provider, timers, install-prompt
  components/  Reusable UI, layout, workout, exercise, and chart components
  pages/       Route-level screens
  utils/       Date, id, and calculation helpers
```

Custom exercises are stored separately from the built-in library, so app updates never overwrite them, and deleting a custom exercise never deletes the historical workouts that reference it.
