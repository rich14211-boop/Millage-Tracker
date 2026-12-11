import { getMeta, setMeta } from './db';
import { irsRateFor } from './irsRates';

/**
 * How trips are valued for the deduction estimate and the CSV:
 *  - 'irs'    — the IRS standard rate in force on each trip's date (default)
 *  - 'custom' — one flat rate the user sets, e.g. an employer's reimbursement rate
 */
const DEFAULTS = { rateMode: 'irs', customRate: 0.7 };

export async function loadSettings() {
  return { ...DEFAULTS, ...((await getMeta('settings')) ?? {}) };
}

export async function saveSettings(patch) {
  const next = { ...(await loadSettings()), ...patch };
  await setMeta('settings', next);
  return next;
}

/** Dollars per mile for one trip under the given settings. */
export const rateForTrip = (trip, settings) =>
  settings.rateMode === 'custom' ? settings.customRate : irsRateFor(trip.started_at);
