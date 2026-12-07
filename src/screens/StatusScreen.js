import { useCallback, useEffect, useState } from 'react';
import { Alert, AppState, Linking, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import * as IntentLauncher from 'expo-intent-launcher';

import { activeTrip, getMeta, pointsForTrip, setMeta, untaggedCount } from '../db';
import { formatDuration, formatMiles } from '../geo';
import {
  endCurrentTrip,
  isTracking,
  needsPermissionPrimer,
  reconcile,
  resumeIfWanted,
  startTracking,
  stopTracking,
} from '../tracking';
import PermissionPrimer from './PermissionPrimer';
import TripMap from '../TripMap';
import { c, t } from '../theme';

const isAndroid = Platform.OS === 'android';

/** Samsung, Xiaomi, OnePlus and friends kill background services to save battery,
 *  foreground service or not. Exempting the app is the only reliable fix. Opens
 *  the system list rather than requesting the exemption directly, which Play
 *  policy restricts. */
const openBatterySettings = () =>
  IntentLauncher.startActivityAsync(IntentLauncher.ActivityAction.IGNORE_BATTERY_OPTIMIZATION_SETTINGS).catch(
    // Some OEM builds strip that screen; fall back to the app's own settings page.
    () => Linking.openSettings()
  );

export default function StatusScreen({ onReviewPress }) {
  const [tracking, setTracking] = useState(false);
  const [trip, setTrip] = useState(null);
  const [route, setRoute] = useState([]);
  const [pending, setPending] = useState(0);
  const [busy, setBusy] = useState(false);
  const [primer, setPrimer] = useState(false);

  const refresh = useCallback(async () => {
    await reconcile();
    await resumeIfWanted();
    setTracking(await isTracking());
    const active = await activeTrip();
    setTrip(active);
    setRoute(active ? await pointsForTrip(active.id) : []);
    setPending(await untaggedCount());
  }, []);

  // First launch: introduce tracking before anything else, once.
  useEffect(() => {
    (async () => {
      if ((await getMeta('primer_seen')) || !(await needsPermissionPrimer())) return;
      setPrimer(true);
    })();
  }, []);

  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, 5000);
    const sub = AppState.addEventListener('change', (s) => s === 'active' && refresh());
    return () => {
      clearInterval(timer);
      sub.remove();
    };
  }, [refresh]);

  const begin = async () => {
    setBusy(true);
    try {
      const res = await startTracking();
      if (!res.ok) {
        Alert.alert('Cannot track trips', res.reason, [
          { text: 'Not now', style: 'cancel' },
          { text: 'Open Settings', onPress: () => Linking.openSettings() },
        ]);
      }
    } finally {
      setBusy(false);
      refresh();
    }
  };

  const toggle = async (on) => {
    if (on && (await needsPermissionPrimer())) {
      setPrimer(true);
      return;
    }
    if (on) return begin();
    setBusy(true);
    try {
      await stopTracking();
    } finally {
      setBusy(false);
      refresh();
    }
  };

  const closePrimer = (thenStart) => {
    setPrimer(false);
    setMeta('primer_seen', true);
    if (thenStart) begin();
  };

  return (
    <ScrollView contentContainerStyle={s.page}>
      <PermissionPrimer visible={primer} onContinue={() => closePrimer(true)} onDismiss={() => closePrimer(false)} />
      <View style={s.switchRow}>
        <View style={{ flex: 1 }}>
          <Text style={t.title}>Automatic tracking</Text>
          <Text style={[t.meta, { marginTop: 2 }]}>
            {tracking ? 'Watching for trips in the background' : 'Off — no trips will be recorded'}
          </Text>
        </View>
        <Switch value={tracking} onValueChange={toggle} disabled={busy} trackColor={{ true: c.business }} />
      </View>

      <View style={s.card}>
        {trip ? (
          <>
            <View style={s.liveRow}>
              <View style={s.dot} />
              <Text style={[t.meta, { color: c.live, fontWeight: '600' }]}>Trip in progress</Text>
            </View>
            <Text style={t.odometer}>{formatMiles(trip.distance_meters)}</Text>
            <Text style={t.meta}>miles · {formatDuration(Date.now() - trip.started_at)} so far</Text>

            {trip.start_lat != null && (
              <TripMap
                points={route}
                start={{ lat: trip.start_lat, lon: trip.start_lon }}
                showUser
                interactive={false}
                style={{ marginTop: 18 }}
              />
            )}

            <Pressable style={s.endButton} onPress={() => endCurrentTrip().then(refresh)}>
              <Text style={s.endButtonText}>End trip now</Text>
            </Pressable>
          </>
        ) : (
          <>
            <Text style={t.odometer}>0.0</Text>
            <Text style={t.meta}>
              {tracking
                ? 'No trip right now. Recording starts on its own once you get above about 11 mph.'
                : 'Turn tracking on to start logging trips.'}
            </Text>
          </>
        )}
      </View>

      {pending > 0 && (
        <Pressable style={s.pending} onPress={onReviewPress}>
          <Text style={[t.body, { fontWeight: '600' }]}>
            {pending} {pending === 1 ? 'trip needs' : 'trips need'} a category
          </Text>
          <Text style={t.meta}>Mark each one business or personal before you export.</Text>
        </Pressable>
      )}

      {isAndroid && tracking && (
        <Pressable style={s.battery} onPress={openBatterySettings}>
          <Text style={[t.body, { fontWeight: '600' }]}>Stop your phone pausing Mileage</Text>
          <Text style={[t.meta, { lineHeight: 19 }]}>
            Some phones shut down background apps to save battery, which cuts trips short. Tap, find
            Mileage, and set it to “Don’t optimize” or “Unrestricted”.
          </Text>
        </Pressable>
      )}

      <Text style={s.footnote}>
        {isAndroid
          ? 'While tracking is on, a notification stays in your status bar — that’s what lets Mileage keep recording when the app is closed.'
          : 'Keep "Always" location access on, or iOS will stop waking the app once you leave it. The blue status bar means a trip is being recorded.'}
      </Text>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  page: { padding: 20, gap: 16 },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: c.surface,
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: c.hairline,
  },
  card: {
    backgroundColor: c.surface,
    borderRadius: 14,
    padding: 24,
    borderWidth: 1,
    borderColor: c.hairline,
  },
  liveRow: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: c.live },
  endButton: {
    marginTop: 20,
    paddingVertical: 13,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: c.hairline,
    alignItems: 'center',
  },
  endButtonText: { ...t.body, fontWeight: '600' },
  pending: {
    backgroundColor: c.businessSoft,
    borderRadius: 14,
    padding: 18,
    gap: 3,
  },
  battery: {
    backgroundColor: c.personalSoft,
    borderRadius: 14,
    padding: 18,
    gap: 4,
  },
  footnote: { ...t.meta, lineHeight: 19, paddingHorizontal: 4 },
});
