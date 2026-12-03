// Throwaway: Ways out checkboxes. Measures rows, edge gaps, truncation; screenshots lit and reduced motion.
import { chromium } from 'playwright';
const tag = process.argv[2] || 'after';
const shots = tag === 'after';
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal'] });
const sizes = [[1440, 900], [768, 1024], [390, 844], [375, 667]];
const measure = (p) => p.evaluate(() => {
  const s = document.getElementById('ways-out'); const st = s.querySelector('.ways__stage').getBoundingClientRect();
  const nav = document.querySelector('.nav__pill').getBoundingClientRect();
  const tasks = [...s.querySelectorAll('.ways__task')].filter((t) => { const r = t.getBoundingClientRect(); return r.height && r.bottom > st.top && r.top < st.bottom; });
  const t0 = tasks[0]; const before = t0 && getComputedStyle(t0, '::before');
  const texts = [...s.querySelectorAll('.ways__task-text')].filter((e) => e.getBoundingClientRect().height);
  return { secTop: Math.round(s.getBoundingClientRect().top), topGap: Math.round(st.top - nav.bottom), bottomGap: Math.round(innerHeight - st.bottom),
    rowH: [...new Set(tasks.map((t) => Math.round(t.getBoundingClientRect().height)))], box: before && before.content !== 'none' ? [before.width, before.height] : null,
    truncated: texts.filter((e) => e.scrollWidth > e.clientWidth + 0.5).length + '/' + texts.length };
});
const goto = async (p, w) => {
  await p.goto('http://127.0.0.1:5173/not-to-do/'); await p.waitForTimeout(1200);
  await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(3000);
  if (w < 768) { await p.click('.nav__menu-button'); await p.waitForTimeout(300); await p.click('.nav__panel a[href="#ways-out"]'); }
  else await p.click('.nav__links a[href="#ways-out"]');
  await p.waitForTimeout(4500);
};
for (const [w, h] of sizes) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage();
  await goto(p, w);
  console.log(tag, `${w}x${h}`, JSON.stringify(await measure(p)));
  if (shots) {
    await p.waitForSelector('#ways-out .ways__task.is-lit', { timeout: 15000 }); await p.waitForTimeout(700);
    await p.screenshot({ path: `design/screenshots/ways-check-${w}x${h}.png` });
  }
  await ctx.close();
  const rc = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' }); const r = await rc.newPage();
  await r.goto('http://127.0.0.1:5173/not-to-do/'); await r.waitForTimeout(1500);
  await r.evaluate(() => document.getElementById('ways-out').scrollIntoView({ behavior: 'instant' })); await r.waitForTimeout(1500);
  console.log(tag, `${w}x${h} reduced`, JSON.stringify(await measure(r)));
  if (shots) await r.screenshot({ path: `design/screenshots/ways-check-${w}x${h}-reduced.png` });
  await rc.close();
}
await b.close();
