// Throwaway: footer text against the hills (text hidden) and its clearance from the Spline badge, at several widths.
// Writes sky.json for skycontrast.py. Usage: node prototype/footercheck.mjs OUTDIR
import { chromium } from 'playwright';
import { writeFileSync } from 'fs';
const out = process.argv[2];
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal', '--enable-unsafe-webgpu'] });
const shots = [];
for (const [w, h, reduce] of [[1440, 900, true], [768, 1024, true]]) {
  const phone = w < 768;
  const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: reduce ? 'reduce' : 'no-preference', ...(phone ? { isMobile: true, hasTouch: true, deviceScaleFactor: 1 } : {}) });
  const p = await ctx.newPage();
  await p.goto('http://127.0.0.1:5173/not-to-do/');
  if (!phone && !reduce) await p.waitForFunction(() => document.getElementById('scene').classList.contains('is-loaded'), null, { timeout: 60000 });
  await p.waitForTimeout(1500); await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(3000);
  await p.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await p.waitForTimeout(3000);
  const info = await p.evaluate(() => {
    const boxes = [];
    for (const el of document.querySelectorAll('.footer p')) {
      const range = document.createRange(); range.selectNodeContents(el);
      for (const r of range.getClientRects()) boxes.push({ cls: 'footer', color: getComputedStyle(el).color, box: [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)] });
    }
    // the badge: any visible element in the scene layer other than the image, canvas and script frame
    const badge = [...document.querySelectorAll('#scene *')].filter((e) => !['IMG', 'CANVAS', 'IFRAME'].includes(e.tagName)).map((e) => e.getBoundingClientRect()).filter((r) => r.width > 40 && r.height > 20)[0];
    document.querySelectorAll('.footer p').forEach((e) => { e.style.color = 'transparent'; });
    return { boxes, badge: badge ? [Math.round(badge.left), Math.round(badge.top), Math.round(badge.right), Math.round(badge.bottom)] : null };
  });
  await p.addStyleTag({ content: '.footer { visibility: hidden !important; }' }); await p.waitForTimeout(300);
  const png = `${out}/footer-hills-${w}${reduce ? '-reduced' : ''}.png`;
  await p.screenshot({ path: png });
  const t = info.boxes, bd = info.badge;
  const overlap = bd ? t.some((r) => r.box[2] > bd[0] && r.box[0] < bd[2] && r.box[3] > bd[1] && r.box[1] < bd[3]) : false;
  console.log(`${w}x${h}${reduce ? ' reduced' : ''} text ${JSON.stringify(t.map((x) => x.box))} badge ${JSON.stringify(bd)} overlap ${overlap}`);
  shots.push({ w, name: reduce ? 'reduced' : `${h}`, png, boxes: t });
  await ctx.close();
}
writeFileSync(`${out}/sky.json`, JSON.stringify(shots));
await b.close();
