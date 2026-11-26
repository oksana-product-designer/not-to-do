// Plain white sections (Full day) fully cover the 3D scene. While they cover the whole screen, together or
// alone, the scene stops rendering (scene.js pauseScene); as soon as any of it could show, it runs again
// (resumeScene). One owner for the pause: every white section registers here, with a test for whether it is
// opaque right now (Full day stops being opaque while it fades away into Ways out's sky).
import { pauseScene, resumeScene } from './scene.js';

const sections = []; // { el, opaque }
let covered = null;
let frame = 0;

// Covered when the white sections that touch each other (1px tolerance for fractional positions)
// span the screen from top to bottom.
const check = () => {
  frame = 0;
  const rects = sections.filter((s) => s.opaque()).map((s) => s.el.getBoundingClientRect()).sort((a, b) => a.top - b.top);
  let isCovered = false;
  let top = null;
  let bottom = null;
  for (const r of rects) {
    if (top === null || r.top > bottom + 1) { top = r.top; bottom = r.bottom; } else bottom = Math.max(bottom, r.bottom);
    if (top <= 1 && bottom >= window.innerHeight - 1) { isCovered = true; break; }
  }
  if (isCovered === covered) return;
  covered = isCovered;
  if (isCovered) pauseScene(); else resumeScene();
};

// Checked once per frame on scroll, and on resize.
export function coverScreen(section, opaque = () => true) {
  if (!section) return;
  sections.push({ el: section, opaque });
  if (sections.length === 1) {
    window.addEventListener('scroll', () => { if (!frame) frame = requestAnimationFrame(check); }, { passive: true });
    window.addEventListener('resize', check);
  }
  check();
}

// Check again now (for example a section has just started or stopped fading).
export function recheckCover() { if (sections.length) check(); }
