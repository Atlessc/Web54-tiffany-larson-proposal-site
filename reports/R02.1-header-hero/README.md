# R02.1 · Header and hero review

## Visual comparisons

The desktop strips show concept, R02, R02.1 from top to bottom. Each uses the same 1536 × 615 crop from a 1536 × 1024 artboard. Phone and detail pairs show R02 first, then R02.1. The existing Work design remains visible below the hero.

| Review | Dark | Print |
| --- | --- | --- |
| Concept and two implementations | [Dark](comparisons/dark.jpg) | [Light](comparisons/light.jpg) |
| Full viewport | [Dark](final/dark-1536x1024.jpg) | [Light](final/light-1536x1024.jpg) |
| Mobile | [Dark](comparisons/dark-phone.jpg) | [Light](comparisons/light-phone.jpg) |
| Masthead | [Dark](comparisons/dark-header.jpg) | [Light](comparisons/light-header.jpg) |
| Face | [Dark](portrait/dark-face.jpg) | [Print screen](portrait/light-face.jpg) |
| Hair | [Dark](portrait/dark-crown.jpg) | [Print](portrait/light-crown.jpg) |
| Brush | [Orbit](vectors/dark-orbit.jpg) | [Sweep](vectors/light-orbit.jpg) |
| Detail | [Arrow](vectors/arrow.jpg) | [Registration](vectors/registration.jpg) |

## Motion review

[Simultaneous forward and reverse playback](motion/exchange.mp4) · [Half speed](motion/half/) · [Frames from the recordings](motion/sheets/) · [R02 baseline](baseline/)

| Review | First | Second |
| --- | --- | --- |
| Entrance | [Dark](motion/01-dark-initial-entrance.mp4) | [Light](motion/02-light-initial-entrance.mp4) |
| Drawing | [Dark](motion/dark-entrance.jpg) | [Light](motion/light-entrance.jpg) |
| Desktop | [To light](motion/03-dark-to-light.mp4) | [To dark](motion/04-light-to-dark.mp4) |
| Desktop at 5% intervals | [To light](motion/desktop-to-light.jpg) | [To dark](motion/desktop-to-dark.jpg) |
| Exit | [Dark](motion/05-dark-exit.mp4) | [Light](motion/06-light-exit.mp4) |
| Navigation | [Home return](motion/07-homepage-return.mp4) | [Hover in and out](motion/11-hover-in-and-out.mp4) |
| Mobile | [To light](motion/08-mobile-dark-to-light.mp4) | [To dark](motion/09-mobile-light-to-dark.mp4) |
| Mobile at 5% intervals | [To light](motion/mobile-to-light.jpg) | [To dark](motion/mobile-to-dark.jpg) |
| Interruptions | [Rapid reversals](motion/10-rapid-reversals.mp4) | [Reduced motion](motion/12-reduced-motion.mp4) |

Recordings come from production Chromium. The opening clips start on the empty browser tab before navigation. The 5% sheets use paused browser animation clocks. Read each row left to right. The clips show real elapsed motion.

## A · Preservation

Started on main at 7192160ae9065f11b5556fe7f78c5e13bce16a48 with the R02 work still uncommitted. Compared source, tests and public files with the isolated copy. The previous report stays intact. Its captures supply the before material. Separate temporary development, production and Playwright servers used ports 4251, 4252 and 4164. The user session on 3300 was left alone.

## B · Runtime findings

Next 16.5.3, React and React DOM 19.3.1. [Baseline development](validation/dev-before.log) and [baseline production](validation/prod-before.log) did not show the reported script error in ordinary navigation. Forcing the original script to remount by changing its key during development HMR did reproduce it. The [CDP stack](validation/dev-remount.log) reaches React DOM completeWork, where the client creation branch warns and creates an inert script. Server HTML parsing and hydration of the existing node did not reproduce it. The exact original browser sequence remains unknown.

The first hidden body span now emits a fixed, parser-executed HTML constant before visible content. No visitor data is interpolated. React manages the wrapper. It never creates an executable script element on client remount. Only the root retains its existing hydration exception for early attributes. The [Next Script API](https://nextjs.org/docs/app/api-reference/components/script) supports beforeInteractive. The installed App Router implementation queues inline content in __next_s for framework startup, which would leave a window before the chunks arrive. The parser bootstrap also handles denied storage. The same remount experiment [passed](validation/remount-after.log).

The [Link API](https://nextjs.org/docs/app/api-reference/components/link#onnavigate) and installed app-dir/link.js consume onNavigate before spreading anchor props. Both call sites use Link. No warning was reproduced in either build. Its historical cause is unconfirmed. No navigation handler was replaced. A separate Next smooth-scroll warning was reproducible, so the layout now declares data-scroll-behavior="smooth". The pre-existing devIndicators setting and Strict Mode were untouched. Console output and CDP events were monitored independently of the overlay.

## C–E · Artwork

[Scale study](portrait/scale.jpg) shows 100%, 97%, 94% with modest tonal variations. The middle option keeps the shoulder and avoids excessive space beside the orbit. The supplied 2500 × 764 WebP matches the original manifest SHA-256 and the embedded bytes. The 760 × 764 SVG viewport starts at x=1280. At 1536 CSS pixels wide, the 74.69vw dark crop uses about 1147 CSS pixels, or 1.51× source width and 3.02× at DPR 2. The 56vw print crop uses about 860 pixels. Softness remains on large screens. There is no invented crown or photographic enhancement. Traced curves adjust the hair, hand edge and shoulder. The source cuts off the crown.

[Screen study](portrait/screen.jpg) compares opacity 0.38, 0.304 and 0.247. The final 0.30 treatment uses slightly finer dots, reduced contrast and a thinner edge. Paper grain, lavender variation, tape tear and crease were revised. Registration is clamped. Orbit pressure, sweep curvature, the arrow tip and the paired sparkle were redrawn. The real lettering is still the alpha mask. Thirteen trace groups separate the finishing strokes. The original concepts have different photographic detail and illustrated edges.

## F–H · Choreography and interruptions

The name draws in overlapping first-name and surname groups. Print ink settles over the chartreuse impression before registration shifts. Dark strokes withdraw in sequence. Print tape lifts and the stock turns while ink withdraws. Both exits use a diagonal signature wipe, portrait withdrawal and a bounded navigation handoff. Return duration is 54% of the first visit. Hover registration, star movement and keyboard icon treatments settle with CSS transitions.

An early recording revealed the fully drawn mark before hydration. The parser now holds the opening pose for at most 900 ms. A slow bundle leaves the static composition visible. No-script and reduced-motion sessions bypass the hold.

Both exchanges last 1050 ms. The portrait and signature contract into separate lanes with rounded corners, then open into the destination layout. The print sheet rises behind the darkening ink. The reverse lifts the tape, retracts paper, restores color and redraws the orbit and arrow. A thin contrasting edge helps when the paper crosses the signature. Some overlap with the lower cutout remains at the tightest crossing. Phones pass left and right during the vertical exchange.

The WAAPI effects share a duration including quiet tails. Repeated input reverses their playback rates in place. The control and saved preference update immediately. The measured layout remains fixed until completion. Resize and reduced motion settle immediately. The Work boundary interpolates on screen. An offscreen switch compensates for the measured bottom edge after layout.

## I–J · Evidence and limits

[Geometry](performance/geometry.log) samples 26 viewports in both directions at 21 positions each. No sampled lettering bounds intersected the approximate eye band. No sampled horizontal overflow. [Responsive renders](responsive/) and the final desktop pair cover 34 viewport sizes. The landscape check settled the poster state. These are browser viewports, not hardware tests.

[20 alternating changes](performance/repeat.log) in headless Chromium 161 at 1440 × 900 kept 398 DOM elements and zero active animations at each rest. Median and p95 frame intervals were 16.7 and 16.8 ms. No long tasks were observed. Height interpolation still costs layout work, about 84 ms cumulative over 20 swaps. Total listener count rose from 371 to 374 without forced collection. The separate geometry run measured 345 after collection at all 52 endpoints. No progressive accumulation was observed. These measurements preceded the final first-paint guard and describe the exchange itself. Device frame rates remain unverified.

[Build and unit tests](validation/quality.log) · [Final lint and types](validation/final-check.log) · [Cross-browser tests](validation/tests.log) · [Accessibility](accessibility/axe.log) · [Development](validation/dev-after.log) · [Production](validation/prod-after.log)

## File scope

R02.1 modified src/app/layout.tsx, src/app/hero.css, src/hero-swap.ts, src/hero-art.tsx, public/images/brand/fiber.svg, public/images/portrait/tiffany.svg and tests/hero.spec.ts. It added tests/hero-refinement.spec.ts and this report directory. Prior R02 changes to the page, loading boundaries, globals, hero component, navigation, portfolio and reports remain. No dependency or configuration changes. No commit, push or deployment.

Final checks passed with 10 unit tests and 54 Playwright cases across Chromium, Firefox and WebKit. The separate six accessibility cases repeat the accessibility subset. Lint, typecheck and production build passed. No application warnings or errors appeared in the final development and production console flows. The runner reported a Node color-environment warning. No physical device, native Safari or screen-reader session was performed.
