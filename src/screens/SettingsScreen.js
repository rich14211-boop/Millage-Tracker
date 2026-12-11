import { useEffect, useState } from 'react';
import {
  Alert,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import Constants from 'expo-constants';

import { PRIVACY_URL, SUPPORT_EMAIL, TERMS_URL } from '../config';
import { formatRate, irsRateFor } from '../irsRates';
import { usePro } from '../purchases';
import { loadSettings, saveSettings } from '../settings';
import { eraseAllData } from '../tracking';
import { c, t } from '../theme';

const APP_ID = Constants.expoConfig?.ios?.bundleIdentifier ?? Constants.expoConfig?.android?.package;

// Used when RevenueCat doesn't return a management link (no purchase yet, or offline).
const STORE_SUBSCRIPTIONS_URL =
  Platform.OS === 'ios'
    ? 'https://apps.apple.com/account/subscriptions'
    : `https://play.google.com/store/account/subscriptions?package=${APP_ID}`;

function Section({ title, children, footer }) {
  return (
    <View style={{ gap: 8 }}>
      <Text style={s.sectionTitle}>{title}</Text>
      <View style={s.group}>{children}</View>
      {footer ? <Text style={s.footer}>{footer}</Text> : null}
    </View>
  );
}

function Row({ label, value, onPress, tone, last, accessory }) {
  const body = (
    <View style={[s.row, !last && s.rowRule]}>
      <Text style={[t.body, tone && { color: tone, fontWeight: '500' }]}>{label}</Text>
      {accessory ?? (value != null ? <Text style={[t.body, { color: c.inkSoft }]}>{value}</Text> : null)}
      {onPress && !accessory && value == null ? <Text style={s.chevron}>›</Text> : null}
    </View>
  );
  return onPress ? (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => pressed && { opacity: 0.6 }}>
      {body}
    </Pressable>
  ) : (
    body
  );
}

export default function SettingsScreen() {
  const { isPro, showPaywall, restore, managementURL, priceString } = usePro();
  const [settings, setSettings] = useState(null);
  const [rateText, setRateText] = useState('');

  useEffect(() => {
    loadSettings().then((loaded) => {
      setSettings(loaded);
      setRateText(loaded.customRate.toFixed(3).replace(/0$/, ''));
    });
  }, []);

  const update = async (patch) => setSettings(await saveSettings(patch));

  const commitRate = () => {
    const value = parseFloat(rateText.replace(/[^0-9.]/g, ''));
    // Anything outside 0–$5/mile is a typo, not a rate.
    if (!Number.isFinite(value) || value <= 0 || value > 5) {
      Alert.alert('Check the rate', 'Enter dollars per mile, for example 0.76.');
      setRateText(String(settings.customRate));
      return;
    }
    setRateText(String(value));
    update({ customRate: value });
  };

  const onRestore = async () => {
    const res = await restore();
    if (res.ok) Alert.alert('Restored', 'Mileage Pro is active on this device.');
    else if (res.error) Alert.alert('Something went wrong', res.error);
    else Alert.alert('No purchases found', 'We couldn’t find an active subscription for this account.');
  };

  const confirmErase = () =>
    Alert.alert(
      'Delete all trips?',
      'Every trip, route and setting on this phone will be erased and tracking will stop. This can’t be undone. Export first if you need your records.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete everything',
          style: 'destructive',
          onPress: () =>
            // Ask twice: this is irreversible and it's someone's tax records.
            Alert.alert('Are you sure?', 'Your mileage history will be gone for good.', [
              { text: 'Keep my trips', style: 'cancel' },
              {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                  try {
                    await eraseAllData();
                    const fresh = await loadSettings();
                    setSettings(fresh);
                    setRateText(String(fresh.customRate));
                    Alert.alert(
                      'All data deleted',
                      isPro
                        ? 'Your subscription is still active. Cancel it from your store account if you no longer need it.'
                        : undefined
                    );
                  } catch (e) {
                    Alert.alert('Couldn’t delete', e?.message ?? 'Please try again.');
                  }
                },
              },
            ]),
        },
      ]
    );

  if (!settings) return null;
  const usingIrs = settings.rateMode === 'irs';

  return (
    <ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
      <Section
        title="Mileage rate"
        footer={
          usingIrs
            ? `Each business trip is valued at the IRS standard rate for its date — currently ${formatRate(irsRateFor(Date.now()))} per mile. Rates can change mid-year; Mileage applies the right one per trip.`
            : 'Every business trip is valued at your rate. Use this for an employer’s reimbursement rate.'
        }
      >
        <Row
          label="Use IRS standard rate"
          last={usingIrs}
          accessory={
            <Switch
              value={usingIrs}
              onValueChange={(on) => update({ rateMode: on ? 'irs' : 'custom' })}
              trackColor={{ true: c.business }}
              accessibilityLabel="Use IRS standard rate"
            />
          }
        />
        {!usingIrs && (
          <Row
            label="Your rate"
            last
            accessory={
              <View style={s.rateBox}>
                <Text style={t.body}>$</Text>
                <TextInput
                  style={[t.body, s.rateInput]}
                  value={rateText}
                  onChangeText={setRateText}
                  onBlur={commitRate}
                  onSubmitEditing={commitRate}
                  keyboardType="decimal-pad"
                  returnKeyType="done"
                  accessibilityLabel="Rate in dollars per mile"
                />
                <Text style={t.meta}>/ mi</Text>
              </View>
            }
          />
        )}
      </Section>

      <Section
        title="Subscription"
        footer={
          isPro
            ? 'Billed through your App Store or Google Play account. Cancel at least 24 hours before renewal to avoid the next charge.'
            : `Pro unlocks full history, CSV export and trip labels for ${priceString} a year.`
        }
      >
        <Row label="Plan" value={isPro ? 'Mileage Pro' : 'Free'} />
        {isPro ? (
          <Row label="Manage subscription" onPress={() => Linking.openURL(managementURL ?? STORE_SUBSCRIPTIONS_URL)} />
        ) : (
          <Row label="Upgrade to Pro" tone={c.business} onPress={() => showPaywall('default')} />
        )}
        <Row label="Restore purchases" onPress={onRestore} last />
      </Section>

      <Section
        title="Privacy"
        footer="Your trips are stored only on this phone. Mileage has no account and no server — deleting here removes them for good."
      >
        <Row label="Privacy Policy" onPress={() => Linking.openURL(PRIVACY_URL)} />
        <Row label="Terms of Use" onPress={() => Linking.openURL(TERMS_URL)} />
        <Row label="Delete all trips…" tone={c.live} onPress={confirmErase} last />
      </Section>

      <Section title="About">
        {SUPPORT_EMAIL ? (
          <Row label="Contact support" onPress={() => Linking.openURL(`mailto:${SUPPORT_EMAIL}`)} />
        ) : null}
        <Row
          label="Version"
          value={`${Constants.expoConfig?.version ?? '—'}`}
          last
        />
      </Section>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  page: { padding: 16, gap: 24, paddingBottom: 40 },
  sectionTitle: {
    ...t.meta,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    paddingHorizontal: 4,
  },
  group: {
    backgroundColor: c.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: c.hairline,
    paddingLeft: 16,
  },
  row: {
    minHeight: 50,
    paddingRight: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  rowRule: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: c.hairline },
  chevron: { fontSize: 22, color: c.inkSoft, marginTop: -2 },
  footer: { ...t.meta, lineHeight: 18, paddingHorizontal: 4 },
  rateBox: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  rateInput: {
    minWidth: 64,
    textAlign: 'right',
    paddingVertical: 6,
    paddingHorizontal: 8,
    backgroundColor: c.bg,
    borderRadius: 8,
  },
});
