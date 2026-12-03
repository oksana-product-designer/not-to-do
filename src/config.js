// Values only JavaScript reads (timings, shares, distances). Values that CSS also reads stay in
// src/styles/tokens.css and are read through tokens.js. Durations are in milliseconds.

// intro.js
export const PART_HOLD_MS = 150; // a line rests this long after its reveal before the next may replace it

// scroll.js
export const OPENING_MS = 2000; // fly-out from the clouds to the first view
export const OPENING_FALLBACK_SCALE = 1.4; // the static image starts zoomed in this much
export const HERO_REVEAL_MS = 3200; // the clouds part and the hills rise

// hero.js
export const HERO_IN_DELAY_MS = 2000; // after the intro hands over: the headline waits until the hills have mostly landed
export const HERO_IN_SCROLL_DELAY_MS = 120; // the reader scrolled to the hero: the headline starts almost at once

// landing.js: resting points
export const LANDING_MIN_MS = 1000; // a resting point holds at least this long, even if the reader scrolls again
export const LANDING_MAX_MS = 3000; // never longer, even if the same gesture keeps coming
export const LANDING_WAIT_MS = 8000; // a section that is not ready yet (the hero still arriving) is waited for at most this long
export const LANDING_QUIET_MS = 220; // no scroll input for this long = the gesture has ended
export const LANDING_INPUT_MS = 400; // a scroll this soon after wheel, touch or key input is the reader's own (links are not caught)
export const EXIT_SNAP_MIN_MS = 400; // a pinned section's fade, left half done, finishes on its own: at least this long
export const EXIT_SNAP_MAX_MS = 900; // and at most this long (a longer way left takes longer)
export const EXIT_SNAP_DELAY_MS = 120; // how long the scroll must be still before it finishes
export const EXIT_COMMIT_RATIO = 0.35; // how far into the fade (of one screen) a scroll must carry it to leave; less glides back

// shared by day, highscore, htp, landing, ways, wipe
export const LANDING_MIN_HERO_MS = 500; // the hero's rule, used by every section with an entrance: the hold lasts until it has fully appeared, then this long

// problem.js
export const PROBLEM_EXIT_START = 0.35; // share of Problem's pinned distance spent reading; the rest is the exit

// shared by day, htp, problem, ways
export const PROBLEM_EXIT_SHIFT = 40; // px: how far each word or stage drifts up as it leaves

// wipe.js: wipe progress (0 to 1) at each stage
export const WIPE_FADE_START = 0.1; // hero text starts fading (the camera starts climbing at 0)
export const WIPE_FADE_END = 0.4; // hero text gone (and out of reach)
export const WIPE_COVER_START = 0.2; // the veil starts rising in front of the hero
export const WIPE_FULL = 0.5; // the whole screen is cloud
export const WIPE_BREAK = 0.6; // the cover starts breaking up and sinking; Problem is reachable from here
export const WIPE_CLEAR = 0.85; // the veil has sunk away: Problem fully uncovered (the camera keeps rising to the end)

// htp.js
export const HTP_TYPE_SHARE = 0.55; // share of level 1 used to type the title; the estimate ticks up in the rest
export const HTP_SHUFFLE_TURNS = 3; // times the Instead reel spins through the options before landing
export const HTP_COUNT_SHARE = 0.8; // share of level 3 used to count the tracked time up
export const HTP_STOPWATCH_TICK_MS = 250; // how often the live card's stopwatch checks the clock (it shows whole seconds)

// day.js
export const DAY_TICK_MS = 1200; // each time ticks up from the previous one over this long

// ways.js
export const WAYS_SPOT_TRAVEL = 0.22; // how far the spot moves toward the cursor, as a share of the bubble's diameter
export const WAYS_FOLLOW_MS = 250; // the spot catches up with the cursor over about this long
export const WAYS_COUNT_MS = 1400; // the number counts up from 0 over this long
export const WAYS_HIGHLIGHT_GAP_MS = 3200; // a new task lights up this often
export const WAYS_HIGHLIGHT_HOLD_MS = 1800; // and stays lit this long before fading back

// highscore.js
export const HS_COUNT_MS = 1600; // the high score counts up over this long
export const HS_STAT_COUNT_MS = 900; // each stat counts up over this long as it arrives
