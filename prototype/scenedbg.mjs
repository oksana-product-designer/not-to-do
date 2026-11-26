import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal', '--enable-unsafe-webgpu'] });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto(process.argv[2]); await p.waitForTimeout(2000);
await p.evaluate(() => document.querySelector('.skip-intro')?.click()); await p.waitForTimeout(4500);
const info = async (label) => console.log(label, JSON.stringify(await p.evaluate(() => { const d = document.getElementById('full-day').getBoundingClientRect(); const w = document.getElementById('ways-out').getBoundingClientRect(); return { y: Math.round(scrollY), day: [Math.round(d.top), Math.round(d.bottom)], ways: [Math.round(w.top), Math.round(w.bottom)], stopped: window.__splineApp?.isStopped }; })));
const ways = await p.evaluate(() => Math.round(document.getElementById('ways-out').getBoundingClientRect().top + scrollY));
for (const y of [ways, ways - 900, ways - 1200, ways - 2000, ways - 1200]) { await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y); await p.waitForTimeout(500); await info('at ' + y); }
await b.close();
