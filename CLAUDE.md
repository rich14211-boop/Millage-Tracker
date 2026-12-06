# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

"Mileage": an iOS-first Expo / React Native (SDK 54, new architecture) app that auto-detects drives via background GPS, stores trips in SQLite, lets the user tag them business/personal, and exports CSV. Plain JavaScript, no TypeScript.

## Commands

There is no test runner, linter, or formatter configured. Scripts in `package.json`:

- `npm start`: `expo start --dev-client` (Metro for the dev build)
- `npm run ios` / `npm run android`: `expo run:*` (native build + install; iOS needs Xcode)
- `npm run prebuild`: `expo prebuild` (regenerates `ios/` and `android/`, which are gitignored)

Install dependencies with `npx expo install <pkg>`, not `npm install <pkg>`. It pins versions to the SDK, and mismatches are the usual cause of native build failures.

**Expo Go cannot run this app.** Background tasks don't fire there on iOS, so trips never record. A dev build (`expo-dev-client`) on a real device is required, and the second location prompt must be answered "Always". Trip detection can't be meaningfully exercised in a simulator or in this cloud container.

## Architecture

`index.js` → `App.js` (three-tab shell using plain `useState`, no navigation library) → `src/screens/{Status,Review,Export}Screen.js`. `src/TripMap.js` is shared by Track (live trip) and Review (finished trip).

The non-obvious part is that **trip detection runs outside React**:

- `src/tracking.js` calls `TaskManager.defineTask` at module scope. iOS re-runs the JS bundle in a headless context to deliver background fixes, with no UI mounted. `App.js` imports `./src/tracking` first for this reason, so keep that import and keep the task definition at module scope.
- Because of that, **all state lives in SQLite** (`src/db.js`, opened at module scope so both the headless context and the UI share it), never in React state or module variables. Screens read from the DB.
- `ingest()` in `tracking.js` is the state machine, one fix at a time. It drops low-accuracy fixes, closes a stale trip (backdated to `last_moving_at`), accumulates haversine distance (ignoring hops under `MIN_POINT_M`), or opens a trip once speed passes `START_SPEED_MPS`. `closeTrip` deletes trips shorter than `MIN_TRIP_M`.
- iOS delivers fixes by distance, not time, so a parked car produces no fixes and no idle timeout. `reconcile()` (called when the app foregrounds) and the stale check at the top of `ingest()` both exist to close such trips. Don't remove either.
- All detection thresholds are named constants at the top of `tracking.js`. Tune them there, not inline. The README documents the rationale.

Trip lifecycle in the DB: `trips.status` is `active` → `complete`. `category` is NULL until the user tags the trip in Review (`untaggedTrips` drives the Review queue). `start_label`/`end_label` are reverse-geocoded lazily in the foreground on Review, so they can be NULL and the CSV must tolerate that. `points` holds the raw trail used for the map.

Native config lives in `app.json` (`UIBackgroundModes: location`, usage strings, `expo-location` plugin with background enabled, iOS deployment target 15.1). Maps use Apple Maps (no `provider` prop), so no API key is needed on iOS.

## Notes

- `README.md` has a "Setup" section written for scaffolding a fresh project from `create-expo-app`. The repo is already scaffolded, so ignore it. The rest of the README (detection rationale, battery, IRS notes) is accurate.
- `bundleIdentifier` in `app.json` is a placeholder (`com.yourname.mileage`).
