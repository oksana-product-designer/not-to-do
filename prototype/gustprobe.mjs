// Throwaway: dump the Spline file's embedded script (the iframe) to find the click gust.
import { chromium } from 'playwright';
import { writeFileSync } from 'fs';
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal', '--enable-unsafe-webgpu'] });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('http://127.0.0.1:5173/not-to-do/'); await p.waitForTimeout(2000);
await p.evaluate(() => document.querySelector('.skip-intro')?.click());
await p.waitForFunction(() => window.__splineApp, null, { timeout: 30000 });
await p.waitForTimeout(1500);
const src = await p.evaluate(() => document.querySelector('#scene iframe').srcdoc);
writeFileSync(process.argv[2], src);
console.log(src.length);
await b.close();
