# R05 · About design review

Open [About](http://127.0.0.1:3300/about) on the existing local development server. A fresh tab starts on **04 Combined**. The toolbar stays above the site navigation. The local [comparison viewer](../reports/R05/index.html) pairs each supplied design with the browser capture, shows both mobile themes and lets you step through seven frames of a wipe. The viewer and evidence are local files under the ignored reports directory.

## What to compare

| Tab | Design | Distinguishing details | Desktop capture height at 1350px |
| --- | --- | --- | --- |
| 1 | Scrapbook | Signed monochrome print, paired miniature projects, torn lavender paper and a centered closing line | 2571px |
| 2 | Editorial | Outlined name masthead, tall monochrome portrait, paired project links, editorial column and left-aligned closing quote | 3075px |
| 3 | Studio | Original color portrait with a shaped paper edge, record sleeve, interactive work stack and graph-paper stickers | 3169px |
| 4 | Combined | Short signed-photo opening, Studio work selector, lavender interests strip and Editorial closing quote | 3144px |

Select a tab or press **1–4**. In the tab list, Left and Right wrap, Home selects Scrapbook and End selects Combined. Tab moves through the other controls. Enter or Space activates focused buttons. **T** and the circular toolbar icon trigger the same site action as the header sun or moon. **Present** or **H** hides the toolbar. **H**, **Escape** or a short stationary two-finger tap restores it. Modifier combinations, editable fields and open dialogs keep their own controls.

The concept and front print are saved in session storage when available. The site theme still uses the original preference. Presentation mode is temporary. Choosing the selected tab leaves the current composition alone. Scroll comparison keeps the same fraction of the section at a point 42% down the viewport where possible, with top, bottom and proportion-of-document fallbacks.

## Artwork and content

The About biography, introduction, interests, availability and closing thought come from the original page. Project names, descriptions and links use the existing project registry. The portrait is the original [about.webp](../public/images/portrait/about.webp) throughout. Studio uses an SVG clip path and a separate cream outline. The face, tattoo, hair and clothes remain photographic. The other compositions use grayscale on the photograph alone.

| Studio and Combined | Front artwork under public/images/projects | Project destination |
| --- | --- | --- |
| Brand identity | meximodo/12.webp, publication spread | /home/meximodo |
| Print & apparel | meximodo/02.webp, paired shirts | /home/meximodo |
| Podcast covers | logos/01.webp, Blaseball Dailies | /home/logos |
| Illustration | stonecrop/03.webp, botanical illustration | /home/stonecrop |

Scrapbook uses the publication spread and Stonecrop business cards. Editorial pairs the shirts with those same cards from stonecrop/01.webp. These are real links to the corresponding projects. Instagram, the header logo, Work, Contact and the footer keep their established destinations. The TL monogram masks the existing footer contact link. The site logo, fiber texture, arrows, star sticker and paired sparkles reuse existing assets.

The lettering paths follow isolated ink contours from the supplied designs. The greeting, signature, concluding brush phrase, handwritten notes, name masthead, italic headings and introductory quote scale as SVGs with accessible copy. New vector work includes the shaped portrait edge, album and vinyl, television, concert ticket, moth, heart, looping gestures, emphasis marks, selection ring, arrows and underlines. CSS supplies paper, tape, shadows, dots, graph lines, torn edges and irregular marker buttons. Full reference images stay outside the site bundle.

## Interaction and motion

- The selector responds to pointer movement, focus, click or tap. Move away to retain the selected print. Open the print or caption to visit the parent project. A four-item deck uses three visible planes. A requested image must decode before the front, caption, accessible name and href change together. A late request cannot replace a newer choice. Paper, masking tape and image move together for about 500ms.
- The opening assembles in roughly 950ms. Filled pen shapes reveal in writing order with separate underlines. Paper, tape and stickers have staggered arrivals. IntersectionObserver schedules the lower sections. Hover and leave use short reversible movements. Reduced motion removes the elaborate entrance, shuffling motion and extended wipe.
- The selected tab background travels for 320ms. A concept change has a 145ms exit and 285ms arrival with at most 9px directional displacement. The same site header, footer and toolbar stay mounted. Only one About article is present. A newer choice cancels the previous transition.
- The original 31-keyframe, 900ms wiggly clip still reveals light from the left and dark from the right. Its geometry, easing, timing and reversal logic are unchanged. The toolbar delegates to the real theme button. Outstanding About motion settles before sampling. The existing inert shadow copy uses the full document width and decoded image sources. The edge clips that full layout. Changing categories or concepts retires an incompatible capture. Normal document scrolling remains available. The footer uses Next’s hash-aware Link so Back after a project visit can restore the About route even after using Back to top.

## File inventory

Changed files are [the About route](../src/app/about/page.tsx), [the shared footer link](../src/app/layout.tsx), [About logo loading](../src/nav.tsx) and [the toolbar theme trigger exception](../src/theme-wipe.ts). The About route keeps the existing metadata, viewport and structured data.

New files under [src/app/about](../src/app/about/) are listed below.

| Files | Purpose |
| --- | --- |
| original.tsx | Original About content for the production fallback |
| concepts.tsx, about.css | Shared sections, four layout combinations, responsive arrangements and physical treatments |
| art.tsx, lettering.json, stickers.tsx | Photographic presentations and vector assets |
| work.tsx, motion.ts | Print previews, selector and entrance choreography |
| review/config.ts, review/controller.tsx, review/review.css | Temporary build switch, toolbar, comparison state, shortcuts and presentation handling |

The existing [visual QA index](../design-qa.md) links here. Also added [the monogram](../public/images/brand/about-monogram.svg) from the existing TL paths and this report. Local references, browser harnesses, screenshots and logs live under [reports/R05](../reports/R05/). No dependency, permanent route, redirect, analytics event or sitemap entry was added.

## Selecting the final design

1. In [review/config.ts](../src/app/about/review/config.ts), set `published` to the winning slug, one of `scrapbook`, `editorial`, `studio` or `combined`. The current value is `original`. The default development behavior is review on. Production uses the published page unless `ABOUT_REVIEW=true` at build time.
2. To preview a single winner before cleanup, run an isolated build with `ABOUT_REVIEW=false npm run build`. The route is static, so changing the variable after the build does not change that build. Verify the chosen page, both themes, project links and absence of the toolbar, review shortcuts and spacing.
3. In `src/app/about/page.tsx`, keep the SEO imports, metadata, viewport, Schema and stylesheet. Remove the Published helper and imports for review, AboutReview, OriginalAbout and the Concept type. Import Composition directly and render it after Schema with the winning literal, for example `<Composition concept="combined" />`.
4. Remove the three files under `src/app/about/review/` and any review environment override. Remove `,[data-theme-toggle]` from the theme trigger selector in `src/theme-wipe.ts`. Retire original.tsx once the winner is approved. Keep the footer Link fix and normal header theme control.
5. Simplify Composition to the selected sections. Scrapbook needs Instant, SmallPrints, band and centered closing. Editorial needs EditorialPhoto, SmallPrints, column and dramatic closing. Studio needs Cutout, WorkStack, graph and centered closing. Combined needs Instant, WorkStack, band and dramatic closing. Remove only unused component branches, selectors and paths. Keep the chosen class name, artwork helpers and motion hooks. Keep the monogram, site portfolio files and global theme assets.
6. Run `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run audit:metadata` and the production browser suite in an isolated checkout. Check /about directly, refresh it, visit a project and return, use Back to top and confirm the site navigation, drawer, scrolling, light/dark wipe, reduced motion and metadata. Confirm a single About article and no review markup or keyboard listeners.

## Visual QA

[Desktop PNGs](../reports/R05/desktop/) and [390px PNGs](../reports/R05/mobile/) use the supplied filenames with the suffix `-Actual.png`. Each folder includes toolbar.png. [Side-by-side pairs](../reports/R05/comparisons/) put the supplied reference on the left. At 1350px the measured height matched all eight originals. The page responds to container size, and narrow viewports use new compositions. Matching dimensions do not imply pixel identity.

The first comparison found a homepage class collision in Studio, a displaced Editorial overlay, an oversized Scrapbook action, a signature touching the photo and clipped mobile artwork. The next pass also caught an incorrect monogram URL inside the wipe copy, transient lateral overflow and a browser history issue after a native #top jump. The subsequent checks covered these cases.

Remaining differences include small shifts in photo framing, Studio’s manual silhouette and album, secondary print order, sticker linework, handwritten edges, the density of the paper grain and line wrapping. The alternate stack uses the actual four selectable projects and images, so parts of the rear prints differ from the reference. The mobile arrangements are interpretations of the desktop references. All required original photography and project images were located. Custom details follow the supplied raster designs and existing brand artwork.

## Evidence

- [Quality checks](../reports/R05/measurements/quality.log) cover formatting, type checking, lint and 10 unit tests. Production builds and browser servers ran in temporary copies. Port 3300 stayed with the existing development process. The [disabled build](../reports/R05/measurements/disabled.log) returned the original page, one h1, zero toolbar spacing and no response to the review keys. The normal site theme button still worked.
- The [broad regression run](../reports/R05/measurements/production.log) passed 132 browser cases across Chromium, Firefox and WebKit during development. It omitted two contact tests per engine. The 36-case [targeted production run](../reports/R05/measurements/confirmed.log) covers the metadata audit, About, history, site and theme tests, including simulated delivery and the local demo API. Several cases overlap the earlier suite. No message was sent.
- [Responsive and accessibility checks](../reports/R05/measurements/matrix.log) covered all four concepts in both themes at 320, 375, 390, 430, 700, 701, 768, 820, 851, 1024, 1280, 1350, 1440, 1512, 1728 and 1920 CSS pixels. The checks include artwork bounds and text intersections. Automated axe scans at 390 and 1350 reported no violations in those 16 states.
- [Interaction samples](../reports/R05/measurements/interaction-verified.log) cover 24 directional switches, scroll anchoring, presentation compensation, pointer, keyboard, rapid changes, two-finger restoration, drawer, touch selection, project navigation and history. After returning, both selectors retained their artwork and the measured desktop and mobile scroll positions matched. Native wheel, End, Home, resize, scrolling while toggling themes and the footer anchor were exercised. An early interrupt test tried to observe a wipe during focus-driven scrolling, when the existing implementation may settle immediately. The targeted probe waits for focus scrolling and entry to settle before testing the next interruption.
- [Wipe measurements](../reports/R05/measurements/waves.log) cover 56 runs at 1260 × 900. Each concept and direction was sampled at the top, portrait, biography, work, personal section, closing and footer. A full-height viewport can put the last two targets at the same scroll limit. The [motion folder](../reports/R05/motion/) includes 0, 10, 25, 50, 75, 90 and 100 percent frames. The existing patch-registration test passed at every midpoint. Maximum matched displacement was 1px. Estimated horizontal and vertical scale deviations stayed under 0.003%. Scroll position was unchanged in all stationary samples. [Entrance and hover samples](../reports/R05/measurements/entrances.log) cover the assembly, portrait, print, vinyl and illustrated stickers.
- Automated browser and touch emulation do not establish physical-device or screen-reader acceptance. The choice of final art direction remains open. Nothing was staged, committed, pushed or deployed.

## Proposed commit

`[R05] Implement four interactive About page concepts and removable design review switcher`
