// Screen 4 · Full day. day.css holds the layout; this file does three things:
// 1. While the plain white section covers the whole screen, the 3D scene behind it stops rendering
//    (scene.js pauseScene / resumeScene), and runs again as soon as any of it could show.
// 2. Entrance (JS + motion welcome), the same rules as How to play: once the section is in place at the top
//    of the screen, the title's words rise, the sub settles and the columns follow left to right (day.css).
//    Scrolling back up out of it resets it, so it plays again.
// 3. As each column appears, its time ticks up like a clock from the previous column's time; the first one
//    starts at 09:00 and does not tick. The <time> datetime always holds the real time.
// Reduced motion and no JS: everything final, no ticking (the scene is not loaded then anyway).
import { ScrollTrigger } from 'gsap/ScrollTrigger';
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

  // 2 and 3. Entrance and ticking, the same rules as How to play: the content appears in place once the
  // section is at the top (not while it rises out of the clouds), and scrolling back up resets it so it plays again.
  const heading = section.querySelector('.day__title');
  const times = Array.from(section.querySelectorAll('.day__time'));
  if (!times.length) return;
  if (heading) {
    const words = heading.textContent.trim().split(/\s+/);
    heading.innerHTML = words.map((w, i) => `<span class="word-window"><span style="--i: ${i}">${w}</span></span>`).join(' ');
  }
  const finals = times.map((t) => t.getAttribute('datetime'));
  const rewind = () => times.forEach((t, i) => { t.textContent = i > 0 ? finals[i - 1] : finals[0]; }); // each starts at the previous time
  rewind();
  section.classList.add('is-day-ready');

  let run = 0; // a new run cancels the ticks of the previous one
  const tick = (el, from, to, ms, id) => {
    const start = performance.now();
    const step = (now) => {
      if (id !== run) return;
      const t = Math.min(1, (now - start) / ms);
      el.textContent = toClock(Math.round(from + (to - from) * easeOut(t)));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    setTimeout(() => { if (id === run) el.textContent = toClock(to); }, ms + 50); // lands on the exact time even if frames were skipped
  };

  const play = () => {
    const id = ++run;
    section.classList.add('is-day-in');
    const start = tokenMs('--delay-day-columns', 240);
    const stagger = tokenMs('--stagger-day', 70);
    const ms = tokenMs('--duration-day-tick', 1200);
    times.forEach((el, i) => {
      if (i === 0) return; // 09:00 does not tick
      setTimeout(() => { if (id === run) tick(el, toMinutes(finals[i - 1]), toMinutes(finals[i]), ms, id); }, start + i * stagger);
    });
  };
  const reset = () => {
    run++;
    section.classList.remove('is-day-in');
    rewind();
  };

  ScrollTrigger.create({
    trigger: section,
    start: 'top 2px', // in place at the top of the screen
    onEnter: play,
    onLeaveBack: reset,
    onRefresh: (self) => { if (self.progress > 0 && !section.classList.contains('is-day-in')) play(); },
  });
}
