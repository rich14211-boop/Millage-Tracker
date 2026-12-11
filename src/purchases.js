import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';
import Purchases from 'react-native-purchases';

import {
  ENTITLEMENT_ID,
  FALLBACK_PRICE,
  REVENUECAT_ANDROID_KEY,
  REVENUECAT_IOS_KEY,
} from './config';

const apiKey = Platform.OS === 'ios' ? REVENUECAT_IOS_KEY : REVENUECAT_ANDROID_KEY;
const configured = Boolean(apiKey);

const hasPro = (info) => Boolean(info?.entitlements?.active?.[ENTITLEMENT_ID]);

const ProContext = createContext(null);

/**
 * Holds subscription state for the whole app. With no RevenueCat key set (local
 * development), the paywall still works end to end in a simulated mode so the
 * gating can be tested without a store account. That simulation is compiled out
 * of release builds: there, a missing key means purchases fail, never unlock.
 */
export function ProProvider({ children }) {
  const [isPro, setIsPro] = useState(false);
  const [ready, setReady] = useState(!configured);
  const [pkg, setPkg] = useState(null);
  // Store page where the user can cancel or change plan, from RevenueCat.
  const [managementURL, setManagementURL] = useState(null);
  // null when closed; otherwise the feature that triggered it, for the paywall headline.
  const [paywallReason, setPaywallReason] = useState(null);
  const showPaywall = useCallback((reason = 'default') => setPaywallReason(reason), []);
  const closePaywall = useCallback(() => setPaywallReason(null), []);
  const simulated = !configured && __DEV__;

  useEffect(() => {
    if (!configured) return undefined;
    Purchases.configure({ apiKey });

    const onUpdate = (info) => {
      setIsPro(hasPro(info));
      setManagementURL(info?.managementURL ?? null);
    };
    Purchases.addCustomerInfoUpdateListener(onUpdate);

    (async () => {
      try {
        onUpdate(await Purchases.getCustomerInfo());
        const offerings = await Purchases.getOfferings();
        const current = offerings.current;
        setPkg(current?.annual ?? current?.availablePackages?.[0] ?? null);
      } catch {
        // Offline at launch. The cached entitlement still applies once it loads.
      } finally {
        setReady(true);
      }
    })();

    return () => Purchases.removeCustomerInfoUpdateListener(onUpdate);
  }, []);

  const purchase = useCallback(async () => {
    if (simulated) {
      setIsPro(true);
      return { ok: true };
    }
    if (!pkg) return { ok: false, error: 'The subscription is unavailable right now. Check your connection and try again.' };
    try {
      const { customerInfo } = await Purchases.purchasePackage(pkg);
      const unlocked = hasPro(customerInfo);
      setIsPro(unlocked);
      // Paid but no entitlement means the product isn't attached to the "pro"
      // entitlement in RevenueCat. Say so rather than silently doing nothing.
      return unlocked
        ? { ok: true }
        : { ok: false, error: 'Your purchase went through but Pro didn’t unlock. Tap “Restore purchases”, and contact support if that doesn’t fix it.' };
    } catch (e) {
      if (e?.userCancelled) return { ok: false };
      return { ok: false, error: e?.message ?? 'The purchase could not be completed.' };
    }
  }, [pkg, simulated]);

  const restore = useCallback(async () => {
    if (simulated) return { ok: isPro, none: !isPro };
    try {
      const info = await Purchases.restorePurchases();
      setIsPro(hasPro(info));
      return { ok: hasPro(info), none: !hasPro(info) };
    } catch (e) {
      return { ok: false, error: e?.message ?? 'Purchases could not be restored.' };
    }
  }, [isPro, simulated]);

  const value = useMemo(
    () => ({
      isPro,
      ready,
      paywallReason,
      showPaywall,
      closePaywall,
      simulated,
      priceString: pkg?.product?.priceString ?? FALLBACK_PRICE,
      managementURL,
      purchase,
      restore,
    }),
    [isPro, ready, simulated, pkg, managementURL, purchase, restore, paywallReason, showPaywall, closePaywall]
  );

  return <ProContext.Provider value={value}>{children}</ProContext.Provider>;
}

export const usePro = () => useContext(ProContext);
