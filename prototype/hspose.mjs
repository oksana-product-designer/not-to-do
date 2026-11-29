// Throwaway: try camera poses for High score with the 3D scene. Usage: node prototype/hspose.mjs URL '[{"rotX":..,"y":..,"z":..},...]'
import { chromium } from 'playwright';
const [URL, poses] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal', '--enable-unsafe-webgpu'] });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto(URL);
await p.waitForFunction(() => document.getElementById('scene').classList.contains('is-loaded'), null, { timeout: 60000 }).catch(() => console.log('scene did not load'));
await p.waitForTimeout(2500);
await p.evaluate(() => document.querySelector('.skip-intro')?.click()); await p.waitForTimeout(4000);
await p.evaluate(() => scrollTo({ top: document.getElementById('high-score').getBoundingClientRect().top + scrollY, behavior: 'instant' }));
await p.waitForTimeout(5000);
await p.screenshot({ path: 'design/screenshots/hs-pose-current.png' });
const list = JSON.parse(poses || '[]');
for (let i = 0; i < list.length; i++) {
  await p.evaluate(async (pose) => { const m = await import('/not-to-do/src/scene.js'); m.setCameraPose(pose); }, list[i]);
  await p.waitForTimeout(800);
  await p.screenshot({ path: `design/screenshots/hs-pose-${i}.png`, scale: 'css' });
}
await b.close();
