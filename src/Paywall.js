import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FREE_HISTORY_DAYS, PRIVACY_URL, TERMS_URL } from './config';
import { usePro } from './purchases';
import { c, t } from './theme';

const HEADLINES = {
  history: 'Unlock your full trip history',
  export: 'Export your mileage log',
  label: 'Label trips for your records',
  default: 'Mileage Pro',
};

const BENEFITS = [
  ['Unlimited history', `Free accounts see the last ${FREE_HISTORY_DAYS} days. Pro keeps every trip.`],
  ['Export to CSV', 'Hand your accountant a clean log, or file it yourself at tax time.'],
  ['Business / personal labels', 'Mark every drive and add the purpose an auditor will ask about.'],
];

export default function Paywall() {
  const { paywallReason, closePaywall, priceString, purchase, restore, simulated } = usePro();
  const [busy, setBusy] = useState(false);

  const run = async (action, onNone) => {
    setBusy(true);
    const result = await action();
    setBusy(false);
    if (result.ok) closePaywall();
    else if (result.error) Alert.alert('Something went wrong', result.error);
    else if (result.none && onNone) Alert.alert(onNone.title, onNone.message);
  };

  return (
    <Modal visible={paywallReason != null} animationType="slide" onRequestClose={closePaywall}>
      <SafeAreaView style={s.root}>
        <Pressable style={s.close} onPress={closePaywall} hitSlop={12} accessibilityLabel="Close">
          <Text style={s.closeText}>✕</Text>
        </Pressable>

        <ScrollView contentContainerStyle={s.page}>
          <Text style={s.kicker}>MILEAGE PRO</Text>
          <Text style={s.headline}>{HEADLINES[paywallReason] ?? HEADLINES.default}</Text>

          <View style={s.benefits}>
            {BENEFITS.map(([title, body]) => (
              <View key={title} style={s.benefit}>
                <Text style={s.tick}>✓</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[t.body, { fontWeight: '600' }]}>{title}</Text>
                  <Text style={[t.meta, { marginTop: 2, lineHeight: 19 }]}>{body}</Text>
                </View>
              </View>
            ))}
          </View>

          <Text style={s.price}>{priceString}</Text>
          <Text style={[t.meta, { textAlign: 'center' }]}>per year</Text>

          <Pressable
            style={[s.cta, busy && { opacity: 0.6 }]}
            disabled={busy}
            onPress={() => run(purchase)}
          >
            {busy ? <ActivityIndicator color="#fff" /> : <Text style={s.ctaText}>Subscribe</Text>}
          </Pressable>

          <Pressable
            style={s.restore}
            disabled={busy}
            onPress={() =>
              run(restore, {
                title: 'No purchases found',
                message: 'We couldn’t find an active subscription for this account.',
              })
            }
          >
            <Text style={[t.body, { color: c.business, fontWeight: '600' }]}>Restore purchases</Text>
          </Pressable>

          <Text style={s.legal}>
            {priceString} per year, billed to your App Store or Google Play account. The subscription
            renews automatically each year unless you cancel at least 24 hours before the end of the
            current period. Manage or cancel any time in your account settings after purchase.
          </Text>
          <View style={s.links}>
            <Pressable onPress={() => Linking.openURL(TERMS_URL)}>
              <Text style={s.link}>Terms of Use</Text>
            </Pressable>
            <Pressable onPress={() => Linking.openURL(PRIVACY_URL)}>
              <Text style={s.link}>Privacy Policy</Text>
            </Pressable>
          </View>

          {simulated && (
            <Text style={[t.meta, { textAlign: 'center', marginTop: 16 }]}>
              Dev mode: no RevenueCat key set, so “Subscribe” unlocks Pro without charging.
            </Text>
          )}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: c.bg },
  close: { alignSelf: 'flex-end', padding: 16 },
  closeText: { fontSize: 20, color: c.inkSoft },
  page: { paddingHorizontal: 24, paddingBottom: 32 },
  kicker: { ...t.meta, fontWeight: '700', letterSpacing: 1.4, color: c.business },
  headline: { ...t.title, fontSize: 28, lineHeight: 34, marginTop: 8 },
  benefits: { marginTop: 28, gap: 18 },
  benefit: { flexDirection: 'row', gap: 12 },
  tick: { color: c.business, fontSize: 16, fontWeight: '700', marginTop: 1 },
  price: { ...t.odometer, fontSize: 48, textAlign: 'center', marginTop: 36 },
  cta: {
    backgroundColor: c.business,
    paddingVertical: 17,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  ctaText: { color: '#fff', fontSize: 17, fontWeight: '600' },
  restore: { alignItems: 'center', paddingVertical: 16 },
  legal: { ...t.meta, fontSize: 12, lineHeight: 17, textAlign: 'center', marginTop: 8 },
  links: { flexDirection: 'row', justifyContent: 'center', gap: 20, marginTop: 12 },
  link: { ...t.meta, textDecorationLine: 'underline' },
});
