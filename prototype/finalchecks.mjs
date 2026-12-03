// Throwaway: High score to Final hand-over, Final entrance, replay, resting point, click. Usage: node prototype/finalchecks.mjs W H [url]
import { chromium } from 'playwright';
const [W, H] = [Number(process.argv[2] || 1440), Number(process.argv[3] || 900)];
const url = process.argv[4] || 'http://127.0.0.1:5173/not-to-do/';
const phone = W < 768;
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal', '--enable-unsafe-webgpu'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, ...(phone ? { isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : {}) });
const p = await ctx.newPage();
const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); });
await p.goto(url);
if (!phone) await p.waitForFunction(() => document.getElementById('scene').classList.contains('is-loaded'), null, { timeout: 60000 }).catch(() => console.log('scene did not load'));
await p.waitForTimeout(1500);
await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(3000);
const tag = `${W}x${H}`;
const hsStart = await p.evaluate(() => { const st = window.__ST; return null; });
// land on High score (its pin start = its top before pinning)
const pos = await p.evaluate(() => { const f = document.getElementById('final'); return { final: Math.round(f.getBoundingClientRect().top + scrollY) }; });
const go = async (y, ms = 1500) => { await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y); await p.waitForTimeout(ms); };
const state = () => p.evaluate(() => {
  const op = (s) => { const e = document.querySelector(s); return e ? +getComputedStyle(e).opacity : null; };
  const hs = document.getElementById('high-score');
  const r = (s) => { const b = document.querySelector(s).getBoundingClientRect(); return [Math.round(b.top), Math.round(b.bottom)]; };
  return { y: Math.round(scrollY), hsOpacity: +getComputedStyle(hs).opacity, hsCard: r('.hs__card'), final: r('#final'), finalIn: document.getElementById('final').classList.contains('is-final-in'),
    titleWord: op('.final__title .word-window > span'), sub: op('.final__sub'), button: op('.final__button'), note: op('.final__note'), hash: location.hash };
});
await go(pos.final - H, 3500); // High score in place
console.log('hs in place', JSON.stringify(await state()));
await p.screenshot({ path: `design/screenshots/hs-to-final-0-${tag}.png` });
await go(pos.final - H / 2, 2000);
console.log('half way', JSON.stringify(await state()));
await p.screenshot({ path: `design/screenshots/hs-to-final-50-${tag}.png` });
await go(pos.final - 40, 800);
console.log('almost', JSON.stringify(await state()));
await go(pos.final, 3500);
console.log('final in place', JSON.stringify(await state()));
await p.screenshot({ path: `design/screenshots/hs-to-final-100-${tag}.png` });
const gaps = await p.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(); return { headerToTitle: Math.round(r('.final__title').top - r('.nav__pill').bottom), groupBottom: Math.round(r('.final__group').bottom), vh: innerHeight }; });
console.log('gaps', JSON.stringify(gaps));
// replay: back up out of it, then down again
await go(pos.final - H, 1500);
console.log('back up', JSON.stringify(await state()));
await go(pos.final, 300);
console.log('replay 300ms', JSON.stringify(await state()));
await p.waitForTimeout(2500);
console.log('replay done', JSON.stringify(await state()));
// resting point: wheel down from just above Final, then a second wheel at once
if (!phone) {
  await go(pos.final - 300, 1500);
  for (let i = 0; i < 12; i++) { await p.mouse.wheel(0, 120); await p.waitForTimeout(16); }
  await p.waitForTimeout(400);
  const a = await state();
  for (let i = 0; i < 6; i++) { await p.mouse.wheel(0, 120); await p.waitForTimeout(16); }
  await p.waitForTimeout(400);
  const bb = await state();
  console.log('stop: after swipe y', a.y, 'final top', pos.final, 'after second swipe during hold y', bb.y);
  await p.waitForTimeout(3000);
  for (let i = 0; i < 12; i++) { await p.mouse.wheel(0, 120); await p.waitForTimeout(16); }
  await p.waitForTimeout(800);
  console.log('after the hold, swipe moves on to y', (await state()).y, 'doc end', await p.evaluate(() => document.documentElement.scrollHeight - innerHeight));
}
// click Start avoiding
await go(pos.final, 2500);
await p.click('.final__button');
await p.waitForTimeout(600);
console.log('after click hash', await p.evaluate(() => location.hash));
console.log('errors', errs.filter((e) => !/WebGL|GPU|Spline|three/i.test(e)).slice(0, 5));
await b.close();
