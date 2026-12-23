# R02.2 · Theme wipe registration

[Meximodo enlargement](comparisons/meximodo.png) · [Full crossing](comparisons/crossing.png) · [Work lettering](comparisons/work.png) · [Six projects](comparisons/projects.jpg) · [All screen sizes](comparisons/responsive.jpg)

The comparison images put the incoming implementation on the left and R02.2 on the right. The enlarged logo crops are 2×. The crossing uses 55% of the baseline clock and 65% of the new clock to put each edge through the logo. The lettering comparison uses 30% in both. [Dark](comparisons/dark.png) and [light](comparisons/light.png) compare resting crops at 1340 × 900.

## Registration

The browser captured two complete root renders. Changing data-theme in the View Transition callback recalculated the hero height before the incoming capture. The header is positioned above the stage and Work follows in normal flow. The default group animation and blending were already disabled. There were no independent project snapshots. The clipped halves therefore differed by 3vw even though both root snapshots filled the same viewport.

| CSS pixels at 1340 × 900 | Initial dark | Initial light | Final dark | Final light |
| --- | ---: | ---: | ---: | ---: |
| Hero height and Work top | 489.77 | 449.56 | 472.34 | 472.34 |
| Work lettering and preview top | 529.95 | 489.75 | 512.53 | 512.53 |
| Active row text left | 40.19 | 47.48 | 40.19 | 40.19 |
| Preview left | 619.59 | 619.59 | 619.59 | 619.59 |
| Preview width | 680.19 | 680.19 | 680.19 | 680.19 |

One stage height now governs both themes. It is 35.25vw on desktop, 37.5vw at 701–960px, 120vw on stacked phones and 49vw in compact phone landscape. Shared geometry removes the need to keep separate Work layers, synchronize scroll offsets or interpolate page height. The light signature, lavender paper and rear stroke sit a little lower. The dark arrow is shorter to clear the secondary lettering. The existing portrait and signature assets remain untouched. The active highlight extends beyond the row with a zero-blur shadow so the text stays on the same grid. Row arrows transition only opacity and translation. This eliminated six residual color transitions seen after early reversals.

[Before](registration/baseline.log) · [Final](registration/final.log) · [Feature offsets](registration/offsets.json) · [WebKit](registration/webkit.log) · [Viewport measurements](registration/widths.log)

The feature test searches ±48px vertically against the matching dark screenshot. It compares luminance on either side of the moving edge at y=600–849. The best offsets were 40 and 0px before, then 0 and 0px. Separately, every pixel in the 620 × 350px interior crop at (670,540) matched its own direction's 0% snapshot in all 42 final Chromium samples. WebKit showed minor rasterization differences of up to three channel levels in the sampled frames. The regression test compares captured layers to the 0% captured layer to keep rasterization consistent.

The 15px horizontal change did not occur between themes. Reserving a 15px gutter in an isolated DPR 2 trial reproduced the size difference across environments. It reduced available width from 1340 to 1325, preview width from 680.19 to 672.09 and moved the control left by 15px in both themes. No production gutter override or compensation was added. A native classic-scrollbar environment was not independently tested.

## Motion

| Review | Dark to light | Light to dark |
| --- | --- | --- |
| Desktop | [900 ms](desktop/to-light.mp4) · [Half speed](desktop/to-light-half.mp4) | [900 ms](desktop/to-dark.mp4) · [Half speed](desktop/to-dark-half.mp4) |
| Phone | [Normal](mobile/to-light.mp4) · [Half speed](mobile/to-light-half.mp4) | [Normal](mobile/to-dark.mp4) · [Half speed](mobile/to-dark-half.mp4) |
| Desktop frames | [Forward](final/desktop-to-light.jpg) | [Reverse](final/desktop-to-dark.jpg) |
| Phone frames | [Forward](final/mobile-to-light.jpg) | [Reverse](final/mobile-to-dark.jpg) |
| Logo frames | [Forward](registration/final-to-light.jpg) | [Reverse](registration/final-to-dark.jpg) |
| Original logo frames | [Forward](registration/baseline-to-light.jpg) | [Reverse](registration/baseline-to-dark.jpg) |

[Desktop reversal](reversal/desktop.mp4) · [Phone reversal](reversal/mobile.mp4) · [Rapid input](reversal/rapid.mp4) · [Reversal frames](reversal/desktop.jpg) · [Reduced motion](accessibility/reduced.mp4)

The sheets sample the production animation at 5% intervals using paused WAAPI time. Read left to right, then down. The five logo frames cover 50–70%. The video sheets beside the clips are extracted from half-speed playback. The [side-by-side excerpt](comparisons/side-by-side.mp4) compares the earlier 1440 × 820 recording with the new 1340 × 900 recording at equal display width. Use the matching 1340px stills for measurements.

### Edge studies

The isolated browser kept the corrected layout constant and varied only the clip keyframes and timing. All three clips show both directions and reversal.

- [A · Original](edge-variations/A.mp4) uses evenly spaced knots. The evenly recurring waves and faster middle make the upper and lower bends feel related.
- [B · Selected](edge-variations/B.mp4) gives the edge more room between bends. The changing pressure stays legible against the signature without pulling attention from it.
- [C · Expressive](edge-variations/C.mp4) adds amplitude and faster deformation. The stronger sideways movement competes with the illustrated lettering.

B uses 31 path poses, uneven vertical knots spaced about 131px apart on average, and matched Bézier slopes. Pressure rises gently toward the center. The nominal amplitude scales with width to a 22px cap. Both directions use the same light coverage coordinate, the same 900ms duration and symmetric easing. The mask starts and ends beyond the viewport. There is no painted boundary, blur or fade. The browser animates the path without a JavaScript frame loop.

A repeat request changes the same animation's playback rate. A request before the first captured frame settles immediately. A resize or motion preference change settles the latest intent. The click fallback only relays unmodified root-targeted clicks inside existing header controls. The listener and controller reference are released on completion. Reduced motion, offscreen heroes and browsers missing the required APIs switch directly.

## Verification

[Quality](validation/quality.log) · [Build](validation/build.log) · [Browser suite](validation/browser.log) · [Accessibility](accessibility/axe.log) · [Development console](validation/dev-console.log) · [Interaction checks](validation/interactions.log) · [Performance](performance/final.log)

- Lint, typecheck, production build and 10 unit tests passed. 69 Playwright tests passed across Chromium, Firefox and WebKit, including 12 new executions. The six accessibility reruns are a subset. The clean development sequence, navigation, reloads and Fast Refresh produced no application warnings or errors. The CLI logged a Node color-setting warning.
- All 28 widths and heights listed in the responsive evidence were sampled both ways. Each strip shows dark, forward midpoint, light and reverse midpoint. The geometry log records maximum coordinate change, then viewport dimensions, scroll, hero, heading, active text, preview and toggle rectangles. No measured change between themes. The project test exercised all six available covers, the grid, selection, scrolling and resize into the phone layout.
- Both starting themes passed real pointer reversals near 10%, 25%, 50%, 75% and 96%, keyboard Enter and Space, five clicks and paired emulated taps. The first auxiliary run requested a wipe while the emulated media change was still settling. The repeat waited for the preference change before starting. A separate regression covers changing that preference during animation. The contact draft survived. At the bottom of the project detail page scrollY varied by 1px. Home, About and Contact stayed at their measured offsets.
- Headless Chromium 161 at 1340 × 900 logged 20 full sweeps and 20 interrupted return trips. Median startup was about 17ms. Typical observed elapsed times including two verification frames were 967ms and 484ms. Median frame interval was 16.7ms and p95 was 16.8ms. No long tasks or extra image requests were observed. 398 elements, 345 listeners after garbage collection and zero active animations at rest. Cumulative layout duration was 23.6ms across 300 layout events. Collected JS heap measured 3.44, 3.60 and 3.61 MB. The sample does not establish hardware frame rates or long-term memory guarantees.
- Playwright WebKit and emulated mobile input only. Native Safari, physical phones and screen readers were not tested.

Started clean on main at f1ce3f4c4e08c9396a8052e7d07eea2e4e3b3155. Verified matching src, public and tests in the isolated copy. Changed src/app/hero.css, src/app/globals.css, src/theme-wipe.ts and src/hero-swap.ts. Added tests/wipe.spec.ts and this evidence directory. The earlier reports and Work components remain intact. Port 3300 was left alone. No commit, push, deployment or R03 redesign.
