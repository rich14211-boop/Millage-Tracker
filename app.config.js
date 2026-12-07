// App configuration. Secrets and per-environment values come from environment
// variables (a local .env file, or EAS environment variables for cloud builds) —
// see .env.example.

// The store identifier for the app. It can't be changed once the app is
// published, so pick it before the first upload. Reverse-domain format, e.g.
// com.yourcompany.mileage. The same value is used on both platforms.
const APP_ID = process.env.APP_ID ?? 'com.yourname.mileage';

module.exports = {
  expo: {
    name: 'Mileage',
    slug: 'mileage-tracker',
    version: '1.0.0',
    orientation: 'portrait',
    userInterfaceStyle: 'light',
    newArchEnabled: true,

    ios: {
      supportsTablet: false,
      bundleIdentifier: APP_ID,
      config: {
        // The app uses only standard HTTPS, which is exempt — this skips the export
        // compliance question on every TestFlight upload.
        usesNonExemptEncryption: false,
      },
      infoPlist: {
        UIBackgroundModes: ['location'],
        NSLocationWhenInUseUsageDescription:
          'Mileage records the distance you drive so you can log trips for expenses.',
        NSLocationAlwaysAndWhenInUseUsageDescription:
          'Mileage needs Always access so it can detect the start and end of a drive while the app is closed. Without it, trips are missed.',
      },
    },

    android: {
      package: APP_ID,
      // versionCode / buildNumber are managed by EAS (appVersionSource: remote) and
      // bumped on every production build.
      permissions: [
        'ACCESS_COARSE_LOCATION',
        'ACCESS_FINE_LOCATION',
        'FOREGROUND_SERVICE',
        'FOREGROUND_SERVICE_LOCATION',
      ],
      // Tracking runs in a user-started foreground service, which only needs
      // "while in use" location. Blocking background location keeps it out of the
      // manifest even if a library adds it, which spares the app Google Play's
      // background-location declaration and review.
      // Expo's template also adds storage and draw-over-apps permissions; nothing
      // here uses them (CSV export shares from the app's cache), and Play flags them.
      blockedPermissions: [
        'android.permission.ACCESS_BACKGROUND_LOCATION',
        'android.permission.READ_EXTERNAL_STORAGE',
        'android.permission.WRITE_EXTERNAL_STORAGE',
        'android.permission.SYSTEM_ALERT_WINDOW',
      ],
      config: {
        googleMaps: { apiKey: process.env.GOOGLE_MAPS_ANDROID_KEY ?? '' },
      },
    },

    plugins: [
      [
        'expo-location',
        {
          locationAlwaysAndWhenInUsePermission:
            'Mileage needs Always access so it can detect the start and end of a drive while the app is closed.',
          isIosBackgroundLocationEnabled: true,
          isAndroidBackgroundLocationEnabled: false,
          isAndroidForegroundServiceEnabled: true,
        },
      ],
      'expo-sqlite',
      [
        'expo-build-properties',
        {
          ios: { deploymentTarget: '15.1' },
        },
      ],
    ],

    extra: {
      // `eas init` prints a project ID — paste it here (or set EAS_PROJECT_ID).
      eas: { projectId: process.env.EAS_PROJECT_ID },
    },
  },
};
