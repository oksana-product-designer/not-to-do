// Throwaway: close-up of the Ways out bubble on the 3D sky (crop around it), for tuning its look.
import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal', '--enable-unsafe-webgpu'] });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto(process.argv[2]);
await p.waitForFunction(() => document.getElementById('scene').classList.contains('is-loaded'), null, { timeout: 60000 }).catch(() => {});
await p.waitForTimeout(2500);
await p.evaluate(() => document.querySelector('.skip-intro')?.click()); await p.waitForTimeout(4500);
await p.evaluate(() => scrollTo({ top: document.getElementById('ways-out').getBoundingClientRect().top + scrollY, behavior: 'instant' }));
await p.waitForTimeout(4500);
await p.evaluate(() => document.querySelector('.ways__pause').click()); await p.waitForTimeout(300);
const r = await p.evaluate(() => { const r = document.querySelector('.ways__bubble').getBoundingClientRect(); return { x: Math.max(0, r.left - 60), y: Math.max(0, r.top), width: Math.min(innerWidth, r.width + 120), height: Math.min(innerHeight - Math.max(0, r.top), r.height) }; });
await p.screenshot({ path: process.argv[3], clip: r });
await b.close();
