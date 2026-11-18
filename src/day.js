// Screen 4 · Full day. day.css holds the layout; this file does three things:
// 1. While the plain white section covers the whole screen, the 3D scene behind it stops rendering
//    (scene.js pauseScene / resumeScene), and runs again as soon as any of it could show.
// 2. Entrance (JS + motion welcome): when the moments come into view, the columns appear left to right
//    (day.css), once.
// 3. As each column appears, its time ticks up like a clock from the previous column's time; the first one
//    starts at 09:00 and does not tick. Once. The <time> datetime always holds the real time.
// Reduced motion and no JS: everything final, no ticking (the scene is not loaded then anyway).
import { tokenMs } from './tokens.js';
import { pauseScene, resumeScene } from './scene.js';

const toMinutes = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const toClock = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const easeOut = (t) => 1 - Math.pow(1 - t, 3); // fast start, the last minutes slow down

export function initDay() {
  const section = document.getElementById('full-day');
  if (!section) return;

  // 1. Pause the scene while the section fills the screen (checked once per frame on scroll).
  let covered = null;
  let frame = 0;
  const check = () => {
    frame = 0;
    const r = section.getBoundingClientRect();
    const isCovered = r.top <= 1 && r.bottom >= window.innerHeight - 1; // 1px tolerance for fractional positions
    if (isCovered === covered) return;
    covered = isCovered;
    if (isCovered) pauseScene(); else resumeScene();
  };
  window.addEventListener('scroll', () => { if (!frame) frame = requestAnimationFrame(check); }, { passive: true });
  window.addEventListener('resize', check);
  check();

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // 2 and 3. Entrance and ticking.
  const list = section.querySelector('.day__moments');
  const times = Array.from(section.querySelectorAll('.day__time'));
  if (!list || !times.length) return;
  const finals = times.map((t) => t.getAttribute('datetime'));
  times.forEach((t, i) => { if (i > 0) t.textContent = finals[i - 1]; }); // each starts at the previous time
  section.classList.add('is-day-ready');

  const tick = (el, from, to, ms) => {
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / ms);
      el.textContent = toClock(Math.round(from + (to - from) * easeOut(t)));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    setTimeout(() => { el.textContent = toClock(to); }, ms + 50); // lands on the exact time even if frames were skipped
  };

  const play = () => {
    section.classList.add('is-day-in');
    const stagger = tokenMs('--stagger-day', 150);
    const ms = tokenMs('--duration-day-tick', 1200);
    times.forEach((el, i) => {
      if (i === 0) return; // 09:00 does not tick
      setTimeout(() => tick(el, toMinutes(finals[i - 1]), toMinutes(finals[i]), ms), i * stagger);
    });
  };

  const seen = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    seen.disconnect();
    play();
  }, { rootMargin: '0px 0px -20% 0px' }); // its top is a fifth of the way up from the bottom of the screen
  seen.observe(list);
}
