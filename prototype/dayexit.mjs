// Throwaway: Full day to Ways out. Full day pinned while Ways out rises under it; its content fades and drifts up;
// Ways out appears at the top. Samples along the way, back up again, and the swipe stops.
import { chromium } from 'playwright';
const [URL, W = '1131', H = '987'] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: +W, height: +H } });
p.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
await p.goto(URL); await p.waitForTimeout(1500);
await p.evaluate(() => document.querySelector('.skip-intro')?.click()); await p.waitForTimeout(4500);
const day = await p.evaluate(() => Math.round(document.getElementById('full-day').getBoundingClientRect().top + scrollY));
const go = async (y, wait = 400) => { await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y); await p.waitForTimeout(wait); };
const s = () => p.evaluate(() => { const d = document.getElementById('full-day'); const w = document.getElementById('ways-out'); const i = d.querySelector('.day__inner'); return { dayTop: Math.round(d.getBoundingClientRect().top), dayOpacity: +(+getComputedStyle(i).opacity).toFixed(2), dayShift: i.style.translate || '0', waysTop: Math.round(w.getBoundingClientRect().top), waysIn: w.classList.contains('is-ways-in'), waysShown: +getComputedStyle(w.querySelector('.ways__number')).opacity, onTop: (() => { const r = w.querySelector('.ways__number').getBoundingClientRect(); const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return el ? (el.closest('section')?.id || el.className) : null; })() }; });
await go(day, 2500); console.log('on Full day     ', JSON.stringify(await s()));
for (const f of [0.25, 0.5, 0.75, 0.95]) { await go(day + Math.round(+H * f)); console.log(`${String(f * 100).padStart(3)}% of a screen on`, JSON.stringify(await s())); await p.screenshot({ path: `design/screenshots/dayexit-${W}x${H}-${f * 100}.png` }); }
await go(day + +H, 2500); console.log('at Ways out     ', JSON.stringify(await s()));
await go(day + Math.round(+H * 0.5)); console.log('back to 50%     ', JSON.stringify(await s()));
await go(day, 800); console.log('back on Full day', JSON.stringify(await s()));
await b.close();
