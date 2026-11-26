// Throwaway: find what draws faint marks where the band's sides meet the stage fades.
import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto(process.argv[2]); await p.waitForTimeout(1500);
await p.evaluate(() => document.querySelector('.skip-intro')?.click()); await p.waitForTimeout(4000);
await p.evaluate(() => { const s = document.getElementById('ways-out'); scrollTo({ top: s.getBoundingClientRect().top + scrollY, behavior: 'instant' }); });
await p.waitForTimeout(4000);
await p.evaluate(() => document.querySelector('.ways__pause').click()); await p.waitForTimeout(300);
const dir = process.argv[3];
const shot = async (name) => p.screenshot({ path: `${dir}/g-${name}.png`, clip: { x: 420, y: 170, width: 620, height: 80 } });
const style = async (css) => p.evaluate((css) => { let s = document.getElementById('dbg'); if (!s) { s = document.createElement('style'); s.id = 'dbg'; document.head.append(s); } s.textContent = css; }, css);
await shot('base');
await style('.ways__center::before,.ways__center::after{display:none!important}'); await shot('nowings');
await style('.ways__window::before,.ways__window::after{display:none!important}'); await shot('nofades');
await style('.ways__drift{visibility:hidden}'); await shot('nodrift');
await style('.ways__center{visibility:hidden}'); await shot('nocenter');
await b.close();
