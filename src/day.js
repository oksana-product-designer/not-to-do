// Screen 4 · Full day. day.css holds the layout; this file does three things:
// 1. While the plain white section covers the whole screen (alone or with Ways out after it), the 3D scene
//    behind it stops rendering (cover.js, shared with Ways out), and runs again as soon as any of it could show.
// 2. Entrance (JS + motion welcome), the same rules as How to play: once the section is in place at the top
//    of the screen, the title's words rise, the sub settles and the columns follow left to right (day.css).
//    Scrolling back up out of it resets it, so it plays again.
// 3. As each column appears, its time ticks up like a clock from the previous column's time; the first one
//    starts at 09:00 and does not tick. The <time> datetime always holds the real time.
// Reduced motion and no JS: everything final, no ticking (the scene is not loaded then anyway).
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { tokenMs, tokenNumber } from './tokens.js';
import { coverScreen, recheckCover } from './cover.js';
import { addLanding } from './landing.js';

const toMinutes = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const toClock = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const easeOut = (t) => 1 - Math.pow(1 - t, 3); // fast start, the last minutes slow down

export function initDay() {
  const section = document.getElementById('full-day');
  if (!section) return;

  // 1. Pause the scene while the section fills the screen, alone or together with Ways out (cover.js).
  let fading = false; // set while Full day fades away into Ways out's sky (below): it no longer covers the scene
  coverScreen(section, () => !fading);

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Landing (landing.js), like hero, Problem and How to play: a downward scroll stops when the section is in
  // place at the top of the screen, so it cannot be scrolled straight through into Ways out.
  // Where it rests: the start of its pin (below), which stays put. Its own position cannot be used: once the
  // pin takes hold, a pinned section always reports itself at the top of the screen, so a crossing went unseen.
  let pin = null;
  addLanding({
    at: () => (pin ? Math.round(pin.start) : Math.round(section.getBoundingClientRect().top + window.scrollY)),
    range: () => section.offsetHeight,
  });

  // Leaving (on the way to Ways out): Full day stays pinned in place while Ways out rises underneath it, and the
  // whole section fades away, tied to the scroll: its content fades and drifts up (the same exit as How to play)
  // and its white thins out, so the clouded sky behind Ways out shows through as the camera rises out of the
  // clouds (scroll.js). It has gone as Ways out arrives at the top and appears in place: the reader never sits on
  // a half scrolled Full day over a blank screen, nor on a half faded one (the fade finishes on its own when the
  // scroll stops part way). Reversible: scrolling back up brings it back.
  const next = document.getElementById('ways-out');
  const inner = section.querySelector('.day__inner');
  if (next && inner) {
    // The pin lets go 1px before Ways out reaches the top: Ways out is the last screen, so the page can stop exactly
    // there, and Full day (white, on top while pinned) must not still cover it.
    pin = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      endTrigger: next,
      end: 'top 1px',
      pin: true,
      pinSpacing: false,
      onToggle: (self) => {
        section.classList.toggle('is-day-pinned', self.isActive);
        next.classList.toggle('is-ways-rising', self.isActive); // without the 3D scene, Ways out's own sky fills in above it
      },
    });
    const leave = gsap.parseEase('power2.in');
    ScrollTrigger.create({
      trigger: next,
      start: 'top bottom',
      end: 'top top',
      scrub: true,
      // Never left half faded: if the scroll stops part way, the page finishes the move in the direction it was
      // going (down: on to Ways out; up: back to Full day).
      snap: {
        snapTo: [0, 1],
        directional: true,
        duration: { min: tokenMs('--duration-exit-snap-min', 400) / 1000, max: tokenMs('--duration-exit-snap-max', 900) / 1000 },
        delay: tokenMs('--delay-exit-snap', 120) / 1000,
        ease: 'power2.inOut',
        // The page scrolls smoothly for in-page links (base.css), which would turn each step of this glide into a
        // slow scroll of its own and stall it: plain scrolling while it runs.
        onStart: () => { document.documentElement.style.scrollBehavior = 'auto'; },
        onComplete: () => { document.documentElement.style.scrollBehavior = ''; },
        onInterrupt: () => { document.documentElement.style.scrollBehavior = ''; },
      },
      onUpdate: (self) => {
        const t = leave(self.progress);
        inner.style.opacity = t ? (1 - t).toFixed(3) : '';
        inner.style.translate = t ? `0 ${(-t * tokenNumber('--shift-problem-exit', 40)).toFixed(1)}px` : '';
        section.style.setProperty('--day-fade', t ? t.toFixed(3) : '0'); // its white thins out too (day.css)
        if (fading !== self.progress > 0) { fading = self.progress > 0; recheckCover(); }
      },
    });
  }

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
