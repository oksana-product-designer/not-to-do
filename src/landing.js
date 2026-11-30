// Landings: resting points where a downward scroll stops, so a section cannot be scrolled past by mistake.
// The same behavior for every section (hero, Problem, How to play):
// - a scroll gesture (wheel, touch, keys) that crosses the resting point from above is put back exactly on it;
//   the page's own scrolling (an in-page link, Tab, the scrollbar) is never caught;
// - a downward scroll that starts while the page sits exactly on the resting point waits too, unless the
//   reader has already rested there (sitOn can veto, for example while the intro still holds the page);
// - downward scrolling is then ignored until the section is ready to be seen (ready, for example the hero's
//   entrance has played; at most --duration-landing-wait), then for at least --duration-landing-min, and for as
//   long as that same gesture (trackpad momentum) keeps arriving, but never longer than --duration-landing-max;
// - after that, the next scroll moves on. It lands again once the page has moved away from the point.
// While a section holds, the page's scrolling is switched off (html.is-landing-held, base.css), the same way the
// intro holds the page before the hero. Blocking the scroll events alone is not enough: a trackpad swipe only lets
// the page cancel its first event, and the rest of its momentum would carry the page on past the section.
// Scrolling up is never blocked: an upward scroll lets go of the hold at once. Not used with reduced motion
// (nothing is pinned then).
import { tokenMs, tokenNumber } from './tokens.js';

const SCROLL_KEYS = [' ', 'PageDown', 'ArrowDown', 'End'];
const INPUT_KEYS = [...SCROLL_KEYS, 'PageUp', 'ArrowUp', 'Home'];
// How far one press of each key scrolls down, at most (browsers page by a little less than the screen).
const KEY_STEP = { ' ': () => window.innerHeight, PageDown: () => window.innerHeight, ArrowDown: () => 40, End: () => Infinity };
// Keys a focused field or button needs for itself: typing, moving the caret, Space pressing a button.
const ownsKey = (event) => {
  const el = event.target;
  if (!(el instanceof Element)) return false;
  if (el.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])')) return true;
  return event.key === ' ' && !!el.closest('button, [role="button"], summary');
};

// The holds of all resting points share one switch on the page.
const holders = new Set();
const setHeld = (who, on) => {
  if (on) holders.add(who); else holders.delete(who);
  document.documentElement.classList.toggle('is-landing-held', holders.size > 0);
};
const UP_KEYS = ['PageUp', 'ArrowUp', 'Home'];

export function addLanding({ at, range, sitOn = () => true, active = () => true, ready = () => true, minToken = '--duration-landing-min' }) {
  const minMs = () => tokenMs(minToken, 1000);
  const maxMs = () => tokenMs('--duration-landing-max', 3000);
  const quietMs = () => tokenMs('--duration-landing-quiet', 220);
  const takeoverMs = () => tokenMs('--duration-landing-input', 400);
  const waitMs = () => tokenMs('--duration-landing-wait', 8000);
  let lastY = window.scrollY;
  let lastInput = 0;
  let landed = false;
  let settled = false;
  let landedAt = 0;
  let readyAt = 0; // when the section became ready during this landing (the hold counts from then)
  let quiet = null;

  const me = {};
  const release = () => { landed = false; settled = true; setHeld(me, false); };
  // Scrolling up: let go at once (the hold only ever stops the page going down).
  const letGoUp = () => { if (!landed) return; clearTimeout(quiet); landed = false; setHeld(me, false); };
  // Has the section become ready? Starts the hold's clock the first time it is (or gives up waiting).
  const isReady = (now) => {
    if (!readyAt && (ready() || now - landedAt >= waitMs())) readyAt = now;
    return readyAt > 0;
  };
  const tryRelease = () => {
    clearTimeout(quiet);
    const now = performance.now();
    if (!isReady(now)) { quiet = setTimeout(tryRelease, quietMs()); return; }
    const left = minMs() - (now - readyAt);
    if (left <= 0) { release(); return; }
    quiet = setTimeout(tryRelease, left);
  };
  const land = () => {
    landed = true; landedAt = performance.now(); readyAt = 0;
    // Switch scrolling off (this also stops a swipe's momentum) and sit exactly on the resting point.
    setHeld(me, true);
    if (Math.abs(window.scrollY - at()) > 0) window.scrollTo({ top: at(), behavior: 'instant' });
    tryRelease();
  };
  // More scroll input: wait for it to pause before letting go. A fresh swipe (fresh = true: a jump in strength,
  // not a fading momentum tail) lets go at once when the rest is over, so quick swipes are not mistaken for
  // one long gesture.
  const gesture = (fresh = false) => {
    clearTimeout(quiet);
    const now = performance.now();
    if (isReady(now) && (now - readyAt >= maxMs() || (fresh && now - readyAt >= minMs()))) { release(); return; }
    quiet = setTimeout(tryRelease, quietMs());
  };

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    const stop = at();
    const byReader = performance.now() - lastInput < takeoverMs();
    if (byReader && active() && sitOn() && !landed && !settled && lastY <= stop + 1 && y > stop + 1 && y < stop + range()) {
      window.scrollTo({ top: stop, behavior: 'instant' });
      land();
    }
    if (Math.abs(window.scrollY - stop) > 2) settled = false; // moved away: the next arrival lands again
    lastY = window.scrollY;
  }, { passive: true });

  // A downward scroll intent. Returns true when it must be ignored.
  const wantsDown = (fresh = false) => {
    lastInput = performance.now();
    if (!landed && !settled && active() && Math.abs(window.scrollY - at()) <= 2 && sitOn()) land();
    if (!landed) return false;
    gesture(fresh);
    return landed;
  };
  // A trackpad momentum tail only gets weaker; a new swipe starts with a jump in strength (or after a pause).
  let lastDelta = 0;
  let lastWheel = 0;
  window.addEventListener('wheel', (event) => {
    const now = performance.now();
    const delta = Math.abs(event.deltaY);
    const fresh = now - lastWheel > quietMs() || delta > lastDelta * 1.5 + 4;
    lastDelta = delta;
    lastWheel = now;
    lastInput = now;
    if (event.deltaY < 0) letGoUp();
    if (event.deltaY > 0 && wantsDown(fresh)) event.preventDefault();
  }, { passive: false });
  let touchY = null;
  window.addEventListener('touchstart', (event) => { touchY = event.touches[0].clientY; lastInput = performance.now(); }, { passive: true });
  window.addEventListener('touchmove', (event) => {
    lastInput = performance.now();
    if (touchY === null) return;
    const down = touchY - event.touches[0].clientY > 0; // finger moving up = page scrolling down
    if (!down) letGoUp();
    if (down && wantsDown()) event.preventDefault();
  }, { passive: false });
  // Keys. A key press scrolls smoothly, and that smooth scroll kept going after the page was put back on the
  // resting point, so Page Down and Space slid past it. Instead, a key press that would carry the page past
  // the resting point scrolls to it and lands there. Keys meant for a form field or a button are left alone.
  window.addEventListener('keydown', (event) => {
    if (INPUT_KEYS.includes(event.key)) lastInput = performance.now();
    if ((UP_KEYS.includes(event.key) || (event.key === ' ' && event.shiftKey)) && !ownsKey(event)) letGoUp();
    if (!SCROLL_KEYS.includes(event.key) || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === ' ' && event.shiftKey) return; // Shift+Space scrolls up
    if (ownsKey(event)) return;
    if (wantsDown()) { event.preventDefault(); return; }
    const y = window.scrollY;
    const stop = at();
    if (!landed && !settled && active() && sitOn() && stop > y + 1 && stop <= y + KEY_STEP[event.key]()) {
      event.preventDefault();
      window.scrollTo({ top: stop, behavior: 'smooth' });
      land();
    }
  });
  // Arrival without a scroll crossing (for example the intro held the page on the hero and has let go):
  // start the landing now, so the first swipe after the section is ready moves on, as after a normal arrival.
  const arrive = () => {
    if (!landed && !settled && active() && Math.abs(window.scrollY - at()) <= 2 && sitOn()) land();
  };
  return { holding: () => landed, arrive };
}

// The fade of a pinned section on its way out (Full day, Ways out) is tied to the scroll, so a short scroll could
// leave it half faded. Pass this as that ScrollTrigger's snap: when the scroll stops part way, the page glides to
// one end. Leaving takes a deliberate scroll: it glides on only once the scroll has carried the fade past
// --ratio-exit-commit of the way (a quick swipe counts its momentum); a smaller nudge glides back. The same on
// the way back up, so neither section is left by accident.
export function exitGlide() {
  const root = document.documentElement;
  return {
    snapTo: (progress, self) => {
      const commit = tokenNumber('--ratio-exit-commit', 0.35);
      return self.direction > 0 ? (progress >= commit ? 1 : 0) : (progress <= 1 - commit ? 0 : 1);
    },
    duration: { min: tokenMs('--duration-exit-snap-min', 400) / 1000, max: tokenMs('--duration-exit-snap-max', 900) / 1000 },
    delay: tokenMs('--delay-exit-snap', 120) / 1000,
    ease: 'power2.inOut',
    // The page scrolls smoothly for in-page links (base.css), which would turn each step of the glide into a slow
    // scroll of its own and stall it: plain scrolling while it runs.
    onStart: () => { root.style.scrollBehavior = 'auto'; },
    onComplete: () => { root.style.scrollBehavior = ''; },
    onInterrupt: () => { root.style.scrollBehavior = ''; },
  };
}

// The hero's rule for every section with an entrance: the hold counts from when the section has fully appeared.
// Pass as a landing's ready, with minToken '--duration-landing-min-hero'. Appeared = its entrance has started
// (the started class is on) and none of its entrance animations is still running; a section that counts up in JS
// (Full day's clock, High score's numbers) carries is-counting until the count lands. Endless motion (Ways out's
// loops) and the parts in ignore (motion that follows the pointer) do not count.
export function entranceDone(section, { started, ignore = null }) {
  return () => {
    if (!section.classList.contains(started) || section.classList.contains('is-counting')) return false;
    return !section.getAnimations({ subtree: true }).some((a) => {
      const timing = a.effect && a.effect.getComputedTiming();
      if (!timing || !Number.isFinite(timing.endTime)) return false;
      if (ignore && a.effect.target && a.effect.target.closest && a.effect.target.closest(ignore)) return false;
      return (a.playState === 'running' || a.pending) && (a.currentTime ?? 0) < timing.endTime;
    });
  };
}

