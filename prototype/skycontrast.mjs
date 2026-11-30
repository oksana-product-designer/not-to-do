// Throwaway: contrast of the muted text on the sky (How to play inactive steps, Ways out tasks, High score label and captions).
// Hides the text (keeps its box), screenshots what is behind it, then contrast.py-style sampling inside each box.
// Usage: node prototype/skycontrast.mjs URL OUTDIR ; then python3 -I prototype/skycontrast.py OUTDIR
import { chromium } from 'playwright';
import fs from 'fs';
const [URL, OUT] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal'] });
const result = [];
for (const [w, h, phone] of [[1440, 900, false], [390, 844, true]]) {
  const p = await (await b.newContext({ viewport: { width: w, height: h }, ...(phone ? { isMobile: true, hasTouch: true } : {}) })).newPage();
  await p.goto(URL + '#hero');
  if (!phone) await p.waitForFunction(() => document.getElementById('scene').classList.contains('is-loaded'), null, { timeout: 60000 }).catch(() => {});
  await p.waitForTimeout(8500);
  for (const [name, id, sel, wait, extra] of [
    ['htp', 'how-to-play', '.htp__level:not(.is-active) .htp__level-title', 3500, 0],
    ['htp-step2', 'how-to-play', '.htp__level:not(.is-active) .htp__level-title', 3500, 1.5],
    ['ways', 'ways-out', '.ways__task-text, .ways__more', 4500, 0],
    ['hs', 'high-score', '.hs__label, .hs__stat-caption', 5000, 0],
  ]) {
    await p.evaluate(([sid, k, vh]) => { const s = document.getElementById(sid); scrollTo({ top: s.getBoundingClientRect().top + scrollY + k * vh, behavior: 'instant' }); }, [id, extra, h]);
    await p.waitForTimeout(wait);
    if (name === 'ways') await p.evaluate(() => document.querySelector('.ways__pause')?.click());
    await p.waitForTimeout(300);
    const boxes = await p.evaluate(([s, vh]) => [...document.querySelectorAll(s)].map((e) => {
      const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); const color = cs.color; let o = 1; for (let a = e; a; a = a.parentElement) o *= +getComputedStyle(a).opacity;
      if (r.width < 1 || r.top < vh * 0.12 || r.bottom > vh * 0.85 || cs.visibility === 'hidden' || o < 0.99) return null; // fully shown rows only (the stage fades its top and bottom)
      e.style.setProperty('color', 'transparent', 'important');
      return { cls: e.className.split(' ')[0], color, box: [r.left, r.top, r.right, r.bottom].map(Math.round) };
    }).filter(Boolean), [sel, h]);
    await p.mouse.move(w / 2, 2); await p.waitForTimeout(300);
    const png = `${OUT}/sky-${name}-${w}.png`;
    await p.screenshot({ path: png });
    await p.evaluate((s) => document.querySelectorAll(s).forEach((e) => e.style.removeProperty('color')), sel);
    result.push({ name, w, png, boxes });
  }
  await p.close();
}
fs.writeFileSync(`${OUT}/sky.json`, JSON.stringify(result));
await b.close();
