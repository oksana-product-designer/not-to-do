// Throwaway: Ways out checks with motion. Usage: node prototype/wayschecks.mjs URL
import { chromium } from 'playwright';
import fs from 'fs';
const URL = process.argv[2];
const OUT = 'design/screenshots';
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal', '--enable-unsafe-webgpu'] });
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
const p = await ctx.newPage();
const errors = []; p.on('pageerror', (e) => errors.push(String(e)));
await p.goto(URL); await p.waitForTimeout(2000);
await p.evaluate(() => document.querySelector('.skip-intro')?.click()); await p.waitForTimeout(4000);
const top = await p.evaluate(() => document.getElementById('ways-out').getBoundingClientRect().top + scrollY);
const go = async (y, wait = 300) => { await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y); await p.waitForTimeout(wait); };
const state = () => p.evaluate(() => {
  const s = document.getElementById('ways-out');
  const op = (sel) => [...s.querySelectorAll(sel)].slice(0, 12).map((e) => +getComputedStyle(e).opacity);
  return { cls: s.className.replace('ways ', ''), number: s.querySelector('.ways__number').textContent, maxOpacityCenter: Math.max(...op('.ways__number, .ways__line, .ways__more, .ways__pause, .ways__bubble')), maxOpacityRows: Math.max(...op('.ways__task, .ways__row')), sceneStopped: window.__splineApp ? window.__splineApp.isStopped : 'no scene' };
});

console.log('\n1. While rising (section top below 2px): nothing visible');
for (const d of [700, 400, 120, 10]) { await go(top - d, 150); console.log('  top at', d + 'px', JSON.stringify(await state())); }
await go(top - 400, 100); await p.screenshot({ path: `${OUT}/ways-1440x900-rising.png` });

console.log('\n2. Arrival: count ticks and lands on the total');
await go(top, 250); console.log('  +250ms', JSON.stringify(await state()));
await p.waitForTimeout(2500); console.log('  +2.75s', JSON.stringify(await state()));
await p.screenshot({ path: `${OUT}/ways-1440x900-arrived.png` });

console.log('\n3. Replay: up into Full day, then back down');
await go(top - 500, 400); console.log('  up    ', JSON.stringify(await state()));
await go(top, 300); console.log('  down +300ms', JSON.stringify(await state()));
await p.waitForTimeout(2500); console.log('  down +2.8s ', JSON.stringify(await state()));

console.log('\n4. Highlight: a pair lights up, then fades back');
let litSeen = null;
for (let i = 0; i < 40 && !litSeen; i++) {
  await p.waitForTimeout(200);
  litSeen = await p.evaluate(() => { const t = document.querySelector('#ways-out .ways__task.is-lit'); const pill = document.querySelector('#ways-out .ways__pill.is-lit'); return t && pill ? { task: t.textContent.trim(), pill: pill.textContent.trim(), pillBg: getComputedStyle(pill).backgroundColor } : null; });
}
console.log('  lit:', JSON.stringify(litSeen));
await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/ways-1440x900-lit.png` });
await p.waitForTimeout(2200);
console.log('  after hold, still lit:', await p.evaluate(() => document.querySelectorAll('#ways-out .is-lit').length));

const positions = () => p.evaluate(() => [document.querySelector('#ways-out .ways__drift'), document.querySelector('#ways-out .ways__track')].map((e) => getComputedStyle(e).transform));
console.log('\n5. Hover holds the pair and the drift');
const box = await p.evaluate(() => { const w = document.querySelector('#ways-out .ways__window').getBoundingClientRect(); const t = [...document.querySelectorAll('#ways-out .ways__task')].find((t) => { const r = t.getBoundingClientRect(); return r.top > w.top + 100 && r.bottom < w.bottom - 100; }); const r = t.getBoundingClientRect(); return { x: r.left + 40, y: r.top + r.height / 2, text: t.textContent.trim() }; });
await p.mouse.move(box.x, box.y); await p.waitForTimeout(300);
const h1 = await positions(); await p.waitForTimeout(1500); const h2 = await positions();
console.log('  hovered', box.text, '| held:', await p.evaluate(() => document.getElementById('ways-out').classList.contains('is-ways-held')), '| lit:', await p.evaluate(() => [...document.querySelectorAll('#ways-out .is-lit')].map((e) => e.textContent.trim())), '| still for 1.5s:', JSON.stringify(h1) === JSON.stringify(h2));
await p.mouse.move(5, 5); await p.waitForTimeout(300);
console.log('  left: held', await p.evaluate(() => document.getElementById('ways-out').classList.contains('is-ways-held')), '| lit', await p.evaluate(() => document.querySelectorAll('#ways-out .is-lit').length));

console.log('\n6. Pause motion button, reached by keyboard');
await p.evaluate(() => document.querySelector('.nav__cta').focus());
let tabs = 0; for (; tabs < 40; tabs++) { await p.keyboard.press('Tab'); if (await p.evaluate(() => document.activeElement?.classList.contains('ways__pause'))) break; }
console.log('  Tab presses from the header button:', tabs + 1, '| focus visible:', await p.evaluate(() => document.activeElement.matches(':focus-visible')));
await p.screenshot({ path: `${OUT}/ways-1440x900-pause-focus.png` });
await p.keyboard.press('Enter'); await p.waitForTimeout(200);
const p1 = await positions(); await p.waitForTimeout(2000); const p2 = await positions();
console.log('  paused label:', await p.evaluate(() => document.querySelector('.ways__pause-label').textContent), '| still for 2s:', JSON.stringify(p1) === JSON.stringify(p2), '| play state:', await p.evaluate(() => getComputedStyle(document.querySelector('#ways-out .ways__drift')).animationPlayState));

console.log('\n7. Loop seam: last frame vs first frame of every loop');
const seam = async (name) => {
  const clip = await p.evaluate(() => { const r = document.querySelector('#ways-out .ways__stage').getBoundingClientRect(); return { x: 0, y: r.top, width: innerWidth, height: r.height }; });
  await p.evaluate(() => document.getAnimations().filter((a) => a.animationName?.startsWith('ways-drift')).forEach((a) => { a.pause(); a.currentTime = a.effect.getTiming().duration - 0.5; }));
  await p.waitForTimeout(150); const end = await p.screenshot({ clip });
  await p.evaluate(() => document.getAnimations().filter((a) => a.animationName?.startsWith('ways-drift')).forEach((a) => { a.currentTime = 0; }));
  await p.waitForTimeout(150); const start = await p.screenshot({ clip });
  fs.writeFileSync(`/tmp/claude-501/seam-${name}-end.png`, end); fs.writeFileSync(`/tmp/claude-501/seam-${name}-start.png`, start);
  const n = await p.evaluate(() => document.getAnimations().filter((a) => a.animationName?.startsWith('ways-drift')).length);
  console.log(`  ${name}: ${n} loops set to their last and first frames, saved for comparison`);
};
await go(top, 3500);
console.log('  scroll after Tab focus:', await p.evaluate((t) => Math.round(scrollY - t), top));
await seam('1440');

console.log('\n8. Off screen: loops pause, scene state');
await p.evaluate(() => document.querySelector('.ways__pause').click()); await p.waitForTimeout(200); // play again
await go(top - 2000, 500);
console.log('  in Full day:', JSON.stringify(await state()), '| drift', await p.evaluate(() => getComputedStyle(document.querySelector('#ways-out .ways__drift')).animationPlayState));
await go(top - 450, 400); console.log('  between Full day and Ways out:', JSON.stringify((await state()).sceneStopped));
await go(top, 400); console.log('  in Ways out:', JSON.stringify((await state()).sceneStopped));
const dayTop = await p.evaluate(() => document.getElementById('full-day').getBoundingClientRect().top + scrollY);
await go(dayTop - 300, 400); console.log('  above Full day (scene can show):', JSON.stringify((await state()).sceneStopped));

console.log('\n9. Frame rate in Ways out over 3 s');
await go(top, 2500);
const cdp = await ctx.newCDPSession(p);
const fps = () => p.evaluate(() => new Promise((res) => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else res(Math.round(n / 3)); }; requestAnimationFrame(f); }));
console.log('  normal:', await fps(), 'fps');
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); console.log('  CPU 4x slower:', await fps(), 'fps');
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });

console.log('\n10. Accessibility tree');
console.log(await p.locator('#ways-out').ariaSnapshot());
console.log('\nerrors:', errors.length ? errors : 'none');
await b.close();
