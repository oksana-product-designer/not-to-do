// Throwaway: contrast of High score's muted text (label, captions) and sub against the background behind each,
// measured with the text hidden; and the phone menu link.
import { chromium } from 'playwright';
import fs from 'fs';
const URL = process.argv[2];
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal', '--enable-unsafe-webgpu'] });
for (const [w, h] of [[1440, 900], [768, 1024], [390, 844], [375, 667]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.goto(URL);
  if (w >= 768) await p.waitForFunction(() => document.getElementById('scene').classList.contains('is-loaded'), null, { timeout: 60000 }).catch(() => {});
  await p.waitForTimeout(2500);
  await p.evaluate(() => document.querySelector('.skip-intro')?.click()); await p.waitForTimeout(4000);
  await p.evaluate(() => scrollTo({ top: document.getElementById('high-score').getBoundingClientRect().top + scrollY, behavior: 'instant' }));
  await p.waitForTimeout(5000);
  const rects = await p.evaluate(() => [...document.querySelectorAll('#high-score .hs__label, #high-score .hs__stat-caption, #high-score .hs__sub')].map((e) => { const r = e.getBoundingClientRect(); return { cls: e.className, color: getComputedStyle(e).color, x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; }));
  await p.evaluate(() => { document.querySelector('#high-score .hs__group').style.visibility = 'hidden'; });
  await p.mouse.move(w / 2, 5); await p.waitForTimeout(400);
  fs.writeFileSync(`/tmp/claude-501/hsbg-${w}.png`, await p.screenshot());
  fs.writeFileSync(`/tmp/claude-501/hsrects-${w}.json`, JSON.stringify(rects));
  if (w < 768) {
    await p.evaluate(() => { document.querySelector('#high-score .hs__group').style.visibility = ''; scrollTo({ top: 0, behavior: 'instant' }); });
    await p.waitForTimeout(300);
    await p.evaluate(() => scrollTo({ top: document.getElementById('how-to-play').getBoundingClientRect().top + scrollY, behavior: 'instant' }));
    await p.waitForTimeout(1500);
    await p.click('.nav__menu-button'); await p.waitForTimeout(500);
    await p.click('#nav-panel .nav__link[href="#high-score"]'); await p.waitForTimeout(4000);
    console.log(w, 'phone menu link: section top', await p.evaluate(() => Math.round(document.getElementById('high-score').getBoundingClientRect().top)), '| current', await p.evaluate(() => [...document.querySelectorAll('.nav__link[href="#high-score"]')].map((l) => l.getAttribute('aria-current')).join(',')));
  }
  await p.close();
}
await b.close();
