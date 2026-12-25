# R04 visual QA

## Reference and capture conditions

The source is [R04-Codex-References.zip](/Users/tylersmith/Downloads/R04-Codex-References.zip). The [combined board](reports/R04/references/R04-Meximodo-Combined.png) supplies the design direction. The four standalone images and local HTML supply the actual comparison states. The implementation uses real DOM text, controls, the project's own artwork and vector paths. No screenshots are served as page content.

All pairs use the reference on the left and installed Chrome on the right at one physical pixel per CSS pixel. The shorter side is padded in gray. Full pages were captured at rest on the 3300 development server with project notes closed. The gallery starts at 03 / 13, Apparel. The dark expanded view shows 13 / 13, Magazine spread.

| State | Source pixels | Chrome viewport CSS px | Actual pixels | Pair |
|---|---|---|---|---|
| Light | [1340 × 2889](reports/R04/references/R04-Meximodo-Light.png) | 1340 × 950 | [1340 × 3033](reports/R04/desktop/meximodo-light.png) | [Light](reports/R04/comparisons/Light.png) |
| Dark | [1340 × 2889](reports/R04/references/R04-Meximodo-Dark.png) | 1340 × 950 | [1340 × 3033](reports/R04/desktop/meximodo-dark.png) | [Dark](reports/R04/comparisons/Dark.png) |
| Mobile light | [390 × 1048](reports/R04/references/R04-Meximodo-Mobile.png) | 390 × 844 | [390 × 1202](reports/R04/mobile/meximodo.png) | [Mobile](reports/R04/comparisons/Mobile.png) |
| Viewer | [1160 × 665](reports/R04/references/R04-Meximodo-Viewer.jpg) | 1160 × 665 | [1160 × 665](reports/R04/viewer/meximodo.png) | [Viewer](reports/R04/comparisons/Viewer.png) |

## Findings and corrections

- **P1 resolved, image continuity.** Cold loads could show the paper before a resized print arrived. Pins now request their local full-size WebPs directly, with the primary image prioritized. A short CSS entrance covers the first server paint and resolves even when scripts stall. The [pinboard](reports/R04/comparisons/Light-pinboard.png), [paper edges](reports/R04/comparisons/Dark-tape.png) and [animated viewer](reports/R04/recordings/viewer.webm) show the results.
- **P1 resolved, return state.** A restored Index could put an unrelated row under a stationary mouse. Actual movement now drives hover selection. [Index recording](reports/R04/recordings/index.webm) and [history checks](reports/R04/measurements/access.log) cover returning by link and history.
- **P1 resolved, wipe mismatch.** A runtime wrapper broke the first-child texture selector. Matching the wrapper containing main restores the same fiber layer in both render trees. Compare [board](reports/R04/transitions/board-to-light-50.png), [gallery](reports/R04/transitions/gallery-to-dark-50.png) and [expanded notes](reports/R04/transitions/notes-to-light-50.png). These are real halfway frames on the 900 ms animation.
- **P2 resolved, motion.** A development effect cleanup completed the entrance at time zero. The mounted route now records its first visit after passive effects. [Grid sequence](reports/R04/recordings/grid.jpg) shows lettering, settling prints and return. The early paint fallback also prevents rewinding a settled page after slow hydration.
- **P2 resolved, source crop.** The long Stepping Stones sheet contains a multicolor footprint. The crop now excludes the adjacent seal and the description names the mark. See [390 px layout](reports/R04/mobile/stepping-stones.png) and [detail](reports/R04/viewer/board-detail.png).
- **P2 resolved, mobile controls.** The copy confirmation could cover Share. Positioning it below the button permits a second tap. The mobile Previous arrow remains visible. [Functional check](tests/project.spec.ts) and [mobile comparison](reports/R04/comparisons/Mobile.png).
- **Typography and copy.** The [lettering](reports/R04/comparisons/Light-title.png) and [number](reports/R04/comparisons/Dark-sticker.png) use the reference paths and supplied brand marks. Space Grotesk Variable with a sans-serif fallback uses tight tracking, bold labels and balanced line breaks. The [brief](reports/R04/comparisons/Light-brief.png) pairs a heavy italic Times New Roman serif at 0.98 line height with a 1.1 line height on the copy. Font rasterization, the separator and tighter label spacing differ slightly. The full first-person stories are preserved. Long project names use tailored stacked lettering and keep an accessible text H1.
- **Spacing, color and imagery.** Reference and rendered bounds agree within one rounded pixel for the listed desktop composition landmarks. [Gallery](reports/R04/comparisons/Dark-gallery.png), [strip](reports/R04/comparisons/Light-filmstrip.png) and [indicator](reports/R04/comparisons/Light-indicator.png) keep the paired shirts, supporting art and chartreuse circle. The source assets are sharper than the prototype's embedded previews. Warm cream, plum, lavender, lime, textured paper, translucent tape, angled shadows and the small hand-drawn edges remain visible in both themes. Small differences in grain, marker terminals, shadows and UI icons are acceptable.
- **Intentional differences.** [Notes](reports/R04/comparisons/Light-notes.png) retains sharing. [Next project](reports/R04/comparisons/Dark-navigation.png) also has Previous. The site footer extends beyond the supplied artboard. The phone keeps the existing menu and larger touch targets. The viewer adds an explicit close icon. The responsive [desktop](reports/R04/comparisons/boards-desktop.png), [tablet](reports/R04/comparisons/boards-tablet.png) and [320 px](reports/R04/comparisons/boards-mobile.png) sets show all six arrangements.

## Review checklist

- Checked real browser captures, clip samples, native scrolling, normal and reduced motion, galleries, counters, notes, sharing stubs, viewer focus and return, theme reversal and route history.
- Checked application errors in browser diagnostics. See [lifecycle](reports/R04/measurements/performance.log), [accessibility](reports/R04/measurements/access.log) and the [validation report](reports/R04/README.md). Deliberate network failures are confined to recovery tests.
- Review limits include physical devices, native Safari, assistive technology and subjective approval of the five new lettering treatments. No unresolved visual blocker was found in the compared states.

final result: passed

# R05 visual QA

See the [About review report](docs/R05-ABOUT.md) for the implementation, responsive checks, known differences and removal steps. The local [comparison viewer](reports/R05/index.html) opens the supplied designs beside the installed Chrome captures. It also includes the 390px layouts and sampled theme transitions. The source PNGs and browser evidence stay in the ignored reports directory.

# R05.1 About motion and detail review

The [refinement report](docs/R05.1-ABOUT.md) covers all six concept pairs, interruption handling, print selection, presentation controls, measurements and removal. The [R05.1 viewer](reports/R05.1/index.html) compares native details, the original references and the R05 baseline. Choose Motion study or Theme wipe to step through captured frames.
