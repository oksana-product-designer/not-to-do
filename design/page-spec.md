# Page spec: Not To Do landing (option C2 "Corporate game")

Waitlist version (branch `waiting-list`, Oksana, 2026-12-03): the app is not open yet. The one CTA is "Join the waitlist"; it opens the Waitlist modal (end of this file). No Log in. Published on Netlify.

The 3D scene stays fixed behind the page. Scrolling moves the camera from sky to hills. One focal message per screen.

Priority markers (0 to 5) show the order of attention, one per screen.

## Screen 0 · Intro

Scene: sky with big clouds close to the camera. The clouds drift, and move up through the frame as the page scrolls down. The camera leans slightly toward the cursor. No nav.

- Text, very large, shown one part at a time:
  1. In a world
  2. of corporate games
  3. be the most
  4. inefficient player.
- Top right link: Skip intro
- Scroll label: plain text reading "Scroll down" with a down arrow after it (no background), floating in the center of the screen.

Motion:
- Opening (every visit): the page starts inside the clouds, fully covered, and the veil lifts off the 3D clouds (0.4 s), then the camera flies back out to the first view in 2 s, starting from rest, speeding up as the clouds part and landing softly. It starts as soon as the scene is drawn, at most 1.5 s after load; without the 3D scene the static image zooms out from inside a cloud-white veil instead. Not shown with reduced motion or when the page is opened at a link target such as #hero.
- After the opening: only the sky and the Scroll label. No text yet. The page waits.
- First scroll: the "Scroll down" label fades out and part 1 is revealed. Back at the very top, the text goes and the label returns.
- Trigger: scroll only (wheel, swipe, arrow keys, Space). No timer advances the page.
- The intro stays pinned while the reader scrolls through 4.4 screens. Only one part is visible at a time.
- Each part owns a quarter of the intro. When its quarter reaches the middle of the screen, the part is revealed: it fades in, rises 30px and comes out of an 8px blur over 0.8 s. The part before it fades out in 0.2 s first.
- Scrolling is never locked: the camera and clouds follow the scroll as before. Only the text is locked into a sequence: lines play strictly in order, one at a time, and each stays for its full reveal plus a short rest (about 1.2 s) before the next may replace it. The lines share the first 75% of the pinned scroll; the last 25% is runway so the final line finishes before the intro ends. If the reader scrolls past the intro before the last line has played, the scroll and the camera carry on while the text stays on screen, but the camera stays in the clouds (sinking and drifting forward). The hills belong to the hero only: once the last line has had its time, the clouds part and the hills rise in over 3.2 s (soft start, strong middle, soft landing). The hero headline follows 2 s later, as the hills settle (see Screen 1 · Hero for the entrance). When the reader scrolls through this stretch instead, the camera trails the scroll by 1 s so it still glides. The page only holds if the reader reaches the hero before that. Scrolling back up is free. Skip intro bypasses everything.
- Soft cloud wisps float in front of the text: four translucent wisps rise through the screen with the scroll, each passing over the text at a different point (about one per line), so the lines look like they float among clouds. They sway sideways slowly on their own. Not shown with reduced motion.
- The camera descends through the clouds at an even pace: it follows the scroll, but never runs ahead of the lines. Each line unlocks an equal quarter of the descent, spread over the time the line is on screen, so a fast scroll gives a steady glide instead of a jump and a freeze. Scrolling up reverses it.
- After 6 s idle: the camera dips so the hero headline peeks above the bottom edge, then settles back.
- Clicking the label (or Enter on it) scrolls a little, which starts part 1.
- Every visit, new or reload, starts at the top with the opening and the intro. Nothing is remembered between visits; the browser's own scroll restore is switched off so the page never jumps to an old position. Reduced motion: all four parts shown together as static text, the label at the bottom, no pinning.

## Floating nav (appears after the intro)

Not To Do · How to play · Full day · Ways out · High score · [Join the waitlist]

- Not To Do: wordmark, links to the hero.
- How to play, Full day, Ways out, High score: section links, the short names of the four content sections (their titles are full sentences, too long for the header). The link of the section in view is highlighted. No highlight on the hero or on Final (the call to action has no link).
- Join the waitlist: the only filled element; opens the Waitlist modal. No Log in (waitlist version).
- Tablet (768 to 1279px): the same row. The pill is too narrow to center the four links on it, so they center in the room between the wordmark and the buttons, a little closer together.
- Phone (under 768px): Not To Do · [Join the waitlist] · Menu. Menu opens a panel under the pill: How to play, Full day, Ways out, High score.
- Look: a floating white pill, centered, inset from the top.
- Hidden during the intro. When the hero is reached it slides down and fades in, first in the hero entrance, with the headline right after it. It slides back up when the reader scrolls back into the intro.

## Screen 1 · Hero

Scene: deep blue sky, one small cloud drifting.

- H1: Climb nothing. Track everything.
- Sub: Not To Do logs the work you dodge, what you do instead, and how long you get away with it.
- Primary: Join the waitlist (opens the Waitlist modal). No secondary link on the waitlist version (Oksana, 2026-12-03).
- Entrance: each headline word rises up through its own invisible window, one after another (80 ms apart, 1.1 s each, long soft landing), straightening from a 4 degree tilt as it lands. Order: the header slides down first; 120 ms later the words start; then, each 120 ms after the previous, starting 120 ms after the last word starts: the sub, the button row, the scroll cue. Each fades in, rises 16px and comes out of a 6px blur over 0.8 s (the button row also grows from 94%); the header slides down instead of rising. It waits 2 s after the intro hands over (hills first), or starts at once when the reader scrolls or skips to the hero. The idle dip shows the headline rising into the peek. Scrolling back up into the intro resets it, so it plays again. Reduced motion or no JS: shown static.
- Scroll cue: Scroll down. Slowly is fine.

## Transition 1 to 2 · Cloud wipe

The page passes through the clouds again, the way it entered them in the opening, and through the same clouds: the 3D scene's own. Scroll-driven and reversible: the hero and the Problem screen share one pinned stage. The wipe takes 2.2 screens of scroll and starts with the first scroll after the reader has landed on the hero. Scrolling back up plays it backwards and the hero returns exactly as built (its entrance does not replay). Resting points: the hero, Problem (once the clouds have cleared) and How to play (once in place). A scroll that reaches one stops there for at least 1 s, longer while the same gesture (trackpad momentum) keeps coming, at most 3 s; the next scroll moves on. Same behavior for every section, one landing per arrival. The camera and the veil trail the scroll by 1.5 s, so even a quick scroll glides.

Storyboard by scroll progress:
- 0 to 20%: the camera starts climbing from the hero toward the cloud layer. The hero text and scroll cue fade out from 10% (gone by 40%).
- 20 to 50%: the camera flies into the 3D clouds while a soft cloud-white veil with a long gradient edge rises in front of the page, until the whole screen is white (the opening's cloud white).
- 50 to 60%: a short beat of white.
- 60 to 85%: the veil sinks off the bottom, uncovering the Problem text top first on its plain cloud-white background (the 3D sky and clouds are hidden behind it).

- The header stays on top and usable throughout. Nothing under the white can be clicked or focused.
- Phone (under 768px): no 3D; the veil does the whole move over the static image. Problem has the same plain background.
- Reduced motion: no pin; the hero and Problem follow each other, with a 0.4 s crossfade through cloud white between them.
- No JS: the hero and Problem follow each other.
- Performance: transform and opacity only, no animated blur.

## Screen 2 · Problem

Scene: plain cloud white (the white the wipe ends on). No sky, no clouds, no hills.

- Statement (H2): Every productivity app assumes you want to work. We did some research. You don't.
- Layout: centered, large text straight on the plain background. No card, no dark background. The statement breaks into two line groups: "Every productivity app assumes you want to work." then "We did some research. You don't." on one line, in light grey.
- Entrance: the same motion as the hero headline. Each word rises through its own invisible window, one after another (80 ms apart, 1.1 s each, long soft landing), straightening from a 4 degree tilt. Triggered by scroll: it plays when the cloud wipe has cleared, and scrolling back up into the wipe resets it so it plays again. The screen then stays for a short read, and on the way out (scrubbed, reversible) the words drift up and fade one after another while the cloud white behind them dissolves into the real sky above the clouds (phones keep the white). How to play then rises into that sky. Reduced motion and no JS: fully shown.

## Screen 3 · How to play

Scene: the camera sinks slowly from the sky above the clouds into the top of the cloud layer over the pinned scroll, so clouds drift past behind the card. Its top edge fades from Problem's cloud white into the sky.

- H2: How to play
- Sub: Three levels. Nobody has ever lost.
- Pick your quest: Choose a task you have no plans to finish. Give it an honest estimate anyway.
- Choose a distraction: Gaming, shopping, one more video. Pick what you'll do instead.
- Start avoiding: Press the button. Every minute the task stays untouched goes on your score.

Layout (tablet and desktop): title and sub centered at the top. The demo app card is the main visual: large, in the middle of the screen. The three steps sit in a row along the bottom, each with a thin horizontal progress bar above it that fills with the scroll inside that step. Steps show their title only (no "Level" labels); the active step also shows its body, the others are muted. Each step is a button: clicking it scrolls to that step. Everything light: white card, text on the sky.

Appears in place (tablet and desktop): the section's stage is already pinned at the top when Problem's stage leaves, so nothing slides up from the bottom; its content stays hidden until then. Entrance (tablet and desktop), in three layers with the hero's soft landing: the title's words rise through their windows like the hero headline, then the sub settles; the card rises from lower down, tipped back in 3D, and flattens and grows into place, and its rows (top, fields, bottom) cascade in just after it lands; the step bars draw in from the left and the step titles follow, 60 ms apart. About 1.5 s in all. It resets when the reader scrolls back up into Problem, so it plays again.

Pinned scroll: the section stays on screen for 3 screens of scroll, one per level, scrubbed and reversible. On a level change the old body fades out and the new one fades in and rises (the hero item motion).

Demo card: a picture of the app's task card (title, project pill "Waffle Cone Project", When / Instead / Estimation, divider, time tracked, a light grey "Start avoiding" button). Hidden from screen readers, with one hidden sentence describing it. States follow the scroll and rewind when scrolling up:
- Pick your quest: the title types itself in ("Prototype for usability testing"), then the estimate ticks up to 3h.
- Choose a distraction: the Instead value spins like a slot machine (Online shopping, Scrolling, Watching Netflix) and lands on "Video gaming".
- Start avoiding: the button looks pressed (the Figma Timer button's pressed state: darkened, not shrunk), "tracked" counts up from 0h 00m to 1h 32m, and the card gets a soft glow.

Stopwatch (live card only, Oksana, 2026-12-03): the "Start avoiding" button on the live card is a real button and works as a stopwatch (the Figma Timer button, Design Assets node 9:436). Click: it starts counting from 0:00:00 and shows the running time with a stop square, white on the Active red. Click again: it stops; the time stays on the light grey button with the play triangle, and the next click carries on from there (no reset). It keeps counting while the reader scrolls on. Once used, the scroll no longer shows it pressed. Its name for screen readers: "Start avoiding", then "Stop avoiding" while it runs, then "Resume avoiding, 0:00:38 so far" when stopped. The rest of the card stays hidden from screen readers. The small cards (reduced motion, no JS) stay pictures.

Phone (under 768px): pinned like desktop, arranged for a narrow screen: title on top, the live card full width, then three short progress bars in a row with only the active step's title and text below them. Reduced motion and no JS: three stacked blocks, each with its text and a small card in that step's final state.

## Transition 3 to 4 · Into the clouds

From How to play to Full day the page passes through the clouds again. As How to play leaves, its content fades and drifts up, and the 3D camera sinks from the top of the cloud layer into its heart, so the clouds fill the screen (a cloud stretch of 0.8 screen of scroll on tablet and desktop). Full day then rises out of them: its top is a long soft fade from cloud white into its white. Scroll-tied and reversible. Phones, reduced motion and no JS: no 3D, no stretch; the soft white edge carries the hand-over.

## Screen 4 · Full day

Background: plain white (it fully covers the 3D scene: no sky, clouds or hills show through), rising out of the clouds with a soft top edge, hard edge at the bottom. While it fills the screen the 3D scene stops rendering and resumes when it can show again. No header link.

- Title (H2): A full day's work. Allegedly.
- Sub: A typical Tuesday, 09:00 to 17:59.
- Five moments (label / time / event / line):
  - Start / 09:00 / Task assigned / Estimated at 3 hours. Bold.
  - Warm-up / 09:04 / Opened one video / Research, technically.
  - Deep focus / 11:30 / Reorganized desktop icons / By color, then by size.
  - Planning / 14:00 / Estimate quietly doubled / Nobody asked. Nobody will.
  - Finish / 17:59 / Looked busy / Level complete.

Layout (tablet and up): the same rules as How to play: title and sub centered, then the five columns, as one group with 48 px between parts. The group fills the screen height: the gap from the header to the title (80px, the title stays where it was) equals the gap from the columns to the bottom of the screen, and the columns take the rest (at least 420px tall). The five equal columns are divided by thin vertical rules (one on each side). Each column: label at the top (small, muted), the time large in the middle (Imbue), the event (medium), the deadpan line (small, muted). No numbering.

Resting point, like hero, Problem and How to play: a downward scroll stops when Full day is in place at the top of the screen, at least 1 s, before the next scroll moves on to Ways out. Leaving: Full day stays pinned in place while Ways out rises underneath it (both white); its content fades and drifts up with the scroll (the same exit as How to play) and its white thins out into the clouded sky behind Ways out; it has gone as Ways out reaches the top and appears. Scrolling back up reverses it. The page never rests half way through the fade, and leaving takes a deliberate scroll: if the scroll stops part way, the page glides on only once it has carried the fade about a third of the way (a swipe counts its momentum); a smaller nudge glides back. The same going up.

Motion, the same rules as How to play: the content stays hidden while the section rises out of the clouds and appears in place once the section reaches the top: the title's words rise through their windows, the sub settles (fade, small rise, blur clearing), then the columns follow left to right one step apart (70 ms), each time ticking up like a clock from the previous column's time as its column arrives (09:00 does not tick). Scrolling back up out of the section resets it, so it plays again. Reduced motion and no JS: everything final, no ticking.

Phone (under 768px): the whole day fits one screen, with the same rule as desktop (the gap from the header to the title equals the gap from the list to the bottom of the screen, 32px here). One moment per row, rules horizontal, the rows share the height evenly. In each row the time (32px) sits on the left in a fixed column, with the label, event and line stacked beside it. Short phones (667px tall and less): 24px under the title block and tighter rows, so it still fits.

## Screen 5 · Ways out

Background: the clouded sky. The section is see-through: as Full day fades away above it, the camera rises out of the cloud bank to the top of the cloud layer (the same view as How to play), so the lists sit on sky and drifting clouds. Without the 3D scene (phones, reduced motion, no JS): a pale sky gradient of its own. No header link.

- Title (H2, hidden, for screen readers only): Every task has a way out
- Center: 30 / avoiding activities, ready when you are / and counting
  (30 is the number of suggestions below, counted from the list.)
- Pause button: Pause motion / Play motion
- Tasks (left), each with three ways out (right):
  - Quarterly report: Researching keyboards, One more video, Coffee number four
  - Reply to client email: Video gaming, Renaming files, Checking the build again
  - Prototype for testing: Online shopping, Reading the whole thread, Desk plant care
  - Update the roadmap: Reorganizing desktop icons, Watching Netflix, Snack run
  - Expense report: Scrolling the internet, Meeting about the meeting, Updating the status to busy
  - Self-assessment: Inbox zero, sort of, Sharpening pencils, Wikipedia rabbit hole
  - Fix the onboarding bug: Cleaning the keyboard, Planning the vacation, Changing the wallpaper
  - Prepare sprint demo: Testing the new font, Watering the plant again, Reading the terms
  - Clean up the backlog: Checking the weather, Tidying the cables, Rewatching a trailer
  - Meeting notes: Comparing chairs, Water refill, One more coffee
- Both lists live in `src/data/ways-out.js`; the page is built from it.

Layout (tablet and up), following Content sections: no visible title, so the main element is the whole group, with the same 80px edge gaps. Tasks on the left in small uppercase Inter, Main Black (readable on the darkest sky), each with a thin dotted line toward the right and a small checkbox before the name (decorative, not focusable; 22px; none on phones): empty, a translucent white box with a dark outline; when its task lights up, yellow (Activity yellow) with a Main Black tick. Their suggestions on the right, three per row, as uppercase pills in the Outlined button style (Figma UI Kit). Row by row the task and its pills sit level. The bubble from Figma (Design Assets, Ellipse 1, node 488:42) sits over both columns in the middle (792px across where there is room, always leaving at least 176px on each side, 144px on tablets): a white circle with a very soft edge and a soft blue spot inside it (#75B5EC at 30%, fading out), resting up and to the right of center, which looks toward the cursor (mouse and trackpad only; not with reduced motion or while motion is paused). It holds the number (Imbue), the line (Inter), "and counting" (small, muted) and the Pause motion button. Pills and dotted lines fade out toward the middle and slide under it; at the stage's top and bottom the rows fade out into the sky.

Motion: appears in place once the section reaches the top (center block first, the number counting up to 30, then the rows top to bottom, 70 ms apart, then the Pause button). Scrolling back up resets it, so it plays again. Then it loops: tasks and their rows drift slowly up together; each row of pills drifts sideways, alternating direction and speed. Seamless, transform only, paused off screen. Every few seconds one task lights up: its dotted line draws, its checkbox turns yellow and ticks, and one of its pills fills with Main Pink, then fades back. Hovering a task or its pills pauses the drift and keeps the pair lit. The Pause motion button stops all of it (motion longer than 5 s must be pausable, WCAG 2.2.2). Reduced motion and no JS: still, 30 shown, the first pair lit.

Resting point: a downward scroll stops on it. Leaving for High score: it holds still while its content fades and drifts up (see Screen 6).

Phone (under 768px), like the reference: fits one screen (32px edge gaps). One list: each row is a task, its dotted line and one of its ways out on the right; each repeat of the list shows the next of the task's three pills, so all of them come by. The list drifts up endlessly (no sideways drift). No checkboxes: the task names keep the room. The count (number, line, "and counting", an icon Pause button) sits over the middle on a smaller, whiter bubble; the rows behind it are dimmed. A long task next to a long pill shortens with an ellipsis (the full name stays in the list for screen readers). Reduced motion and no JS: the list still, centered, the first pair lit.

## Screen 6 · High score

Scene: the camera comes down out of the cloud layer to eye level, with haze, and the hills enter at the bottom edge. Scroll-tied and reversible, from where Ways out leaves it. The text sits in the sky above the hills, clear of the hills and the "Built with Spline" badge. Without the 3D scene (phones, reduced motion, no JS): the static image at the hills position, as at the hero.

- Badge (small caps on Activity yellow): Sample week (screen readers hear "High score, Sample week", so the section keeps its name)
- Number (H2, Imbue Medium): 47h 30m (read as "47 hours 30 minutes")
- Sub: 15% more than last week. Personal best.
- Four stats (number / caption):
  - 4h / scrolling the internet
  - 2h / YouTube videos
  - 40m / online shopping
  - 0 / tasks completed. Flawless.
- The values come from the app screenshot and are labelled as a sample, so they are not a claim about real users.

Hand-over from Ways out, the same as How to play to Full day: Ways out holds still while its content fades and drifts up with the scroll through a cloud stretch (0.8 screen of scroll on tablet and desktop), as the 3D camera sinks into the cloud layer; as High score then rises, the camera comes down out of the clouds to eye level and the hills rise into view; High score appears in place once it is at the top. Tied to the scroll all the way, reversible, no glide. Phones, reduced motion and no JS: no stretch; on phones Ways out's pale sky fades too, uncovering the static image.

Layout (tablet and up, from the Paper design, 2026-11-30): one white card in the sky (radius 24px, the card shadow, 64px inside), holding one centered group: the badge, the number (128px, Imbue Medium, the largest number on the page), the sub, 12px apart, then 48px below the four stats in one row of equal columns. Each stat: a thin rule on top, the number (Imbue, 40px), the caption (Inter, muted). The card keeps its natural height and sits centered on the screen (an exception to the edge rule; Oksana, 2026-11-30), with the header's room above and below it. It covers the tops of the hills a little, more on phones.

Motion: appears in place once the section reaches the top: the card settles in first (nothing of it shows before), then inside it the badge settles, the number counts up from 0h 00m to 47h 30m, the sub settles, then the four stats rise in left to right (70 ms apart), each number counting up from 0 as its stat arrives; the last stays at 0. Counts always land on the real value. Scrolling back up resets it, so it plays again. Reduced motion and no JS: everything final, no counting. Resting point: a downward scroll stops on it. Leaving for Final: its card fades and drifts up as it scrolls away, the How to play exit (see Screen 7).

Phone (under 768px): fits one screen (390x844 and 375x667), centered in the always-visible part of the screen. The card has 24px inside. Number 64px. The stats in one column, each a compact row under its rule: the number in a fixed column, the caption beside it.

## Screen 7 · Final

Scene: the camera settles low, the hills fill the lower half of the screen, the text sits in the sky above them. Scroll-tied and reversible, from where High score leaves it. Without the 3D scene (phones, reduced motion, no JS): the static image at the hills position.

- H2: Ready player none?
- Sub: Your tasks will wait. They always do.
- Primary: Join the waitlist (opens the Waitlist modal)

Hand-over from High score, the same exit as How to play (Oksana, 2026-12-02): High score scrolls away with the page while its card fades and drifts up 40px, accelerating away, gone by the time it is half way off the screen; the camera settles low meanwhile. No glide. Final appears in place once it is at the top. Reversible.

Layout: one group in the sky, no card, no dark fill, with the Content sections spacing: the title block (H2, the sub 12px under it), then the button 48px below. The group keeps its natural height and sits centered on the screen, with the header's room above and below it (an exception to the edge rule, like High score; Oksana, 2026-12-02). H2 at the H2 size (Imbue), sub in Inter, the Primary button. No small print (removed, Oksana, 2026-12-02).

Motion: appears in place once the section reaches the top: the title words rise through their windows, then the sub settles, then the button. Scrolling back up resets it, so it plays again. Reduced motion and no JS: everything final, still. Resting point: a downward scroll stops on it.

Join the waitlist opens the Waitlist modal. The Spline file's click gust cannot be triggered from page code (it only reacts to a pointer press inside the scene's own sealed frame), so the button does not play it (Oksana, 2026-12-01).

## Footer

At the bottom of Final's screen, visible together with it, over the hills (Oksana, 2026-12-01): no background, small text in Main Black, two centered lines, no links. Its bottom sits the section edge gap from the bottom of the screen (80px, 32px on phones), the same as the header to the title. Not a resting point. The page ends with Final's screen: no sky below it, also on phones when the address bar shows or hides.

- Not To Do · Built during work hours.
- © 2026 Not To Do

## Waitlist modal

Opened by every "Join the waitlist" (header, hero, Final). A white card over the page (Figma Assets: the "Forgot password" card for the form, "Check your email" for the confirmation, the popups' close icon), built with the existing tokens. The page behind it does not scroll; a light Main Black veil covers it.

Form:
- Title (Imbue): Get in line.
- Sub: We'll email you once, when Not To Do opens. No rush.
- Divider
- Label: Email address · field with a mail icon, placeholder: What is your email?
- Primary button, full width: Join the waitlist
- Close: an ✕ at the top right (hidden name: Close)

Confirmation (after the email is sent):
- Title: You're on the list.
- Sub: We'll write when it's ready. Until then, carry on.
- Secondary button, full width: Close

Errors (one line under the field):
- That doesn't look like an email address.
- That didn't go through. Try again in a moment.

Behavior: it opens with the card fading in and rising a little (none with reduced motion), focus in the email field. Esc, the ✕, Close or a click outside the card close it, and focus goes back to the button that opened it. The email goes to Netlify Forms (form "waitlist"). Without JS the button jumps to the form shown in place, and Netlify shows its own thank-you page.

Phone (under 768px): the card is full width with 16px side gutters; it fits 375x667.

## Copy alternatives (kept for testing)

Intro:
- In a world of career ladders and corporate games, / be the most inefficient player. (first version)
- Everyone is climbing the career ladder. / You found a comfortable step.
- The corporate game has winners and losers. / Lose with dedication.
- Some people play to get promoted. / You play to get away with it.

Hero:
- Level down.
- Procrastination, now with stats.
- Play the long game. Very long.
