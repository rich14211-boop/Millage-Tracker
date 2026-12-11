# Store listing — Mileage

Everything to paste into App Store Connect and Google Play Console. Character
limits are noted; every field below is within them (checked by `check-lengths.js`).

> **Name availability:** App Store names must be unique. "Mileage" alone is
> almost certainly taken, so the listing name is longer. The home-screen name
> stays "Mileage" (set in `app.config.js`).

---

## App Store (App Store Connect)

**Name** (30)
```
Mileage: Auto Trip Tracker
```

**Subtitle** (30)
```
IRS mileage log for taxes
```

**Promotional text** (170) — editable any time without review
```
Drive. Mileage logs it. Every trip is detected automatically, valued at the right IRS rate for its date, and ready to export when tax time comes.
```

**Keywords** (100, comma-separated, no spaces; words already in the name/subtitle are indexed and left out)
```
deduction,business,expense,gps,driving,miles,odometer,reimbursement,1099,self-employed,writeoff
```

**Description** (4000)
```
Mileage logs every drive for you — no buttons, no forgotten trips.

Turn tracking on once. Mileage notices when you start driving, records the route and distance, and closes the trip when you park. At the end of the day, swipe through your drives and mark each one business or personal.

BUILT FOR TAX TIME
• Every business trip is valued at the IRS standard mileage rate in force on its date — including mid-year rate changes
• Add the purpose for each trip, the detail auditors ask about first
• Export a clean CSV for your accountant, Excel, Numbers or Google Sheets, with date, times, miles, purpose, start and end addresses, rate and deduction for every trip
• Prefer your employer's reimbursement rate? Set your own

AUTOMATIC, AND EASY ON YOUR BATTERY
• Trips start on their own once you're driving and end when you park
• Short hops and GPS drift are filtered out, so walking to the mailbox doesn't become a trip
• See each trip's route on a map, or open it in Maps

PRIVATE BY DESIGN
• No account, no sign-up
• Your trips are stored only on your phone — Mileage has no server and never uploads your history
• Delete everything at any time from Settings

MILEAGE PRO
Free: automatic tracking and your last 30 days of trips.
Pro unlocks:
• Unlimited trip history
• Business / personal labels and trip purposes
• CSV export

Mileage Pro is $59.99 per year, billed to your Apple ID. It renews automatically unless cancelled at least 24 hours before the end of the current period. Manage or cancel in your App Store account settings.

Terms of Use: https://example.com/terms
Privacy Policy: https://example.com/privacy

Mileage gives an estimate. Check the current IRS rules and rates, or ask a tax professional, before you file.
```

**What's New** (first release)
```
First release.
```

| Field | Value |
| --- | --- |
| Primary category | Finance |
| Secondary category | Business |
| Age rating | 4+ (answer "None" to every content question) |
| Price | Free (with in-app subscription) |
| Support URL | **you provide** — a simple page or email form |
| Marketing URL | optional |
| Privacy Policy URL | **you provide** — must be live before review |
| Copyright | 2026 Inferno Apps |

### In-app purchase (subscription)

| Field | Value |
| --- | --- |
| Subscription group | Mileage Pro |
| Reference name | Mileage Pro Yearly |
| Product ID | `mileage_pro_yearly` |
| Duration | 1 year |
| Price | $59.99 (USA) |
| Display name | Mileage Pro |
| Description (45) | `Unlimited history, labels and CSV export` |

Attach a screenshot of the paywall for review, and submit the subscription
**together with** the first app version — Apple reviews them together.

### App Privacy ("nutrition label")

| Question | Answer |
| --- | --- |
| Do you or your partners collect data? | **Yes** |
| Purchases → Purchase History | Collected · used for **App Functionality** · **not** linked to identity · **not** used for tracking |
| Everything else (including Location) | **Not collected** |

Why location is "not collected": trips never leave the device. Street names
and maps come from Apple's own services (CLGeocoder, MapKit), which Apple
doesn't count as collection by the developer. Purchase history comes from
RevenueCat (their guidance: revenuecat.com/docs → Apple App Privacy). The app
uses RevenueCat's anonymous IDs, so no User ID needs declaring. Revisit this if
you add analytics, crash reporting or accounts.

### App Review notes
```
Mileage detects drives automatically using location in the background. This is the app's core feature: a trip must be recorded from the moment the user starts driving, while the app is closed, or the mileage log is incomplete for tax purposes.

How to test:
1. Open the app, tap Continue on the location explainer, choose "Allow While Using App", then "Change to Always Allow".
2. Tracking turns on. A trip starts automatically once the device moves faster than about 11 mph and ends after 4 minutes stopped. In the Simulator, use Features > Location > Freeway Drive.
3. Completed trips appear on the Review tab.

No account or login is needed.

Subscription: Mileage Pro ($59.99/year) unlocks trip labels, CSV export and history beyond 30 days. Test it with a Sandbox account. "Restore purchases" is on the paywall and in Settings.

Location data is stored only on the device and is not uploaded.
```

---

## Google Play (Play Console)

**App name** (30)
```
Mileage: Auto Trip Tracker
```

**Short description** (80)
```
Automatic GPS mileage log with IRS rates and CSV export. No account needed.
```

**Full description** (4000) — the App Store description, with the billing paragraph changed to:
```
Mileage Pro is $59.99 per year, billed to your Google Play account. It renews automatically unless cancelled. Manage or cancel in Google Play › Payments & subscriptions.
```

| Field | Value |
| --- | --- |
| Category | Finance |
| Tags | Mileage tracker, Expense tracker, Tax |
| Contact email | **you provide** (required, shown publicly) |
| Privacy policy | **you provide** |
| Content rating | Complete the IARC questionnaire: no violence, no user content, no sharing of location with other users → rated Everyone |
| Target audience | 18+ (keeps the app out of Families policy) |
| Ads | No ads |

### In-app product (subscription)

| Field | Value |
| --- | --- |
| Product ID | `mileage_pro_yearly` |
| Base plan | `yearly`, auto-renewing, 1 year, $59.99 |

### Data safety

| Data type | Collected | Shared | Notes |
| --- | --- | --- | --- |
| Location → Precise location | **Yes** | No | Processed ephemerally; App functionality; required. Start/end points go to Google's geocoder for street names, and the visible map area to Google Maps. |
| Financial info → Purchase history | **Yes** | No | App functionality. From RevenueCat (see revenuecat.com/docs → Google Play's Data Safety). |
| Everything else | No | — | |

- Data encrypted in transit: **Yes** (HTTPS)
- Users can request deletion: **Yes** — Settings › Delete all trips erases everything on the device

### Foreground service declaration (required)

Play Console › App content › Foreground service permissions:

- Type: **Location**
- Description:
  ```
  When the user turns on tracking, a location foreground service records their drive so mileage is logged while the app is closed. A persistent notification is shown while it runs, and the user can turn tracking off at any time in the app.
  ```
- Video: a short screen recording that turns tracking on, shows the notification, and drives (or uses mock locations) until a trip appears.

The app does **not** request background location (`ACCESS_BACKGROUND_LOCATION` is
blocked), so the background-location declaration is not needed.

### New personal developer accounts

Google requires a closed test with at least 12 testers opted in for 14 days
before production access. Start this as soon as the first build is ready.
