// Throwaway: High score checks with motion and the 3D scene. Usage: node prototype/hschecks.mjs URL [width height]
import { chromium } from 'playwright';
const [URL, W = '1440', H = '900'] = process.argv.slice(2);
const w = +W, h = +H;
const OUT = 'design/screenshots';
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal', '--enable-unsafe-webgpu'] });
const ctx = await b.newContext({ viewport: { width: w, height: h } });
const p = await ctx.newPage();
const errors = []; p.on('pageerror', (e) => errors.push(String(e)));
await p.goto(URL);
if (w >= 768) await p.waitForFunction(() => document.getElementById('scene').classList.contains('is-loaded'), null, { timeout: 60000 }).catch(() => console.log('scene did not load'));
await p.waitForTimeout(2500);
await p.evaluate(() => document.querySelector('.skip-intro')?.click()); await p.waitForTimeout(4000);
const top = await p.evaluate(() => Math.round(document.getElementById('high-score').getBoundingClientRect().top + scrollY));
const ways = await p.evaluate(() => Math.round(document.getElementById('ways-out').getBoundingClientRect().top + scrollY));
const go = async (y, wait = 400) => { await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y); await p.waitForTimeout(wait); };
const st = () => p.evaluate(() => {
  const s = document.getElementById('high-score');
  const op = (sel) => Math.max(...[...s.querySelectorAll(sel)].map((e) => +getComputedStyle(e).opacity));
  return { cls: s.className.replace('hs ', ''), number: s.querySelector('.hs__number .hs__digits').textContent, stats: [...s.querySelectorAll('.hs__stat .hs__digits')].map((e) => e.textContent).join(' / '), maxOpacity: Math.max(op('.hs__label'), op('.hs__number'), op('.hs__sub'), op('.hs__stat')), waysStage: +(+getComputedStyle(document.querySelector('.ways__stage')).opacity).toFixed(2) };
});
console.log(`== ${w}x${h}  (ways ${ways}, high score ${top})`);
console.log('1. while rising: nothing visible');
for (const d of [700, 400, 120, 10]) { await go(top - Math.min(d, h - 1), 200); console.log('   top at', Math.min(d, h - 1), JSON.stringify(await st())); }
console.log('2. hand-over from Ways out (0 / 50 / 100%)');
for (const f of [0, 0.5, 1]) { await go(ways + Math.round(h * f), 1800); console.log(`   ${f * 100}%`, JSON.stringify(await st())); await p.screenshot({ path: `${OUT}/hs-${w}x${h}-handover-${f * 100}.png` }); }
console.log('3. arrival: counts');
await go(top - 300, 600); await go(top, 700); console.log('   +0.7s', JSON.stringify(await st())); await p.screenshot({ path: `${OUT}/hs-${w}x${h}-midcount.png` });
await p.waitForTimeout(2500); console.log('   +3.2s', JSON.stringify(await st())); await p.screenshot({ path: `${OUT}/hs-${w}x${h}-final.png` });
console.log('4. replay: up into Ways out, back down, and a quick up and down');
await go(top - Math.round(h * 0.6), 600); console.log('   up   ', JSON.stringify(await st()));
await go(top, 3200); console.log('   down ', JSON.stringify(await st()));
await go(top - 200, 120); await go(top, 120); await go(top - 200, 120); await go(top, 3500); console.log('   quick', JSON.stringify(await st()));
console.log('5. clearance: text above the hills');
const geo = await p.evaluate(() => { const g = document.querySelector('.hs__group').getBoundingClientRect(); return { groupBottom: Math.round(g.bottom) }; });
const shot = await p.screenshot();
const { PNG } = await import('pngjs').catch(() => ({ PNG: null }));
let hillsTop = null;
if (PNG) { const img = PNG.sync.read(shot); for (let y = 0; y < img.height && hillsTop === null; y++) { let green = 0; for (let x = 0; x < img.width; x += 4) { const i = (y * img.width + x) * 4; const r = img.data[i], g = img.data[i + 1], bl = img.data[i + 2]; if (g > r + 40 && g > bl + 40) green++; } if (green > img.width / 4 / 10) hillsTop = y; } }
console.log('   group bottom', geo.groupBottom, '| hills start at', hillsTop, '| badge zone from', h - 90);
console.log('6. header link');
await go(0, 300); await go(ways - h * 2, 800);
const link = w >= 768 ? p.locator('.nav__links .nav__link[href="#high-score"]').first() : null;
if (link && await link.count()) { await link.click(); await p.waitForTimeout(3500); console.log('   after click: section top', await p.evaluate(() => Math.round(document.getElementById('high-score').getBoundingClientRect().top)), '| link current:', await p.evaluate(() => document.querySelector('.nav__link[href="#high-score"]').getAttribute('aria-current')), JSON.stringify(await st())); await p.screenshot({ path: `${OUT}/hs-${w}x${h}-link.png` }); }
else console.log('   (phone: menu link not clicked here)');
console.log('7. frame rate during the camera move');
await go(ways, 2000);
await p.mouse.move(w / 2, h / 2);
const fps = p.evaluate(() => new Promise((res) => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else res(Math.round(n / 3)); }; requestAnimationFrame(f); }));
for (let i = 0; i < 30; i++) { await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), ways + Math.round((h * i) / 30)); await p.waitForTimeout(90); }
console.log('   normal:', await fps, 'fps');
const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await go(ways, 1500);
const fps4 = p.evaluate(() => new Promise((res) => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else res(Math.round(n / 3)); }; requestAnimationFrame(f); }));
for (let i = 0; i < 30; i++) { await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), ways + Math.round((h * i) / 30)); await p.waitForTimeout(90); }
console.log('   CPU 4x slower:', await fps4, 'fps');
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
console.log('8. accessibility tree'); await go(top, 3500);
console.log(await p.locator('#high-score').ariaSnapshot());
console.log('errors:', errors.length ? errors : 'none');
await b.close();
