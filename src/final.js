// Screen 7 · Final. final.css holds the layout and the entrance; this file:
// 1. without the scroll-linked scene (reduced motion), keeps the static image at the hills while Final or the footer
//    is in view (scene.js, shared with High score);
// 2. entrance, the Content sections rules: once the section is in place at the top of the screen the title's words
//    rise, the sub settles, then the button. Scrolling back up out of the section resets it,
//    so it plays again;
// 3. a resting point, like every section. The footer after it has none.
// Join the waitlist opens the Waitlist modal (waitlist.js). The Spline file's click gust cannot be triggered from page code (decisions.md).
// Reduced motion and no JS: everything final, still.
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { LANDING_MIN_HERO_MS } from './config.js';
import { showHillsBehind } from './scene.js';
import { addLanding, entranceDone } from './landing.js';

export function initFinal() {
  const section = document.getElementById('final');
  if (!section) return;

  // 1. Reduced motion: the hills behind Final and the footer.
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    showHillsBehind(section);
    showHillsBehind(document.querySelector('.footer'));
    return;
  }

  // 2. Entrance. Each title word gets its own window (base.css); the words keep their spaces, so the H2 still reads
  // as one sentence.
  const heading = section.querySelector('.final__title');
  if (heading) {
    const words = heading.textContent.trim().split(/\s+/);
    heading.innerHTML = words.map((w, i) => `<span class="word-window"><span style="--i: ${i}">${w}</span></span>`).join(' ');
  }
  section.classList.add('is-final-ready');

  ScrollTrigger.create({
    trigger: section,
    start: 'clamp(top 2px)', // in place at the top of the screen
    onEnter: () => section.classList.add('is-final-in'),
    onLeaveBack: () => section.classList.remove('is-final-in'),
    onRefresh: (self) => { if (self.progress > 0) section.classList.add('is-final-in'); },
  });

  // 3. Resting point (landing.js)
  addLanding({
    at: () => Math.round(section.getBoundingClientRect().top + window.scrollY),
    range: () => section.offsetHeight,
    ready: entranceDone(section, { started: 'is-final-in' }), // the hero's rule: the hold counts from when it has fully appeared
    minMs: LANDING_MIN_HERO_MS,
  });
}
