// HTML replicas of the app's screens, built from src/theme.js values, used as
// placeholders until real captures are dropped into raw/. Logical size 393×852
// (iPhone 16 Pro); the composer scales them up.
const c = {
  bg: '#F7F8FA', surface: '#FFFFFF', ink: '#16181D', inkSoft: '#5B616E', hairline: '#E3E6EB',
  business: '#0F766E', businessSoft: '#E3F2F0', personal: '#B45309', personalSoft: '#FBF0DF', live: '#DC2626',
};
const font = `-apple-system, 'SF Pro Text', 'Inter', 'Helvetica Neue', Arial, sans-serif`;

const statusBar = `<div style="height:54px;display:flex;align-items:flex-end;justify-content:space-between;padding:0 32px 8px;font:600 16px ${font};color:${c.ink}">
  <span>9:41</span><span style="letter-spacing:2px">▴▴▴ ◼</span></div>`;

const tabs = (on) => `<div style="position:absolute;left:0;right:0;bottom:0;display:flex;border-top:1px solid ${c.hairline};background:${c.surface};padding-bottom:28px">
  ${['Track', 'Review', 'Export', 'Settings'].map((l) => `<div style="flex:1;text-align:center;padding:14px 0 10px;font:${l === on ? 600 : 500} 15px ${font};color:${l === on ? c.ink : c.inkSoft}">${l}
    ${l === on ? `<div style="width:18px;height:2px;border-radius:1px;background:${c.ink};margin:6px auto 0"></div>` : '<div style="height:8px"></div>'}</div>`).join('')}
</div>`;

const card = (inner, extra = '') => `<div style="background:${c.surface};border-radius:14px;border:1px solid ${c.hairline};padding:16px;${extra}">${inner}</div>`;
const meta = (t, extra = '') => `<div style="font:13px ${font};color:${c.inkSoft};${extra}">${t}</div>`;
const body = (t, extra = '') => `<div style="font:15px ${font};color:${c.ink};${extra}">${t}</div>`;

// A stylised map: streets, a park, water, and the route in business teal.
const map = (h = 180) => `<div style="height:${h}px;border-radius:12px;overflow:hidden;margin-top:18px">
<svg viewBox="0 0 340 ${h}" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
  <rect width="340" height="${h}" fill="#EEF0EC"/>
  <rect x="210" y="-10" width="150" height="70" fill="#CFE6D3"/>
  <path d="M-10 ${h - 30} C80 ${h - 60} 160 ${h - 10} 350 ${h - 50} L350 ${h + 10} L-10 ${h + 10}Z" fill="#C9DFF2"/>
  ${[30, 75, 120].map((y) => `<line x1="0" y1="${y}" x2="340" y2="${y + 8}" stroke="#fff" stroke-width="7"/>`).join('')}
  ${[50, 130, 230, 300].map((x) => `<line x1="${x}" y1="0" x2="${x - 14}" y2="${h}" stroke="#fff" stroke-width="7"/>`).join('')}
  <path d="M40 ${h - 46} L50 120 L128 128 L122 75 L228 80 L224 34 L290 38" fill="none" stroke="${c.business}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>
  <circle cx="40" cy="${h - 46}" r="7" fill="${c.business}" stroke="#fff" stroke-width="2.5"/>
  <circle cx="290" cy="38" r="9" fill="#3B82F6" stroke="#fff" stroke-width="3"/>
</svg></div>`;

const btn = (label, color, on) => `<div style="flex:1;padding:11px 0;border-radius:9px;border:1px solid ${on ? color : c.hairline};background:${on ? (color === c.business ? c.businessSoft : c.personalSoft) : 'transparent'};text-align:center;font:600 14px ${font};color:${color}">${label}</div>`;

const trip = (miles, when, route, purpose, cat) => card(`
  <div style="display:flex;align-items:flex-start">
    <div style="flex:1"><div style="font:500 26px ${font};color:${c.ink}">${miles} mi</div>${meta(when)}</div>
    ${cat ? `<div style="padding:5px 10px;border-radius:20px;background:${cat === 'Business' ? c.business : c.personal};color:#fff;font:600 12px ${font}">${cat}</div>` : ''}
  </div>
  ${meta(route, 'margin-top:8px')}
  <div style="margin-top:12px;padding:10px 12px;background:${c.bg};border-radius:9px;font:15px ${font};color:${purpose ? c.ink : c.inkSoft}">${purpose || 'Purpose — client visit, site inspection…'}</div>
  <div style="display:flex;gap:8px;margin-top:12px">${btn('Business', c.business, cat === 'Business')}${btn('Personal', c.personal, cat === 'Personal')}
    <div style="padding:11px 14px;font:600 14px ${font};color:${c.inkSoft}">Discard</div></div>`);

const screen = (inner, tab) => `<div style="position:relative;width:393px;height:852px;background:${c.bg};overflow:hidden">${statusBar}
  <div style="padding:8px 20px 0;display:flex;flex-direction:column;gap:16px">${inner}</div>${tabs(tab)}</div>`;

module.exports = {
  track: screen(`
    ${card(`<div style="display:flex;align-items:center;gap:12px"><div style="flex:1">
      <div style="font:600 20px ${font};color:${c.ink}">Automatic tracking</div>${meta('Watching for trips in the background', 'margin-top:2px')}</div>
      <div style="width:51px;height:31px;border-radius:16px;background:${c.business};position:relative"><div style="position:absolute;right:2px;top:2px;width:27px;height:27px;border-radius:14px;background:#fff;box-shadow:0 2px 4px rgba(0,0,0,.2)"></div></div></div>`, 'padding:18px')}
    ${card(`<div style="display:flex;align-items:center;gap:7px;margin-bottom:6px"><div style="width:8px;height:8px;border-radius:4px;background:${c.live}"></div>
      <div style="font:600 13px ${font};color:${c.live}">Trip in progress</div></div>
      <div style="font:300 56px ${font};color:${c.ink};font-variant-numeric:tabular-nums">14.8</div>${meta('miles · 23 min so far')}
      ${map(200)}
      <div style="margin-top:20px;padding:13px 0;border-radius:10px;border:1px solid ${c.hairline};text-align:center;font:600 15px ${font};color:${c.ink}">End trip now</div>`, 'padding:24px')}
    <div style="background:${c.businessSoft};border-radius:14px;padding:18px">${body('3 trips need a category', 'font-weight:600')}${meta('Mark each one business or personal before you export.', 'margin-top:3px')}</div>`, 'Track'),

  review: screen(`
    ${trip('18.4', 'Thu, Dec 10 · 8:12 AM · 31 min', '412 Elmwood Ave, Buffalo → 2500 Main St, Amherst', 'Site inspection — Hertel project', 'Business')}
    ${trip('6.2', 'Thu, Dec 10 · 12:40 PM · 14 min', '2500 Main St, Amherst → 1 Seneca St, Buffalo', '', null)}
    ${trip('11.9', 'Wed, Dec 9 · 5:31 PM · 22 min', '1 Seneca St, Buffalo → Home', 'Dinner', 'Personal')}`, 'Review'),

  export: screen(`
    <div style="display:flex;flex-wrap:wrap;gap:8px">${['This month', 'Last month', 'Year to date', 'Everything'].map((l, i) => `<div style="padding:9px 14px;border-radius:20px;border:1px solid ${i === 2 ? c.ink : c.hairline};background:${i === 2 ? c.ink : c.surface};font:500 14px ${font};color:${i === 2 ? '#fff' : c.ink}">${l}</div>`).join('')}</div>
    ${card(`<div style="display:flex;justify-content:space-between;align-items:center">${body('Business')}<div style="font:500 26px ${font};color:${c.business}">8,412.6 mi</div></div>
      <div style="height:1px;background:${c.hairline};margin:12px 0"></div>
      <div style="display:flex;justify-content:space-between;align-items:center">${body('Personal')}<div style="font:500 26px ${font};color:${c.personal}">3,207.1 mi</div></div>`, 'padding:18px')}
    ${card(`<div style="display:flex;justify-content:space-between;align-items:center">${body('Deduction estimate', 'font-weight:600')}<div style="font:500 26px ${font};color:${c.ink}">$6,239.82</div></div>
      ${meta('IRS standard rates: 72.5¢ – 76¢ per mile, by trip date', 'margin-top:10px;line-height:19px')}
      ${meta('Change rate in Settings', `margin-top:10px;color:${c.business};font-weight:600`)}`, 'padding:18px')}
    <div style="display:flex;align-items:center;gap:10px;padding:0 4px"><div style="width:22px;height:22px;border-radius:6px;background:${c.business};color:#fff;font:700 13px ${font};display:flex;align-items:center;justify-content:center">✓</div>${body('Business trips only')}</div>
    <div style="background:${c.business};padding:16px 0;border-radius:12px;text-align:center;font:600 16px ${font};color:#fff">Export 611 trips as CSV</div>
    ${meta('The share sheet lets you drop the file straight into Numbers, Excel, Google Sheets, Files, or an email.', 'padding:0 4px;line-height:19px')}`, 'Export'),

  privacy: screen(`
    <div style="display:flex;flex-direction:column;gap:8px">${meta('MILEAGE RATE', 'font-weight:600;letter-spacing:.6px;padding:0 4px')}
      <div style="background:${c.surface};border-radius:14px;border:1px solid ${c.hairline};padding-left:16px">
        <div style="min-height:50px;display:flex;align-items:center;justify-content:space-between;padding-right:16px">${body('Use IRS standard rate')}
          <div style="width:51px;height:31px;border-radius:16px;background:${c.business};position:relative"><div style="position:absolute;right:2px;top:2px;width:27px;height:27px;border-radius:14px;background:#fff;box-shadow:0 2px 4px rgba(0,0,0,.2)"></div></div></div></div>
      ${meta('Each business trip is valued at the IRS standard rate for its date — currently 76¢ per mile.', 'padding:0 4px;line-height:18px')}</div>
    <div style="display:flex;flex-direction:column;gap:8px">${meta('PRIVACY', 'font-weight:600;letter-spacing:.6px;padding:0 4px')}
      <div style="background:${c.surface};border-radius:14px;border:1px solid ${c.hairline};padding-left:16px">
        ${['Privacy Policy', 'Terms of Use'].map((l) => `<div style="min-height:50px;display:flex;align-items:center;justify-content:space-between;padding-right:16px;border-bottom:.5px solid ${c.hairline}">${body(l)}<span style="font-size:22px;color:${c.inkSoft}">›</span></div>`).join('')}
        <div style="min-height:50px;display:flex;align-items:center;justify-content:space-between;padding-right:16px">${body('Delete all trips…', `color:${c.live};font-weight:500`)}<span style="font-size:22px;color:${c.inkSoft}">›</span></div></div>
      ${meta('Your trips are stored only on this phone. Mileage has no account and no server — deleting here removes them for good.', 'padding:0 4px;line-height:18px')}</div>
    <div style="display:flex;flex-direction:column;gap:8px">${meta('SUBSCRIPTION', 'font-weight:600;letter-spacing:.6px;padding:0 4px')}
      <div style="background:${c.surface};border-radius:14px;border:1px solid ${c.hairline};padding-left:16px">
        <div style="min-height:50px;display:flex;align-items:center;justify-content:space-between;padding-right:16px;border-bottom:.5px solid ${c.hairline}">${body('Plan')}${body('Mileage Pro', `color:${c.inkSoft}`)}</div>
        <div style="min-height:50px;display:flex;align-items:center;justify-content:space-between;padding-right:16px">${body('Manage subscription')}<span style="font-size:22px;color:${c.inkSoft}">›</span></div></div></div>`, 'Settings'),
};
