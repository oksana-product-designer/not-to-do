// Plain white sections (Full day, Ways out) fully cover the 3D scene. While they cover the whole screen,
// together or alone, the scene stops rendering (scene.js pauseScene); as soon as any of it could show,
// it runs again (resumeScene). One owner for the pause: every white section registers here.
import { pauseScene, resumeScene } from './scene.js';

const sections = [];
let covered = null;
let frame = 0;

// Covered when the white sections that touch each other (1px tolerance for fractional positions)
// span the screen from top to bottom.
const check = () => {
  frame = 0;
  const rects = sections.map((s) => s.getBoundingClientRect()).sort((a, b) => a.top - b.top);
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
export function coverScreen(section) {
  if (!section) return;
  sections.push(section);
  if (sections.length === 1) {
    window.addEventListener('scroll', () => { if (!frame) frame = requestAnimationFrame(check); }, { passive: true });
    window.addEventListener('resize', check);
  }
  check();
}
