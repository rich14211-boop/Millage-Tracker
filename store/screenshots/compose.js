// Builds store screenshots and the Play feature graphic.
//
//   node compose.js
//
// For each shot, uses raw/<key>.png if present (a real capture: iOS Simulator
// ⌘S on an iPhone 16 Pro Max, or `adb exec-out screencap -p`), otherwise the
// HTML replica from screens.js. Output:
//   out/ios/NN-<key>.png      1320×2868  App Store 6.9" (Apple scales it for smaller phones)
//   out/android/NN-<key>.png  1080×1920  Google Play phone
//   out/feature-graphic.png   1024×500   Google Play feature graphic
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const screens = require('./screens');

const SHOTS = [
  { key: 'track', headline: 'Every drive,<br>logged automatically', sub: 'No buttons. Trips start and stop on their own.' },
  { key: 'review', headline: 'Business or personal<br>in one tap', sub: 'Add the purpose auditors ask about.' },
  { key: 'export', headline: 'The right IRS rate<br>for every trip', sub: 'Export a clean log for your accountant.' },
  { key: 'privacy', headline: 'Your trips never<br>leave your phone', sub: 'No account. No server. Delete anytime.' },
];
const SIZES = { ios: [1320, 2868], android: [1080, 1920] };
const FONT = `-apple-system, 'SF Pro Display', 'Inter', 'Helvetica Neue', Arial, sans-serif`;
const BG = 'linear-gradient(165deg, #169A8D 0%, #0C5E57 55%, #08423D 100%)';

const screenHtml = (key) => {
  const raw = path.join(__dirname, 'raw', `${key}.png`);
  if (fs.existsSync(raw)) {
    const b64 = fs.readFileSync(raw).toString('base64');
    return `<img src="data:image/png;base64,${b64}" style="width:393px;height:852px;object-fit:cover;display:block">`;
  }
  return screens[key];
};

function page([W, H], shot, platform) {
  // Phone sized so the headline gets ~22% of the height on tall canvases.
  const u = W / 1320;
  const top = H * (platform === 'ios' ? 0.215 : 0.255);
  const phoneH = Math.min(H - top + H * 0.06, (W * 0.84) * (852 / 393));
  const scale = phoneH / 852;
  const phoneW = 393 * scale;
  const bezel = 18 * u;
  return `<!doctype html><html><body style="margin:0">
  <div style="width:${W}px;height:${H}px;background:${BG};position:relative;overflow:hidden;font-family:${FONT}">
    <div style="position:absolute;top:${H * 0.055}px;left:0;right:0;text-align:center;color:#fff;padding:0 ${80 * u}px">
      <div style="font-weight:700;font-size:${104 * u}px;line-height:1.08;letter-spacing:-${1.5 * u}px">${shot.headline}</div>
      <div style="margin-top:${28 * u}px;font-size:${46 * u}px;opacity:.82;line-height:1.3">${shot.sub}</div>
    </div>
    <div style="position:absolute;left:${(W - phoneW) / 2 - bezel}px;top:${top}px;
                padding:${bezel}px;background:#0B0C0F;border-radius:${(55 * scale) + bezel}px;
                box-shadow:0 ${40 * u}px ${120 * u}px rgba(0,0,0,.45)">
      <div style="width:${phoneW}px;height:${phoneH}px;border-radius:${55 * scale}px;overflow:hidden;position:relative">
        <div style="transform:scale(${scale});transform-origin:0 0;width:393px;height:852px">${screenHtml(shot.key)}</div>
        ${platform === 'ios'
          // Dynamic Island
          ? `<div style="position:absolute;top:${11 * scale}px;left:50%;transform:translateX(-50%);width:${124 * scale}px;height:${36 * scale}px;border-radius:${18 * scale}px;background:#000"></div>`
          // Generic Android punch-hole camera — Play doesn't allow other platforms' devices.
          : `<div style="position:absolute;top:${16 * scale}px;left:50%;transform:translateX(-50%);width:${22 * scale}px;height:${22 * scale}px;border-radius:50%;background:#000"></div>`}
      </div>
    </div>
  </div></body></html>`;
}

function featureGraphic() {
  const icon = fs.readFileSync(path.join(__dirname, '../../assets/icon.png')).toString('base64');
  return `<!doctype html><html><body style="margin:0">
  <div style="width:1024px;height:500px;background:${BG};display:flex;align-items:center;gap:56px;padding:0 90px;box-sizing:border-box;font-family:${FONT};color:#fff">
    <img src="data:image/png;base64,${icon}" style="width:220px;height:220px;border-radius:50px;box-shadow:0 20px 50px rgba(0,0,0,.35)">
    <div><div style="font-weight:700;font-size:68px;letter-spacing:-1px">Mileage</div>
      <div style="font-size:32px;opacity:.85;margin-top:10px;line-height:1.3">Every drive logged automatically.<br>Ready for tax time.</div></div>
  </div></body></html>`;
}

(async () => {
  const browser = await chromium.launch();
  const page_ = await browser.newPage();
  for (const [platform, size] of Object.entries(SIZES)) {
    const dir = path.join(__dirname, 'out', platform);
    fs.mkdirSync(dir, { recursive: true });
    for (const [i, shot] of SHOTS.entries()) {
      await page_.setViewportSize({ width: size[0], height: size[1] });
      await page_.setContent(page(size, shot, platform), { waitUntil: 'load' });
      const file = path.join(dir, `${String(i + 1).padStart(2, '0')}-${shot.key}.png`);
      await page_.screenshot({ path: file });
      const src = fs.existsSync(path.join(__dirname, 'raw', `${shot.key}.png`)) ? 'capture' : 'replica';
      console.log(`${platform} ${size.join('×')}  ${path.basename(file)}  (${src})`);
    }
  }
  await page_.setViewportSize({ width: 1024, height: 500 });
  await page_.setContent(featureGraphic(), { waitUntil: 'load' });
  await page_.screenshot({ path: path.join(__dirname, 'out', 'feature-graphic.png') });
  console.log('feature-graphic.png 1024×500');
  await browser.close();
})();
