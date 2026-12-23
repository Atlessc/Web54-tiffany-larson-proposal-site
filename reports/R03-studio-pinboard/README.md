# R03 · Studio Pinboard

The homepage opens on a six-print Grid, honors a saved Index preference, and retains the R02.2 poster and organic theme wipe. Ready for independent visual review. The proposal remains local on main at 37257b7995cdf7c6679012b9210164f0de781cfc. There is no new implementation commit, push, deployment or R04 work. All builds and servers used an isolated copy. Port 3300 was left alone.

![Both themes](comparisons/preview.jpg)

## Review guide

| Evidence | Light | Dark |
| --- | --- | --- |
| Approved reference on left, implementation on right | [Light](comparisons/reference-light.jpg) | [Dark](comparisons/reference-dark.jpg) |
| R02.2 on left, R03 on right | [Light](comparisons/before-light.jpg) | [Dark](comparisons/before-dark.jpg) |
| Full page at 1340 × 1819 | [Light](final/light-1340x1819.png) | [Dark](final/dark-1340x1819.png) |
| Index at rest in the captured wipe | [Light](theme-registration/index-to-dark-0.png) | [Dark](theme-registration/index-to-light-0.png) |

[Desktop pair](comparisons/both.jpg) · [820 × 1180 tablet](comparisons/both-820.jpg) · [390 × 844 phone](comparisons/both-390.jpg) · [All sizes](final/) · [Baseline](baseline/) · [Iterations](iterations/)

I extracted the light, dark and combined PNGs from origin/references/r03-studio-pinboard at ad0d04fca0b614e9bd7bc6712ce7a9ac5b5299f0 using Git objects. All dimensions, bytes and blob IDs matched the brief. [Verification record](references/verification.txt). The production site uses original artwork only.

I inspected the three boards, two rendered iterations, both final desktop comparisons, tablet and mobile captures, Index, and sample transition sheets. The first capture combined layout, materials and illustration. The next pass added contrasting sticker shadows, corrected the star outline, and adjusted the sweeps. The recording exposed an initial flash before the entrance and a temporary Meximodo preview on return to another Index project. The parser now holds the entrance pose for up to 900 ms and the returning project seeds the first preview. An interrupted row reveal now starts a fresh preview session on navigation. A [return-frame probe](validation/return-frames.log) sampled the first 65 visible preview frames after browser Back for Stonecrop, Personal Projects and Blaseball. All 195 samples reported the intended image and complete loading.

At 1340 px the Work origin is y 472.34, controls center y 587.97 and first print box x 60.30, y 773.16, width 368.25. The design targets are approximately 472, 588, 61, 773 and 367. The board ends at y 1822.33 against the 1819 reference edge. The live footer follows. These are selected landmarks, not a claim of uniform accuracy. The live marker loops through the middle are thinner, the edge perforations more regular, and the stickers and artwork crops differ slightly. The approved live hero takes precedence over differences in the mockups.

## Construction and behavior

- The existing Work mark, six handwritten number paths, list, grid and outbound marks come from the brand library. An SVG mask draws the title. Custom filled paths make the underline, ring, sweeps, sparks and smiling star. Two layers of the number paths give each sticker a white die-cut rim and a contrasting ink offset.
- Project-specific stock, tape, soft shadows, CSS edge masks, curled corner and existing fiber texture sit around unfiltered Next images. Meximodo uses 12.webp and Stonecrop uses 01.webp. The other four use cover.webp. Index uses each canonical cover, including the circular Meximodo mark, with business cards, shirts and menus below it.
- The layout caps at 1660 px, uses three columns from 1000 px, two from 620 px and one below. Phone artwork has separate marker positioning. One set of six real links serves both layouts. Grid remains available without scripts. The saved view is read before hydration, invalid or blocked storage defaults to Grid.
- The mode switch measures the heading, ring, numbers, titles and selected artwork around a synchronous layout change. Web Animations reverses the displacement and settles the new layout. Temporary inert images carry decoded sources while other prints withdraw. Returning to Grid restores backing, print and tape in staggered order. Preview selection waits for the incoming image before the 390 ms reveal. The latest keyed selection wins.
- Next links keep their browser semantics. Same-window navigation records the print or preview rectangle. A small client wrapper on the existing banner scales it from that rectangle and releases the old artwork as the heading settles. Returning through All work or Back uses the banner rectangle, restores scroll and focus and contracts the artwork. This state lives in memory. A new tab or hard reload on a project has no live source rectangle.
- Work settles when a wipe starts. The original reversible 900 ms hero-wipe path and easing are unchanged. The offscreen shortcut was removed so the wipe also covers the scrolled board. Missed pointer activations on the captured root can reach Work controls. Reduced motion bypasses Work choreography. No root animation was added for mode changes.

## Motion review

[Desktop](motion/desktop.mp4) · [Desktop half speed](motion/desktop-half.mp4) · [Emulated touch](motion/touch.mp4) · [Touch half speed](motion/touch-half.mp4) · [Recorded timestamps](motion/timeline.log)

Desktop starts with dark and light entrances, then six hover and exit passes and rapid pointer movement. Around 10 and 19 seconds it cycles layouts, previews and both theme directions. Around 28 and 32 seconds it opens Stonecrop from Grid and Index and returns via All work and browser Back. Interruptions and repeated toggles start around 35 seconds. Reduced motion follows. The touch recording covers both entrances, layout changes, preview control, wipe and project navigation.

The [motion folder](motion/) includes 21 samples across approximately one second for major transitions. These are video time samples, including settling time. The wipe sheets below use exact normalized animation times at 5% intervals.

## Verification and limits

- [Hero pixel differences](theme-registration/hero-pixels.txt) show zero changed RGB pixels in all 62 baseline comparisons across 31 sizes, both themes, Chromium at DPR 1, reduced motion, top of page, whole pixels inside the hero. [Geometry data](validation/final.log) showed no cross-theme differences or horizontal overflow.
- [Grid to light](theme-registration/grid-to-light.jpg), [Grid to dark](theme-registration/grid-to-dark.jpg), [Index to light](theme-registration/index-to-light.jpg), [Index to dark](theme-registration/index-to-dark.jpg). [Raw registration measurements](theme-registration/metrics.log) used 130 × 124 central crops of all six prints and the Index logo. No channel changed by more than four levels against the 0% captured frame. Six requested scroll offsets yielded five distinct positions because the last two clamped to 1426. The development check tried auto and stable scrollbar gutters. Both reported 1280 px inner and client widths, so classic non-overlay scrollbars remain unverified.
- [Lint, typecheck, test and asset exits](validation/status.log), [10 unit tests](validation/test.log), [build](validation/build.log), [81 browser checks](validation/e2e.log), [post-return run](validation/post-return.log), [9 accessibility checks](accessibility/axe.log), [49 audited assets](validation/audit%3Aassets.log), [metadata](validation/metadata.log), [development smoke](validation/dev-check.log). Playwright used Chromium, Firefox and WebKit. Earlier logs preserve selector and animation timing failures, a development harness selector timeout and a WebKit header interruption failure. The header test passed [three isolated reruns](validation/webkit-recheck.log). The final tests explicitly select Index and keep the original logo crop and tolerance.
- [Chromium performance run](performance/real-input.log) used real mode button clicks, 20 round trips with rapid selection, 20 wipes, 20 interrupted reversals, pointer passes, resizing, motion preference change and three project returns. Six initial Grid resources totaled 87,554 transferred bytes. The cumulative layout shift sum stayed around 0.000036. P95 frame interval was 16.8 ms and no long tasks, active animations or transfer nodes remained at checkpoints. A separate [synthetic run](performance/stress.log) switched layouts with script clicks outside browser input exclusion and accumulated 2.86 in raw shift values. This is not the real input result.
- Garbage-collected JS heap rose from 3.13 MB cold to 5.63 MB after mode cycling, 5.70 MB after reversals and 5.93 MB after route changes. Listener counts were 353, 379, 379 and 406 respectively. These browser-wide numbers include framework caches. They do not prove leak freedom. Resource timing recorded 30 repeated image entries and 12 nonzero transfers among URLs seen multiple times, including initial loads. Pointer tilt writes a CSS property without React state. No React profiler render count was taken.
- Stress and paused-wipe evidence precede the final first-paint and return-state adjustments. The static comparisons precede the final return-state changes. Browser tests and recordings were rerun after it. Device sizes and touch were emulated. Physical phones, native Safari, assistive technology and slow-network visual handoffs were not verified. Animated handoffs are approximations across distinct source images. Mode interruption remeasures the current geometry rather than reversing every individual paper layer on a shared timeline.

## Local change set

[Git status and tracked diff](validation/diff.txt). Added src/pinboard.tsx, src/app/work.css, src/work-motion.ts, src/arrival.tsx, tests/pinboard.spec.ts and this report tree. Changed src/portfolio.tsx, src/app/globals.css, src/app/layout.tsx, src/app/home/[slug]/page.tsx, src/hero-swap.ts, src/theme-wipe.ts, tests/site.spec.ts and tests/wipe.spec.ts. The tracked diff has 234 insertions and 282 deletions before new files. No dependencies, lockfiles, original project images, metadata definitions or analytics configuration changed.
