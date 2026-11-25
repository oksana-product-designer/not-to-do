// Throwaway: Full day pause savings, show-through, accessibility tree.
import { chromium } from 'playwright';
const URL = process.argv[2];
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal'] });
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage();
await p.goto(URL);
await p.waitForFunction(() => document.getElementById('scene').classList.contains('is-loaded'), null, { timeout: 60000 });
await p.waitForTimeout(2500);
await p.evaluate(() => document.querySelector('.skip-intro').click()); await p.waitForTimeout(4000);
const top = await p.evaluate(() => document.getElementById('full-day').getBoundingClientRect().top + scrollY);
await p.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), top); await p.waitForTimeout(3000);
const cdp = await ctx.newCDPSession(p); await cdp.send('Performance.enable');
const sample = async (label) => {
  const m0 = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
  const frames = await p.evaluate(() => new Promise((res) => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else res(n); }; requestAnimationFrame(f); }));
  const m1 = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
  console.log(label, '| scene stopped:', await p.evaluate(() => window.__splineApp.isStopped), '| main-thread task time over 3 s:', ((m1.TaskDuration - m0.TaskDuration) * 1000).toFixed(0) + 'ms', '| script:', ((m1.ScriptDuration - m0.ScriptDuration) * 1000).toFixed(0) + 'ms', '| frames', frames);
};
await sample('paused (white section fills the screen)');
await p.evaluate(() => window.__splineApp.play()); await p.waitForTimeout(500);
await sample('forced running, same spot          ');
await p.evaluate(() => window.__splineApp.stop());
// show-through during a fast scroll across the top edge
const shots = [];
for (let i = 0; i < 8; i++) { await p.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), top - 900 + i * 130); await p.waitForTimeout(40); shots.push(await p.screenshot()); }
const { default: fs } = await import('fs');
shots.forEach((s, i) => fs.writeFileSync(`/tmp/claude-501/edge-${i}.png`, s));
console.log('edge frames saved');
await p.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), top); await p.waitForTimeout(800);
console.log('a11y:\n' + await p.locator('#full-day').ariaSnapshot());
await b.close();
