// Throwaway: Final's text against the sky behind it (text hidden), with the 3D scene, three moments of cloud drift.
// Writes sky.json for skycontrast.py. Usage: node prototype/finalcontrast.mjs OUTDIR
import { chromium } from 'playwright';
import { writeFileSync } from 'fs';
const out = process.argv[2];
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal', '--enable-unsafe-webgpu'] });
const shots = [];
for (const [w, h] of [[1440, 900], [768, 1024], [390, 844]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.goto('http://127.0.0.1:5173/not-to-do/');
  if (w >= 768) await p.waitForFunction(() => document.getElementById('scene').classList.contains('is-loaded'), null, { timeout: 60000 });
  await p.waitForTimeout(1500); await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(3000);
  await p.evaluate(() => scrollTo({ top: document.getElementById('final').getBoundingClientRect().top + scrollY, behavior: 'instant' }));
  await p.waitForTimeout(3000);
  for (let k = 0; k < 3; k++) {
    const boxes = await p.evaluate(() => {
      const list = [];
      for (const cls of ['final__title', 'final__sub']) {
        const el = document.querySelector('.' + cls);
        const range = document.createRange(); range.selectNodeContents(el);
        for (const r of range.getClientRects()) list.push({ cls, color: getComputedStyle(el).color, box: [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)] });
      }
      document.querySelectorAll('.final__title, .final__sub').forEach((e) => { e.style.visibility = 'hidden'; });
      return list;
    });
    const png = `${out}/final-sky-${w}-${k}.png`;
    await p.screenshot({ path: png });
    await p.evaluate(() => document.querySelectorAll('.final__title, .final__sub').forEach((e) => { e.style.visibility = ''; }));
    shots.push({ w, name: 'drift' + k, png, boxes });
    await p.waitForTimeout(4000);
  }
  await p.close();
}
writeFileSync(`${out}/sky.json`, JSON.stringify(shots));
await b.close();
