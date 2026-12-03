# Design decisions

## 2026-11-16
- Fonts: Imbue (titles) and Inter 400/500/600 (text) from Google Fonts, display=swap. Imbue fallback metrics are approximate, to tune by eye.
- Tokens: starting colors from CLAUDE.md plus role-named additions (--color-text-muted, --color-page-bg, --color-cta-text, --color-focus-ring, --shadow-float). Not final.
- Spline scene published through the connector as a code export (vanilla): https://prod.spline.design/gy8pOJOY0CmAM2FX/scene.splinecode
- Prototype finding: the scene's embedded motion code rewrites Hero Camera position and rotation every frame, so scroll control is overwritten. Camera ownership needs a decision (see CLAUDE.md, 3D scene).
- Prototype finding: the export reports "WebGPU only" in browsers without WebGPU. Needs re-export with renderer "Both" or "WebGL 2".
- Camera ownership: the website owns Hero Camera (scroll). Pointer parallax and the per-frame camera write were removed from the Spline file's embedded script and the scene was republished to the same URL. Cloud drift and click gust stay in Spline.
- Prototype re-test: scroll now holds the camera pose, clouds still drift, 60 fps. At the level pose (rotation x 0, y lowered by 120) the Ground plane ends in front of the camera and the lower 40% of a 1440x900 view is empty. Final camera poses or the Ground size need adjusting.

## 2026-11-16 · Intro (Screen 0)
- Camera poses: intro = rotation x 0, height 10500 (sky only). Hero = rotation x 0.15, height 6500 (cloud tops at the bottom edge). Tilting up alone ran past the top of the Sky Backdrop and kept clouds behind the text, so the camera starts high and descends instead. Poses are first guesses, to review.
- Intro scroll length: one screen height (spec did not say). Lines lift 30% of the screen and fade over the first 60% of that scroll.
- Timing reading: line 2 starts 1.2 s after line 1 starts. Hint starts 0.8 s after line 2 has finished fading (2.6 s from load).
- Idle dip: once, after 6 s without scroll. Camera moves 12% toward the hero pose and the hero headline lifts so about 56px of it shows, then both settle back. On phones only the headline moves.
- Return visits: localStorage key `ntd-intro-seen`, set when the hero is 60% in view.
- New tokens: --color-intro-text, --duration-intro-line, --duration-intro-hint-delay, --duration-hint-loop, --z-scene/content/nav/skip, --size-hint-*, --size-stroke, --size-touch-target, --measure-title, --content-max.
- Contrast of #141414 on the sky, measured from the 1440x900 screenshot: 6.6 at the darkest corner, 6.9 behind Skip intro, 7.3 behind the lines, 14.9 behind the hint. AA passes.
- Fallback image: 1600x1000 JPEG, 47 KB, scene at the intro pose. Phones and reduced motion always use it.
- Known: the export is still WebGPU only, so browsers without WebGPU get the static image. The live scene shows a "Built with Spline" badge bottom right (Spline plan setting).

## 2026-11-16 · Intro, second version
- Copy changed (page-spec.md first): "In a world / of corporate games / be the most / inefficient player." No comma after "games", since each part stands alone on screen. The first version is kept under copy alternatives.
- Intro text uses a new size token --text-display (56px on phones up to 192px on wide screens).
- The intro is pinned for 280vh of scroll, four equal steps, one part visible at a time. Part change: old part slides up and fades in 0.35 s, new part rises in over 0.7 s after a 0.32 s wait so the two never show together. Scrolling up reverses the direction.
- Clouds: the camera stands close to the cloud layer (z 0) and sinks from height 7000 to 3400 during the pinned scroll, so the clouds are large and travel up the screen. Their sideways drift still comes from the Spline file.
- End of intro: over the next screen of scroll the camera pulls back to the scene's own pose (tilt 0.297, height 226, z 3733). The clouds shrink and lift away and the hero shows the whole scene with the hills.
- Fallback image is now the whole scene, 1200x1500, 89 KB, shown at twice the screen height and slid up with scroll. Phones get clouds moving with the scroll and the hills at the hero, without the 3D scene.
- Reduced motion and no JavaScript: all four parts as one static block at the H1 size, no pinning.
- Project rules win over the design-taste skill where they clash (Inter and Imbue stay, vanilla CSS, centred intro text).

## 2026-11-16 · Intro, slower text and more clouds
- Intro part animation is twice as slow: in 1.4 s, out 0.7 s, 0.64 s wait between them. Softer curves (--ease-enter, --ease-exit), shorter travel (0.25em) and less scaling (0.98) so it reads calmer. Hint now appears 2.84 s after load.
- Spline file: every cloud scaled x2 in width and height, and 17 clouds added (Cloud 17 to Cloud 33, copies placed higher and to the side). 34 clouds in total. The drift script picks them up by name. CLAUDE.md still says Cloud 0 to Cloud 16.
- Scene republished to the same URL with the 34 clouds. Fallback image recaptured from it: 1200x1500, 105 KB.

## 2026-11-16 · Intro text speed
- Back to the earlier speed: in 0.7 s, out 0.35 s, 0.32 s wait. The softer curves, shorter travel (0.25em) and lighter scaling (0.98) stay.
- Cursor tracking is back at the hero, now driven by the site (scroll.js), not the Spline file. It fades in as the hero arrives and is off during the intro, on touch and with reduced motion. Amounts match the old Spline values: 120 units sideways, 30 up and down, about 1.2 and 2.5 degrees of lean.
- Skip intro is no longer drawn. It stays in the page for screen readers and keyboard users and shows (top right) only while focused, so keyboard-only sighted users can still see where focus is. This changes the CLAUDE.md rule 'visible and focusable from the first frame' to 'present and focusable from the first frame'; CLAUDE.md itself is not edited.

## 2026-11-16 · Intro text tied to scroll
- Problem: a part change was a short timed animation fired at a scroll point, so a quick scroll could pass a part before it was read.
- Now each part's arrival and exit follow scroll distance. Pinned scroll grew from 280vh to 440vh (110vh per part). Exit takes 42% of a step, arrival 28%. Text trails the scrollbar by 0.8 s.
- Cursor tracking now runs during the intro as well as the hero.
- Removed tokens no longer used: --duration-part-out, --ease-exit, --scale-intro-part. --delay-part-in is now the load delay (0.2 s).
- Intro camera stands closer to the clouds (z 0 to z -1800).
- Intro to hero is now a swoop, not a straight line: fast pull-back that slows, early lift of the camera's nose, and a soft drop so the hills rise in from the bottom. A first try that tipped the camera forward showed the far edge of the Ground plane, so it was dropped. The camera trails the scrollbar by 0.5 s.

## 2026-11-16 · Animation review (animation-principles skill)
- Load entrance: 0.7 s to 0.5 s, delay 0.2 s to 0.1 s. Hint fade 0.6 s to 0.25 s, still 0.8 s after the text.
- Hint leaving: 0.3 s standard curve to 0.15 s with an exit curve (--ease-exit is back).
- Text and camera now share one scroll trailing value, 0.5 s (text was 0.8 s), so they stay in step.
- Idle dip: 0.9 s each way to 0.6 s, hold 0.7 s to 0.5 s.
- Cursor tracking is time-based, so 120 Hz screens no longer run it twice as fast.
- Scene crossfade 0.6 s to 0.4 s.
- Button: hover lift and press feedback, 0.1 s. New tokens --duration-micro, --duration-crossfade, --shift-button-hover, --scale-button-press.
- Kept on purpose: scroll-tied part changes (ease-out in, ease-in out), the swoop curves, the 4.4-screen pinned scroll, the hint loop.

## 2026-11-16 · Intro text: on-scroll reveal
- The scroll-tied part changes are replaced by a timed reveal (animation-on-scroll skill): fade, 30px rise and an 8px blur clearing over 0.8 s, replaying every time a part comes back. The old part fades out in 0.2 s first.
- Built with plain CSS keyframes and an IntersectionObserver in intro.js, not the skill's Tailwind classes, because the project has no Tailwind.
- Trade-off accepted: a fast scroll can pass a part before its reveal finishes again. Animated blur on large text is also the most expensive effect on the page.

## 2026-11-16 · Intro: Scroll label and held lines
- The screen starts empty with a small floating "Scroll" label in the center. Part 1 appears after the first scroll. Copy change: "Scroll to start the game" / "Swipe up to start the game" became "Scroll" on all devices.
- The label replaces the bottom scroll hint. Clicking it now scrolls a little (starting part 1) instead of jumping to the hero. Skip intro still jumps to the hero.
- Lines play in order with a minimum time on screen: reveal (1.05 s) plus a 0.7 s hold. Scroll is not locked (chosen over a scroll lock for accessibility), so a hard fling past the whole intro can still miss the last lines.
- New tokens: --color-label-bg, --size-hint-icon, --shift-hint-float, --duration-hint-float, --duration-part-hold. Removed the mouse and swipe icon tokens.
- Scroll label is now plain text: no pill background, shadow or chevron. Removed tokens --color-label-bg and --size-hint-icon. Contrast relies on #141414 over the sky and clouds (about 6.6 or better on the sky, higher on clouds).

## 2026-11-17 · Intro: scroll lock per line
- The line-hold queue is removed. It let the first line sit while the scroll ran on to the hero, so the other lines were missed.
- Now scrolling is locked for about 1.2 s each time a new line appears (wheel, touch and scroll keys are swallowed, the page is held in place). Going down moves one line at a time; a larger jump is pulled back to the next line. Going up is free.
- Known cost, accepted by Oksana: this overrides the reader's scroll. CLAUDE.md says the intro must never trap anyone, so the Skip intro link bypasses the lock, Tab is never blocked, and reduced motion has no lock at all.
- --duration-part-hold is now 150 ms and means the rest after a reveal before the lock lifts.
- page-spec.md had been emptied by a script bug in the plain-label commit (a6f4270); restored from the commit before it.

## 2026-11-17 · Intro: lock the text, not the scroll
- The page-wide scroll lock is removed: it froze the camera and clouds while each line appeared.
- Scroll is free again and drives the camera as before. Lines play in a locked sequence: in order, one at a time, about 1.2 s each.
- To keep lines unskippable, the only hold left is at the exit of the pinned intro: the page cannot scroll past it until the last line has played (at most about 4.8 s from the first scroll). Skip intro bypasses it.
- Fix: scrolling from line 3 to line 4 stalled at the intro exit, because line 4 started too close to the end and the page was pulled back on every scroll event. Lines now share the first 75% of the pinned scroll (last 25% is runway), and the rare remaining wait is a quiet hold (scrolling switched off) instead of repeated snap-backs.
- Label copy: "Scroll" became "Scroll down", with a straight down arrow (shaft and head, not a chevron) after the text. Token --size-hint-icon is back.
- Fix: on a normal scroll the lines ran behind and the page waited at the end of the intro, so the background stopped during the last two lines. Now the scroll and camera carry on into the move to the hero while the text lingers on screen; the hero headline fades in once the last line is done. The hold remains only at the hero itself.
- Fix: the hills showed while intro lines were still playing. The camera now stays in the clouds (extra sink of 500 and forward drift of 600 over the lingering stretch) until the last line is done, then blends into the swoop to the hero over 1.2 s. Scrolling back into the intro closes it again in 0.3 s. The phone fallback image follows the same rule.
- Fix: the background still froze on the last lines, because the camera followed the scroll and the scroll got ahead of the text. The intro descent is now capped by the lines: each line unlocks a quarter of it, linearly over its 1.2 s. Slow scroll follows the scroll; fast scroll glides at a constant pace with the lines.

## 2026-11-17 · Intro: clouds in front of the text
- The 3D scene sits behind the page, so its clouds cannot cover the text. Added a separate front layer: four soft wisps made of CSS gradients (no images, no new dependency), at 80% opacity, rising with the same even pace as the camera and swaying sideways over 16 s.
- Each wisp crosses the text at a different point of the intro, roughly one per line, so covering is brief and partial.
- Accessibility cost: contrast drops where a wisp overlaps letters. Kept translucent and passing; hidden with reduced motion and without JavaScript.
- New tokens: --color-mist, --color-mist-edge, --opacity-mist, --size-wisp-w, --size-wisp-h, --duration-wisp-drift, --shift-wisp-drift.

## 2026-11-17 · Opening: fly out of the clouds
- First visits start inside the 3D cloud layer (camera at height 5200, 5400 units into the clouds, which fills the screen) and fly out to the first intro view (first version: 1.8 s, power3.out, cleared too fast; now 2 s, power2.inOut, starting 0.2 s after the veil begins to lift).
- A cloud-white veil (#f3f7fc) covers the scene at first paint so there is no flash of clear sky while the scene loads. With the 3D scene it fades in the first 0.45 s; the real clouds do the rest.
- Starts when the scene is drawn, at most 1.5 s after load. Phones, slow or failed loads: the static image zooms out from 1.4x while the veil fades.
- The Scroll label waits until the opening is done. No opening on return visits, with a link target, or with reduced motion.
- New tokens: --color-cloud-cover, --duration-opening, --scale-opening-fallback.
- Fix: reloading restored the old scroll position (the intro raced through its lines from there) and counted as a return visit (no opening). Now the browser's scroll restore is off and a reload replays the intro from the top with the opening. A new visit after reaching the hero still starts at the hero.

## 2026-11-17 · Intro to hero: slower, still dynamic
- Measured before: the move from clouds to hills took 0.9 s and the headline arrived with it.
- Now: 3.2 s with power3.inOut (2.4 s was tried first: visible move 1.6 s, headline landed before the camera) (eases out of the clouds, sweeps through the middle, lands softly). Scrolling through it, the camera trails by 1 s instead of 0.5 s.
- Choreography: background first, then text. The hero headline starts 2 s into the move and fades in while rising 24px over 0.8 s.
- New tokens: --duration-hero-reveal, --delay-hero-in, --duration-hero-in, --shift-hero-in.

## 2026-11-17 · Hosting moved to GitHub Pages
- Site served from the /not-to-do/ subfolder, so vite.config.js sets base: '/not-to-do/'. Vite rewrites the two root paths in index.html (fallback image, main script) at build time; the JS has no root-relative paths.
- .github/workflows/deploy.yml builds and deploys dist/ with the official Pages actions on every push to main. It is added through the GitHub website, because the saved access token on this Mac cannot push workflow files.
- netlify.toml left in place (unused); delete only on request.

## 2026-11-17 · Fix: live site animations ran far too fast
- The production build minifies CSS durations ("800ms" becomes ".8s"). The JS read tokens with parseFloat as milliseconds, so live timings became 1000x too short: the opening ended at once and the intro lines raced through. Localhost (dev server, unminified CSS) was fine.
- New src/tokens.js reads duration tokens in either unit (tokenMs) and plain numbers (tokenNumber); intro.js and scroll.js use it.

## 2026-11-17 · Every visit plays the intro
- Removed the "return visit" rule. Before, reaching the hero saved a flag in the browser (localStorage `ntd-intro-seen`), and every later new visit jumped straight to the hero; only a reload replayed the intro. Oksana wants the opening and intro on every open.
- The page no longer stores anything. The old flag may still sit in browsers that visited before; it is ignored.

## 2026-11-17 · Hero entrance: word-by-word reveal
- Replaced the single fade-and-rise of the whole hero block with a choreographed entrance: headline words rise through their own masks in sequence (80 ms stagger, 1.1 s, new --ease-hero), each straightening from a 4 degree tilt, then the Start avoiding button settles in (fade, 16px rise, 94% to 100%, 6px blur clearing, 0.8 s).
- It now also plays when the reader scrolls or skips to the hero (before, only the intro handover animated it), and replays after scrolling back up into the intro, like the intro lines.
- New src/hero.js splits the headline into words (screen readers get the full sentence via aria-label). Hidden state applies only once JS is ready, so text stays visible if JS fails.
- Tokens: removed --duration-hero-in, --shift-hero-in. Added --delay-hero-in-scroll, --duration-hero-word, --stagger-hero-word, --rotate-hero-word, --duration-hero-cta, --delay-hero-cta, --shift-hero-cta, --scale-hero-cta, --blur-hero-cta, --ease-hero.

## 2026-11-17 · Final hero and floating header
- Hero: H1, sub, Start avoiding + How to play link, scroll cue "Scroll down. Slowly is fine." (copy from the spec). Text starts below the header and sits in the sky; the cue sits above the hills (28vh from the bottom on tablet and up, 40vh on phones, where the hills start higher). Checked at 1440x900, 768x1024 and 390x844: no text or button over the hills or the Spline badge.
- Entrance: kept the word-by-word H1 reveal (Oksana's choice over the old block fade; --duration-hero-in and --shift-hero-in stay removed). After the last word starts, the sub, the button row, the header and the scroll cue follow, 120 ms apart (--stagger-hero-step), each fading in, rising 16px and coming out of a 6px blur. Same start time as before (2 s after the intro hands over).
- Header: white pill, centered, max --content-max, 16px from the top. Wordmark (Imbue) · How to play · High score · Stealth mode · Log in (one muted style) · Start avoiding (the only filled element, same .button). Phone: wordmark · Start avoiding · Menu, with a panel for the four links.
- When the header shows stays in intro.js: on the hero and anywhere below it, hidden in the intro. Changed from "hero 60% visible" to "hero top in the upper 40% of the screen, or further down", checked on scroll, so the header also stays on the sections below and hides even after a jump straight to the top. While the hero entrance has not started, the header waits for it (is-hero-pending), so it always arrives in its slot.
- Active link: the section covering a line 40% down the screen. aria-current="true" on its links. None on the hero.
- Anchor sections How to play, High score, Stealth mode: empty placeholders, 100vh, visually hidden H2, scroll-margin-top --offset-nav (96px) so the section lands 16px below the header.
- The "Scroll down" label is now a shared .scroll-cue component (base.css), used by the intro and the hero. The intro looks the same (compared before and after).
- Kept the CTA as the existing pink .button: it already uses --color-cta-bg, so there was no second version to compare.
- Skip intro keeps its own hiding rules; the new .visually-hidden helper is used by the section H2s only.
- Contrast, measured from the screenshots (AA needs 4.5:1 under 24px, 3:1 for the H1): H1 7.0:1 lowest (desktop), 7.2:1 (phone, static image); sub 7.4:1; How to play link 8.6:1; scroll cue 9.5:1; nav links #5c5c5c on the white pill 6.7:1; button text on pink 10.4:1. --color-text-muted passes, no change.
- Tokens added: --color-nav-link, --color-nav-link-current, --color-nav-surface, --measure-sub, --offset-nav-top, --size-nav-height, --offset-nav, --offset-hero-top, --offset-hero-cue, --offset-hero-cue-phone, --stagger-hero-step, --duration-nav. Renamed: --duration-hero-cta / --shift-hero-cta / --scale-hero-cta / --blur-hero-cta became --duration-hero-item / --shift-hero-item / --scale-hero-item / --blur-hero-item. Removed: --delay-hero-cta (replaced by the step).

## 2026-11-17 · Hero: centered, cue at the bottom, links to unbuilt sections off
- Links to sections that are not built yet (How to play, High score, Stealth mode in the header and the phone menu, the hero's How to play link and its scroll cue) have data-href instead of href: not clickable, not in the Tab order, not announced as links. Same look, default cursor. Rename data-href back to href when a section is built. Requested by Oksana.
- Hero text block centered in the screen (same room above and below, which also clears the header). Requested by Oksana.
- Hero scroll cue 80px from the bottom edge (--offset-hero-cue, between the 64 and 96 steps). Requested by Oksana. It now sits on the hills: contrast 3.4:1 (desktop) and 3.3:1 (phone) at the darkest grass stripe, below the 4.5:1 AA minimum for 14px text. Known AA failure, accepted by Oksana: left as is (a soft white pill behind the cue was offered and declined). On phones the button row also sits on the first hill edge (5.3:1 there, passes).

## 2026-11-17 · Page ends at the hero; header leads the entrance
- The three placeholder sections are taken out of the layout (display: none in placeholders.css; markup kept). The page now ends at the hero, so scrolling stops there instead of running into empty sky. Requested by Oksana. Undo per section when it is built (remove the rule, data-href back to href).
- Entrance order changed: the header slides down first (same start: 2 s after the intro hands over), the headline words follow 120 ms later, then sub, buttons and scroll cue, 120 ms apart. Requested by Oksana ("hero text right after the header").

## 2026-11-17 · Header: hidden on open, links centered; cue 40px from the bottom
- Fix: on opening the page the header was briefly drawn and then slid away (its hidden style arrived after the first frame, and the slide transition animated the change). The show/hide motion now switches on only after load (is-animated, set by nav.js), so the header starts out hidden. Checked on dev and production builds; it still slides in at the hero, before the text.
- Header links centered in the pill (tablet and up): three columns, wordmark left, links centered, Start avoiding right. Pill padding made even (8px all round, the wordmark has its own 16px), so the links sit exactly in the middle. Requested by Oksana.
- Hero scroll cue now 40px from the bottom edge (--offset-hero-cue, between the 32 and 48 steps). Requested by Oksana. At 768x1024 the "Built with Spline" badge covers the cue's arrow (the badge comes from the Spline export and sits bottom right). At 1440x900 and on phones it is clear.

## 2026-11-17 · Hero: headline as wide as the header, smaller sub, cue lifted on tablet
- Headline as wide as the header pill and growing with the screen (Oksana). Tablet and up: one line, font size = header width x 0.103 (--text-hero-title; the Imbue line is 9.5 times its font size), so it runs edge to edge of the pill: 76px at 768, 109px at 1088, 115px from 1280 (header capped at --content-max). Phones (under 768): one line would shrink it to about 37px, so it keeps --text-title-xl (44px), wraps to two lines and uses the full width. --measure-title is no longer used by the hero.
- Sub smaller: --text-body (16px) instead of --text-body-l (20px) (Oksana).
- Scroll cue on tablet (768 to 1279) sits 96px from the bottom (--offset-hero-cue-tablet) so the Spline badge no longer covers its arrow. Desktop and phones keep 40px.
- New token --size-header-width (the pill width), used by the headline size.

## 2026-11-17 · Header: Log in next to Start avoiding
- Log in moved out of the centered link group and sits right before Start avoiding (8px apart), same muted link style (Oksana). The centered group is now the three section links. Phones: unchanged (Log in stays in the Menu panel). Tab order follows: wordmark, section links (currently off), Log in, Start avoiding.
- At 768 wide the right group (Log in + Start avoiding) is wider than the left (wordmark), so the section links sit 23px left of the exact center. From about 900 wide up they are exactly centered (720 of 720 at 1440).

## 2026-11-17 · Hero headline: frame width adapts, text size does not scale to fill
- Undone: the headline no longer grows to fill the header (Oksana: "text size should not be adaptive, only text frame width"). Removed --text-hero-title and --size-header-width.
- The headline frame is as wide as the header pill at every screen width (measured: identical edges at 1440, 1088, 768, 390). The text uses the title size from the type scale (--text-title-xl, 96px on desktop) and wraps inside the frame when it does not fit (one line from 768 up, two lines on phones).
- Note: --text-title-xl is itself a fluid token from the start of the project (44px on phones up to 96px at about 1440). A single fixed size would be a type-scale change; not done.

## 2026-11-17 · Hero headline: fixed size
- The hero H1 no longer scales with the screen (Oksana). New tokens: --text-hero-title 96px (768 and up) and --text-hero-title-phone 44px (under 768). Measured: 96px at 1440, 1280, 1088 and 768; 44px at 390. It wraps inside the header-wide frame (one line from about 960 wide, two lines at 768 and on phones).
- --text-title-xl (fluid) is unchanged and still used by the intro; only the hero H1 moved to the fixed tokens.

## 2026-11-17 · Cloud wipe (hero to Problem) and Screen 2 · Problem
- Structure: the hero, the cloud layer and Problem share one pinned stage (.act, CSS sticky like the intro). The wipe takes 150vh of scroll, the Problem word reveal 120vh after it, then the page ends (placeholders still hidden). Hero markup, timing and entrance unchanged; it fades out from 15% and comes back as built when scrolling up (its entrance does not replay).
- Direction (Oksana): front clouds rise in from below the hills and, on the way out, break up and sink off the bottom while the camera climbs above the cloud layer, so front and back clouds move the same way.
- Front clouds: a bank (puffy top edge + solid body) plus two looser layers that roll in slightly ahead and behind it and sink away slower and faster. Built from the intro's cloud shape, now a shared .cloud-puff component in base.css; the intro wisps use it with identical computed styles. Dense puffs get a solid core (--size-puff-core-dense). Transform and opacity only, no animated blur.
- Camera: new pose problem (tilt -0.12, height 10500, z 3733: open sky, cloud tops along the bottom, no hills). Path: holds while the cloud tops rise, climbs into the clouds (the opening's pose) as the bank covers the text, rises out to the problem pose as the cover sinks. Same curve as the opening (power2.inOut) and the same 0.5 s trailing as the CSS clouds.
- Pale sky (Oksana): the 3D sky above the clouds is a medium blue, so a 45% cloud-white wash sits behind Problem (fades in under the full cover). Without the 3D scene (phones, failed load, reduced motion, no JS) a pale gradient sampled from the washed sky. The wash also greys the "Built with Spline" badge.
- Reach: the hero is inert from 40% (faded), Problem is hidden until full cover (50%) and inert until 60%. The bank blocks clicks where it is. Checked: under full cover Tab only reaches the header, and its button stays clickable. The wordmark and Skip intro links jump back to the start of the act (the hero is stuck to the top while pinned).
- Problem: one h2, words are plain spans inside it, line groups per sentence; accessibility tree reads the full sentence. Statement fixed 64px (36px on phones), sub --text-body-l. Word reveal on opacity only: words start at 20% of the text color (light grey) and turn full in turn, sub fades in after the last word. Contrast at the end: statement 10.8:1 lowest, sub 12.9:1 lowest (desktop and phone).
- Reduced motion: no pin, hero and Problem follow each other, a 0.4 s crossfade through cloud white when Problem crosses the middle of the screen (Web Animations, opacity only). No JS: same without the crossfade.
- Measured: 60 fps through the wipe on desktop and on phone emulation with 4x CPU slowdown (no frame over 17 ms). Layout shift 0 over the whole act. Intro label, first line and intro-to-hero move unchanged against the live site. Hero after scrolling back matches the live hero.
- Known, not changed: opening the page directly at #hero still makes the hero wait for the intro's "lingering" state (about 6 s locally, live got lucky with timing). Pre-existing in intro.js, out of scope here.
- Tokens: --length-wipe-scroll, --length-problem-reveal, --wipe-fade-start, --wipe-fade-end, --wipe-cover-start, --wipe-full, --wipe-break, --size-wipe-edge, --size-puff-core-dense, --opacity-cloud-cover, --opacity-sky-wash, --color-sky-pale-top/-mid/-bottom, --color-cloud-cover-edge, --text-problem-title, --text-problem-title-phone, --opacity-problem-word-start, --measure-problem, --z-cloud-cover.

## 2026-11-17 · Problem: white card
- The statement and sub now sit in a white card with rounded corners on the pale sky (Oksana; replaces "no card" from the brief). Existing card tokens: --color-surface-card, --radius-card (24px), --shadow-card. Padding 96/64px on tablet and up, 48/24px on phones. No new tokens.

## 2026-11-17 · Problem: no sub, second line grey
- Sub "Not To Do is a tracker for the other seven hours of the workday." removed (Oksana). The words now share the whole reveal scroll.
- "We did some research." and "You don't." merged into one line group, which lands grey (--color-problem-muted = --color-text-muted, #5c5c5c, 6.7:1 on the white card) instead of black (Oksana). The first sentence stays #141414.

## 2026-11-17 · Cloud wipe: real 3D clouds, smoother
- The CSS cloud bank (gradient puffs) looked flat next to the 3D clouds (Oksana). Replaced: the camera now flies through the Spline scene's own cloud layer (hero pose, into the opening's buried-in-cloud pose, out to the problem pose above the clouds), and the only CSS layer is a soft cloud-white veil with a 60vh gradient edge that rises in, holds the white beat, and sinks away to uncover the Problem card top first (Oksana chose "uncovered by clouds" over an on-scroll reveal of the card).
- Smoother: wipe scroll 150vh to 200vh, the camera starts climbing at 0 instead of 25%, hero fades 10 to 40%, the veil clears by 85% (new token --wipe-clear) so the white does not drag, and the camera and veil (and the word reveal) trail the scrollbar by 1 s instead of 0.5 s, like the intro-to-hero move.
- Removed: the dense puff variant (.cloud-puff--dense, --size-puff-core-dense), --opacity-cloud-cover and the bank markup. .cloud-puff is back to the intro's original shape (intro unchanged against live).
- Phones: no 3D, so the veil carries the whole move over the static image.
- Measured: 60 fps on desktop and phone emulation with 4x CPU slowdown; intro label, first line and intro-to-hero move unchanged against live.

## 2026-11-17 · Problem: plain background, no card, bigger text
- The sky and clouds behind Problem are gone (Oksana): the screen has a plain background, --color-problem-bg = --color-cloud-cover (#f3f7fc), the same white the wipe ends on, so the hand-over is seamless. Removed the sky wash and the pale-sky gradient tokens (--opacity-sky-wash, --color-sky-pale-top/-mid/-bottom).
- The white rounded card is removed (Oksana); the statement sits straight on the background.
- Statement bigger: 80px from tablet up (was 64), 44px on phones (was 36), fixed. --measure-problem 16em.
- Contrast on #f3f7fc: #141414 about 17:1, the grey line #5c5c5c about 6.2:1 (AA passes).
- The camera still climbs to the problem pose during the wipe, now hidden behind the background. Left in place; it can be simplified if the screen stays plain.

## 2026-11-17 · Hero hold before the wipe; lighter second line
- The hero holds still for 60vh of scroll before the cloud wipe starts (--length-hero-hold, Oksana). The wipe, the camera climb and the Problem word reveal all start after it.
- "We did some research. You don't." lighter (Oksana: less contrast with the black line): --color-problem-muted #888888 (was #5c5c5c), 3.3:1 on #f3f7fc. AA for large text (80px and 44px) needs 3:1, so this is close to the lightest grey that still passes.

## 2026-11-17 · Screen 3 · How to play
- Built after the cloud wipe and Problem. The four How to play links are on again (header, phone menu, hero link, hero scroll cue: data-href back to href). The hero link and cue now travel through the wipe and Problem to this section. High score and Stealth stay hidden placeholders.
- Copy (page-spec.md first): Level 2.0 is "Choose a distraction" instead of "Choose a side quest", so the game word "quest" appears once in the section (CLAUDE.md rule, Oksana's choice).
- Layout, tablet and up with motion: pinned for 300vh (one screen per level). Levels on the left as buttons inside H3 headings (aria-current="step" on the active one); a live app card on the right. Inactive levels show label and title only; their text folds away but stays in the page for screen readers. Level change: old text fades out fast, new text fades in and rises (hero item tokens). Progress bar fills with the scroll inside the level (transform only).
- Live card states, scrubbed with 1 s trailing, all computed from the scroll so scrolling up rewinds them: level 1 types the title (first 55%) and ticks the estimate to 3h; level 2 spins the Instead reel three times through Online shopping, Scrolling, Watching Netflix and lands on Video gaming (transform only, slowing down); level 3 presses the button, counts tracked time to 1h 32m (first 80%) and fades in a soft pink glow (opacity only).
- Demo card built from the app screenshot Oksana supplied (design/reference/app-dashboard.webp): white, 24px radius, card shadow, outlined project pill, When / Instead / Estimation, dividers, tracked time, light lavender-grey "Start avoiding" button with a play triangle. Differences from the app: "Start avoiding" (CLAUDE.md CTA rule) instead of "Start Avoiding"; emoji icons kept as in the app (the card is hidden from screen readers). Cards are aria-hidden with nothing focusable; one visually hidden sentence describes the demo.
- Phone, reduced motion, no JS: stacked blocks, each with a small card in that level's final state (the three small cards repeat the live card's markup so no-JS gets real HTML). Phones fade each block in once as it enters (IntersectionObserver, the animation-on-scroll pattern); not with reduced motion.
- Background: with the 3D scene, the text sits on the real sky; the section's top edge fades from Problem's cloud white into it, so there is no hard line. Without the scene (phones, reduced motion, no JS), a pale-sky gradient of its own (tokens --color-sky-pale-* re-added).
- Camera: new pose htp (tilt 0.02, height 7200, z -600), sunk into the top of the cloud layer. Over the pinned scroll the camera sinks there from the problem pose (power2.inOut, 1 s trailing), so clouds rise behind the card.
- Contrast (measured against background pixels in the screenshots): H2 6.4:1 worst, sub 6.3:1, active label 4.6:1, active title 5.2:1, active text 10.4:1, phone text 4.7:1 or better. Inactive levels: the usual muted grey fails on mid blue, so a dark slate token --color-htp-inactive #263040 (about 4.8:1 on the darkest blue behind the list; first try #2f3a4a was borderline). Card: labels #6b6b6b on white 5.3:1, button text 13.6:1.
- Measured: 60 fps through the pinned scroll on desktop and on phone emulation with 4x CPU slowdown, layout shift 0.002. All four links land with the title below the header and the header link highlighted. Intro, hero and wipe unchanged.
- Tokens: --length-htp-scroll, --size-htp-fade, --color-sky-pale-top/-mid/-bottom, --color-htp-inactive, --color-htp-label, --size-htp-progress, --color-htp-progress-track, --color-htp-progress-fill, --size-htp-card, --htp-type-share, --htp-shuffle-turns, --htp-count-share, --shadow-htp-glow, --text-caption, --color-card-label, --color-card-divider, --color-card-pill, --color-card-button, --color-card-button-pressed, --color-card-empty.

## 2026-11-18 · How to play: composition (design-taste-frontend)
- Problem (Oksana): the title sat at the top, the columns floated in the leftover space with a large empty band, and the text column was wider than the card's.
- Now the title, sub and both columns form one block, centered in the space below the header (64px between the title block and the columns, --space-8). Two columns of equal width (--size-htp-levels 480px, same as --size-htp-card), pushed to the header's left and right edges (aligned with the pill at 1440 and 1280). The levels column has a fixed height (--size-htp-levels-height 340px, the tallest state), so opening a level never moves the title or the card. Level text and progress bar run the full column width.
- Tablet (768 to 1279): columns 4:5, the card a little wider so its values fit (at 768 "Video gaming" was clipped).
- Measured: title, levels and card positions identical across all three levels at 1440, 1280 and 768. Phones unchanged (stacked layout).
- Progress bar is now a vertical rail on the left of each level (Oksana): 3px wide, the full height of the level. The active rail fills top to bottom with the scroll (scaleY); finished levels stay full, later ones empty. The rail moved out of the folding text block so all three show.
- Level 3: the card no longer glows pink (Oksana). It lifts with the default deeper shadow (--shadow-htp-lift = --shadow-float), still fading in with opacity only. --shadow-htp-glow removed.
- Fix: while moving the rail, an edit removed the pinned rules for the single live card, so desktop briefly showed a card under every level. Restored and checked: one card on the right at every level.

## 2026-11-18 · Type scale (typography-scale skill)
- Review: nine size tokens with no common ratio, three fluid (growing with the screen), H3 level titles (about 28px Inter semibold) crowding the H2, step markers in the same 14px style as nav links, one line height for Imbue and Inter headings.
- New scale: base 16px, ratio 1.25 (major third), on the 4px grid: 12, 14, 16, 20, 24, 32, 40, 48, 64, 80, 96. Fixed sizes, one step down on phones (under 768px).
- Roles: --text-hero-title 96/44 and --text-statement 80/44 (both kept as Oksana set them), --text-h2 64/40 (was fluid), --text-h3 24/20 (new; Inter 600, 1.2, -0.01em), --text-wordmark 24 (was fluid 20 to 28), --text-body-l 20/18, --text-body 16, --text-small 14 (rename of --text-label), --text-eyebrow 12 uppercase 600 +0.06em (new, "LEVEL 1.0"), --text-caption 12. Intro keeps its fluid sizes (--text-display, --text-intro, renamed from --text-title-xl).
- Line heights: --line-height-display 1.05 (Imbue), --line-height-heading 1.2 (Inter headings, eyebrows), --line-height-text 1.5. Tracking: --tracking-display -0.02em on H2 and the statement (the hero H1 keeps its untracked look), --tracking-heading -0.01em, --tracking-eyebrow 0.06em.
- Added to CLAUDE.md (Design system) so later sections follow it.

## 2026-11-18 · How to play: card as the main visual, steps along the bottom
- Restructured like Oksana's reference: title and sub at the top, the live app card large in the middle (zoom 1.45, about 700px wide; 1.25 on screens under 860px tall; 1.1 on tablet), and the three steps in a row along the bottom (--size-htp-steps 1040px), each with a horizontal progress bar above it (back from the vertical rail).
- Inactive steps keep their body text in place, only faded out, so the row never changes height (the folding animation is gone). The card comes first on screen with CSS order; in the page the steps come first, so screen readers read them first (the card is a picture).
- Stage bottom padding 96px so the steps clear the "Built with Spline" badge. Removed --size-htp-levels and --size-htp-levels-height; added --scale-htp-card, --scale-htp-card-short, --scale-htp-card-tablet, --size-htp-steps.
- Measured: title, card and steps do not move across the three steps at 1440x900, 1280x800 and 768x1024. Phones unchanged (stacked).

## 2026-11-18 · How to play: tighter group, smaller steps, pink bars
- Spacing (Oksana: too much room around the card): title, card and steps are one group centered below the header, with the same 48px between each (--gap-htp-group). Before, the card sat in a box that filled all spare height and the steps were pushed to the bottom.
- Steps much smaller (Oksana): the row is exactly as wide as the card (it follows the card's scale), step titles 16px semibold (was 24), step text 14px, 3px bars (Oksana: 2px was too faint in pink), 12px between bar and label.
- The tablet sizing (card 1.1x) now applies only under 1024px wide; 1024 to 1279 uses the desktop card, so a 1200px window no longer gets a small card with full-width steps. Removed --size-htp-steps.
- Progress bars pink (Oksana): --color-htp-progress-fill = --color-cta-bg. Decorative and hidden from screen readers; subtle on the pale clouds at 2px.
- Measured: no movement across the three steps at 1440x900, 1200x979, 1280x800, 768x1024.
- Demo card fields (When / Instead / Estimation) are three equal columns (Oksana; before, When and Estimation hugged their text). On phones the columns are about 100px, so "Today, 2:00 PM" and "Video gaming" wrap to two lines in the small cards.

## 2026-11-18 · Problem: hero-style word entrance
- The scrubbed faint-to-full word reveal is replaced by the hero headline's entrance (Oksana): each word rises through its own window and straightens from a 4 degree tilt, 80 ms apart, 1.1 s each, --ease-hero (the hero tokens, no new ones). Built with the animation-on-scroll pattern: a scroll point triggers it (the wipe's "clear" boundary, when the veil has gone) and scrolling back up resets it, so it replays like the hero.
- The whole line takes about 2.1 s (14 words). The animation-principles skill suggests keeping sequences short; kept the hero's exact timing because Oksana asked for the same motion. A faster stagger is a one-token change if it feels long.
- The heading still reads as one sentence (inner spans only, added by problem.js). Removed --opacity-problem-word-start. The Problem screen's pinned read time after the wipe went from 120vh to 80vh (--length-problem-reveal), since the scroll no longer drives the words.
- Reduced motion and no JS: shown static.

## 2026-11-18 · How to play: no "Level" labels
- The "Level 1.0 / 2.0 / 3.0" labels are removed from the steps (Oksana); steps show their headings only (spec first). The step buttons are now named by the heading alone ("Pick your quest"). Removed the eyebrow style and its tokens (--text-eyebrow, --tracking-eyebrow, --color-htp-label), also from the CLAUDE.md type scale. The sub "Three levels. Nobody has ever lost." stays.

## 2026-11-18 · How to play sub matches the hero sub
- "Three levels. Nobody has ever lost." is now 16px (--text-body), the same as the hero sub (Oksana). Before it was 20px (18px on phones). Section subs follow the hero: 16px. --text-body-l stays in the scale, currently unused.

## 2026-11-18 · Typography critique (critique-typography skill), fixes 1 to 3
- Review across the whole page: two fonts, scale and tokens mostly sound, all contrast passing. Fixed (Oksana: "Apply fixes 1 to 3"):
  1. How to play steps were smaller on desktop than on phones (titles 16 vs 20, text 14 vs 16). Now the same everywhere: titles 16px semibold, text 14px.
  2. Every Imbue title shares one letter spacing (--tracking-display, -0.02em, set once on h1/h2 in base.css). The hero H1 was the one untracked title; it is now about 2px tighter at 96px and still fits one line.
  3. The nav wordmark's raw line-height 1 is now the token --line-height-tight.
- Not changed: centring the step titles on phones (left-aligned steps under a centred heading; optional), and the demo card's text sizes, which render off the scale only because the whole card is shown 1.45x (a picture of the app). Hero and statement stay 44px on phones (Oksana's choice, between the 40 and 48 steps).

## 2026-11-18 · Fix: scrolling out of the intro ran past the hero
- Since the wipe and the sections after it exist, the page no longer ends at the hero, so a scroll gesture (and trackpad momentum) coming out of the intro carried straight through the hero hold and the wipe into Problem (reported by Oksana).
- Now a downward scroll that crosses the hero's top lands exactly on the hero and further downward scrolling is ignored until the gesture has ended (no wheel events for 220 ms, and at least 600 ms). The next scroll continues into the wipe. Scrolling up, Tab and links are never blocked. Not with reduced motion (no pin there). Checked: a long fast fling stops at the hero; the next gesture continues; scrolling up is free.

## 2026-11-18 · Problem to How to play: a hand-over instead of a page push (animation-on-scroll, animation-principles)
- Before: the white Problem screen simply slid up and How to play pushed in under a white fade.
- Exit (scrubbed, reversible, the last 60% of the Problem pin; --problem-exit-start 0.4, pin now 100vh): the statement's words drift up 40px (--shift-problem-exit) and fade one after another, accelerating away (ease-in), while the cloud white behind them dissolves into the real 3D sky above the clouds. Phones keep the white (no 3D sky to reveal); the words still drift out.
- How to play's own white top edge is gone when the 3D scene shows (Problem has already dissolved), so there is no band between the two.
- Entrance (desktop and tablet; animation-on-scroll pattern: a scroll point, replays on re-entry): when the section's top reaches 65% of the screen, the title and sub settle in (hero item motion with the blur clearing), 120 ms later the card rises and grows from 96% (--scale-htp-enter), then the three steps 50 ms apart (--stagger-htp-step). Most important first, one direction (up), transform and opacity (the small title also clears a blur).
- Measured: 60 fps through the hand-over on desktop, no slow frames.

## 2026-11-18 · How to play entrance, layered (motion-design skill)
- Oksana: the entrance looked too basic. The skill's diagnosis: one flat layer (everything fading and rising the same way).
- Premium personality: one curve (--ease-hero), no overshoot, everything rising. Three layers:
  1. Title: the signature word rise used by the hero and Problem (each word through its own window, 4 degree tilt), then the sub (fade, rise, blur clearing).
  2. Card (primary): rises 56px from lower down, tipped back 12 degrees in 3D (perspective 1400px), grows from 92%, over 1 s, starting 200 ms in. Its three rows cascade in 350 ms after it starts, 60 ms apart (secondary).
  3. Steps: bars draw in from the left from 650 ms, titles and text follow, 60 ms apart (secondary). The sky and camera are the ambient layer.
- About 1.5 s in all; each group's stagger stays under the 500 ms budget. Transform and opacity only, except the small blur on the sub.
- Tokens: --shift-htp-card, --rotate-htp-card, --perspective-htp, --duration-htp-card, --delay-htp-card, --delay-htp-card-content, --delay-htp-steps; --scale-htp-enter 0.92 (was 0.96), --stagger-htp-step 60 ms (was 50).
- The heading's words get a window each from htp.js; the heading text is unchanged and still reads "How to play".

## 2026-11-18 · Transitions smoother and a bit slower
- Oksana: hero to Problem and Problem to How to play should be smoother and a little slower.
- Hero to Problem: the wipe takes 260vh of scroll (was 200vh). Camera, veil and the scroll-tied parts of Problem and How to play trail the scroll by 1.5 s (was 1 s; WIPE_SMOOTHING in wipe.js). Stage boundaries unchanged.
- Problem to How to play: Problem stays for 140vh (was 100vh); the exit takes the last 65% of it (--problem-exit-start 0.35). Words leave with a gentler curve (sine.in, was power2.in) and their departures are spread over 60% of the exit (was 50%).
- How to play entrance about 20% slower: card 1.2 s (was 1 s), card starts at 240 ms, its rows 420 ms after it, steps at 800 ms, 70 ms apart (was 200 / 350 / 650 / 60). The title and sub keep the hero's timing.
- Checked: wipe stages, Problem exit, hero landing after a fast fling, 60 fps through the hand-over.

## 2026-11-18 · Fix: fast scrolling through the intro still ran past the hero
- Reproduced with one continuous scroll gesture (Oksana: "still broken"). When the reader scrolls faster than the intro lines play, intro.js holds the page at the hero's top until the last line has played. When it let go, the same ongoing gesture carried straight into the wipe, before the hero had even arrived (measured: 1300px past the hero 1.3 s after the release, ending in How to play). The earlier landing only caught a scroll crossing the hero from above, not one starting from it.
- Now, while the page is on the hero and the hero's entrance has not finished (is-hero-done), downward scrolling waits. It continues once the hero has arrived (hills, headline, buttons) and the gesture pauses, after at least 0.6 s and never more than 5 s (so a scroll that never pauses is not stuck; the first fix could hold forever). The crossing-from-above landing is unchanged.
- Checked: fast continuous scroll waits on the hero through its entrance, then continues; steady continuous scroll stops on the hero, then continues within 5 s; a quick fling stops at the hero and the next gesture continues; scrolling up is free.
- Hold on the hero halved (Oksana: too long): at most 2.5 s (was 5 s), at least 0.3 s (was 0.6 s). Fix in the same change: the hero's wait started while the intro was still holding the page for its last lines, so on a fast scroll the two holds overlapped and the hero got no wait at all. It now starts only once the intro's hold has let go. Checked: fast and steady continuous scrolls both rest on the hero for about 2.5 s; a 1.3 s flick (trackpad momentum length) stops on it; a non-stop scroll longer than 2.5 s now carries on past the hero, as intended by the shorter cap; scrolling up is free.

## 2026-11-18 · The second swipe starts the wipe
- Oksana: on the trackpad it took three swipes to start the transition. Causes: the landing waited for the hero's entrance to finish (a few seconds after the intro), so a second swipe in that time was swallowed; and after it, 60vh of hero hold scrolled by with nothing visible changing.
- Now: the landing ends when the gesture that brought the reader to the hero (with its momentum) has ended, at least 0.3 s, at most 2.5 s; it no longer waits for the entrance. One landing per arrival (reset when the reader scrolls back up above the hero). The scroll hold on the hero is removed (--length-hero-hold 0vh); the landing pause holds the hero instead.
- Checked with trackpad-like swipes (burst plus decaying momentum, then a pause): swipe 1 lands on the hero, swipe 2 starts the wipe, also when swiping right after the intro while the hero is still arriving. A 1.3 s flick still stops on the hero; a fast continuous scroll waits on the hero, then carries on.

## 2026-11-18 · Cloud wipe a bit shorter
- The hero to Problem wipe takes 220vh of scroll (was 260vh), Oksana: "a bit too long". Nothing else changed (trailing, stage boundaries, landing, Problem and How to play untouched). Checked: wipe stages land at the right points, swipe 2 still starts the wipe.

## 2026-11-18 · Sections appear in place, not from the bottom (intro excluded)
- Oksana: section content should appear where it belongs instead of rising from the bottom of the screen.
- Hero: the entrance used to start once half the headline block was on screen, so it animated while the hero was still sliding up during the move from the intro. It now starts once the hero fills the screen (hero section at least 98% in view; hero.js). The handover delay, word rise and order are unchanged.
- Problem: already appears in place (under the cloud cover); unchanged.
- How to play (tablet and desktop): the section overlaps the last screen of the hero and Problem act (margin-top -100svh), so its stage is pinned at the top the moment Problem's stage starts to leave (Problem is empty by then: its words have left and its white has dissolved). Its content stays in the hidden entrance state until then, and the entrance triggers when the section is in place ('top 2px') instead of at 65% up the screen. Phones keep the stacked layout, which scrolls normally with its block fade-in.
- Checked: the hero shows no text mid-move and plays once in place; How to play's stage is at the top exactly when the act ends and its entrance plays there; swipe 2 still starts the wipe; the header How to play link lands on the section with the title clear of the header and the link highlighted.
- Reverted for the hero (Oksana: the hero content then arrived too late, still playing when the next transition started). The hero entrance starts again once half the headline block is on screen, during its arrival, as before. How to play keeps appearing in place.

## 2026-11-18 · Same, longer hold for every section
- Oksana: make the hold the same for each section and longer, so a section is not scrolled past by mistake.
- The hero's landing is now a shared module (src/landing.js) used by three resting points: the hero, Problem (when the clouds have cleared, the end of the wipe) and How to play (when it is in place, pinned layout only). Each holds a downward scroll for at least 1 s (--duration-landing-min; the hero's was 0.3 s), longer while the same gesture keeps arriving, at most 3 s (--duration-landing-max; was 2.5 s). One landing per arrival; scrolling up, Tab and links are never blocked.
- Trade-off: a second swipe within that first second is ignored (that is the protection), so it is slightly less instant than before.
- Checked with trackpad-like swipes (1.2 s apart): swipe 1 lands on the hero, swipe 3 on Problem, swipe 4 on How to play, the rest step through its levels.

## 2026-11-18 · How to play on phones: the desktop idea, pinned
- Oksana asked for the current desktop layout on phones too (the brief had asked for stacked blocks there). Phones now use the pinned layout: title on top, the single live card full width (no zoom), then three short pink progress bars in a row with only the active step's title and text below them. All three steps share that spot; inactive titles and texts are invisible (still read by screen readers; a focused title shows), so nothing moves when the step changes. The phone also gets the How to play resting point and entrance like desktop.
- On phones the card's task title keeps two lines of room from the start (it wraps once typed, which shifted the steps by 12px), and When and Estimation hug their text so "Instead" fits its value (equal columns stay on tablet and desktop).
- Reduced motion and no JS keep the stacked blocks with small cards.
- Checked at 390x844: title, card and steps do not move across the three steps.

## 2026-11-18 · Fix: no 3D sky after widening a narrow window
- Oksana saw How to play without clouds. The page had been loaded while the Browser pane was narrower than 768px (phone layout), where the 3D scene is not loaded; widening the pane afterwards did not load it, so the pale phone sky showed instead.
- main.js now loads the scene when a page opened narrow is widened past 768px (a resized browser, a tablet turned sideways). Checked in the Browser pane: opened at 375px (no scene), widened, scene loaded and the clouds show behind How to play.

## 2026-11-18 · Code review fixes (all ten)
- Landing (landing.js): only a scroll made by the reader (wheel, touch or keys within --duration-landing-input, 400 ms) can be caught, so in-page links (header, menu, hero link, scroll cue to How to play) are no longer stopped on Problem. On touch only downward swipes are held; scrolling up is never blocked. A section holds again whenever the page comes back to it (it was only after going back above it). Timings are tokens: --duration-landing-quiet (220 ms), --duration-landing-input (400 ms).
- Scroll lengths in JS use the CSS vh unit (cssVh() in tokens.js, measured once and on resize) instead of window.innerHeight, so on phones with a collapsing address bar the resting points and wipe stages match the CSS pins.
- Header highlight: How to play only counts once it is in place (is-entered), not while it sits hidden under Problem's exit.
- How to play: removed the dead stacked-layout code (media switch, phone fade-in observer and its CSS, the unused htpLengthPx), the reel row height is measured on refresh instead of every scroll frame. The wipe reads its edge token once.
- Word window: the masked word (hero, Problem, How to play titles) is one shared class .word-window in base.css with tokens --size-word-room-x / -y; the three copies are gone. Computed style of the hero words is identical to the live site.
- Checked (dev and production): all three How to play links reach the section with its link highlighted; swipe stops on hero, Problem, How to play; no highlight during Problem's exit; landing again after returning to Problem; phone layout steady.

## 2026-11-18 · Fix: the hero was scrolled past before it appeared
- Oksana: from the intro the page still ran into the wipe, the hero half faded and no hills. Reproduced with a fast scroll: the intro held the page at the hero while its last lines played; then the hills take about 3 s and the hero text waits for them; the hero's 1 to 3 s hold had already run out, so the continuing scroll went into the wipe and on to Problem.
- The hold now counts from when the hero has fully appeared (is-hero-done: headline, buttons, header), not from when the page reached it (landing.js option ready; --duration-landing-wait 8 s as a safety limit). The crossing landing also no longer starts while the intro still holds the page.
- Checked: fast continuous scroll waits on the hero through its whole entrance and only moves on about 3 s after it is fully visible; steady scroll the same; swipes stop on the hero, Problem and How to play; How to play links still reach the section.
- Trade-off: a swipe made while the hero is still arriving (right after the intro) is ignored; once the hero is fully visible, the next swipe starts the transition.

## 2026-11-18 · Fix: the hero hold behaved differently depending on scroll speed
- Oksana: "working but not each time". Two paths into the hero: (A) the intro lines have played, the scroll crosses into the hero and the hold starts at once; (B) the reader was faster than the lines, the intro holds the page on the hero until they finish, and the hero hold only started with the next downward scroll, so the first swipe after the hero had appeared was swallowed (reproduced every time).
- Now the moment the intro lets go of the page on the hero counts as the arrival (landing.js arrive(), triggered from wipe.js when is-scroll-held is removed), so path B behaves like path A: the page waits until the hero has fully appeared, and the next swipe starts the wipe.
- Checked: path B one swipe after the hero appears starts the wipe (twice); path A swipes stop on hero, Problem, How to play; fast continuous scroll waits on the hero through its entrance; early swipes while the hero is arriving are held, then the next one moves on.
- Shorter (Oksana: too many swipes to start the transition): the hero hold now counts from when the headline starts appearing (is-hero-in), not from when the whole entrance has finished. Measured with a swipe every 0.7 s: at a reading pace through the intro the wipe starts on swipe 2 (3 s) as before; scrolling fast through the intro, on swipe 3 after 4.5 s (was swipe 6 after 9 s). The remaining wait on the fast path is the hills rising, which the hero headline waits for (--delay-hero-in, 2 s).
- Hero rest 0.5 s (--duration-landing-min-hero; Problem and How to play keep 1 s), counted from when the headline starts appearing.
- The real cause of "too many swipes": quick swipes in a row (gaps shorter than the 220 ms pause) were taken for one long gesture, so the hold kept extending to its 3 s limit. Now a fresh swipe is recognized by a jump in wheel strength (a momentum tail only fades) or a pause, and once the rest is over it goes through at once (landing.js). This applies to every section.
- Measured: quick swipes start the wipe on swipe 2 after 1.4 s (was swipe 5 after 3.5 s); normal swipes on swipe 2; fast through the intro on swipe 3 (the intro's last lines still play first); one long flick from the intro still stops on the hero; stops on Problem and How to play unchanged.

## 2026-11-18 · Screen 4 · Full day
- New section after How to play: "A full day's work. Allegedly." on plain white. Five moments of a Tuesday in an ordered list (label, time in a <time> element, event, line, index; the index is hidden from screen readers since the list is numbered). No header link.
- Background: --color-section-plain (#ffffff), at least one screen tall (min-height 100svh, so it can cover the whole scene), hard edges, no fade. Checked: no sky or grass pixels inside the section during a fast scroll across its top edge.
- Layout, tablet and up: title (the brief named --text-title-l; that token is now --text-h2 in the type scale, same role and size) and sub left-aligned to the content grid; five equal columns with 1px rules on every side (--color-day-rule), 420px tall (--size-day-height). The columns share one set of rows (CSS subgrid) so labels, times, events, lines and indexes line up whatever their length (checked: identical tops across the five). Time in Imbue at --text-day-time 64px, 48px from 768 to 1279, 40px on phones. Index in --font-mono, the system monospace stack (nothing downloaded; the project had no monospace font).
- Phone: one moment per row, horizontal rules, label and index on one line above the time.
- Motion (day.js): when the list's top is a fifth of the way up the screen, the columns appear left to right 150 ms apart (--stagger-day, hero item motion), and each time ticks up like a clock from the previous column's time over 1.2 s (--duration-day-tick, easing out); 09:00 does not tick; once. Each time snaps to its exact value at the end. Reduced motion and no JS: all final.
- 3D scene pause: while the white section covers the whole screen, the Spline runtime is stopped (scene.js pauseScene/resumeScene, app.stop()/app.play()) and resumed as soon as any of it could show. Measured at 1440x900 over 3 s: main-thread task time 438 ms running vs 197 ms paused, script 290 ms vs 90 ms, frame rate unchanged (60).
- Contrast: muted text #5c5c5c on white 6.7:1.
- Known, not changed: opening the page at a link below the hero (for example #how-to-play) still leaves the intro holding the page at the hero (pre-existing in intro.js); entering normally or with Skip intro is fine.
- Tokens: --color-section-plain, --color-day-rule, --font-mono, --text-day-time, --text-day-time-tablet, --text-day-time-phone, --size-day-height, --stagger-day, --duration-day-tick.

## 2026-11-18 · Fix: opening the page at a link below the hero
- Opening the page directly at a link such as #how-to-play or #full-day left the intro holding the page at the hero (it thought its lines had not played yet), so the target could not be reached. Cause: the intro checked the position when the page started, before the browser had jumped to the link, and its first check then rewound the lines.
- Now, if the page is opened at a target below the intro, the intro counts its lines as played and takes the same path as Skip intro (intro.js). After everything has loaded, the page aims at the link's target once more if it landed off (the pinned sections only reach their final size after the browser's first jump; main.js).
- Checked at 1440x900 and 390x844: #hero, #how-to-play and #full-day open exactly at their target and scroll freely; a normal visit still plays the opening and intro (unchanged against the live site); swipe stops unchanged.
- Full day title and sub centered (Oksana), instead of left-aligned to the content grid as in the brief. The moments below are unchanged.

## 2026-11-24 · Intro to hero restored to the working version
- Oksana: the intro to hero transition was broken again. Cause: commit 3615ba7 made the hero hold count from when the headline is triggered (is-hero-in), which is about 2 s before it is visible (it waits for the hills); with the fresh-swipe rule from bd2508f the wipe could then start before the hero had visibly arrived, and a fast non-stop scroll left the hero half-arrived (measured at 9.3 s) and ended on Problem.
- Restored the rule from the version Oksana confirmed (9537708): the hero hold counts from when the hero has fully appeared (is-hero-done). Kept the later improvements that do not conflict with it: the 0.5 s hero rest after that and the fresh-swipe detection (quick swipes are not mistaken for one long gesture).
- Checked: steady and fast continuous scrolls wait on the hero until it has fully appeared; fast scroll then one swipe starts the wipe; quick swipes 2; one long flick stops on the hero; Problem and How to play stops unchanged.
- Cost: scrolling fast through the intro while swiping steadily takes about 5 swipes (7.5 s) before the wipe starts, because the intro's last lines and the hero's whole entrance play first.

## 2026-11-25 · How to play to Full day: into the clouds
- Oksana: a smooth animated transition between How to play and Full day, with clouds filling the background (animation-principles, animation-on-scroll).
- Three coordinated, scroll-tied, reversible parts, all moving up: (1) How to play's stage fades and drifts up 40px as it leaves (ease-in, done when it is half off the screen); (2) the 3D camera sinks from the How to play pose into the heart of the clouds (new pose inClouds, same as the opening's buried-in-cloud pose; power2.inOut, 1.5 s trailing), reaching it when Full day's top is 60% down the screen, so the clouds fill the screen; (3) Full day rises out of them: its top is a 40vh soft fade from transparent cloud white into its white (replacing the hard top edge from the brief).
- Tablet and up with motion: an 80vh cloud stretch before Full day (--length-cloud-bridge) where the clouds fill the screen. Its size depends on the screen and motion setting, not on the scene loading, so nothing shifts when the scene arrives; if the scene has not loaded, the stretch is filled with cloud white. The camera path reads the stretch's size from the page. Phones, reduced motion, no JS: no stretch, the soft edge alone.
- Tokens: --length-cloud-bridge (80vh), --size-day-fade (40vh).
- Checked at 1440x900 and 390x844: frames leaving, clouds, emerging, arrived; 60 fps with no slow frames through the hand-over; layout shift 0; the scene still pauses inside Full day; hero, Problem and How to play stops and How to play's layout unchanged; Full day ticking and reduced motion unchanged.

## 2026-11-25 · Full day follows How to play's rules
- Oksana: apply How to play's rules for how content appears and for spacing to Full day.
- Spacing: title block and columns are one group centered below the header (same stage padding as How to play), 48 px between them (new shared token --gap-section-group, which --gap-htp-group now points to). The title to columns gap was 96 px. Columns unchanged (420 px, subgrid rows).
- Appearing: content stays hidden while the section rises out of the clouds and plays in place once the section reaches the top ('top 2px', like How to play): the title's words rise through .word-window, the sub settles (fade, rise, blur), the columns follow left to right from 240 ms (--delay-day-columns = --delay-htp-card), 70 ms apart (--stagger-day now = --stagger-htp-step, was 150 ms), each time ticking as its column arrives. Scrolling back up resets it (and rewinds the times), so it plays again, like How to play (the brief had "once").
- Checked at 1440x900, 768x1024, 390x844: hidden while rising, frames 150/500/1000/2600 ms, 48 px gap, replay after scrolling back up with correct times, the scene still pauses, the cloud hand-over at 60 fps with no layout shift, stops unchanged, reduced motion final.

## 2026-11-25 · Full day fills the screen height
On tablet and up, the Full day group now fills the screen: the columns stretch to take the spare height, and the time row grows so each time stays centered between its label and its event. The room above the title (`--offset-nav`, clear of the header) is now also the room below the columns, on every size (it was `--space-9` below). The columns keep their 420px minimum, so short screens scroll a little instead of squeezing them. Phones keep the stacked rows, with the same equal margins. Why: the group sat in the middle with empty white above and below; filling the height makes the day read as a full page and keeps the margins even.

## 2026-11-25 · Full day keeps its original room above the title
Correction to the entry above: the title had moved up to just below the header (96px from the top). It is back where it was, 160px from the top of the screen on tablet and up (new token `--offset-day-edge` = `--offset-nav` + `--space-8`; before it sat at about 164px at 1440x900, the nearest step on the scale is 160). The same 160px is left below the columns, and the columns take the height in between (420px minimum). Phones keep 96px top and bottom, as before.

## 2026-11-25 · Full day: header to title = columns to the screen's bottom
The title stays where it was (160px from the top, 80px below the header). The room below the columns is now that same 80px gap (`--gap-day-edge`), measured from the screen's bottom edge, instead of 160px, so the columns grow (about 509px tall at 1440x900). `--offset-day-edge` is now built from the header's position plus that gap. On short screens such as 1280x720 the 420px minimum wins and the section scrolls a little. Phones unchanged.

## 2026-11-25 · Full day: no numbering
The 01 to 05 index at the foot of each column is removed (markup, styles, and the `--font-mono` token, which only it used). The columns now end on the deadpan line; the list is still an ordered list for screen readers. Why: your request; the columns read cleaner without them.

## 2026-11-25 · Full day on phones fits one screen
Before, each phone row stacked label, a 40px time, event and line, so the list ran about 1.5 screens and scrolled under the header. Now each row puts the time (32px, `--text-day-time-phone`) on the left in a fixed column (`--size-day-time-col`, 64px) with label, event and line beside it, and the five rows share the height evenly. The edge rule is the same as desktop: header to title = list to the bottom of the screen, 32px on phones (`--gap-day-edge` steps down in the phone token block). Fits 390x844 and 430x932 exactly; on a 375x667 phone the last line sits about 27px below the screen and the section scrolls a little.

## 2026-11-25 · Full day fits short phones too
On phones 700px tall or less (iPhone SE: 375x667), the gap between the title block and the list goes from 48 to 24px (`--space-5`) and each row's top and bottom padding from 12 to 8px (`--space-2`). The day now fits the screen exactly there too, with the 32px edge gaps kept. Taller phones, tablet and desktop unchanged.

## 2026-11-25 · Full day: no stray rule before the columns appear
The outer left rule (tablet and up) and the top rule (phones) were drawn by the list itself, so they showed alone while the section rose and before the columns played in. They now belong to the first column, so they stay hidden and appear with it. Look unchanged once shown.

## 2026-11-25 · Section rules made project wide
The spacing and appearance rules worked out on Full day are now written into CLAUDE.md ("Content sections") for every section after Problem. Tokens renamed by role so new sections share them: `--gap-day-edge` → `--gap-section-edge`, `--offset-day-edge` → `--offset-section-top`, and new `--delay-section-main` (240ms) and `--stagger-section-item` (70ms), which How to play's `--delay-htp-card` / `--stagger-htp-step` and Full day's `--delay-day-columns` / `--stagger-day` now point to. No values changed; Full day measures the same at every size. How to play's edge spacing still differs (noted as an open question).

## 2026-11-25 · How to play is the exception to the section edge rule
Tried: How to play with equal edge gaps (header to title = steps to the bottom of the screen). Its card is a fixed-shape picture, so the spare height became empty space around it (158px on tablet, 146px on phones, instead of 48px), and on 1280x800 the steps fell short of the 80px bottom gap. Undone. How to play keeps its compact centered group; CLAUDE.md records it as the one exception (it still follows the appearance rules).

## 2026-11-26 · Buttons follow the Figma UI Kit
Source: Design Assets, UI Kit (node 60:1435). The buttons did not match it. Changes:
- Primary (`.button`, hero and header "Start avoiding"): fill `#F9A8F0` → Main Pink `#FF96EA`; label Semibold 16 `#141414` → Inter Medium 14/20 Main Black `#111827`; 44px tall with 12/24 padding → 56px tall with 32px sides; card shadow, hover lift and press shrink → no shadow, hover and pressed darken the fill with black at 10% and 20%. Disabled state added (Greyish fill, Text Grey label).
- Secondary and Outlined variants added as `.button--secondary` and `.button--outlined` (not used on the page yet).
- Header "Start avoiding": all of the above, but kept 44px tall so the 64px header pill does not grow.
- App card "Start avoiding" (the Figma Timer button): padding 8/16 → 36px tall with 12px sides; fill `#ECECF6` → Greyish `#E9E9F4`; pressed `#DCDCEE` plus shrink → Main Black at 20% over the fill.
- Tokens: Figma palette added as `--figma-*`; button tokens `--color-button-*`, `--text-button`, `--size-button-height`, `--padding-button-x`, `--gap-button`, timer button tokens. Removed `--color-cta-text`, `--color-card-button(-pressed)`, `--shift-button-hover`, `--scale-button-press`. `--color-cta-bg` stays `#F9A8F0` for How to play's progress bars (not a button; left unchanged on request).
Contrast: Main Black on Main Pink 9.1:1, on pressed pink 5.9:1. Not changed: the rest of the page's colors and type, which differ from the Figma palette (see CLAUDE.md).

## 2026-11-26 · Page colors follow the Figma palette
Your request, after the buttons. Tokens now point at `--figma-*` instead of holding their own values:
- `--color-text`, `--color-focus-ring`, `--color-intro-text`: `#141414` → Main Black `#111827`.
- `--color-text-muted` (header links, Full day labels and lines): `#5C5C5C` → Text Grey `#6B7280`.
- `--color-card-label` ("When:", "tracked"): `#6B6B6B` → Text Grey `#6B7280`.
- `--color-cta-bg` (How to play's progress bars): `#F9A8F0` → Main Pink `#FF96EA`.
- `--color-htp-progress-track`: black at 12% now built from Main Black.
Contrast, measured on the page: Main Black 17.7:1 on white, 15.9:1 on the page blue (darker than before, so the sky checks only improve); Text Grey 4.83:1 on white (AA needs 4.5; it was 6.7:1). Text Grey is used on white only. Not changed (no Figma match): page and sky blues, cloud white, `--color-problem-muted` `#888888`, `--color-htp-inactive` `#263040`, card divider and empty bar, Full day rules, activity yellow.

## 2026-11-26 · Ways out (new Screen 5)
Your brief: tasks on the left, endless ways out on the right, one count in the center, after Full day. Screens after it renumbered (High score 6, Stealth 7, Final 8).
- Count: no number given, so it is the number of suggestions, 30, counted from `src/data/ways-out.js`.
- Data: both lists live in `src/data/ways-out.js`. A few lines in `vite.config.js` write them into `index.html` when the page is served or built, so they are still plain HTML (no JS needed, read by screen readers). No new dependency.
- Agreed in the plan: tasks and their pill rows drift up together (so each task stays level with its row); hover holds a pair, keyboard users use the Pause motion button (tasks are not made focusable: 10 Tab stops that do nothing); the scene pause moved from `day.js` to a shared `src/cover.js` (Full day unchanged); short phones show 8 of 10 rows (the other two stay in the lists for screen readers); the entrance trigger is `clamp(top 2px)` so it still fires if the page ends before the section reaches the top.
- Layout: the center is a white band over the middle of both columns, full height, with soft sides; pill rows start clear of it and run on to the screen edge; the stage fades to white at its top and bottom while the rows drift. Tablet: narrower band (272px), the line wraps in two balanced lines. Phone: the center is one row on top (number, line and "and counting", an icon Pause button), then each task with its pills in one line under it.
- Loops: each runs from one set's length to two, so there is always a copy on both sides of what is on screen; measured again once the fonts load (the fallback font gave a wrong length and a visible jump). Checked: last and first frames match to under 1px on every row.
- Found and fixed: the band's soft sides overlapping the stage's top and bottom fades drew faint grey marks; the sides now stop where those fades begin.
- New tokens: `--color-section-plain-edge`, `--text-ways-count` (+ tablet, phone), `--tracking-ways-caps`, `--size-ways-row`, `--size-ways-row-gap-phone`, `--size-ways-pill-height` (+ phone), `--padding-ways-pill-x` (+ phone), `--size-ways-task-col`, `--size-ways-center` (+ tablet), `--size-ways-fade` (+ tablet), `--size-ways-stage-min`, `--color-ways-dots`, `--color-ways-dots-lit`, `--color-ways-lit` (Main Pink), `--duration-ways-count`, `--duration-ways-drift-y`, `--duration-ways-drift-x-1/2/3`, `--duration-ways-highlight-gap`, `--duration-ways-highlight-hold`, `--duration-ways-lit`.
- Contrast: tasks Text Grey 4.83:1 on white (Main Black when lit), pills Main Black 17.7:1 on white and 9.1:1 on Main Pink, "and counting" 4.83:1.

## 2026-11-26 · Full day gets a resting point
Your report: with Ways out after it, a scroll ran straight through Full day. Full day had no landing because it used to be the last section. Now it uses the shared landing (landing.js, `day.js`), like hero, Problem and How to play: a downward scroll stops when Full day is in place at the top of the screen, for at least 1 s (--duration-landing-min), then the next scroll moves on. Scrolling up, links and Tab are never held; not used with reduced motion.
- Checked with trackpad-like swipes from the top: hero, Problem, How to play, Full day (new), then Ways out. Without the change, the swipe ended 87px past Full day.
- Found, not changed: Page Down and Space slide past every resting point (How to play too, about 450px) and then hold there. The smooth keyboard scroll keeps going after the landing puts the page back. This applies to all sections (landing.js).

## 2026-11-26 · Keyboard lands on resting points
Your OK, after it was found with Full day's landing. Page Down and Space scroll smoothly, and that smooth scroll kept going after the landing put the page back, so they slid about 450px past every resting point. Now (landing.js, all sections) a key press that would carry the page past a resting point scrolls smoothly to it and lands there; the hold then works as for a swipe. Keys a focused field or button needs are left alone (typing, Space pressing a button: before, a held page could swallow Space on a How to play button). Shift+Space and Page Up are never held.
- Checked at 1440x900 and 390x844, dev and production: Page Down, Space and the down arrow land exactly (0px) on Problem, How to play and Full day; a second press at once is held; a press after the rest moves on. Space presses How to play's level button and Ways out's Pause button. Trackpad swipe stops unchanged.

## 2026-11-26 · Full day held in place on the way to Ways out
Your report: after the stop on Full day, the next scroll moved the whole section up, and Ways out (content hidden until it reaches the top) showed as a blank white screen below it. Now (`day.js`, the same exit as How to play): Full day stays pinned while Ways out rises underneath (both white, so nothing seems to move); its content fades and drifts up 40px with the scroll (power2.in, reversible) and has left as Ways out reaches the top and appears. The pin lets go 1px before Ways out's top, and Full day is only on top (--z-day-pinned) while pinned: on the last screen it must not cover Ways out. Not with reduced motion (no pin, everything still).
- Checked at 1131x987 (your window), 1440x900 and 390x844, dev and production: Full day stays at the top through the whole hand-over; opacity 1 → 0.88 → 0.58 → 0.14 → 0 at 0/50/75/95/100% of a screen; Ways out on top and shown at the end; scrolling back reverses it. Swipe and keyboard stops unchanged, Full day layout unchanged, scene paused while white covers the screen and running above Full day.

## 2026-11-26 · Ways out band: twice as wide, fully rounded, softer edge
Your request. The center band is now a fully rounded shape (radius --radius-chip) whose white fades out over its outer 64px (a blurred white shape, --size-ways-band-soft), instead of a rectangle with 64px gradient sides. Width doubled: 896px desktop (--size-ways-center 56rem), 544px tablet (34rem), but never leaving less than 176px per side for the tasks and pills (--size-ways-side-min; the stage is a size container): 352px at 768 wide. Its white runs the full stage height, so the line where the pill rows are cut off (the middle) is always under solid white. The text stays inside the solid part (the line wraps on narrow tablets). Removed --size-ways-fade-tablet (the old side gradients).

## 2026-11-26 · Ways out on the clouded sky
Your request: no white background, the clouded sky instead, colors adjusted, the band blue.
- Ways out is see-through; the 3D scene shows behind it. New camera stretch (scroll.js, POSES.ways = How to play's view): while Full day fades away (Ways out rising from below to the top), the camera rises from the heart of the clouds to the top of the cloud layer.
- Full day's exit now fades its white too (`--day-fade`, color-mix), not only its content, so it dissolves into that sky. The scene pause (cover.js) lets go as soon as Full day starts fading (sections now tell cover.js whether they are opaque); Ways out no longer pauses the scene. Cost: the scene renders behind Ways out (60 fps, 51 fps with the CPU slowed 4x; was 60 with the scene paused).
- Without the scene (phones, reduced motion, failed load): a pale sky gradient (the How to play tokens). While Full day fades above it, that sky also reaches up behind Full day (`.is-ways-rising::before`, --length-ways-sky-above), so the white dissolves into sky everywhere.
- Colors: band --color-ways-band = --color-sky-pale-mid (#C9E0F4); tasks and "and counting" --color-ways-muted = the How to play slate #263040 (Text Grey fails AA on blue); pill outline Main Black at 35%; dotted lines Main Black at 25%. The stage's top and bottom fades are now a mask (the rows fade out into the sky instead of under white): new tokens --color-mask-show / --color-mask-hide.
- Contrast on the darkest sky behind the lists (sampled at 1131 and 1440): tasks 5.2:1, pill text 6.9:1; "and counting" on the band 9.8:1.

## 2026-11-26 · Fix: hero headline showing early under the intro's last line
Your report ("why sometimes I see this"): the hero headline under the intro's last line, before the hills. Cause (older bug, not from today's changes): waiting 6 s at the very top plays the idle dip, which lets the hero headline peek 56px above the bottom edge and plays its entrance. When the peek slid back, the hero was meant to reset, but it only resets when its visibility watch sees it leave, and a 56px peek never counts as visible. So it stayed "played", and later, scrolling ahead while the last intro line finished, the headline was already up. Now (`intro.js`, `hero.js`) when the dip ends or is called off, the hero resets if it is below the screen again.
- Checked: idle 9 s, then a fast scroll through the intro. Before: headline in at 5.8 s and already showing when the lines finished. After: it resets at 7.6 s and the screen when the lines finish matches a visit with no idle wait, pixel for pixel.

## 2026-11-26 · Ways out center: a cloud bubble that leans toward the cursor
Your request (the band changed your mind; #75B5EC tried and discarded). The full-height band is replaced by a white cloud bubble behind the count: an inline SVG (a body and eight lumps, each lump shaded from white to pale blue #DBE8F7 at its edge for volume), a 1px soft outline and a blue drop shadow (rgb(59 130 246 / 0.28), 0 24px 40px). 576px wide (--size-ways-bubble 36rem, ratio 1.4), never leaving less than 176px per side (144px on tablets). It swells in with the count (scale 0.92 to 1) and is hidden while the section rises.
- Cursor: it leans up to 40px toward the pointer, eased over about 250 ms, and returns to the middle when the pointer leaves or motion is paused. Mouse and trackpad only; not on phones (no bubble there) or with reduced motion.
- The band used to hide where the pill rows are cut off in the middle; the bubble does not cover the full height, so pills now fade out toward the middle (a mask on each row) and the dotted lines fade out too.
- Removed: --size-ways-center(-tablet), --size-ways-band-soft, --color-ways-band. New: --size-ways-bubble, --ratio-ways-bubble, --size-ways-bubble-text, --size-ways-bubble-soft, --size-ways-bubble-follow, --duration-ways-follow, --scale-ways-bubble-in, --size-ways-side-min-tablet, --color-ways-bubble, --color-ways-bubble-edge, --shadow-ways-bubble.
- Checked at 1131x987, 1440x900, 768x1024 (the bubble covers the end of the longest task names there) and 390x844 (no bubble); the bubble moves about 40px toward a cursor in the top left; entrance, highlight, hover, Pause, 60 fps; reduced motion still. Note: the Pause button (Greyish) on the white cloud has a faint edge; its label and icon carry it.

## 2026-11-26 · Ways out bubble: a round wispy puff (your reference)
Your feedback: not a cartoon cloud, a bubble close to a circle, like the reference (a soft white puff on blue). Redrawn (`index.html` SVG, `ways.css`): one round puff, a radial fill solid white to 72% of its radius then thinning to clear, broken into soft wisps at the edge by a noise filter (feTurbulence + feDisplacementMap, slight blur), with a blurred solid white core so the text always sits on white; a faint blue glow below (0 16px 48px, rgb(59 130 246 / 0.22)). 528px across (--size-ways-bubble 33rem, --ratio-ways-bubble 1); the text keeps to the middle 66%. Pills start 24px clear of it. It is drawn once (not animated) and has its own layer, so following the cursor only moves it: 60 fps while the cursor circles, 55 with the CPU slowed 4x. Tokens: --color-ways-bubble-edge replaced by --color-ways-bubble-mist (#EEF5FD) and --opacity-ways-bubble-mist (0.9); --size-ways-bubble-soft 0.

## 2026-11-26 · Ways out bubble: smoother edge
Your request. The wisp filter is calmer: coarser noise (base frequency 0.026 → 0.014, 4 → 2 octaves), smaller distortion (46 → 34) and more blur (3 → 8). The edge is now a soft, gently uneven glow instead of ragged wisps; the middle stays solid white.

## 2026-11-26 · Ways out bubble: softer still, 1.5x bigger
Your request. Edge blur doubled (8 → 16) and the distortion lowered (34 → 28), so the edge is a wide soft blur. Size 1.5x: --size-ways-bubble 33rem → 49.5rem (792px). It still never leaves less than 176px per side (144px on tablets), so it is 792px at 1440 wide, 715px at 1131, 416px at 768. Taller than the stage at 1440x900: its top and bottom melt into the stage's soft top and bottom edges. Pills start 24px clear of it, so fewer of them show on the right.

## 2026-11-26 · Ways out bubble from the Figma reference, the blue spot follows the cursor
Your reference: Design Assets, Ellipse 1 (node 488:42): a white circle (471px) with a layer blur (26) and a radial fill of #75B5EC at 30%, eased out over radius 231, centered 43px right and 69px up. Rebuilt in code from those values rather than used as an image, because the spot has to move: a white circle blurred in the same proportion (--ratio-ways-bubble-blur 0.055 of its diameter), and the blue spot (--stops-ways-spot, --ratio-ways-spot 0.98) clipped softly to the circle, resting at Figma's position (--ratio-ways-spot-rest-x/y). The spot looks toward the cursor: it moves to the cursor's side, at most 22% of the diameter from the center (--ratio-ways-spot-travel), eased over about 250 ms, and returns to rest when the pointer leaves or motion is paused. It moves by transform only (the blur is drawn once): 60 fps while the cursor circles, 57 with the CPU slowed 4x. The whole bubble no longer leans. Removed: the SVG puff and its tokens (--color-ways-bubble-mist, --opacity-ways-bubble-mist, --shadow-ways-bubble, --size-ways-bubble-soft, --size-ways-bubble-follow).

## 2026-11-26 · Ways out on phones, like your reference
Your reference: one long list of rows (event on the left, a line, one pill on the right), the big number over the middle with the rows dimmed behind it. Phones now (`ways.css`, `ways.js`):
- One row per task: task, dotted line, one pill on the right. Each row is laid out on its own: the task takes the room its own pill leaves (ways.js measures the pill: --ways-pill-room; without JS, half the row), so only a long task next to a long pill shortens with an ellipsis. Tighter letter spacing on phones (--tracking-ways-caps-phone 0.02em). Rows 44px (--size-ways-row-phone).
- Each copy of the list picks the next of the task's three pills (ways.js marks it; without JS the first), so all 30 come by. The vertical drift now runs on phones too; its loop is three copies long, at the same speed, so the picks line up again at the restart (checked: last and first frames identical, 0 pixels differ). No sideways drift on phones.
- The count sits over the middle (number 80px, --text-ways-count-phone 5rem; icon-only Pause button below "and counting"); the rows behind it are dimmed by a mask (--color-mask-dim, 14%), and fade out at the top and bottom of the stage.
- Removed: the phone layout with the count on top and pills under each task, the short-phone rule that hid rows 9 and 10, --size-ways-row-gap-phone, and the --row-phone numbers in the built lists.
- Checked at 390x844 and 375x667 (motion and reduced motion): fits one screen (32/32), no sideways scroll, highlight lights a visible pair outside the dimmed middle, desktop unchanged.

## 2026-11-29 · Phones: no strip of the scene image below pinned screens
Your report from an iPhone: under Problem, a band of green hills at the bottom of the screen. Cause: when the phone's address bar slides away, the screen gets taller (about 80px) than the "small screen" height (100svh) the pinned hero and Problem stage was sized to, so the fixed scene image showed below it. Full day (pinned on its way out) had the same gap. Now the backgrounds of these screens fill the screen with the bar hidden (100lvh) and their content keeps to the always-visible part (extra bottom padding of 100lvh minus 100svh): the hero and Problem stage, the wipe's cloud veil, Problem (`wipe.css`), Full day (`day.css`) and Ways out (`ways.css`). How to play overlaps the end of that stage by one stage height, so its overlap is 100lvh too (`htp.css`). On desktop both heights are the same, so nothing changes there.
- Also fixed (from the 1.5x bubble): at 1440x900 the bubble (792px) was taller than the space for the lists and pushed Ways out 132px past the screen. The bubble is now drawn around the text without taking up height (`ways.css`).
- Checked in Chrome at 1440x900, 1280x720, 768x1024, 390x844 and 375x667: swipe stops, Full day and Ways out edge gaps (80/80, 32/32), the Full day hand-over. Not checked: a real iPhone with the address bar sliding away (the iOS Simulator needs a full Xcode install on this Mac).

## 2026-11-29 · Ways out bubble: see-through toward its edge
Your request. The bubble's white is no longer one solid fill: a radial fade (--stops-ways-bubble) keeps it fully white to 45% of its radius (where the text sits), then 75% at 65%, 35% at 85% and clear at the edge, still blurred as in Figma. The sky and clouds show through its outer part; the count's text stays on solid white.

## 2026-11-29 · Fix: no pills on the phone layout after the window got narrow
Your report: on a narrow window only the tasks showed. Opened wide, each pill row kept the sideways offset measured for the wide layout (about -1110px) after switching to the phone layout, so the pills sat off the left edge. Now the phone layout clears it (`ways.js` on rebuild) and its styles never offset the rows (`ways.css`). Checked: wide → 445px wide: 0 pills on screen before, 61 after; back to wide: the sliding rows return; a fresh phone load unchanged.

## 2026-11-29 · Ways out bubble: halfway transparency, and on phones too
Your feedback: the see-through edge went too far and hurt readability; on small screens the bubble was barely there (on phones it was not shown at all). Now:
- Tablet and up (--stops-ways-bubble): solid white to 55% of its radius, then 90% at 70%, 68% at 85% and 40% at the edge (it was clear at the edge; before that, solid all the way). Still blurred as in Figma.
- Phones: the bubble shows behind the count, 352px across (--size-ways-bubble-phone 22rem) with a whiter fade (--stops-ways-bubble-phone: solid to 62%, 94% at 78%, 78% at 92%, 60% at the edge), so the count reads over the list behind it. The blue spot stays at rest there (no cursor).
- Checked at 1440x900, 768x1024, 390x844 and 375x667.

## 2026-11-29 · Screen 6 · High score
Your brief: a sample week's high score after Ways out, its links switched on. Copy as you gave it (no 01 to 04 numbering, your call, so no monospace font was added). The values are a sample from the app screenshot, labelled "sample week".
- Links: data-href → href for the header and phone menu (nav.js already watched #high-score). Checked: both land the section at the top with the link highlighted. Stealth stays hidden.
- Scene: new camera stretch (scroll.js) from Ways out's view down out of the cloud layer to POSES.highScore (rotX 0.06, y 1600, z 3733): eye level, the hills along the bottom, a hazy horizon (the scene's own). Reduced motion: highscore.js puts the static image at the hills while High score is in view (scroll.js does not move it then); phones already have it there after the hero.
- Layout (agreed exception, now in CLAUDE.md): the group keeps its natural height, 80px under the header (32px on phones), so the bottom of the screen stays free for the hills and the badge. Number 128px (--text-hs-number; 64px phones, 56px on short phones), stats 40px (--text-hs-stat; 32px phones), rules Main Black at 25% (--color-hs-rule), label and captions in the How to play slate (--color-hs-muted). Short phones (700px tall or less) tighten the gaps so the group stays above the static image's hills.
- Motion: the label, the number counting 0h 00m → 47h 30m (--duration-hs-count 1600ms), the sub, then the stats left to right, each counting in its own unit (0h → 4h, 0m → 40m; --duration-hs-stat-count 900ms), the last staying at 0. Always lands on the real values; resets when scrolling back up.
- Accessibility: the region is named by the label and the H2; the H2 reads "47 hours 30 minutes" and each stat its value in words; the counting digits are aria-hidden.
- Ways out (agreed): a resting point, and on the way to High score it stays pinned while its content fades and drifts up (power2.in, 40px); its pale sky fades too without the scene (--ways-fade). Its loops pause once it has gone, and its content is out of reach of Tab then.
- Found and fixed: the resting points of pinned sections (Full day, Ways out) used the section's own position, which a pin reports as the top of the screen once it takes hold, so a scroll crossing Ways out's stop went 35px past it. They now rest on the pin's start, which stays put.
- Checked at 1440x900, 768x1024, 390x844, 375x667 (dev and production): 80/32px from the header, group above the hills (hills start 663 / 797 / 556 / 440, group ends 488 / 509 / 475 / 407) and the badge; nothing visible while rising; hand-over at 0/50/100%; counts mid-way and final; replay, including a quick up and down; header and phone menu links; contrast on the sky (label 7.7:1, captions 9.6:1, sub 12.1:1 or better); swipe and keyboard stops hero → Problem → How to play → Full day → Ways out → High score; Ways out unchanged in place; frame rate in the camera move 59–60 fps (44–52 with the CPU slowed 4x).

## 2026-11-30 · Full day: the fade never stops half way

- Problem (seen on the page): the resting point at the top of Full day worked, but once the reader scrolled on, nothing stopped the page inside the fade, so a short scroll left Full day half faded over the sky.
- Now: if the scroll stops part way through the fade, the page finishes the move in the direction it was going (down: on to Ways out; up: back to Full day). ScrollTrigger snap on the fade, power2.inOut, --duration-exit-snap-min 400ms to --duration-exit-snap-max 900ms, after the scroll has been still for --delay-exit-snap 120ms.
- The page's smooth scrolling for in-page links (base.css) is switched off while the glide runs; with it on, the glide stalled.
- Checked at 1440x900: a 60px scroll down from Full day glides on to Ways out; 60px back up glides back to Full day; swipe, wheel, Page Down and arrow stops through the whole page unchanged. 390x844: a scroll stopped half way down the fade glides on to Ways out (the previous build stayed half faded).
- Ways out's fade into High score now does the same (one shared setting, exitGlide in landing.js, used by both).
- Checked at 1440x900, 768x1024, 390x844, 375x667: a short scroll down from Full day lands on Ways out and from Ways out on High score; a short scroll up from each lands back; High score's count plays after the glide; swipe stops hero → High score unchanged.


## 2026-11-30 · Color tokens: primitives, semantic roles, component tokens

Your brief: the color tokens had grown three naming styles at once (Figma names `--figma-*`, roles like `--color-text`, and one-off section names like `--color-ways-muted`, `--color-hs-rule`), with near duplicate greys. They now follow one system, in three tiers, all in `tokens.css`:
- Primitives, values only: `--color-white`, `--color-gray-100/200/400/500/900`, `--color-blue-50/100/200/300`, `--color-pink-400`, `--color-red-500`, `--color-yellow-400`, and `--alpha-10/20/25/35`. Only the next two tiers read them.
- 18 semantic roles, `--color-{property}-{role}`: text primary, secondary, subtle, inverse; surface default, page, cloud, neutral; border subtle, strong, sky; accent brand, highlight; feedback active; overlay hover, pressed, decor-sky; focus ring. Alpha versions are `color-mix(in srgb, <color> <alpha>, transparent)`.
- Component tokens, reading roles only: `--button-primary-bg`, `--button-secondary-bg`, `--button-text`, `--button-disabled-text`, `--timer-button-active-bg`, `--nav-link-current`, `--sky-fallback-top/-mid/-bottom`.
- Four additions the code needs (not on your artboard): `--htp-progress-track`, `--color-surface-cloud-clear`, `--color-surface-default-clear`, `--mist` and `--mist-edge`. Masks are `--mask-show`, `--mask-hide`, `--mask-dim` (alpha only).
- Section CSS reads roles and component tokens only. The `--figma-*` block and every old name are gone (59 old names mapped one to one, as in your table). Figma stays the source of truth for the components; the code palette names no longer mirror it (CLAUDE.md updated).

Your choice on the sky question: A. `--color-gray-500` is `#4b5563`, not Figma's Text Grey `#6b7280`, so `--color-text-secondary` reads 7.56:1 on white and also serves the muted text on the sky (it replaces How to play's slate `#263040`).

Every pixel difference, checked by comparing the computed color of every element before and after (hero, Problem, How to play, Full day, Ways out, High score, header; 1440x900 and 390x844), plus screenshots (`design/screenshots/tokens-before-*` and `tokens-after-*`):
- Approved: card dividers, the card's empty bar and Full day's rules are all `#e6e6ea` (were `#e6e6ea`, `#ececf0`, `#e4e4e8`); pale sky bottom `#f3f7fc` (was `#f5f9fd`); progress track 10% (was 12%); phone Ways out rows behind the count masked at 10% (was black at 14%, so slightly fainter); button hover and pressed overlays Main Black at 10% and 20% (were black).
- From choice A: nav links and Log in, card labels, Full day labels and lines, the disabled button label and the Outlined button border go from `#6b7280` to `#4b5563` (darker); How to play's inactive steps, Ways out's tasks and "and counting", High score's label and captions go from `#263040` to `#4b5563` (lighter).
- Nothing else changed. The soft edges that fade to "clear" now fade to transparent black instead of transparent white or cloud; gradients and color-mix blend with premultiplied alpha, so they draw the same (confirmed in the comparison).

Contrast of the muted text on the sky, measured against the real background pixels with the text hidden (1st percentile / median of each box; 3D scene on desktop):
- How to play inactive steps (1440): 5.42 / 5.92 at step 2 (slate was 9.53 / 10.42). Passes.
- High score label (1440): 4.60 / 6.47; captions 5.46 / 6.49. Phones: label 5.55 / 5.81, captions 6.76 / 7.07. Passes.
- Ways out "and counting": 6.99 / 7.14 (1440), 6.86 / 7.19 (390). Passes.
- Ways out task names (1440): 2.98 / 4.15, below AA for 14px text (slate was 5.25 / 7.30). The top rows, on the darkest blue, are the worst. Not fixed here: open question for you.
- Phones, Ways out task names: median 6.30, but the lowest rows sat over the hills in this capture (1.1, the same with the old slate), so that is the background at that scroll point, not the token.
- Scripts: `prototype/tokenshots.mjs` (screenshots and the computed color dump), `prototype/skycontrast.mjs` and `.py` (sky contrast).

Not changed: type, spacing, radius, shadow, duration and easing tokens. The raw values inside `--stops-ways-spot`, `--stops-ways-bubble*` and the shadows stay as they are (tokens file only).

## 2026-11-30 · Ways out task names: a darker muted role for the sky

Your choice, after the token migration measured Ways out's task names on desktop at 2.98:1 lowest, 4.15:1 median with `--color-text-secondary` (below AA for 12px text).
- New primitive `--color-gray-800` `#263040` (the slate How to play and Ways out used before) and a new role `--color-text-secondary-sky` that reads it. Only `.ways__task` uses it; "and counting", How to play's inactive steps and High score's label and captions keep `--color-text-secondary` (they measured 4.6:1 or better).
- Measured again on the real sky: task names 5.25:1 lowest, 7.32:1 median at 1440x900. Passes. Phones: median 11.09:1; the lowest rows sat over the hills in that capture, as before.
- Computed color diff against the previous build: only the task names' color changed (360 elements, every copy of the list). Screenshots `design/screenshots/tokens-skyrole-ways-*`.

## 2026-11-30 · Leaving Full day or Ways out takes a deliberate scroll

- Problem (seen on the page): Full day was still easy to scroll past. Its resting point holds for 1 s, and after that the glide added earlier today carried even a tiny nudge all the way to Ways out.
- Now: when a scroll stops inside the fade, the page glides on only if the scroll carried the fade past --ratio-exit-commit (0.35, about a third of the screen); a quick swipe counts its momentum. A smaller nudge glides back. The same on the way back up. Shared by Full day and Ways out (exitGlide in landing.js).
- Checked at 1050x987: a 100px or 250px nudge down from Full day or Ways out glides back; a 450px scroll or a swipe moves on; the same going up. Three swipes from above Full day stop on Full day, Ways out and High score at 1050x987, 390x844 and 375x667; swipe stops hero to High score unchanged at 1440x900.

## 2026-11-30 · Every resting point holds the page the way the intro does

- Problem (seen on the page, logged in the browser pane with a real trackpad): Full day and Ways out did not hold. A trackpad swipe only lets the page cancel its first scroll event; every later event of the swipe, its momentum included, arrives marked as not cancelable. The resting points only cancelled scroll events, so the momentum carried the page on past the section. The synthetic test swipes never showed this, because each of their events can be cancelled.
- The intro already holds the page before the hero by switching the page's scrolling off (overflow hidden), which also stops a swipe's momentum. Every resting point now does the same while it holds (html.is-landing-held in base.css, landing.js): hero, Problem, How to play, Full day, Ways out, High score. No layout shift: the page already reserves the scrollbar's space (scrollbar-gutter: stable).
- Scrolling up is never blocked: an upward wheel, swipe or key lets go of the hold at once.
- Also: a scroll that stopped exactly on a resting point and then went on was not counted as crossing it (seen in the log). It is now.
- Checked (test browser, 1440x900 and 1050x987): swipe stops hero to High score; scrolling switches off at the crossing and back on after the hold; a swipe up during the hold scrolls up; Page Down stops and holds; the glide out of Full day and Ways out unchanged; production build. Not checked by me: a real trackpad (only the reader can).


## 2026-11-30 · One muted text role: the sky role is removed

Your call: one muted text role for the whole page, no role kept for a single section. `--color-text-secondary-sky` and its primitive `--color-gray-800` (`#263040`) are removed; Ways out's task names read `--color-text-secondary` (`#4b5563`) again. The entry above stays as history.
- Measured again (task names only, text hidden, darkest 1% of the pixels behind each name; screenshots `design/screenshots/ways-taskcontrast-1440x900.png` and `-390x844.png`):
  - 1440x900, on the 3D sky: 2.98:1 on the top row (darkest blue `#63a8e7`), rising to 6.23:1 on the lowest row. Six of ten rows are under 4.5:1.
  - 390x844, on the pale sky: 5.16:1 or better.
  - 390x844, over the hills of the static image (the four bottom rows at the resting point): 1.86:1 to 2.93:1. This was already failing with the slate (3.27:1 at the darkest grass) and fails with Main Black too (4.36:1).
- Your choice between darkening `--color-gray-500` once more (A, `#333a44`, every muted label darker) and Main Black for the task names (B): B. The task names read `--color-text-primary`; `--color-text-secondary` stays the one muted role and keeps `#4b5563`.
- Measured with B: 1440x900, 7.00:1 on the top row, up to 14.61:1. 390x844, 12.11:1 or better on the sky. Over the hills, 4.36:1 at the darkest grass on the bottom row (median 4.96:1), still just under 4.5:1; you accepted that. Passing there would need a change to the background, not the text.
- Trade-off: the tasks lose their muted look, and a lit task no longer changes color (it was already Main Black when lit); the dotted line still draws and the pill still fills pink. Screenshots `design/screenshots/tokens-primary-ways-*`.
- Commits: 12128a1 (another session) picked up the first half of this entry by mistake and 883db8c undid its `tokens.css` part; the change itself is e66eccd (task names, docs) and ae34db1 (tokens).

## 2026-11-30 · Every section holds by the hero's rule

- Log from the browser pane (real trackpad), after the hold switched scrolling off: the hold now stopped the swipe's momentum on Full day and Ways out, but let go after exactly 1 s, and the next swipe came 70 ms later. A 1 s hold counted from arrival was too short to feel like a hold, while the section was still appearing.
- The hero's rule: its hold lasts until it has fully appeared, then --duration-landing-min-hero (500 ms). Every section with an entrance now does the same (entranceDone in landing.js): How to play, Full day, Ways out, High score. Fully appeared = none of its entrance animations still runs; Full day's clock and High score's numbers flag is-counting until they land; Ways out's entrance ends as its loop starts (its bubble and lit rows are not part of it). Problem has no timed entrance (it appears with the scroll) and keeps its 1 s.
- Measured holds after a swipe arrives (1050x987 / 1440x900): How to play 2.5 s, Full day 2.4 s, Ways out 2.6 / 2.4 s, High score 2.3 s; hero 1.4 / 1.6 s, Problem 1.1 / 1.2 s.


## 2026-11-30 · Token system reorganised: scales and shared values in tokens.css, section values local, JS-only values in config.js

Your brief: `tokens.css` had grown to 273 custom properties, many read by one file only, by JavaScript only, or duplicating another. Now:
- `tokens.css` keeps the scales (type, display numbers, space, radius, motion, z), the values two or more files read, the values CSS and JavaScript both read, and the colors. 129 properties on `:root` (44 in the color block, 85 others, of which 2 are Ways out's raw color gradients) plus 13 breakpoint overrides at the end (phones under 768px, tablets 768 to 1279px).
- A value one section reads is a custom property at the top of that section's file, on its root (`.intro`, `.htp`, `.day`, `.ways`, `.nav`, `.hero`, `.problem`; in base.css on `.button`, `.scroll-cue`, `.word-window`, `.scene__fallback`, `.cloud-puff`). Screen-size variants are media-query overrides of the same property.
- 35 values only JavaScript reads are constants in `src/config.js` (same numbers; checked one by one against the old tokens). `addLanding` takes `minMs` instead of a token name.
- 11 dead tokens deleted: `--timer-button-active-bg`, `--text-body-l`, `--space-10`, `--duration-base`, `--duration-slow`, `--measure-title`, `--offset-hero-top`, `--bp-phone/-tablet/-desktop/-wide`.
- Old names in older entries of this log stay as written. Renames and merges:

| Old | New |
|---|---|
| `--button-text` | `--color-text-primary` |
| `--text-hero-title-phone`, `--text-statement-phone` | phone overrides of `--text-hero-title`, `--text-statement` |
| `--radius-button`, `--radius-chip` | `--radius-pill` |
| `--text-button` | `--text-small` |
| `--weight-button` | `--weight-medium` |
| `--delay-section-main`, `--delay-htp-card`, `--delay-day-columns` | `--reveal-main-delay` |
| `--stagger-section-item`, `--stagger-htp-step`, `--stagger-day` | `--reveal-item-stagger` |
| `--duration-hero-word`, `--stagger-hero-word`, `--rotate-hero-word` | `--reveal-word-duration`, `--reveal-word-stagger`, `--reveal-word-rotate` |
| `--stagger-hero-step`, `--duration-hero-item`, `--shift-hero-item`, `--blur-hero-item`, `--ease-hero` | `--reveal-step-stagger`, `--reveal-item-duration`, `--reveal-item-shift`, `--reveal-item-blur`, `--reveal-ease` |
| `--gap-htp-group` | `--gap-section-group` |
| `--shadow-htp-lift` | `--shadow-float` |
| `--z-cloud-cover`, `--z-day-pinned` | `--z-raised` |
| `--tracking-ways-caps`, `--tracking-ways-caps-phone` | `--tracking-caps` (0.04em, 0.02em on phones) |
| `--sky-fallback-top/-mid/-bottom` | `--color-sky-top/-mid/-bottom` |
| `--offset-nav-top`, `--offset-nav` | `--nav-inset-top`, `--header-bottom` |
| `--text-hs-stat(-phone)`, `--text-day-time(-tablet, -phone)`, `--text-hs-number(-phone)`, `--text-ways-count(-tablet, -phone)` | `--text-number-s`, `-m`, `-l`, `-xl` |
| `--text-hs-number-short` | `--hs-number-short` (local, highscore.css) |
| section-only values (button, cue, word window, intro, How to play, Full day, Ways out, nav, hero, Problem) | local properties, for example `--size-ways-row` to `--ways-row-height`, `--scale-htp-card(-short, -tablet)` to `--htp-card-scale` with media overrides |
| JavaScript-only values (`--duration-landing-*`, `--wipe-*`, `--htp-*-share`, `--duration-ways-*`, ...) | `src/config.js` constants (`LANDING_MIN_MS`, `WIPE_FADE_START`, `HTP_TYPE_SHARE`, `WAYS_COUNT_MS`, ...) |

Where the verified readers differed from your list:
- `--duration-hint-float` is read by base.css and intro.css: stays global (motion scale).
- `--size-ways-fade` is read by ways.css and ways.js: stays in tokens.css.
- `--ways-bleed` is a real local value with its own phone override, not an alias: kept. `--ways-side-min` absorbed `--size-ways-side-min(-tablet)`.
- The reveal tokens and `--stagger-day` / `--delay-day-columns` are also read by hero.js, day.js, ways.js and highscore.js: renamed there too.
- `--duration-landing-min` and `-min-hero` were passed as token names to `addLanding`: now numbers.
- `--duration-fast` is also read by intro.js (stays, motion scale).
- Your choices: the masks, `--htp-progress-track` and (same reason, raw colors) `--stops-ways-spot` and `--stops-ways-bubble` stay in tokens.css; the phone bubble stops became a phone override of `--stops-ways-bubble`.
- With `--timer-button-active-bg` gone, `--color-feedback-active` (and through it `--color-red-500`) has no reader, like `--color-text-inverse` and `--color-accent-highlight` already. Colors were off limits: kept, flagged.

Bug found and fixed (own commit, f49bd5f): `.ways` set `--ways-fade` to the 64px edge size, and the pale sky read the same name as a 0 to 1 fade, which voided the background. Since 5aefad6 Ways out had no pale sky on phones and with reduced motion (the hills of the static image showed behind the task names). The fade is now `--ways-exit`. With the sky back, the phone task names sit on pale blue again.

Checked: every `var(--x)` in src/ is declared (prototype/varcheck.py); every renamed or moved value equals its old value at 1440x900, 768x1024, 390x844 and 375x667 (prototype/valcheck.mjs); computed styles of every element in every section compared before and after, normal and reduced motion (prototype/refactorshots.mjs, refactorcompare.py); screenshots `design/screenshots/refactor-before-*` and `refactor-after-*`. Only two differences, both agreed: Ways out's pale sky (phones, and reduced motion at every size) and High score's label tracking on phones (0.48px to 0.24px). With reduced motion 18 of 24 screenshots are pixel identical and the other 6 are those two changes; with motion on, the remaining pixel differences are the live 3D scene and the drifting rows. Replay after scrolling back up works for Full day, Ways out and High score at 1440x900 and 390x844.

## 2026-11-30 · Ways out to High score: the How to play to Full day hand-over

- Problem (Oksana): the hand-over from Ways out to High score felt short and sharp, unlike the others. It was the largest camera move after the opening (from the top of the cloud layer down to the hills, about 7,100 units) in one screen of scroll, and the exit glide then finished it in under a second. How to play to Full day moves about 5,200 units over about 1.2 screens, through a cloud stretch, with no glide.
- Now the same hand-over as How to play to Full day: a cloud stretch before High score (--hs-cloud-bridge 80vh, highscore.css; tablet and up with motion only). Through the stretch Ways out (pinned) fades and drifts up while the camera sinks into the cloud layer (new pose cloudsLow, scene.js); as High score rises the camera comes down out of the clouds to the hills (one segment, two parts, scroll.js). The whole hand-over is 1.8 screens of scroll instead of 1. Ways out's exit no longer glides: it follows the scroll all the way, like How to play's. Full day keeps its glide.
- Phones, reduced motion, no JS: no stretch, unchanged.
- Checked: screenshots along the hand-over at 1440x900 (the hills rise steadily from about three quarters of the way; no jump); 768x1024 and 390x844 lengths; swipe stops hero to High score (one swipe may end inside the clouds, as between How to play and Full day); holds unchanged (How to play 2.5 s, Full day 2.4 s, Ways out 2.4 s); production build.

## 2026-11-30 · Token audit cleanup (no pixel change)

- A token audit (every style file, index.html, every script) found no raw colors outside tokens.css, no primitives read by sections, no token read but undefined, and 97% of sizes and timings in sections on tokens. Fixed, with Oksana's OK:
  - wipe.js: the backup values for the three scroll lengths (used only if a token went missing) now match the tokens (0, 220, 140 vh; were 60, 200, 120).
  - Removed unused color tokens: --color-text-inverse, --color-feedback-active and the primitive --color-red-500 that only fed it (the timer button no longer has a red active state). --color-accent-highlight stays, unused, as decided.
  - Focus ring: --size-focus-ring and --offset-focus-ring (3px each) in tokens.css, read by base.css.
  - Intro wisp positions: --intro-wisp-1-left ... --intro-wisp-4-right at the top of intro.css (one reader).
- Kept as raw on purpose: How to play's -100vh / -100lvh layout margin, the 1em / 2em sizes that follow the text, Ways out's -1px seam fix, reduced motion's 0.01ms.
- Not done (needs a decision): the shadows use rgba(20, 20, 20), a near-black outside the palette.
- Checked: computed wisp positions and focus outline identical; production build.

## 2026-11-30 · Body and small text in secondary

- Oksana: use --color-text-secondary (#4B5563) for body and small text. Titles, display numbers, button labels (Figma UI Kit: Main Black), lit pills and lit task names stay --color-text-primary.
- Switched: the subs of hero, How to play, Full day and High score; How to play's step text; the app card's text (the Timer button keeps Main Black); Full day's event names; Ways out's "avoiding activities" line, task names and pills (a lit pill turns Main Black on pink, fading with its fill).
- Contrast of #4B5563 on the real background, worst spot at the resting point (1440x900 / 390x844): hero sub 5.5 / 7.0; How to play sub 2.9 / 4.8; step text 6.2 / 4.5; card and Full day 7.6; Ways out line 6.8 / 6.5; task names 2.8 / 3.5; pills 2.8 / 2.5; High score sub 5.9 / 5.2. Accepted by Oksana under AA (4.5:1): How to play's sub on desktop, Ways out's task names and pills. This is an exception to the AA rule in CLAUDE.md's quality bar.
- Not switched: the scroll cue. On the hero it sits on the hills, where secondary reads 1.3 to 2.6:1 (the intro's hint would be 5.2 / 3.7); it stays Main Black until Oksana decides.
- Then (Oksana): the scroll cue is secondary too, on the intro (5.2 / 3.7:1) and on the hero, where it is accepted at 1.3 to 2.6:1 over the hills.

## 2026-11-30 · High score as a card (Paper design)

- Oksana's Paper design (file 01M8E03GNXR1Q5B9Z8EGX6ZZC4, node 9-0) replaces the open group in the sky: one white card holding the badge, the number, the sub and the four stats.
- Built from the exported JSX as HTML + highscore.css, tokens only. Adjustments to the export:
  - Raw values to tokens: #111827 to --color-text-primary; the sub's #5C626D to --color-text-secondary (#4B5563, slightly darker); the shadow 0 10px 20px black 10% to --shadow-card (0 8px 24px, near-black 8%: almost the same, one card shadow on the page); the fixed 1120px width to the content width.
  - Badge padding 6px 8px (off the 4px grid) to a 24px-tall pill with 8px sides (--space-5 high, --space-2 sides): same size.
  - Copy (page-spec.md first): the label "High score · sample week" becomes the badge "Sample week". Screen readers still hear "High score, Sample week", so the section keeps its name (visually hidden text).
  - The number in Imbue Medium (500): index.html now loads Imbue 400 and 500 (one more small font request).
  - Stat rules keep the design's mid grey (--color-border-sky, 35% Main Black) although they now sit on white.
  - --color-accent-highlight (Activity yellow) is now in use, for the badge. Main Black on it: about 12:1.
- Spacing (High score's exception): the card keeps its natural height, 80px under the header (32px on phones); inside it 64px (24px on phones, 16px on short phones); 12px between badge, number and sub; 48px to the stats.
- Appearance (the content section rules): the card's white belongs to the card, so the card itself appears first (fade and rise, no blur on the large card) and nothing shows before it; one step later inside it the badge, the number counting up, the sub, then the stats left to right. Replay on scrolling back up; reduced motion final.
- Checked at 1440x900, 768x1024, 390x844, 375x667: header gap 80 / 80 / 32 / 32; nothing visible while rising; counts land on 47h 30m, 4h, 2h, 40m, 0; replay; reduced motion; card clear of the hills by 40 / 153 / 26 / 2px (short phones tightened to fit); the muted text now sits on white (7.56:1).
- Then (Oksana): the card sits centered on the screen instead of 80px under the header. The section is a column that centers it, with the header's room (--header-bottom, 96px) above and below; on phones it centers in the always-visible part (100svh). Measured: card centre on the screen centre at 1440x900, 768x1024, 390x844, 375x667 (room above / below 219 / 218, 270 / 270, 213 / 213, 170 / 171). The card now covers the top of the hills by about 19px on desktop and 56 to 75px on phones; the badge stays clear. Appearance, replay and counts unchanged.
- Then (Oksana): on phones the stats go in one column instead of a 2x2 grid. Kept compact (phone rule): each stat is one row under its rule, the number in a 3.5rem column (--hs-stat-number-width, highscore.css) and the caption beside it on the same baseline. The card stays centered and fits: 390x844 card 203 to 640, 375x667 card 155 to 512. Tablet and desktop unchanged (four columns).


## 2026-12-01 · Final (Screen 7), the footer, Stealth removed

- Stealth removed (Oksana): the spec's Screen 7 · Stealth, the hidden #stealth placeholder, both "Stealth mode" links (header and phone menu), the data-href note and the placeholder link rule in base.css, and placeholders.css (nothing else used it). Final is now Screen 7. The header's links stay centered (grid 1fr auto 1fr: links centre 720 on a 1440 screen).
- Final: H2 "Ready player none?", sub, Start avoiding (#signup), small print placeholder [PRICING OR FREE-PLAN NOTE] (copy in page-spec.md first). In the sky, no card, no fill.
- Layout: an exception to the edge rule, like High score (now in CLAUDE.md): the group keeps its natural height and starts 80px under the header (32px on phones), where every section title starts, so the lower half stays for the hills and the Spline badge. Title block (H2, sub 12px under it), 48px, then the button with the small print 12px under it (the note belongs to the button). Measured: group ends at 400 / 401 / 327 / 327px at 1440x900, 768x1024, 390x844, 375x667.
- Scene: new pose POSES.final (rotX 0.15, y 400, z 3733, in scene.js next to the other poses), picked from four candidates: the hills fill the lower half. Camera stretch High score to Final from when Final starts to rise until it is at the top, scroll-tied, reversible (scroll.js). Without the 3D scene: phones already show the static image at the hills; with reduced motion the image now stays at the hills while High score, Final or the footer is in view (showHillsBehind in scene.js, shared; it replaces High score's own observer).
- High score's exit (Oksana chose "fade in place"): it stays pinned while Final rises, and the section fades and drifts up 40px with the scroll (the Full day exit, power2.in), never left half faded (exitGlide). The section moves, not the card, because the card's entrance owns its opacity and translate. Its resting point now uses the pin's start (as Full day). Entrance, centering and counts unchanged (card 219 to 682 at 1440x900, 203 to 640 at 390x844).
- The header: after its pin, the faded High score still lies behind Final, so the High score link stayed highlighted on Final. nav.js now also watches Final: while it covers the line, nothing is highlighted.
- Motion: the content section order: title words, sub two steps later, button at the main delay, small print one item step after. Replays after scrolling back up; reduced motion and no JS final. Resting point with the hero's rule (held about 2 s in the swipe test).
- Click gust: skipped (Oksana). The gust is in the Spline file's script, but it only listens for a pointer press inside the scene's sealed frame (a sandboxed iframe), which page code cannot reach. Found on the way: base.css sets pointer-events: none on the scene, so the gust never fires today either. Start avoiding is a plain link.
- Footer: a real <footer> after main: a white band at the content width, top corners 24px, flush with the page bottom, over the hills. Tablet and up: the line on the left, Privacy and Contact on the right, the copyright under them; phones stacked. Small secondary text (7.56:1 on white), links 44px tall, underlined on hover and focus. Not a resting point. The page ends at the footer (document end = footer bottom at all four sizes); Final is 100lvh so no strip of sky when a phone's address bar hides.
- Known: the footer band covers part of the "Built with Spline" badge at 1440 wide and almost all of it at 768 (the badge sits bottom right, under the band). Open for Oksana.
- Contrast on Final's sky (3D scene, three moments of cloud drift, worst spot): title 11.6:1, sub 5.2:1, small print 5.2:1; all pass AA.
- Checked (dev and production): header to title 80 / 80 / 32 / 32px; nothing visible while Final rises; the replay; the stop; the swipe stops from the hero through Final, ending at the footer; Start avoiding goes to #signup; Tab reaches the button and the footer links with the focus ring; 58 fps in the camera move (60 with the CPU slowed 4x).

## 2026-12-01 · Footer shown with Final, plain text

- Oksana: the footer shows together with Final, with no white band, black text, and no links. It keeps two lines: "Not To Do · Built during work hours." and "© 2026 Not To Do". Privacy and Contact are removed (page-spec.md first).
- Layout: the footer lies over the bottom of Final's screen (position absolute at the bottom of the page; body is its positioning box), centered, small text in Main Black, 24px from the bottom. The page now ends with Final's screen: nothing scrolls after it, and the last swipe stops on Final.
- Final's height is 100dvh (it was 100lvh), so on phones the footer stays at the visible bottom whether the address bar shows or not. Final has no background of its own (the sky is the fixed scene), so nothing shows below it.
- Tablet with the 3D scene (768 to 1279): the "Built with Spline" badge would cover the end of the first line, so the footer sits 96px from the bottom (--footer-bottom in footer.css), as the hero's scroll cue does. Without the scene there is no badge and it stays low.
- Contrast of Main Black on the hills, measured with the text hidden: with the 3D scene, worst spot 8.1:1 on desktop and 4.8 to 5.1:1 on tablet (median 6.1 to 6.9). On the static image (phones, reduced motion), median 5.4 to 6.6:1; the thin dark grooves in the hills drop the worst spot to 3.7 to 4.0:1. Black is already the strongest color on that green.
- Checked: footer bottom = screen bottom = page end at 1440x900, 768x1024, 390x844, 375x667; clear of the badge at 768, 1024, 1279, 1280 and 1440 wide; every swipe stop from the hero to Final still holds; Final's entrance, replay and Start avoiding unchanged.

## 2026-12-01 · Final and footer on the section spacing

- Oksana: apply the correct spacing. Final now follows the Content sections spacing with no exceptions of mine: header to title 80px (32px on phones), the sub 12px under the title, and the same 48px (--gap-section-group) between every part: title block, button, small print (the small print was 12px under the button).
- The footer's bottom sits --gap-section-edge from the bottom of the screen (80px, 32px on phones), the same gap as the header to the title. This replaces the 24px gap and the tablet-only 96px lift; at 80px the footer clears the "Built with Spline" badge at every width.
- Measured at 1440x900, 1110x987, 768x1024, 390x844, 375x667: header to title 80 / 80 / 80 / 32 / 32; title to sub 12; sub to button 48; button to small print 48; footer to the bottom 80 / 80 / 80 / 32 / 32; the page ends there.
- Contrast: small print on the sky 5.3:1 or better. Footer, Main Black on the hills: with the 3D scene worst spot 4.9:1 (median 7.4 to 7.9); on the static image median 5.4:1 on phones and 4.3:1 with reduced motion on desktop and tablet, worst spots 3.4 to 3.7:1 on the hills' dark grooves.

## 2026-12-02 · High score leaves like How to play

- Oksana: High score fades away the way How to play does. Replaces the pinned exit with a glide (2026-12-01).
- Now: High score is not pinned; it scrolls away with the page while the section fades and drifts up 40px (PROBLEM_EXIT_SHIFT, power2.in), from when its bottom leaves the bottom of the screen until it is half way off, trailing the scroll a little (WIPE_SMOOTHING). No glide. The camera still settles low from High score to Final over the same screen of scroll. Its resting point uses its own top again; removed the pin and .is-hs-pinned.
- As with How to play, the second half of the scroll shows only the sky and the hills until Final arrives at the top and appears in place (its resting point stops it there).
- Checked at 1440x900 and 390x844: frames at 0, 25, 50, 100% (opacity 1, 0.88, 0, 0); card still centered at rest (219 to 682, 203 to 640); Final's entrance, replay and stop unchanged; every swipe stop from the hero to Final holds; the header highlight leaves High score once Final covers the line.

## 2026-12-02 · Final centered, small print removed

- Oksana: Final's group sits centered on the screen, and the small print line ([PRICING OR FREE-PLAN NOTE]) is removed (page-spec.md first; the open question about a pricing note is dropped from CLAUDE.md).
- Layout, like High score: the section is a column that centers the group, with the header's room (--header-bottom) above and below it. The group: the title block (H2, the sub 12px under it), then the button 48px below. Final's CLAUDE.md exception updated.
- Measured, room above / below the group: 1440x900 346 / 346, 1110x987 390 / 390, 768x1024 409 / 408, 390x844 331 / 331, 375x667 242 / 243. The button now sits near the tops of the hills on desktop; the footer stays at the bottom (gap from the button to the footer 167 to 284px).
- Contrast at the new position: title 12.1:1 or better, sub 6.0:1 or better (1440, 768, 390). Entrance (words, sub, button), replay, resting point and the #signup link unchanged.

## 2026-12-02 · Header: the four section links

- Oksana: the header lists the real sections. The H2s are full sentences ("A full day's work. Allegedly."), so the links use the short section names: How to play · Full day · Ways out · High score. Final is the call to action and gets no link (page-spec.md first).
- Four links need about 820px of header; the pill is 736px at 768 and 1120px from 1280. So the inline links now start at the desktop breakpoint (1280, was 768). Under 1280 (phones and tablets) the header is Not To Do · Start avoiding · Menu, and the menu panel lists the four links and Log in.
- The highlight follows the same rule for all four (nav.js SECTIONS): the section covering the line 40% down the screen, once it is in place. Nothing on the hero or Final.
- Checked: 1440 and 1280 links centered in the pill, nothing overlapping; 1279, 1024, 768 and 390 show Menu; no sideways scroll at any width. Each link (desktop list at 1440, menu at 390) lands its section at the top with its entrance played, and highlights its own link.

## 2026-12-02 · Header links inline on tablets

- Oksana: try the four links inline at 768 instead of the Menu. Replaces the 1280 switch above.
- From 768 the header is one row again: Not To Do · the four links · Log in · Start avoiding. Phones (under 768) keep Menu.
- Tablet (768 to 1279): the links cannot be centered on the pill there (that needs about 820px; the pill is 736 at 768), so they take the room between the wordmark and the buttons and center in it, with 8px link padding instead of 12. Room on each side of the links: 52px at 768, 180 at 1024, 244 at 1279. They sit 65px left of the pill's center.
- Desktop (1280 and up): unchanged, centered on the pill with 12px padding. Resizing across 1280 moves the links 65px; no reader sees it on one device.
- Checked: no overlap or sideways scroll at 1440, 1280, 1279, 1024, 768, 390; every link lands its section and highlights itself at 1440, 768 and 390 (Menu); nothing highlighted on Final.

## 2026-12-03 · Ways out: checkboxes on the task rows

- Oksana (reference mock): a checkbox before every task name; the lit task's box is yellow. Pink stays on the lit pill and the header button only.
- Drawn by CSS only (ways.css): the box is the task row's ::before, the tick its ::after. Decorative, not focusable; no markup or JavaScript change.
- Size: 22px box, radius 7px, 2px outline, 13px tick, 12px from the name (the row's own gap). Phones: 16px box, radius 5px, 11px tick (the same custom properties, overridden), because a task and its pill share one row.
- Empty: translucent white fill, Main Black outline at 55%. Lit (.is-lit, set by ways.js): fill and outline --color-accent-highlight (#FACC15, not the mock's #FFD84D), a stroked Main Black tick with rounded ends drawn left to right. It changes with the dotted line and the name, over --ways-lit-duration with --ease-enter.
- New tokens: --alpha-55, --alpha-65 (primitives); --color-surface-checkbox (white at 65%) and --color-border-checkbox (Main Black at 55%) (roles). --color-accent-highlight's comment now names the checkbox too.
- Reduced motion and no JS: the still state keeps the first pair lit (page-spec), so the first task's box is ticked, the rest empty.
- Pills unchanged: the live ones (32px, 12px caps, no fill, no shadow) are already as quiet as the mock's (36px, 13px, 20% white fill).
- Measured, before and after, at 1440x900, 768x1024, 390x844, 375x667, with and without reduced motion: row heights (64, 44) and edge gaps (80/80, 32/32) unchanged. Phones: more task names shorten with an ellipsis (390: 35 of 80 rows in the loop, was 19; 375: 38, was 22).
- Contrast: tick on yellow 11.6:1; lit name 6.9:1 or better; names (secondary) unchanged, about 2.9:1 on the darkest sky (accepted before); empty outline 2.9 to 3.4:1 against the sky; the yellow box itself is only 1.1 to 1.7:1 against the sky (it reads by hue and by the tick, and is decorative).

## 2026-12-03 · Ways out: no checkbox on phones

- Oksana: no checkbox on phones (under 768px). Replaces the 16px phone box above: even at 16px it cut off more task names (390: 35 of 80 rows in the loop, was 19).
- ways.css: the phone media query turns the box and tick off (content: none); the phone-only size overrides are removed. Tablet and up unchanged (22px).
- Measured again: phones back to the earlier truncation (390: 19 of 80; 375: 22 of 80), rows 44px, edge gaps 32/32; 1440 and 768 unchanged (rows 64px, gaps 80/80, box 22px).

## 2026-12-03 · Scroll cue in Main Black; hero text link at button size

- Oksana: the scroll cue ("Scroll down. Slowly is fine.") in black. It now uses --color-text-primary (was --color-text-secondary). It is one shared component (base.css), so the intro's "Scroll down" turns black too, like the intro's lines. Contrast on the hero's hills: 3.5:1 at the worst spot, about 6.3:1 typical (was 1.3 to 2.6:1). CLAUDE.md's color note updated.
- Oksana: the hero's "How to play" text link takes the Primary button's type: --text-small (14px) and --line-height-button (20px), medium (was 16px). Set on .text-link (base.css); the hero is its only user. Measured at 1440 and 390: both 14/20 medium, centered on the same line.

## 2026-12-03 · How to play: the live card's button is a stopwatch

- Oksana: the "Start avoiding" button on the live demo card works as a stopwatch, from the Figma Timer button (Design Assets node 9:436: Default and Active types, each with hover and pressed).
- Behavior: click starts counting from 0:00:00 (H:MM:SS), white on red with a stop square. Click again stops it: the time stays, on the light grey with the play triangle; the next click carries on (no reset, Oksana's choice). It reads the real clock (checked every 250 ms, HTP_STOPWATCH_TICK_MS in config.js) and keeps counting while the reader scrolls on. Once used, the scroll's level 3 no longer shows it pressed.
- Active red: #D92F4D (new --color-red-500, role --color-accent-live), darkened from Figma's #E33C58 because white 14px text on it is 4.2:1; now 4.7:1 (Oksana chose the darker red). White text: new role --color-text-inverse.
- Width: 136px (Figma), so the button does not jump when the label turns into a time; digits are tabular.
- Accessibility: a real <button>. The card stays hidden from screen readers except the button (aria-hidden moved from the card to its top row, fields and tracked line). Its name changes only with its state: "Start avoiding", "Stop avoiding", "Resume avoiding, 0:00:38 so far", so screen readers do not hear every second. Global focus ring.
- Scope: the live card only (every screen size with motion). The small cards (reduced motion, no JS) stay pictures.
- Checked at 1440x900 and 390x844: mouse click, Space and Enter start, stop and resume; the time freezes when stopped and carries on; nothing covers the button; the accessibility tree shows only the button; level 3 shows no pressed shadow once used; no console errors; production build passes.

## 2026-12-03 · Waitlist version (branch waiting-list)

- Oksana: a waitlist version of the page, published on Netlify. One CTA, "Join the waitlist" (header, hero, Final), opening a modal with an email form. No Log in (header row and phone Menu; its .nav__login CSS removed). The app demo's own "Start avoiding" (the stopwatch) stays. Copy in page-spec.md, "Waitlist modal".
- Header: "Join the waitlist" is 152px; no overlap from 375 to 1440, 81px of room either side of the links at 768.
- Modal: a native <dialog> opened with showModal() (the page behind is inert; html.is-modal-open stops the scroll). Focus goes to the email field, and back to the button that opened it. Closes with Esc, the close icon, Close, or a click outside the card. States: form, error line under the field (aria-invalid, aria-describedby), confirmation (focus on its title).
- Looks from the Figma Assets page (Forgot password card, Check your email, the popups' close icon), existing tokens only (Oksana):
  - card: --color-surface-default, --radius-card, --shadow-float, --space-5 padding; 520px wide (--waitlist-width, in waitlist.css), 16px gutters on phones.
  - title: --text-h2 (64, 40 on phones). Figma's 48 has no token; H2 is the closest.
  - sub and label: --text-small, --line-height-button, --color-text-secondary.
  - divider and field border: --color-border-strong (Oksana; Figma's light border was 1.2:1, this is 7.5:1).
  - field: --size-touch-target tall (44, Figma 40) for touch; input text 16px so iOS does not zoom.
  - close icon, error text and the invalid border: --color-accent-live (#D92F4D, 4.7:1 on white; Figma #E33C58). Its comment now names them.
  - backdrop: --color-overlay-pressed. Buttons: the existing Primary and Secondary, full width.
  - motion: the card fades and rises by --reveal-item-shift over --duration-crossfade, --ease-enter; none with reduced motion.
- Netlify Forms: the form is static in index.html (name="waitlist", data-netlify, netlify-honeypot="bot-field", hidden form-name). waitlist.js posts the fields url-encoded to the site root; 2xx shows the confirmation, anything else the error and keeps the email. Without JS the link shows the form in place and it posts the normal way. vite.config.js: base '/' when NETLIFY is set.
- Checked with Playwright at 1440x900, 768x1024, 390x844, 375x667: every CTA opens it; scroll locked; Esc, close icon, Close and backdrop close it with focus back; empty and invalid emails; a faked 500 and 200 (body form-name=waitlist&bot-field=&email=...); reopening shows an empty form; the tallest state (with error) is 351px and fits 375x667; reduced motion; no console errors. Netlify build: form attributes in dist/index.html, asset paths from /; the plain build keeps /not-to-do/.
- Not checked: a real Netlify submission (needs the deploy and form detection), Safari, a real phone, a screen reader.

## 2026-12-03 · Waitlist: email field states from Figma

- Oksana: the waitlist email field follows the Figma Input Field (Design Assets 19:57: Default, Typing, Filled, Error), existing tokens only. waitlist.css.
- Default: --color-border-strong edge (kept from before; Figma's #E9E9F4 is 1.2:1), mail icon and italic placeholder in --color-text-secondary.
- Typing (focused): the edge turns Main Black (--color-focus-ring), as Figma darkens it. Figma keeps it 1px; here it is 2px (1px border plus a 1px inset shadow, so nothing moves), because Main Black against the default grey edge is only about 2.2:1 and the edge is now the only focus mark. The 3px ring around the pill is gone. A transparent outline keeps a focus mark in Windows high contrast.
- Filled: the default edge, the email in Main Black, 14/20 medium (Figma). Touch screens keep 16px (pointer: coarse), because iPhones zoom into fields with smaller text.
- Error: red edge (--color-accent-live), 2px while typing; the line under the field is 12px semibold red (--text-caption, --weight-strong; Figma 12/16, no 16px line-height token, so --line-height-text, 18px). 4.7:1 on white.
- Not used from Figma: the lock icon at the right end of the field (not part of the states; the waitlist field has only the mail icon). Height stays 44px (touch), Figma 40.
- Checked at 1440x900 and 390x844 (touch): computed edge, shadow and type for each state, screenshots in design/screenshots/waitlist-field-*.

## 2026-12-03 · Waitlist version: no "How to play" link in the hero

- Oksana: the hero's secondary "How to play" text link is removed on the waitlist version, so the hero has one action, Join the waitlist. The header link and the scroll cue still lead to How to play.
- index.html (the link), page-spec.md (the hero's actions), base.css (the .text-link component, which had no other user, removed).
- Checked at 1440x900 and 390x844: the button sits centered (720 / 195), 32px under the sub as before; no console errors.

## 2026-12-03 · Waitlist modal above the phone keyboard

- Oksana (on an iPhone, on Netlify): with the keyboard up, the modal sat under it and the email field was hidden. Cause: the keyboard covers the bottom of the screen without making the page shorter, and the modal was centered on the whole screen.
- Fix: while the modal is open, waitlist.js reads the visible part of the screen (visualViewport) and sets --waitlist-view-top, --waitlist-view-bottom and --waitlist-view-height on it; waitlist.css centers the card in that part and caps its height to it, 16px from each edge. On a screen too short for the whole card, the card scrolls inside itself and the email field (with its error line) is brought into view; the page behind does not move. Without the keyboard, and on desktop, nothing changes.
- Checked in Chromium with the keyboard faked (visualViewport shrunk to the top 430px of 390x844 and 300px of 375x667), with and without the error line: the card stays inside the visible part, the field is in view, the page does not scroll, and it returns to the middle when the keyboard goes; no console errors.
- Not checked on a real iPhone or in the iOS Simulator (needs a full Xcode install). On the 375x667 case the Join button scrolls inside the card; the keyboard's Go key sends the form.

## 2026-12-03 · Favicon

- Oksana: the favicon from the Figma Assets page (Favicon, node 527:629): a Main Pink (#FF96EA) circle with the Lucide guitar in Main Black (#111827), 16x16.
- public/favicon.svg: the Figma export (its 12px clip box dropped, it cut nothing). public/favicon-32.png: the same at 32px, for browsers that do not take SVG icons. public/apple-touch-icon.png: 180px on a full pink square, because iPhones round the corners themselves and show transparent corners as black.
- index.html links all three; Vite adds the base path (/not-to-do/ on GitHub Pages and in dev, / on Netlify). Checked: the dev server serves all three, and both builds point at them.
- Not checked: how it looks in a real browser tab or on an iPhone home screen.
