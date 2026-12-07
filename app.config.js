// App configuration. Secrets and per-environment values come from environment
// variables (a local .env file, or EAS environment variables for cloud builds) —
// see .env.example.

// The store identifier (iOS bundle ID and Android package name). It can't be
// changed once the app is published, so it's fixed here rather than read from
// the environment, where a stray value could build the app under the wrong ID.
const APP_ID = 'com.infernoapps.mileage';

module.exports = {
  expo: {
    name: 'Mileage',
    slug: 'mileage-tracker',
    version: '1.0.0',
    orientation: 'portrait',
    userInterfaceStyle: 'light',
    newArchEnabled: true,
    // Sources and generator for every icon asset: design/icon/.
    icon: './assets/icon.png',

    ios: {
      supportsTablet: false,
      bundleIdentifier: APP_ID,
      // iOS 18+ home-screen appearances. Light must be opaque (App Store rule);
      // dark and tinted are transparent so the system can supply the backdrop.
      icon: {
        light: './assets/icon.png',
        dark: './assets/ios-dark.png',
        tinted: './assets/ios-tinted.png',
      },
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
      adaptiveIcon: {
        foregroundImage: './assets/adaptive-foreground.png',
        backgroundImage: './assets/adaptive-background.png',
        // Android 13+ themed icons.
        monochromeImage: './assets/adaptive-monochrome.png',
      },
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
        'expo-splash-screen',
        {
          image: './assets/splash-icon.png',
          imageWidth: 120,
          backgroundColor: '#F7F8FA',
        },
      ],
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
