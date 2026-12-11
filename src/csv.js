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

export function buildCsv(trips, { rate } = {}) {
  const rows = trips.map((t) => [
    dateOf(t.started_at),
    timeOf(t.started_at),
    t.ended_at ? timeOf(t.ended_at) : '',
    metersToMiles(t.distance_meters).toFixed(1),
    t.category === 'business' ? 'Business' : t.category === 'personal' ? 'Personal' : 'Unclassified',
    t.purpose ?? '',
    t.start_label ?? '',
    t.end_label ?? '',
  ]);

  const businessMiles = trips
    .filter((t) => t.category === 'business')
    .reduce((sum, t) => sum + metersToMiles(t.distance_meters), 0);

  const totals = [
    [],
    ['Business miles', '', '', businessMiles.toFixed(1)],
    ...(rate ? [['Deduction at $' + rate.toFixed(3) + '/mi', '', '', (businessMiles * rate).toFixed(2)]] : []),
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
