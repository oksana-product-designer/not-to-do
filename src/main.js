// Entry point: loads the styles, then starts each module.
import './styles/tokens.css';
import './styles/base.css';
import './styles/sections/intro.css';
import './styles/sections/nav.css';
import './styles/sections/hero.css';
import './styles/sections/wipe.css';
import './styles/sections/problem.css';
import './styles/sections/htp.css';
import './styles/sections/day.css';
import './styles/sections/ways.css';
import './styles/sections/highscore.css';
import './styles/sections/final.css';
import './styles/sections/footer.css';
import './styles/sections/waitlist.css';
import { initScene } from './scene.js';
import { initScroll, playOpening } from './scroll.js';
import { initIntro } from './intro.js';
import { initHero } from './hero.js';
import { initNav } from './nav.js';
import { initWipe } from './wipe.js';
import { initProblem } from './problem.js';
import { initHtp } from './htp.js';
import { initDay } from './day.js';
import { initWays } from './ways.js';
import { initHighScore } from './highscore.js';
import { initFinal } from './final.js';
import { initWaitlist } from './waitlist.js';

initHero();
initNav();
initIntro();
initScroll();
initWipe();
initProblem();
initHtp();
initDay();
initWays();
initHighScore();
initFinal();
initWaitlist();

// The 3D scene starts loading only after the first paint, so text never waits for it.
const sceneReady = new Promise((resolve) => {
  requestAnimationFrame(() => setTimeout(() => initScene().then(resolve), 0));
});

// Opening fly-out: starts as soon as the scene is drawn, but never waits more than 1.5 s.
// If the scene is late, the opening plays on the static image and the scene fades in mid-way.
const OPENING_WAIT_MS = 1500;
Promise.race([sceneReady, new Promise((resolve) => setTimeout(() => resolve(false), OPENING_WAIT_MS))])
  .then((sceneShowing) => playOpening(sceneShowing));

// Opened on a narrow window (no 3D scene there) and widened later, for example a resized browser or a
// tablet turned sideways: load the scene then, so the wide layout gets its real sky and clouds.
const wideEnough = window.matchMedia('(min-width: 768px)');
const loadWhenWide = () => {
  if (!wideEnough.matches) return;
  wideEnough.removeEventListener('change', loadWhenWide);
  sceneReady.then((showing) => { if (!showing) initScene(); });
};
if (!wideEnough.matches) wideEnough.addEventListener('change', loadWhenWide);

// Opened at a link (for example #how-to-play): the browser jumps before the pinned sections have their final
// size, so it can land short. Once everything has loaded, aim at the target again if it is off.
if (location.hash) {
  window.addEventListener('load', () => requestAnimationFrame(() => {
    let target = null;
    try { target = document.querySelector(location.hash); } catch { target = null; }
    if (target && Math.abs(target.getBoundingClientRect().top) > 2) target.scrollIntoView({ behavior: 'instant', block: 'start' });
  }), { once: true });
}
