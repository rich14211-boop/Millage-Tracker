// Checks every length-limited listing field in listing.md against the store limits.
const fs = require('fs');
const md = fs.readFileSync(__dirname + '/listing.md', 'utf8');
const field = (heading) => {
  const i = md.indexOf(heading);
  const m = md.slice(i).match(/```\n([\s\S]*?)\n```/);
  return m[1];
};
const checks = [
  ['**Name** (30)', 30], ['**Subtitle** (30)', 30], ['**Promotional text** (170)', 170],
  ['**Keywords** (100', 100], ['**Description** (4000)', 4000],
  ['**App name** (30)', 30], ['**Short description** (80)', 80],
];
let ok = true;
for (const [h, max] of checks) {
  const n = [...field(h)].length;
  console.log(`${n <= max ? 'ok  ' : 'OVER'} ${String(n).padStart(4)}/${max}  ${h}`);
  if (n > max) ok = false;
}
process.exit(ok ? 0 : 1);
