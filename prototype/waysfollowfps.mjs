// Throwaway: frame rate in Ways out while the cursor circles around (the bubble follows), with the 3D scene.
import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal', '--enable-unsafe-webgpu'] });
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage();
await p.goto(process.argv[2]);
await p.waitForFunction(() => document.getElementById('scene').classList.contains('is-loaded'), null, { timeout: 60000 }).catch(() => {});
await p.waitForTimeout(2500);
await p.evaluate(() => document.querySelector('.skip-intro')?.click()); await p.waitForTimeout(4500);
await p.evaluate(() => scrollTo({ top: document.getElementById('ways-out').getBoundingClientRect().top + scrollY, behavior: 'instant' }));
await p.waitForTimeout(4000);
const cdp = await ctx.newCDPSession(p);
for (const rate of [1, 4]) {
  await cdp.send('Emulation.setCPUThrottlingRate', { rate });
  const fps = p.evaluate(() => new Promise((res) => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else res(Math.round(n / 3)); }; requestAnimationFrame(f); }));
  for (let i = 0; i < 60; i++) { const a = i / 10; await p.mouse.move(720 + Math.cos(a) * 500, 450 + Math.sin(a) * 300); await p.waitForTimeout(45); }
  console.log(`cursor circling, CPU ${rate}x: ${await fps} fps`);
}
await b.close();
