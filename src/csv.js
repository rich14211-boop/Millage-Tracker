import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import { metersToMiles } from './geo';

const HEADERS = [
  'Date',
  'Start time',
  'End time',
  'Miles',
  'Category',
  'Purpose',
  'Start location',
  'End location',
  'Rate ($/mi)',
  'Deduction',
];

// Spreadsheet apps run any cell that starts with one of these as a formula, so a
// purpose like `=HYPERLINK("http://evil", "Click")` — or an address returned by
// the geocoder — would turn into a live formula when an accountant opens the
// export. Prefixing an apostrophe makes the spreadsheet show it as plain text
// (OWASP's CSV injection guidance). Numbers we generate (miles) never need it.
const FORMULA_START = /^[=+\-@\t\r]/;

const cell = (value) => {
  let s = value == null ? '' : String(value);
  if (typeof value === 'string' && FORMULA_START.test(s)) s = `'${s}`;
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

const d = (ms) => new Date(ms);
const dateOf = (ms) => d(ms).toLocaleDateString('en-US');
const timeOf = (ms) => d(ms).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

/**
 * `rateFor(trip)` returns dollars per mile for a trip, or nothing to leave the
 * rate and deduction columns blank. Only business trips carry a deduction.
 */
export function buildCsv(trips, { rateFor } = {}) {
  let businessMiles = 0;
  let deduction = 0;

  const rows = trips.map((t) => {
    // Work from the rounded figures the file shows, so miles × rate = deduction
    // on every row and the rows add up to the total, to the cent.
    const miles = Math.round(metersToMiles(t.distance_meters) * 10) / 10;
    const isBusiness = t.category === 'business';
    const rate = isBusiness && rateFor ? rateFor(t) : null;
    const amount = rate != null ? Math.round(miles * rate * 100) / 100 : null;
    if (isBusiness) businessMiles += miles;
    if (amount != null) deduction += amount;

    return [
      dateOf(t.started_at),
      timeOf(t.started_at),
      t.ended_at ? timeOf(t.ended_at) : '',
      miles.toFixed(1),
      isBusiness ? 'Business' : t.category === 'personal' ? 'Personal' : 'Unclassified',
      t.purpose ?? '',
      t.start_label ?? '',
      t.end_label ?? '',
      rate != null ? rate.toFixed(3) : '',
      amount != null ? amount.toFixed(2) : '',
    ];
  });

  const totals = [
    [],
    ['Business miles', '', '', businessMiles.toFixed(1)],
    ...(rateFor ? [['Total deduction', '', '', '', '', '', '', '', '', deduction.toFixed(2)]] : []),
  ];

  return [HEADERS, ...rows, ...totals].map((r) => r.map(cell).join(',')).join('\r\n');
}

/**
 * Exports hold every trip's dates and street addresses. Each one is only needed
 * until the app it was shared to has read it — and on Android that can be after
 * the share sheet closes — so clear out previous exports when a new one starts
 * rather than deleting straight after sharing.
 */
function removeOldExports() {
  try {
    for (const entry of Paths.cache.list()) {
      if (entry instanceof File && /^mileage-.*\.csv$/.test(entry.name)) entry.delete();
    }
  } catch {
    // Best effort: the OS clears the cache eventually anyway.
  }
}

export async function exportCsv(trips, filename, options) {
  // The BOM is what makes Excel open this as UTF-8 instead of mangling it.
  const contents = '\uFEFF' + buildCsv(trips, options);

  removeOldExports();
  const file = new File(Paths.cache, filename);
  if (file.exists) file.delete();
  file.create();
  file.write(contents);

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(file.uri, {
      mimeType: 'text/csv',
      UTI: 'public.comma-separated-values-text',
      dialogTitle: 'Export mileage',
    });
  }
  return file.uri;
}
