// IRS standard mileage rates for business use, in dollars per mile.
// Source: https://www.irs.gov/tax-professionals/standard-mileage-rates
//
// The IRS normally sets one rate per calendar year (announced each December),
// but it can change mid-year — 2026 did, on July 1. Each trip is valued at the
// rate in force on the day it started.
//
// UPDATE THIS TABLE every December when the IRS announces the next year's rate,
// and ship an app update. Trips after the last known year fall back to the
// latest rate and the Export tab warns that it may be out of date.
export const IRS_RATES = [
  { from: [2024, 1, 1], rate: 0.67 },
  { from: [2025, 1, 1], rate: 0.7 },
  { from: [2026, 1, 1], rate: 0.725 },
  { from: [2026, 7, 1], rate: 0.76 },
];

const startMs = ({ from: [y, m, d] }) => new Date(y, m - 1, d).getTime();

/** Last day the table is known to cover: Dec 31 of the newest entry's year. */
const coveredUntil = () => {
  const lastYear = IRS_RATES[IRS_RATES.length - 1].from[0];
  return new Date(lastYear + 1, 0, 1).getTime();
};

/** IRS business rate for a trip that started at `ms` (local time). */
export function irsRateFor(ms) {
  let rate = IRS_RATES[0].rate;
  for (const entry of IRS_RATES) {
    if (ms >= startMs(entry)) rate = entry.rate;
  }
  return rate;
}

/** True when a trip is past the last year in the table, so its rate is a guess. */
export const isBeyondKnownRates = (ms) => ms >= coveredUntil();

export const formatRate = (rate) => `${+(rate * 100).toFixed(1)}¢`;
