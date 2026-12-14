# Mileage

Automatic GPS mileage tracking for iOS and Android. Detects when you start driving, logs the trip in the
background, lets you mark each one business or personal, and exports to CSV.

## Setup

```bash
npx create-expo-app@latest mileage-tracker --template blank
cd mileage-tracker

npx expo install expo-location expo-task-manager expo-sqlite expo-file-system expo-sharing expo-dev-client
```

Then copy `App.js`, `app.json`, and the `src/` folder from here over the generated ones. Running
`npx expo install` rather than `npm install` matters — it pins each package to the version that
matches your SDK, which is the single most common source of native build failures.

## Running it on your phone

**Expo Go will not work.** Background execution isn't available to it on iOS, so `TaskManager` never
fires and trips silently never record. You need a development build:

```bash
npx expo run:ios --device        # needs Xcode, plugs into a real iPhone
```

Or over the cloud, if you'd rather not install Xcode:

```bash
npm install -g eas-cli
eas login
eas build --profile development --platform ios
```

A free Apple developer account works. Builds signed that way expire after 7 days and need
reinstalling; a paid account ($99/yr) stretches that to a year.

The first launch will ask for location twice. Answer **Always** to the second prompt. "While Using
the App" is not enough — iOS will stop delivering fixes the moment you switch away, and you'll get
trips that end at the edge of your driveway.

## Configuration

All build-time settings come from environment variables — copy `.env.example` to `.env` for local
builds, or set them as EAS environment variables for cloud builds. `app.config.js` reads them.
The app ID, `com.infernoapps.mileage`, is fixed in `app.config.js` — it can't change after
publishing.

| Variable | What it's for |
| --- | --- |
| `EAS_PROJECT_ID` | Printed by `eas init`. |
| `EXPO_PUBLIC_REVENUECAT_IOS_KEY` / `_ANDROID_KEY` | RevenueCat public SDK keys for the subscription. |
| `GOOGLE_MAPS_ANDROID_KEY` | Maps SDK for Android. Without it, route maps on Android are blank. |

`eas.json` has three profiles: `development` (dev client), `preview` (installable APK / ad-hoc
build for testers), and `production` (store builds, build numbers bumped automatically).

```bash
eas build --profile production --platform all
eas submit --platform all
```

## Mileage Pro (subscription)

Free accounts get automatic tracking and the last 30 days of trips. Pro ($59.99/year) unlocks full
history, CSV export, and business/personal labeling. Purchases go through RevenueCat
(`src/purchases.js`); the paywall is `src/Paywall.js`, and the knobs — free history window,
fallback price, Terms/Privacy URLs — are in `src/config.js`.

To set it up:

1. Create the auto-renewing yearly subscription in App Store Connect and in Play Console, at $59.99.
2. In RevenueCat, add both apps, create an entitlement with identifier `pro`, and an offering whose
   annual package contains both store products.
3. Put the public SDK keys in the env vars above.

With no RevenueCat key set, debug builds run the paywall in a simulated mode — "Subscribe" unlocks
Pro without charging, so the gating can be tested before the store products exist. Release builds
never simulate.

## Android

Android tracking runs inside a **foreground service**: while tracking is on, a "Mileage is watching
for drives" notification stays in the status bar. That's what keeps full-rate GPS flowing when the
app is closed — without it Android throttles background location to a few fixes an hour.

A user-started foreground service only needs "while in use" location, so the app deliberately does
**not** request "Allow all the time" (`ACCESS_BACKGROUND_LOCATION` is blocked in `app.config.js`).
That keeps the app out of Google Play's background-location declaration and its extra review. You
still need to fill in Play Console's foreground-service declaration (type: location) with a short
video of tracking being turned on.

Things that differ from iOS:

- **Precise location is required.** If the user grants only approximate location, tracking refuses
  to start and explains how to fix it.
- **Battery managers.** Samsung, Xiaomi, OnePlus and others kill background services regardless.
  The Track tab shows a shortcut to the battery-optimization screen while tracking is on.
- **Reboots and force-stops** end the service. Tracking restarts the next time the app is opened
  (`resumeIfWanted` in `src/tracking.js`).
- **Missing speed.** Android reports speed 0 for fixes that came without one, so trip start/stop
  falls back to distance-over-time between fixes, ignoring hops smaller than the GPS error.

## How trip detection works

There's no single iOS API that says "the user is driving." What the app does instead:

1. `expo-location` runs continuous background location updates with `activityType` set to
   `AutomotiveNavigation`, so iOS applies its driving-specific filtering.
2. Each fix arrives in a `TaskManager` task, which runs in a bare JS context with no UI mounted —
   which is why all state lives in SQLite rather than React state.
3. A trip opens the first time speed crosses ~11 mph, and closes after 4 minutes below ~3.4 mph.
4. Distance accumulates as the sum of great-circle hops between fixes, ignoring anything under 15 m
   so that GPS jitter while parked doesn't quietly add a mile a day to your total.
5. Trips under 0.3 mi are deleted rather than saved.

Every threshold is a named constant at the top of `src/tracking.js`. Those are the numbers to adjust
if you get phantom trips or missed starts.

### The parked-car problem

iOS delivers background fixes based on distance travelled, not time. Sit still and nothing arrives —
so nothing triggers the idle timeout, and the trip stays open indefinitely. Two things handle it:
`reconcile()` runs whenever the app comes to the foreground, and the ingest path checks for a stale
trip before recording any new fix. Either way the trip gets closed with its end time backdated to
when you actually stopped, not when the app noticed.

## Battery

Continuous high-accuracy background location is the expensive option, and there's no way around that
if you want genuine auto-detection. `deferredUpdatesInterval` lets iOS batch fixes and hand them over
in groups instead of waking the JS runtime for every one, which helps a lot. Expect a noticeable but
livable hit — roughly comparable to leaving a navigation app running. If it bothers you, dropping
`accuracy` to `Location.Accuracy.Balanced` cuts it further at the cost of some precision on short
trips.

## Records for the IRS

The export includes date, start and end times, miles, category, purpose, and street-level start and
end locations. That covers what a mileage log is expected to show. The two things worth knowing:

- **Fill in the purpose field.** A business trip with no stated purpose is the first thing an auditor
  questions. The Review tab prompts for it.
- **Each business trip is valued at the IRS standard rate in force on its date**, from the table in
  `src/irsRates.js`. Rates can change mid-year (2026 went from 72.5¢ to 76¢ on July 1), so a single
  rate would be wrong for any range that spans the change. Users who need a flat rate (an
  employer's reimbursement rate) can set one in Settings.
- **Update `src/irsRates.js` every December** when the IRS announces the next year's rate, and ship
  an update. Trips past the table's last year use the latest rate, and the Export tab says so.
- The CSV carries a rate and deduction per business trip, computed from the rounded miles shown, so
  every row multiplies out and the rows sum to the total exactly.

Reverse geocoding for street names happens in the foreground, on demand, when you open the Review
tab. It needs a network connection; without one the trip still exports, just with blank location
columns.

## Files

| Path | What's in it |
| --- | --- |
| `src/tracking.js` | Background task, trip state machine, tuning constants |
| `src/db.js` | SQLite schema and queries |
| `src/geo.js` | Haversine distance, formatting |
| `src/csv.js` | CSV building and share-sheet export |
| `src/screens/` | Track, Review, and Export tabs |
| `src/purchases.js`, `src/Paywall.js` | Subscription state and paywall |
| `src/config.js` | Paywall settings, legal URLs, support email |
| `src/irsRates.js`, `src/settings.js` | IRS rate table (update yearly) and user settings |
| `src/screens/SettingsScreen.js` | Rate, subscription management, delete-all-data |
| `app.config.js`, `eas.json` | App/store configuration and build profiles |

## If you ship it to the App Store

Apple reviews background location use specifically and rejects apps that can't justify it. A mileage
tracker is a well-established use case, but you'll need to explain in the review notes why the app
needs location when it isn't open. For personal use on your own device, none of this applies.
