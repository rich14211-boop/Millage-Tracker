import { Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { c, t } from '../theme';

const isIOS = Platform.OS === 'ios';

// What the user is about to see, in the system's own words, so the prompts are
// expected rather than alarming. Labels match the iOS 17/18 and Android 14/15
// dialogs; if Apple or Google reword them, update these.
const STEPS = isIOS
  ? [
      ['Allow While Using App', 'The first prompt. This lets Mileage measure a drive while it’s open.'],
      [
        'Change to Always Allow',
        'The second prompt. This is what lets Mileage notice a drive starting when the app is closed — without it, trips are missed.',
      ],
    ]
  : [
      ['While using the app', 'Choose this, and leave “Precise” switched on — approximate location can’t measure miles.'],
      [
        'A notification stays while tracking',
        'That notification is what lets Mileage keep recording after you close the app. Turn tracking off any time to remove it.',
      ],
    ];

/**
 * Shown once, before the system location prompt. Apple's guidelines allow a
 * pre-permission screen as long as it doesn't imitate the system alert and the
 * button that leads to the prompt says Continue, not Allow — and the user must
 * be able to decline without being blocked from the rest of the app.
 */
export default function PermissionPrimer({ visible, onContinue, onDismiss }) {
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onDismiss}>
      <SafeAreaView style={s.root} edges={['bottom', 'left', 'right']}>
        <ScrollView contentContainerStyle={s.page}>
          <Image source={require('../../assets/splash-icon.png')} style={s.icon} accessibilityIgnoresInvertColors />
          <Text style={s.title}>Log every drive automatically</Text>
          <Text style={s.lead}>
            Mileage uses your location to detect when you start and stop driving, and measures the
            distance — no tapping start or stop.
          </Text>

          <Text style={s.section}>{isIOS ? 'You’ll see two prompts' : 'You’ll be asked for location'}</Text>
          <View style={s.steps}>
            {STEPS.map(([title, body], i) => (
              <View key={title} style={s.step}>
                <View style={s.num}>
                  <Text style={s.numText}>{i + 1}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[t.body, { fontWeight: '600' }]}>{title}</Text>
                  <Text style={[t.meta, { marginTop: 2, lineHeight: 19 }]}>{body}</Text>
                </View>
              </View>
            ))}
          </View>

          <View style={s.privacy}>
            <Text style={[t.body, { fontWeight: '600' }]}>Your trips stay on this phone</Text>
            <Text style={[t.meta, { marginTop: 3, lineHeight: 19 }]}>
              Your routes are stored only on your device — Mileage has no server and never
              uploads them. Maps and street names come from {isIOS ? 'Apple' : 'Google'}, which
              sees the places you look up or view.
            </Text>
          </View>
        </ScrollView>

        <View style={s.footer}>
          <Pressable style={s.cta} onPress={onContinue} accessibilityRole="button">
            <Text style={s.ctaText}>Continue</Text>
          </Pressable>
          <Pressable style={s.later} onPress={onDismiss} accessibilityRole="button">
            <Text style={[t.body, { color: c.inkSoft, fontWeight: '500' }]}>Not now</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: c.bg },
  page: { paddingHorizontal: 28, paddingTop: 44, paddingBottom: 16 },
  icon: { width: 76, height: 76, alignSelf: 'center' },
  title: { ...t.title, fontSize: 28, lineHeight: 34, textAlign: 'center', marginTop: 22 },
  lead: { ...t.body, color: c.inkSoft, textAlign: 'center', lineHeight: 22, marginTop: 10 },
  section: { ...t.meta, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.6, marginTop: 32 },
  steps: { marginTop: 12, gap: 18 },
  step: { flexDirection: 'row', gap: 14 },
  num: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: c.businessSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numText: { color: c.business, fontWeight: '700', fontSize: 14 },
  privacy: {
    marginTop: 28,
    padding: 16,
    borderRadius: 14,
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.hairline,
  },
  footer: { paddingHorizontal: 28, paddingTop: 8, paddingBottom: 8 },
  cta: { backgroundColor: c.business, paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
  ctaText: { color: '#fff', fontSize: 17, fontWeight: '600' },
  later: { alignItems: 'center', paddingVertical: 14 },
});
