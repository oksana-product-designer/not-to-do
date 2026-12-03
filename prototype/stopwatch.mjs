// Throwaway: the live card's stopwatch. Click and keyboard, states, labels, screenshots.
import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal'] });
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.goto('http://127.0.0.1:5173/not-to-do/'); await p.waitForTimeout(1200);
  await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(3000);
  if (w < 768) { await p.click('.nav__menu-button'); await p.waitForTimeout(300); await p.click('.nav__panel a[href="#how-to-play"]'); }
  else await p.click('.nav__links a[href="#how-to-play"]');
  await p.waitForTimeout(4500);
  const sel = '.htp-card--live .htp-card__stopwatch';
  const st = () => p.evaluate((sel) => { const e = document.querySelector(sel), r = e.getBoundingClientRect(), c = getComputedStyle(e);
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return { text: e.textContent.trim(), label: e.getAttribute('aria-label'), cls: e.className.replace('htp-card__button htp-card__stopwatch', '').trim(), bg: c.backgroundColor, color: c.color, w: Math.round(r.width), h: Math.round(r.height), clickable: e.contains(hit) }; }, sel);
  console.log(w, 'idle', JSON.stringify(await st()));
  const box = async () => { const r = await p.evaluate((sel) => { const x = document.querySelector('.htp-card--live').getBoundingClientRect(); return { x: x.left - 16, y: x.top - 16, width: x.width + 32, height: x.height + 32 }; }, sel); return r; };
  await p.screenshot({ path: `design/screenshots/stopwatch-idle-${w}x${h}.png`, clip: await box() });
  await p.click(sel); await p.waitForTimeout(3300);
  console.log(w, 'running 3.3s', JSON.stringify(await st()));
  await p.mouse.move(0, 0); await p.waitForTimeout(200);
  await p.screenshot({ path: `design/screenshots/stopwatch-running-${w}x${h}.png`, clip: await box() });
  await p.click(sel); const a = (await st()).text; await p.waitForTimeout(2000); const b2 = await st();
  console.log(w, 'stopped, 2s later', a, '->', JSON.stringify(b2));
  await p.mouse.move(0, 0); await p.waitForTimeout(200);
  await p.screenshot({ path: `design/screenshots/stopwatch-stopped-${w}x${h}.png`, clip: await box() });
  // keyboard: focus it, Space to resume, Enter to stop
  await p.focus(sel); await p.keyboard.press('Space'); await p.waitForTimeout(1200);
  console.log(w, 'Space resumes', JSON.stringify(await st()));
  await p.screenshot({ path: `design/screenshots/stopwatch-focus-${w}x${h}.png`, clip: await box() });
  await p.keyboard.press('Enter'); await p.waitForTimeout(300);
  console.log(w, 'Enter stops', JSON.stringify(await st()));
  // accessibility tree of the card
  const snap = await p.locator('.htp-card--live').ariaSnapshot();
  console.log(w, 'a11y:', snap.replace(/\n/g, ' | '));
  // level 3 of the scroll: used stopwatch is not shown pressed
  await p.evaluate(() => { const s = document.getElementById('how-to-play'); const top = s.getBoundingClientRect().top + scrollY; scrollTo({ top: top + (s.offsetHeight - innerHeight) * 0.85, behavior: 'instant' }); }); await p.waitForTimeout(1500);
  console.log(w, 'level 3', JSON.stringify(await p.evaluate((sel) => ({ pressedCard: document.querySelector('.htp-card--live').classList.contains('is-pressed'), shadow: getComputedStyle(document.querySelector(sel)).boxShadow }), sel)));
  console.log(w, 'errors', errors);
  await p.close();
}
await b.close();
