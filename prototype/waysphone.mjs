// Throwaway: Ways out on phones with motion: no vertical drift, rows drift sideways, highlight, seam.
import { chromium } from 'playwright';
const URL = process.argv[2];
const b = await chromium.launch();
for (const [w, h] of [[390, 844], [375, 667]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
  await p.goto(URL); await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelector('.skip-intro')?.click()); await p.waitForTimeout(4000);
  await p.evaluate(() => { const s = document.getElementById('ways-out'); scrollTo({ top: s.getBoundingClientRect().top + scrollY, behavior: 'instant' }); });
  await p.waitForTimeout(3500);
  const info = await p.evaluate(() => {
    const s = document.getElementById('ways-out');
    const anims = document.getAnimations().filter((a) => a.animationName?.startsWith('ways-drift'));
    return { cls: s.className.replace('ways ', ''), number: s.querySelector('.ways__number').textContent, drift: getComputedStyle(s.querySelector('.ways__drift')).animationName, rowLoops: anims.filter((a) => a.animationName === 'ways-drift-x').length, vertLoops: anims.filter((a) => a.animationName === 'ways-drift-y').length, blocks: s.querySelectorAll('.ways__rows').length, pageOverflowX: document.documentElement.scrollWidth > innerWidth };
  });
  let lit = null; for (let i = 0; i < 30 && !lit; i++) { await p.waitForTimeout(200); lit = await p.evaluate(() => { const t = document.querySelector('#ways-out .ways__task.is-lit'); const pl = document.querySelector('#ways-out .ways__pill.is-lit'); if (!t || !pl) return null; const r = pl.getBoundingClientRect(); return { task: t.textContent.trim(), pill: pl.textContent.trim(), pillOnScreen: r.left >= 0 && r.right <= innerWidth }; }); }
  await p.waitForTimeout(300);
  await p.screenshot({ path: `design/screenshots/ways-${w}x${h}-lit.png` });
  const clip = await p.evaluate(() => { const r = document.querySelector('#ways-out .ways__window').getBoundingClientRect(); return { x: 0, y: r.top, width: innerWidth, height: r.height }; });
  await p.evaluate(() => document.querySelector('.ways__pause').click()); await p.waitForTimeout(200);
  await p.evaluate(() => document.getAnimations().filter((a) => a.animationName?.startsWith('ways-drift')).forEach((a) => { a.currentTime = a.effect.getTiming().duration - 0.5; }));
  await p.waitForTimeout(100); const end = await p.screenshot({ clip });
  await p.evaluate(() => document.getAnimations().filter((a) => a.animationName?.startsWith('ways-drift')).forEach((a) => { a.currentTime = 0; }));
  await p.waitForTimeout(100); const start = await p.screenshot({ clip });
  const { default: fs } = await import('fs'); fs.writeFileSync(`/tmp/claude-501/seam-${w}-end.png`, end); fs.writeFileSync(`/tmp/claude-501/seam-${w}-start.png`, start);
  console.log(w + 'x' + h, JSON.stringify(info), '| lit', JSON.stringify(lit));
  await p.close();
}
await b.close();
