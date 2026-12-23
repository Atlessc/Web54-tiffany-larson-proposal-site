# R02 header and hero review

Work started on main at d596055817be5b8e76a8f94320d5691e847312e1 with theme work already in the working tree. HEAD advanced independently to 7192160 during the pass. Evidence comes from a separate local copy. Port 3300 was left alone.

## Visual review

- A. [Dark concept and result](comparisons/dark-reference.jpg) and [print concept and result](comparisons/light-reference.jpg) place the supplied concept on the left and the production render on the right. The bottom of each crop shows the existing Work section for context.
- B. Compare the old and new desktop layouts in [dark](comparisons/dark-desktop.jpg) and [light](comparisons/light-desktop.jpg). The masthead shares the poster's upper edge. The larger portrait anchors the orbit and the signature fills the opposite side.
- C. The original photograph remains inside the revised contour. Its cropped crown and roughly 760 pixels of subject width limit enlargement. The shoulder, hand, hairline and expression differ from the concepts. The print treatment uses masked dots and grayscale over the same photograph.
- D. The signature keeps its original silhouette. Stroke masks reveal the lettering. An offset ink layer, paper texture, tape and separate front and rear brush paths give the print version depth. The brush shapes, paper edges and grain are approximations.
- E. Review [dark](motion/dark-entrance.jpg) and [print](motion/light-entrance.jpg) entrances. The dark portrait settles as the lettering, orbit, stars and arrow draw in. Print layers the paper, portrait, two inks and sweeps.
- F. [Dark to light](motion/desktop-to-light.jpg) and [light to dark](motion/desktop-to-dark.jpg) sample both directions in 10% increments. The portrait and signature contract into separate paths as the curved paper edge moves. Ink changes near the crossing. The destination artwork then builds around them.
- G. [Phone dark to light](motion/mobile-to-light.jpg) and [reverse](motion/mobile-to-dark.jpg) show the revised paths that keep lettering clear of the face. Compare phone layouts [before and after in dark](comparisons/dark-phone.jpg) and [light](comparisons/light-phone.jpg). The responsive folder contains additional sizes. The all-series sheets pair dark and light across 27 viewports, including 700 and 701 pixels.
- H. [Desktop recording](motion/desktop.mp4) includes hover, [dark exit](motion/dark-exit.jpg), [print exit](motion/light-exit.jpg), [short return](motion/return.jpg), both swaps, interruption and reduced motion. [Mobile recording](motion/mobile.mp4) covers stacked layouts and rapid taps. These are real-time Chromium captures. The swap sheets use paused animation times.
- I. A newer action supersedes an unfinished exit. Rapid reversals can reset decorative strokes. Reduced motion skips the travel and navigation delay. The original root loading boundary left the no-script homepage stuck on Loading. Moving the fallback to About, Contact and project routes restored the server-rendered homepage while retaining their loading UI.
- J. [Lint, typecheck, unit tests and build](accessibility/validation.log), [browser tests](accessibility/e2e.log) and [accessibility checks](accessibility/axe.log) passed. Playwright ran Chromium, Firefox and WebKit. Mobile sizes use browser emulation. Native devices and assistive technology were not tested.

## Implementation inventory

- src/app/layout.tsx, src/app/page.tsx, src/app/globals.css, src/app/hero.css, src/nav.tsx and src/portfolio.tsx integrate the homepage masthead and separate the poster from Work.
- src/hero.tsx, src/hero-art.tsx and src/hero-swap.ts contain Hero, SignedName, Brush, Spark and the Web Animations controller.
- public/images/brand/fiber.svg and public/images/portrait/tiffany.svg supply paper texture and portrait clipping.
- src/app/loading.tsx moved to src/route-loading.tsx with re-exports in src/app/about/loading.tsx, src/app/contact/loading.tsx and src/app/home/[slug]/loading.tsx.
- tests/hero.spec.ts covers the new behavior. Review evidence stays outside public.
