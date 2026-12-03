# Not To Do: landing page

Landing page for Not To Do, a pet-project app that tracks how people procrastinate at work.
The page sells the joke: the corporate game, played to lose on purpose.
There are no Figma files. Design happens in code, in this repo.

Read `design/page-spec.md` before any UI work. It holds the section order, copy and motion spec.

## About me

- I'm a product designer, not a developer. I'm learning to read code.
- After each change, explain what you did in 2 to 3 plain sentences: which file, what it does, why.
- If I ask for something that will hurt performance, accessibility or maintainability, say so before building it.

## Stack

- Vite + vanilla HTML, CSS and JavaScript (ES modules). No framework, no TypeScript, no Tailwind.
- 3D: Spline scene loaded with `@splinetool/runtime`.
- Scroll animation: GSAP + ScrollTrigger.
- Hosting: GitHub Pages, at https://oksana-product-designer.github.io/not-to-do/ (deployed by `.github/workflows/deploy.yml` on every push to `main`).
- Waitlist version (branch `waiting-list`): published on Netlify (`netlify.toml`). Netlify sets `NETLIFY=true` while it builds, so `base` is `/` there and `/not-to-do/` everywhere else. The waitlist form is a Netlify Form: it must stay in the static `index.html` (`data-netlify`, `form-name`, `bot-field`), and form detection must be on in the Netlify UI.
- Base path rule: the site lives in the `/not-to-do/` subfolder (`base` in `vite.config.js`). Never hard-code a path starting with `/` in JS: use `import.meta.env.BASE_URL` (for example `${import.meta.env.BASE_URL}images/scene-fallback.jpg`). Paths in `index.html` that start with `/` are rewritten by Vite at build time.
- Ask before adding any other dependency. Explain what it does and why plain JS isn't enough.

## Commands

```
npm install        # first time
npm run dev        # local server at http://localhost:5173/not-to-do/
npm run build      # production build into dist/
npm run preview    # serve dist/ locally
git push           # deploys to GitHub Pages via the workflow; only when I say so
```

## Structure

```
index.html                  one page, all sections in order
src/
  main.js                   entry: imports styles, starts modules
  scene.js                  loads Spline, exposes camera and object helpers
  scroll.js                 GSAP ScrollTrigger: maps scroll progress to camera poses
  intro.js                  intro screen: line reveal, scroll hint, skip
  cover.js                  pauses the 3D scene while white sections (Full day) cover the screen
  final.js                  Final: entrance, resting point, hills behind it with reduced motion
  waitlist.js               Waitlist modal: opens from every "Join the waitlist", sends the email to Netlify Forms
  config.js                 values only JavaScript reads (timings, shares), as plain constants
  data/ways-out.js          Ways out copy: tasks and suggestions (vite.config.js builds the lists into index.html)
  styles/
    tokens.css              design tokens: scales, shared values, colors (CSS custom properties)
    base.css                reset, typography, layout primitives
    sections/*.css          one file per section, named after the section id (footer.css for the footer)
public/
  images/                   scene fallback stills, app screenshot
design/
  page-spec.md              sections, copy, motion (source of truth for content)
  decisions.md              log of design decisions with date and reason
  screenshots/              verification screenshots, overwritten each check
```

## Design system

- Where a value lives (decided 2026-11-30):
  - `tokens.css`: the scales (type, space, radius, motion, z), every color, and any value read by two or more files. A value read by CSS and JavaScript also stays here; JavaScript reads it through `tokenMs` / `tokenNumber` in `tokens.js`.
  - A value only one section reads: a custom property at the top of that section's CSS file, on the section's root selector, named after the section (`--ways-row-height`) or its role. Screen-size differences are media-query overrides of the same property, never `-phone` / `-tablet` names.
  - A value only JavaScript reads: a constant in `src/config.js`.
  - Colors always come from `tokens.css`; never write a raw color in a section file. Every property has a reader.
- Need a new value? Put it where its readers are (above), name it by role (`--color-accent-brand`), and tell me.
- Starting tokens are approximate, sampled from the app screenshot. Confirm with me before treating them as final:
  - Card surface white, radius 24px, soft shadow
  - Activity yellow `#FACC15`
- Components come from the Figma UI Kit: https://www.figma.com/design/1jj1SpmecEjNy7FUbO36PG/Design-Assets?node-id=60-1435 (section "UI Kit"). Figma is the source of truth for them, but the code palette no longer mirrors Figma's names. `tokens.css` has three color tiers: primitives (`--color-gray-900`, `--color-pink-400`...: values only), semantic roles (`--color-{property}-{role}`, such as `--color-text-secondary`) and component tokens (`--button-primary-bg`...). Section CSS reads roles and component tokens, never primitives. Decided 2026-11-30.
  - Button (`.button` in `base.css`): Primary (default), `.button--secondary`, `.button--outlined`. Pill, 56px tall, 32px sides, 8px icon gap, 24px icon with a 1.5px stroke, Inter Medium 14/20 in Main Black `#111827`. Primary fill Main Pink `#FF96EA`, Secondary Greyish `#E9E9F4`, Outlined a 1px `--color-border-strong` border (`#4B5563`, darker than Figma's Text Grey `#6B7280`). Hover and pressed darken the fill with Main Black at 10% and 20%; no shadow, lift or shrink. Disabled: Greyish fill, `--color-text-secondary` label.
  - The header's "Start avoiding" is the Primary button at 44px tall (`--size-button-compact-height`), so it fits the 64px header pill. Everything else matches.
  - Timer button (`.htp-card__button`, inside the app card): pill, 36px tall, 12px sides, Greyish fill, Main Black at 10% and 20% for hover and pressed. On the live card it is a working stopwatch (`.htp-card__stopwatch`, htp.js): 136px wide, Active state white on `--color-accent-live` (`#D92F4D`, darkened from Figma's `#E33C58` for AA). Decided 2026-12-03.
  - Page colors use the same palette (decided 2026-11-26): titles, display numbers, buttons, links that act like buttons, focus ring and intro lines in Main Black `#111827`; body and small text (subs, step text, captions, labels, the app card's text, Ways out's task names and pills) in `--color-text-secondary` `#4B5563` (decided 2026-11-30: 7.56:1 on white; replaces Text Grey `#6B7280`). Accepted under AA on the darkest sky: How to play's sub on desktop and Ways out's task names and pills (about 2.8:1). The scroll cue is Main Black (decided 2026-12-03: 3.5:1 at its worst spot on the hero's hills, about 6.3:1 typical); brand pink (progress bars) Main Pink `#FF96EA`. Colors with no Figma match keep their own values: page and sky blues, cloud white, Problem's light grey, and one border grey `#E6E6EA` for the card's divider, its empty bar and Full day's rules.
- Fonts (confirmed), both from Google Fonts:
  - Imbue: titles only (H1, H2, the intro lines, the high-score number). Tokens `--font-display`.
  - Inter: everything else (paragraphs, subtitles, labels, buttons, nav, chips). Tokens `--font-text`.
  - Load only the weights in use, with `display=swap`, and preconnect to fonts.gstatic.com.
  - Set fallback stacks with similar metrics so text doesn't jump when the fonts load.
- Spacing on a 4px base: 4, 8, 12, 16, 24, 32, 48, 64, 96.
- Type scale (tokens in `tokens.css`): base 16px, ratio 1.25, fixed sizes, one step down on phones. Hero H1 96/44, Problem statement 80/44, H2 64/40 (Imbue); H3 24/20, body 16, small 14, caption 12 (Inter). Display numbers (Imbue, desktop / tablet / phone): `--text-number-s` 40/40/32, `-m` 64/48/32, `-l` 128/128/64, `-xl` 160/120/80. Only the intro text stays fluid.
- Breakpoints: 390 (phone), 768 (tablet), 1280 (desktop), 1440 (wide). Build mobile first.
- Log any design decision that changes tokens, layout or copy in `design/decisions.md`.

## Content sections (spacing and appearance)

Every section after Problem (Full day and every new one) follows these rules. Full day is the reference implementation (`day.css`, `day.js`). Hero, Problem and the intro have their own compositions and are out of scope.

Exception: How to play follows the appearance rules but not the edge rule. Its main element (the app card) is a fixed-shape picture that cannot fill the height, so its group stays compact and centered on the screen, 48px between parts, header room on top and `--space-9` at the bottom. Decided 2026-11-25.

Exception: High score follows the appearance rules but not the edge rule. Its card keeps its natural height and sits centered on the screen, with the header's room above and below it (`--header-bottom`); on phones it centers in the always-visible part of the screen. Decided 2026-11-29, centered 2026-11-30.

Exception: Final follows the appearance rules but not the edge rule. Its group (title block, then the button) keeps its natural height and sits centered on the screen, with the header's room above and below it (`--header-bottom`). Decided 2026-12-01, centered 2026-12-02. The footer lies over the bottom of Final's screen (plain text, no band), so the page ends with Final.

Spacing
- One centered group: title block (H2 + sub, centered), then the main element, then anything after it. The same gap between each part: `--gap-section-group` (48px).
- The group fills the screen height. The gap from the bottom of the header to the title equals the gap from the bottom of the main element to the bottom of the screen: `--gap-section-edge` (80px; 32px on phones). Use `--offset-section-top` for the top padding and `--gap-section-edge` for the bottom. The main element takes the spare height (`flex: 1`); its contents stay centered inside it.
- The main element may keep a minimum height; on screens too short for it the section scrolls a little rather than squeezing it.
- Phones: the whole section fits one screen (390x844 and 375x667). Make rows compact rather than stacking tall blocks. Short phones (700px tall or less) may tighten inner gaps.
- Sub sits `--space-3` under the title.

Appearance
- Content appears in place, once the section has arrived at the top of the screen (ScrollTrigger `start: 'top 2px'`), never while it is still rising or sliding in.
- Order: 1. title words rise through their windows (`.word-window`, `--reveal-word-stagger`); 2. the sub settles (fade, `--reveal-item-shift` rise, `--reveal-item-blur` clearing) two `--reveal-step-stagger` later; 3. the main element starts at `--reveal-main-delay`, while the words are still rising; 4. repeated items (steps, columns, rows) follow in reading order, `--reveal-item-stagger` apart. Durations and easing: the reveal tokens (`--reveal-word-duration`, `--reveal-item-duration`, `--reveal-ease`).
- Scrolling back up out of the section resets it, so it plays again. Any JS motion (ticking numbers, counters) restarts cleanly and always lands on the real final value.
- Nothing shows before its item: every rule, border, background or decoration belongs to the element that animates in, never to a wrapper that stays visible.
- The hidden "before" state only applies once the section's JS runs with motion allowed (a ready class such as `is-day-ready`). No JS or `prefers-reduced-motion`: everything final, no motion.

Checks for a new or changed section: measure both edge gaps at 1440x900, 768x1024, 390x844 and 375x667; confirm nothing is visible while the section rises; confirm the replay after scrolling back up; screenshot reduced motion.

## 3D scene

- Spline file: https://app.spline.design/file/d1fdf642-2947-4765-a86b-1b5a1361b28e
- Object names code depends on: `Hero Camera`, `Hill Back Ridge`, `Hill Far Right`, `Hill Right`, `Hill Mid Left`, `Hill Front Left`, `Ground`, `Sky Backdrop`, `Cloud 0` to `Cloud 33`, `Directional Light`. If a name is missing at load, log a warning and keep the page usable.
- The Spline file also carries its own motion code (cloud drift, pointer parallax, click gust). The click gust only reacts to a pointer press inside the scene's sandboxed frame: page code cannot trigger it (checked 2026-12-01). One owner per property: if the site drives the camera on scroll, the Spline parallax must not also move it. Decide with me before changing who owns what.
- The scene is decoration. Text and buttons never depend on it to render or be readable.
- Show `public/images/scene-fallback.jpg` until the scene reports loaded, then crossfade.
- Phones, `prefers-reduced-motion`, or a failed load: static image, no scroll-linked camera.

## Rules for every task

1. Read this file and `design/page-spec.md` first.
2. Use plan mode for anything bigger than one section or one interaction. Wait for my OK.
3. One section or one interaction per task.
4. After any visual change, run the dev server and take Playwright screenshots at 1440x900 and 390x844. Save them to `design/screenshots/`, look at them, and compare against the spec.
5. Finish with: what changed, what you checked, what you did not check.
6. Commit after each working step with a short message. Never push or deploy to production without asking.
7. Never delete files outside `design/screenshots/` without asking.

## Quality bar

- Accessibility: WCAG 2.1 AA contrast, real `<button>` and `<a>` elements, visible focus, the whole page usable by keyboard, `prefers-reduced-motion` respected.
- The intro must never trap anyone: "Skip intro" is present and focusable from the first frame (drawn only while it has keyboard focus).
- Performance: Lighthouse performance 85+ on mobile, LCP under 2.5 s. The scene loads after the first paint.
- No layout shift when the scene or fonts load.

## Copy rules

- Copy lives in `design/page-spec.md`. Change it there first, then in HTML.
- Voice: deadpan and supportive. Treat procrastination as a serious metric. No guilt.
- No exclamation marks. No em or en dashes.
- The main CTA always reads "Start avoiding" (same as the app button). On the waitlist version it reads "Join the waitlist" and opens the Waitlist modal; the app demo's own "Start avoiding" stays. No Log in.
- Game vocabulary (player, quest, high score, stealth) at most once per section.

## Open questions

- Can `@splinetool/runtime` move the camera from page code smoothly enough for scroll scrubbing? Test this first with a throwaway prototype before building sections.
- Does the Spline file's own motion code run in this export? If not, cloud drift moves into `scene.js`.
- Signup: where does "Start avoiding" go? Placeholder `#signup` until decided. On the waitlist version: the Waitlist modal (`#waitlist`), decided 2026-12-03.
