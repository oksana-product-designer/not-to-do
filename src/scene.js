// 3D scene: loads the Spline file behind the page and exposes small helpers.
// The scene is decoration. If anything here fails, the static image stays and the page works.

const SCENE_URL = 'https://prod.spline.design/gy8pOJOY0CmAM2FX/scene.splinecode';

// Objects the site depends on (see CLAUDE.md, "3D scene").
const REQUIRED_OBJECTS = [
  'Hero Camera', 'Hill Back Ridge', 'Hill Far Right', 'Hill Right', 'Hill Mid Left',
  'Hill Front Left', 'Ground', 'Sky Backdrop', 'Directional Light',
];

// Camera poses. rotX is the tilt in radians (0 = level, positive = looking up),
// y is the camera height, z is how far forward it stands (smaller = closer to the clouds).
// Later screens add entries here.
export const POSES = {
  introStart: { rotX: 0, y: 7000, z: -1800 }, // right up against the clouds, their tops at the bottom edge
  introEnd: { rotX: 0.05, y: 3400, z: -1800 }, // sunk into the cloud layer
  hero: { rotX: 0.297, y: 226, z: 3733 },
  opening: { rotX: 0, y: 5200, z: -5400 },    // buried in the clouds: the whole screen is cloud     // pulled back and down: the full scene, hills along the bottom
  problem: { rotX: -0.12, y: 10500, z: 3733 }, // above the cloud layer: open sky, cloud tops along the bottom, no hills
  htp: { rotX: 0.02, y: 7200, z: -600 },      // How to play: sunk into the top of the cloud layer, clouds drifting behind the card
  inClouds: { rotX: 0, y: 5200, z: -5400 },   // How to play to Full day: buried in the clouds, the whole screen is cloud (same as the opening)
  ways: { rotX: 0.02, y: 7200, z: -600 },     // Ways out: back up at the top of the cloud layer, a clouded sky behind the lists (as How to play)
  cloudsLow: { rotX: 0.04, y: 4000, z: -600 },  // Ways out to High score: down inside the cloud layer, the screen is cloud
  highScore: { rotX: 0.06, y: 1600, z: 3733 }, // High score: down out of the clouds to eye level, the hills entering at the bottom edge
  final: { rotX: 0.15, y: 400, z: 3733 },      // Final: settled low, the hills fill the lower half, the text in the sky above them
};

let app = null;
let camera = null;
let pose = { ...POSES.introStart };
let cameraHome = { x: 0, rotY: 0 };

// Phones and reduced motion get the static image only.
export function sceneAllowed() {
  const phone = window.matchMedia('(max-width: 767px)').matches;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return !phone && !reduced;
}

// Find an object by its Spline name. Warns and returns null if it is missing.
export function findObject(name) {
  if (!app) return null;
  const obj = app.findObjectByName(name);
  if (!obj) console.warn(`[scene] Object "${name}" not found in the Spline scene.`);
  return obj || null;
}

// Set the camera tilt, height and distance (plus optional sideways offsets dx and rotY). Safe to call before the scene has loaded:
// the pose is remembered and applied as soon as the camera exists.
export function setCameraPose(next) {
  pose = { ...pose, ...next };
  if (!camera) return;
  camera.rotation.x = pose.rotX;
  camera.position.y = pose.y;
  camera.position.z = pose.z;
  // Sideways offsets (cursor tracking) are added on top of where the camera stands in the Spline file.
  camera.position.x = cameraHome.x + (pose.dx || 0);
  camera.rotation.y = cameraHome.rotY + (pose.rotY || 0);
}

// Slide the static image up as the page scrolls (0 = start, 1 = fully slid).
// It is taller than the screen, so this only ever shows more of its lower part.
let fallbackShift = 0;
let fallbackZoom = 1;
function placeFallback() {
  const image = document.querySelector('.scene__fallback');
  if (!image) return;
  const spare = image.offsetHeight - window.innerHeight;
  image.style.transformOrigin = 'center top';
  image.style.transform = `translate3d(0, ${-Math.max(0, spare) * fallbackShift}px, 0) scale(${fallbackZoom})`;
}
export function setFallbackShift(t) {
  fallbackShift = t;
  placeFallback();
}
// Without the scroll-linked scene (reduced motion), scroll.js does not move the static image, which stays on its
// sky. The last screens (High score, Final, the footer) show the hills instead: the image sits at the hills
// while any of them is in view (the sections above them cover the image, so nothing else changes).
const atHills = new Set();
let hillsObserver = null;
export function showHillsBehind(section) {
  if (!section) return;
  if (!hillsObserver) {
    hillsObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) atHills.add(entry.target); else atHills.delete(entry.target); });
      setFallbackShift(atHills.size ? 1 : 0);
    });
  }
  hillsObserver.observe(section);
}
// Zoom the static image during the opening (1 = normal).
export function setFallbackZoom(z) {
  fallbackZoom = z;
  placeFallback();
}

// Pause and resume the scene's rendering (the Spline runtime's own stop/play), for stretches where it is
// fully covered (the plain white Full day section). Safe before the scene has loaded: the wish is remembered.
let wantPaused = false;
export function pauseScene() {
  wantPaused = true;
  if (app && !app.isStopped) app.stop();
}
export function resumeScene() {
  wantPaused = false;
  if (app && app.isStopped) app.play();
}

// Load the scene. Resolves true if it is showing, false if the page stays on the image.
export async function initScene() {
  const wrap = document.getElementById('scene');
  const canvas = document.getElementById('scene-canvas');
  if (!wrap || !canvas || !sceneAllowed()) return false;

  try {
    const { Application } = await import('@splinetool/runtime');
    app = new Application(canvas);
    await app.load(SCENE_URL);

    const found = REQUIRED_OBJECTS.map((name) => findObject(name));
    if (found.every((obj) => obj === null)) {
      // Nothing usable came back (for example: the export needs WebGPU and this browser has none).
      throw new Error('scene loaded without any of the expected objects');
    }

    camera = found[0];
    if (import.meta.env.DEV) { window.__camRef = camera; window.__splineApp = app; } // test hooks, left out of production builds
    cameraHome = { x: camera.position.x, rotY: camera.rotation.y };
    setCameraPose(pose);

    // The runtime adds an iframe for the scene's own script. Keep it out of the Tab order.
    wrap.querySelectorAll('iframe').forEach((frame) => {
      frame.setAttribute('tabindex', '-1');
      frame.setAttribute('aria-hidden', 'true');
    });

    // Wait two frames so the first image of the scene is drawn, then crossfade.
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    wrap.classList.add('is-loaded');
    if (wantPaused) app.stop(); // loaded while covered
    return true;
  } catch (error) {
    console.warn('[scene] 3D scene unavailable, keeping the static image.', error);
    app = null;
    camera = null;
    canvas.hidden = true;
    return false;
  }
}
