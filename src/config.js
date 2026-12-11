// Everything you need to fill in before shipping the subscription lives here.

// RevenueCat public SDK keys (Project settings → API keys). Set them in a .env file
// or EAS environment variables — they're safe to ship in the app, unlike secret keys.
export const REVENUECAT_IOS_KEY = process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY ?? '';
export const REVENUECAT_ANDROID_KEY = process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY ?? '';

// Must match the entitlement identifier you create in RevenueCat.
export const ENTITLEMENT_ID = 'pro';

// Shown only if the store hasn't returned a localized price yet (offline, or the
// product isn't live). Apple's price tiers don't include exactly $60.00, so the
// closest tier is $59.99 — set that in App Store Connect and Play Console.
export const FALLBACK_PRICE = '$59.99';

// Free accounts can see this many days of trip history. Older trips are kept on
// the device and reappear the moment the user subscribes.
export const FREE_HISTORY_DAYS = 30;

// Required by App Review for auto-renewing subscriptions. Replace with real pages.
export const PRIVACY_URL = 'https://example.com/privacy';
export const TERMS_URL = 'https://example.com/terms';

// Where users reach you. App Review checks that support exists; the App Store
// listing also needs a support URL. Leave empty to hide the row in Settings.
export const SUPPORT_EMAIL = '';
