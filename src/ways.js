// Screen 5 · Ways out. ways.css holds the layout and the loops; this file:
// 1. (the section is see-through: the clouded sky of the 3D scene shows behind it, so it does not pause the scene);
// 2. entrance, the Content sections rules: once the section is in place at the top of the screen the center
//    settles and the number counts up to the real total, then the rows follow top to bottom. Scrolling back up
//    out of it resets it, so it plays again;
// 3. builds the loop copies (aria-hidden) and measures how far one set is, so each loop is seamless;
// 4. every few seconds lights one task and one of its pills; hovering a pair holds the drift and keeps it lit;
// 5. the Pause motion button stops all of it (WCAG 2.2.2), and everything pauses while the section is off screen;
// 6. the blue spot in the bubble looks toward the cursor (mouse and trackpad, tablet size and up);
// 7. a resting point, and the way out to High score: the section holds still while its content fades and drifts
//    up with the scroll (the camera comes down out of the clouds behind it, scroll.js), so High score appears in place.
// Reduced motion and no JS: none of this runs; the page shows the still state (total shown, first pair lit).
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { tokenMs } from './tokens.js';
import { LANDING_MIN_HERO_MS, PROBLEM_EXIT_SHIFT, WAYS_SPOT_TRAVEL, WAYS_FOLLOW_MS, WAYS_COUNT_MS, WAYS_HIGHLIGHT_GAP_MS, WAYS_HIGHLIGHT_HOLD_MS } from './config.js';
import { addLanding, entranceDone } from './landing.js';

const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const px = (el, name) => parseFloat(getComputedStyle(el).getPropertyValue(name)) || 0;

export function initWays() {
  const section = document.getElementById('ways-out');
  if (!section) return;
  // Phones: each row's task takes the room its pill leaves (ways.css). Runs with and without motion.
  const phoneQuery = window.matchMedia('(max-width: 767px)');
  const fitRows = () => {
    if (!phoneQuery.matches) return;
    section.querySelectorAll('.ways__rows').forEach((block) => {
      const tasks = block.querySelectorAll('.ways__task');
      block.querySelectorAll('.ways__row').forEach((row, i) => {
        const pill = row.querySelector('.ways__pill.is-pick') || row.querySelector('.ways__pill');
        if (pill && tasks[i]) tasks[i].style.setProperty('--ways-pill-room', `${Math.ceil(pill.getBoundingClientRect().width)}px`);
      });
    });
  };
  fitRows();
  document.fonts?.ready.then(fitRows);
  window.addEventListener('resize', fitRows);
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const stage = section.querySelector('.ways__stage');
  const win = section.querySelector('.ways__window');
  const drift = section.querySelector('.ways__drift');
  const rows = section.querySelector('.ways__rows');
  const center = section.querySelector('.ways__center');
  const number = section.querySelector('.ways__number');
  const pause = section.querySelector('.ways__pause');
  const pauseLabel = section.querySelector('.ways__pause-label');
  if (!stage || !win || !drift || !rows || !number || !pause) return;

  const total = Number(number.textContent.trim()) || 0;
  const phone = window.matchMedia('(max-width: 767px)');
  section.querySelectorAll('.is-lit').forEach((el) => el.classList.remove('is-lit')); // the still state's lit pair
  number.textContent = '0';
  pause.hidden = false;
  section.classList.add('is-ways-ready');

  // 3. Loop copies. Each loop runs from one set's length to two (ways.css), so there is always a copy before
  // and after what is on screen, and its first and last frames are identical: no seam.
  // Horizontal: each pill row repeats its set until one group is wider than the row, three groups in all.
  // Vertical (tablet and up): the rows block repeats until it covers the stage plus two blocks.
  // Rebuilt when the size changes or the fonts arrive.
  let rowsShown = 0;
  const build = () => {
    drift.querySelectorAll('.ways__rows[aria-hidden]').forEach((n) => n.remove());
    rows.querySelectorAll('.ways__set[aria-hidden]').forEach((n) => n.remove());
    // phones show one pill per row and never slide it sideways: clear the offset a wider layout may have left
    if (phone.matches) rows.querySelectorAll('.ways__track').forEach((t) => t.style.removeProperty('--ways-shift-x'));
    if (!phone.matches) rows.querySelectorAll('.ways__row').forEach((row) => {
      const track = row.querySelector('.ways__track');
      const set = track.querySelector('.ways__set');
      const w = set.getBoundingClientRect().width;
      if (!w) return;
      const reps = Math.max(1, Math.ceil(row.clientWidth / w));
      for (let i = 1; i < reps * 3; i++) {
        const copy = set.cloneNode(true);
        copy.setAttribute('aria-hidden', 'true');
        track.append(copy);
      }
      track.style.setProperty('--ways-shift-x', `${-reps * w}px`);
    });
    {
      // phones pick a different pill in each copy (below), so their loop runs three copies' length to come back
      // to the same picks; the speed stays the same (ways.css multiplies the duration by the same number)
      const period = phone.matches ? 3 : 1;
      const h = rows.getBoundingClientRect().height;
      const copies = h ? Math.ceil(win.clientHeight / h) + 2 * period - 1 : 0;
      for (let i = 0; i < copies; i++) {
        const copy = rows.cloneNode(true);
        copy.setAttribute('aria-hidden', 'true');
        copy.querySelectorAll('[aria-label]').forEach((n) => n.removeAttribute('aria-label'));
        drift.append(copy);
      }
      drift.style.setProperty('--ways-shift-y', `${-h * period}px`);
      drift.style.setProperty('--ways-drift-period', String(period));
    }
    // Phones show one pill per row: each copy of the list picks the next of the task's three (ways.css)
    [...drift.querySelectorAll('.ways__rows')].forEach((block, k) => {
      block.dataset.pick = String(k % 3);
      block.querySelectorAll('.ways__row').forEach((row) => {
        row.querySelectorAll('.ways__pill').forEach((pill, j) => pill.classList.toggle('is-pick', j === k % 3));
      });
    });
    fitRows();
    // Entrance order: the rows on screen top to bottom (rows above the stage, in its top fade, come first);
    // the Pause button follows the last row on screen.
    const w = win.getBoundingClientRect();
    const fade = phone.matches ? 0 : px(section, '--size-ways-fade');
    const pairs = [...drift.querySelectorAll('.ways__rows')].flatMap((block) => {
      const pills = block.querySelectorAll('.ways__row');
      return [...block.querySelectorAll('.ways__task')].map((task, i) => ({ task, pills: pills[i], top: task.getBoundingClientRect().top, h: task.getBoundingClientRect().height }));
    }).sort((a, b) => a.top - b.top);
    let n = 0;
    rowsShown = 0;
    pairs.forEach((pair) => {
      const onStage = pair.h > 2 && pair.top >= w.top + fade - pair.h / 2;
      const order = onStage ? n++ : 0;
      pair.task.style.setProperty('--n', order);
      pair.pills.style.setProperty('--n', order);
      if (onStage && pair.top < w.bottom) rowsShown = order + 1;
    });
    section.style.setProperty('--ways-rows-shown', rowsShown);
  };
  build();
  document.fonts?.ready.then(build); // the pills' width changes when Inter arrives: measure the loops again

  // 4. Highlight: one task and one of its pills, both fully on screen and clear of the center band.
  let lit = null;
  let hovered = null;
  let litTimer = 0;
  let cycleTimer = 0;
  let looping = false;
  let paused = false;
  let offscreen = false;
  const unlight = () => {
    if (!lit) return;
    lit.task.classList.remove('is-lit');
    lit.pill.classList.remove('is-lit');
    lit = null;
  };
  const visibleBox = () => {
    const w = win.getBoundingClientRect();
    const fade = phone.matches ? 0 : px(section, '--size-ways-fade');
    const left = phone.matches ? w.left : center.getBoundingClientRect().right; // the band's soft edge is inside its box
    return { top: w.top + fade, bottom: w.bottom - fade, left, right: window.innerWidth };
  };
  const pairOf = (task) => {
    const block = task.closest('.ways__rows');
    const i = [...block.querySelectorAll('.ways__task')].indexOf(task);
    return block.querySelectorAll('.ways__row')[i];
  };
  const pillIn = (row, box) => [...row.querySelectorAll('.ways__pill')].filter((p) => {
    const r = p.getBoundingClientRect();
    return r.width > 2 && r.left >= box.left && r.right <= box.right; // shown (phones hide all but one) and on screen
  });
  const light = (task, pill) => {
    unlight();
    task.classList.add('is-lit');
    pill.classList.add('is-lit');
    lit = { task, pill };
  };
  const canCycle = () => looping && !paused && !offscreen && !hovered;
  const schedule = () => {
    clearTimeout(cycleTimer);
    if (canCycle()) cycleTimer = setTimeout(lightOne, WAYS_HIGHLIGHT_GAP_MS);
  };
  let lastTask = null;
  function lightOne() {
    if (!canCycle()) return;
    const box = visibleBox();
    const tasks = [...drift.querySelectorAll('.ways__task')].filter((t) => {
      if (t === lastTask) return false;
      const r = t.getBoundingClientRect();
      if (phone.matches) { const c = center.getBoundingClientRect(); if (r.bottom > c.top && r.top < c.bottom) return false; } // not behind the count
      return r.height > 2 && r.top >= box.top && r.bottom <= box.bottom;
    });
    for (let tries = 0; tries < tasks.length; tries++) {
      const task = tasks[Math.floor(Math.random() * tasks.length)];
      const pills = pillIn(pairOf(task), box);
      if (!pills.length) continue;
      light(task, pills[Math.floor(Math.random() * pills.length)]);
      lastTask = task;
      clearTimeout(litTimer);
      litTimer = setTimeout(() => { unlight(); schedule(); }, WAYS_HIGHLIGHT_HOLD_MS);
      return;
    }
    schedule(); // nothing clear on screen right now: try again later
  }

  // Hover: the drift holds and the pair under the pointer stays lit until the pointer leaves it.
  const hold = (task) => {
    if (task === hovered) return;
    clearTimeout(cycleTimer);
    clearTimeout(litTimer);
    hovered = task;
    section.classList.add('is-ways-held');
    const pills = pillIn(pairOf(task), visibleBox());
    const pill = pills[0] || pairOf(task).querySelector('.ways__pill');
    light(task, pill);
  };
  const release = () => {
    if (!hovered) return;
    hovered = null;
    section.classList.remove('is-ways-held');
    unlight();
    schedule();
  };
  if (window.matchMedia('(hover: hover)').matches) {
    drift.addEventListener('pointerover', (e) => {
      if (!looping) return;
      const task = e.target.closest('.ways__task');
      const row = e.target.closest('.ways__row');
      if (task) hold(task);
      else if (row) {
        const block = row.closest('.ways__rows');
        const i = [...block.querySelectorAll('.ways__row')].indexOf(row);
        hold(block.querySelectorAll('.ways__task')[i]);
      } else release();
    });
    win.addEventListener('pointerleave', release);
  }

  // 5. Pause motion button, and everything paused while the section is off screen.
  pause.addEventListener('click', () => {
    paused = !paused;
    section.classList.toggle('is-ways-paused', paused);
    pauseLabel.textContent = paused ? 'Play motion' : 'Pause motion';
    if (paused) { clearTimeout(cycleTimer); clearTimeout(litTimer); unlight(); aim(0, 0); } else schedule();
  });
  // Off screen, or faded away on the way to High score (7): everything pauses.
  let outOfView = false;
  let gone = false;
  const updateOffscreen = () => {
    const next = outOfView || gone;
    if (next === offscreen) return;
    offscreen = next;
    section.classList.toggle('is-ways-offscreen', offscreen);
    if (offscreen) { clearTimeout(cycleTimer); clearTimeout(litTimer); if (!hovered) unlight(); } else schedule();
  };
  new IntersectionObserver(([entry]) => { outOfView = !entry.isIntersecting; updateOffscreen(); }).observe(section);

  // 6. The blue spot inside the bubble looks toward the cursor: it moves from where it rests (Figma's position)
  // toward the pointer, at most WAYS_SPOT_TRAVEL of the bubble's diameter from its center, eased (it catches
  // up over about WAYS_FOLLOW_MS). Back to rest when the pointer leaves or motion is paused.
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  const follow = { x: 0, y: 0, tx: 0, ty: 0, frame: 0, last: 0 };
  const lean = (now) => {
    const dt = Math.min(64, now - (follow.last || now));
    follow.last = now;
    const k = 1 - Math.exp(-dt / WAYS_FOLLOW_MS);
    follow.x += (follow.tx - follow.x) * k;
    follow.y += (follow.ty - follow.y) * k;
    center.style.setProperty('--ways-spot-x', `${follow.x.toFixed(1)}px`);
    center.style.setProperty('--ways-spot-y', `${follow.y.toFixed(1)}px`);
    if (Math.abs(follow.tx - follow.x) < 0.2 && Math.abs(follow.ty - follow.y) < 0.2) { follow.frame = 0; follow.last = 0; return; }
    follow.frame = requestAnimationFrame(lean);
  };
  const aim = (x, y) => {
    follow.tx = x;
    follow.ty = y;
    if (!follow.frame) follow.frame = requestAnimationFrame(lean);
  };
  section.addEventListener('pointermove', (e) => {
    if (!fine.matches || phone.matches || paused) return;
    const r = center.getBoundingClientRect();
    const d = r.width;
    let vx = e.clientX - (r.left + d / 2);
    let vy = e.clientY - (r.top + r.height / 2);
    const max = d * WAYS_SPOT_TRAVEL;
    const len = Math.hypot(vx, vy);
    if (len > max) { vx *= max / len; vy *= max / len; }
    // the CSS already places the spot at rest; this is the way from there to the cursor's direction
    aim(vx - d * (parseFloat(getComputedStyle(section).getPropertyValue('--ratio-ways-spot-rest-x')) || 0),
      vy - d * (parseFloat(getComputedStyle(section).getPropertyValue('--ratio-ways-spot-rest-y')) || 0));
  });
  section.addEventListener('pointerleave', () => aim(0, 0));

  // 2. Entrance, count and loop start. A new run cancels the previous one's timers and count.
  let run = 0;
  let loopTimer = 0;
  const count = (id) => {
    const ms = WAYS_COUNT_MS;
    const start = performance.now();
    const step = (now) => {
      if (id !== run) return;
      const t = Math.min(1, (now - start) / ms);
      number.textContent = String(Math.round(total * easeOut(t)));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    setTimeout(() => { if (id === run) number.textContent = String(total); }, ms + 50); // lands on the real total
  };
  const play = () => {
    const id = ++run;
    section.classList.add('is-ways-in');
    count(id);
    const arrive = tokenMs('--reveal-main-delay', 240) + rowsShown * tokenMs('--reveal-item-stagger', 70) + tokenMs('--reveal-item-duration', 800);
    clearTimeout(loopTimer);
    loopTimer = setTimeout(() => {
      if (id !== run) return;
      looping = true;
      section.classList.add('is-ways-looping');
      schedule();
    }, arrive);
  };
  const reset = () => {
    run++;
    looping = false;
    clearTimeout(loopTimer);
    clearTimeout(cycleTimer);
    clearTimeout(litTimer);
    hovered = null;
    unlight();
    section.classList.remove('is-ways-in', 'is-ways-looping', 'is-ways-held');
    number.textContent = '0';
  };

  // Size changes: rebuild the copies so each loop still moves exactly one set.
  let resizeTimer = 0;
  const rebuild = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { unlight(); build(); }, 200);
  };
  window.addEventListener('resize', rebuild);
  phone.addEventListener('change', rebuild);

  ScrollTrigger.create({
    trigger: section,
    start: 'clamp(top 2px)', // in place at the top; if the page ends before that (phones), at the end of the page
    onEnter: play,
    onLeaveBack: reset,
    onRefresh: (self) => { if (self.progress > 0 && !section.classList.contains('is-ways-in')) play(); },
  });

  // 7. Resting point (landing.js), like every section: a downward scroll stops when Ways out is in place.
  // Where it rests: the start of its pin (below), which stays put; a pinned section always reports itself at the
  // top of the screen, so its own position cannot be used.
  let pin = null;
  addLanding({
    at: () => (pin ? Math.round(pin.start) : Math.round(section.getBoundingClientRect().top + window.scrollY)),
    range: () => section.offsetHeight,
    // The hero's rule: the rows' entrance ends as the loop starts (is-ways-looping); after that only the count may
    // still run. The bubble follows the pointer and the rows light up on their own: neither is part of the entrance.
    ready: entranceDone(section, { started: 'is-ways-looping', ignore: '.ways__bubble, .ways__window' }),
    minMs: LANDING_MIN_HERO_MS,
  });
  // Leaving for High score, the same hand-over as How to play to Full day: Ways out stays pinned and its content fades
  // and drifts up with the scroll through the cloud stretch before High score (highscore.css), as the camera sinks
  // into the clouds; High score then rises out of them and appears in place at the top. Tied to the scroll all the
  // way (no glide), reversible. Phones (no stretch): the fade runs while High score rises, and Ways out's pale sky
  // fades too (ways.css), uncovering the static image.
  const next = document.getElementById('high-score');
  if (next) {
    pin = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      endTrigger: next,
      end: 'top 1px', // lets go just before High score is at the top: on the last screen it must not cover it
      pin: true,
      pinSpacing: false,
      onToggle: (self) => section.classList.toggle('is-ways-pinned', self.isActive),
    });
    const bridge = () => parseFloat(getComputedStyle(next).marginTop) || 0; // the cloud stretch (0 on phones)
    ScrollTrigger.create({
      trigger: next,
      start: () => `top bottom+=${bridge()}`,
      end: () => (bridge() > 0 ? 'top bottom' : 'top top'),
      scrub: true,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const t = self.progress * self.progress; // power2.in: it accelerates away
        stage.style.opacity = t ? (1 - t).toFixed(3) : '';
        stage.style.translate = t ? `0 ${(-t * PROBLEM_EXIT_SHIFT).toFixed(1)}px` : '';
        stage.style.visibility = self.progress >= 1 ? 'hidden' : ''; // gone: out of reach of Tab and the pointer
        section.style.setProperty('--ways-exit', t ? t.toFixed(3) : '0'); // 0 to 1: the pale sky thins out (ways.css)
        if (gone !== self.progress >= 1) { gone = self.progress >= 1; updateOffscreen(); }
      },
    });
  }
}
