// Throwaway: how long each resting point holds after a swipe arrives (scrolling switched off), and when the
// section's entrance finished. The hero's rule: the hold ends --duration-landing-min-hero after the entrance.
import { chromium } from 'playwright';
const [URL, W = '1050', H = '987'] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal'] });
const p = await b.newPage({ viewport: { width: +W, height: +H } });
p.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
await p.goto(URL); await p.waitForTimeout(2500);
await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(4000);
await p.mouse.move(500, 450);
await p.evaluate(() => { const root = document.documentElement; window.__h = []; let held = false; const t0 = performance.now();
  new MutationObserver(() => { const h = root.classList.contains('is-landing-held'); if (h !== held) { held = h; window.__h.push([h ? 'on' : 'off', Math.round(performance.now() - t0), Math.round(scrollY)]); } }).observe(root, { attributes: true, attributeFilter: ['class'] }); });
const swipe = async () => { for (let i = 0; i < 18; i++) { await p.mouse.wheel(0, Math.round(220 * Math.pow(0.86, i))); await p.waitForTimeout(16); } };
for (let n = 0; n < 16; n++) { await swipe(); await p.waitForTimeout(3600); }
const h = await p.evaluate(() => window.__h);
const names = await p.evaluate(() => { const top = (id) => Math.round(document.getElementById(id).getBoundingClientRect().top + scrollY); return { htp: top('how-to-play'), final: top('final'), end: document.documentElement.scrollHeight - innerHeight }; });
for (let i = 0; i < h.length - 1; i += 2) if (h[i][0] === 'on') console.log(`${W}x${H} held at y=${h[i][2]} for ${h[i + 1][1] - h[i][1]} ms`);
console.log(JSON.stringify(names), "last y", await p.evaluate(() => Math.round(scrollY)));
await b.close();
