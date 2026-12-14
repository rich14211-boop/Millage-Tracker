const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1024,height:1024}});
for (const f of fs.readdirSync('.').filter(f=>f.endsWith('.svg') && f!=='icon.svg.bak')) {
  await p.setContent(`<html><body style="margin:0;background:transparent">${fs.readFileSync(f,'utf8')}</body></html>`);
  await p.locator('svg').screenshot({path:f.replace('.svg','.png'), omitBackground:true});
}
await b.close();})();
