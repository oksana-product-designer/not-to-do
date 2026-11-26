// Throwaway: Ways out screenshots and edge gaps. Usage: node prototype/waysshot.mjs URL [reduce|motion] [tag]
import { chromium } from 'playwright';
const [URL, mode = 'reduce', tag = 'static'] = process.argv.slice(2);
const b = await chromium.launch();
for (const [w, h] of (process.argv[5] ? JSON.parse(process.argv[5]) : [[1440, 900], [768, 1024], [390, 844], [375, 667]])) {
  const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: mode === 'reduce' ? 'reduce' : 'no-preference' });
  await p.goto(URL); await p.waitForTimeout(1500);
  if (mode !== 'reduce') { await p.evaluate(() => document.querySelector('.skip-intro')?.click()); await p.waitForTimeout(4000); }
  await p.evaluate(() => { const s = document.getElementById('ways-out'); window.scrollTo({ top: s.getBoundingClientRect().top + scrollY, behavior: 'instant' }); });
  await p.waitForTimeout(mode === 'reduce' ? 600 : 3500);
  const m = await p.evaluate(() => {
    const nav = document.querySelector('.nav__inner, .nav'); const nb = nav.getBoundingClientRect().bottom;
    const st = document.querySelector('.ways__stage').getBoundingClientRect();
    const vis = [...document.querySelectorAll('.ways__rows:first-child .ways__task')].filter((e) => { const r = e.getBoundingClientRect(); return r.height > 2; });
    const last = vis.length ? vis[vis.length - 1] : null;
    const lastRow = document.querySelectorAll('.ways__rows:first-child .ways__row')[vis.length - 1];
    const bottom = lastRow ? lastRow.getBoundingClientRect().bottom : 0;
    return { navBottom: Math.round(nb), stageTop: Math.round(st.top), topGap: Math.round(st.top - nb), stageBottomGap: Math.round(innerHeight - st.bottom), lastPillsGap: Math.round(innerHeight - bottom), rowsShown: vis.length, docOverflow: document.documentElement.scrollWidth > innerWidth };
  });
  console.log(w + 'x' + h, JSON.stringify(m));
  await p.screenshot({ path: `design/screenshots/ways-${w}x${h}-${tag}.png` });
  await p.close();
}
await b.close();
