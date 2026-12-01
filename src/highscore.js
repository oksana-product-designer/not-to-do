// Screen 6 · High score. highscore.css holds the layout and the entrance; this file:
// 1. without the scroll-linked scene (reduced motion), puts the static image at the hills while High score is in view;
// 2. entrance, the Content sections rules: once the section is in place at the top of the screen the label settles,
//    the number counts up from 0h 00m to 47h 30m, the sub settles, then the four stats rise in left to right, each
//    number counting up from 0 as it arrives (the last stays at 0). Counts always land on the real value. Scrolling
//    back up out of the section resets it, so it plays again;
// 3. a resting point, like every section;
// 4. leaving for Final: High score stays pinned while its card fades and drifts up with the scroll (the Full day exit).
// Screen readers read the visually hidden values ("47 hours 30 minutes"); the counting digits are aria-hidden.
// Reduced motion and no JS: everything final, no counting.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { tokenMs } from './tokens.js';
import { LANDING_MIN_HERO_MS, HS_COUNT_MS, HS_STAT_COUNT_MS, PROBLEM_EXIT_SHIFT } from './config.js';
import { showHillsBehind } from './scene.js';
import { addLanding, exitGlide, entranceDone } from './landing.js';

const easeOut = (t) => 1 - Math.pow(1 - t, 3);
// The big number counts in minutes and keeps both parts while it counts (0h 00m ... 47h 30m). Each stat counts in
// its own unit: whole hours (0h ... 4h) or minutes (0m ... 40m).
const format = (minutes, full, to) => {
  if (full) return `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, '0')}m`;
  return to % 60 === 0 ? `${Math.round(minutes / 60)}h` : `${minutes}m`;
};

export function initHighScore() {
  const section = document.getElementById('high-score');
  if (!section) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Reduced motion: scroll.js does not move the static image, which stays on its sky. Show the hills behind
  // High score instead (scene.js; Final and the footer share it).
  if (reduced) {
    showHillsBehind(section);
    return;
  }

  const big = section.querySelector('.hs__number .hs__digits');
  const stats = [...section.querySelectorAll('.hs__stat .hs__digits')];
  if (!big) return;
  const counters = [big, ...stats].map((el) => ({ el, to: Number(el.dataset.minutes || 0), final: el.textContent }));
  const zero = (c, i) => { c.el.textContent = c.to ? format(0, i === 0, c.to) : c.final; };
  counters.forEach(zero);
  section.classList.add('is-hs-ready');

  let run = 0; // a new run cancels the counts of the previous one
  const count = (c, full, ms, id) => {
    if (!c.to) return; // 0 stays 0
    const start = performance.now();
    const step = (now) => {
      if (id !== run) return;
      const t = Math.min(1, (now - start) / ms);
      c.el.textContent = format(Math.round(c.to * easeOut(t)), full, c.to);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    setTimeout(() => { if (id === run) c.el.textContent = c.final; }, ms + 50); // lands on the real value
  };

  const play = () => {
    const id = ++run;
    section.classList.add('is-hs-in', 'is-counting');
    const stepMs = tokenMs('--reveal-step-stagger', 120);
    // The card appears first; everything inside it starts one step later (highscore.css).
    const countsEnd = Math.max(2 * stepMs + HS_COUNT_MS, stepMs + tokenMs('--reveal-main-delay', 240) + (counters.length - 2) * tokenMs('--reveal-item-stagger', 70) + HS_STAT_COUNT_MS);
    setTimeout(() => { if (id === run) section.classList.remove('is-counting'); }, countsEnd + 50); // every count has landed
    setTimeout(() => { if (id === run) count(counters[0], true, HS_COUNT_MS, id); }, 2 * stepMs);
    const main = tokenMs('--reveal-main-delay', 240);
    const stagger = tokenMs('--reveal-item-stagger', 70);
    counters.slice(1).forEach((c, i) => {
      setTimeout(() => { if (id === run) count(c, false, HS_STAT_COUNT_MS, id); }, stepMs + main + i * stagger);
    });
  };
  const reset = () => {
    run++;
    section.classList.remove('is-hs-in', 'is-counting');
    counters.forEach(zero);
  };

  ScrollTrigger.create({
    trigger: section,
    start: 'clamp(top 2px)', // in place at the top; if the page ends before that (phones), at the end of the page
    onEnter: play,
    onLeaveBack: reset,
    onRefresh: (self) => { if (self.progress > 0 && !section.classList.contains('is-hs-in')) play(); },
  });

  // 4. Leaving for Final (the Full day exit): High score stays pinned in place while Final rises underneath it, and its
  // card fades and drifts up, tied to the scroll, as the camera settles low (scroll.js). It has gone as Final arrives
  // at the top and appears in place. Never left half faded: if the scroll stops part way, the page finishes the move
  // in the direction it was going. Reversible: scrolling back up brings it back.
  let pin = null;
  const next = document.getElementById('final');
  const card = section.querySelector('.hs__card');
  if (next && card) {
    pin = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      endTrigger: next,
      end: 'top 1px',
      pin: true,
      pinSpacing: false,
      onToggle: (self) => section.classList.toggle('is-hs-pinned', self.isActive),
    });
    // The card's own entrance moves its opacity and translate (highscore.css), so the exit moves the section instead.
    const leave = gsap.parseEase('power2.in');
    ScrollTrigger.create({
      trigger: next,
      start: 'top bottom',
      end: 'top top',
      scrub: true,
      snap: exitGlide(),
      onUpdate: (self) => {
        const t = leave(self.progress);
        section.style.opacity = t ? (1 - t).toFixed(3) : '';
        section.style.translate = t ? `0 ${(-t * PROBLEM_EXIT_SHIFT).toFixed(1)}px` : '';
      },
    });
  }

  // 3. Resting point (landing.js). Where it rests: the start of its pin, which stays put (a pinned section always
  // reports itself at the top of the screen, so its own position cannot be used; as Full day).
  addLanding({
    at: () => (pin ? Math.round(pin.start) : Math.round(section.getBoundingClientRect().top + window.scrollY)),
    range: () => section.offsetHeight,
    ready: entranceDone(section, { started: 'is-hs-in' }), // the hero's rule: the hold counts from when it has fully appeared
    minMs: LANDING_MIN_HERO_MS,
  });
}
