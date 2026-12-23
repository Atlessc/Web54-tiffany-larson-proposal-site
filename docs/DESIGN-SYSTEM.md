# Design system

Edit the root properties in src/app/globals.css. Chartreuse #BAFF42, midnight #140B1B, ivory #FFF5DF, lavender #CEACEF and ink #09070B feed background, foreground, accent, focus and rule properties. Page environments inherit from body. Update theme() in src/content.ts and the card generator when changing environments.

Space Grotesk Variable is bundled locally. Fluid type, a shared page inset and one-pixel rules align the spreads. Desktop work uses 42% list, 4% gutter and 54% art. At 700px the menu becomes a dialog and the preview precedes the rows visually. Keep form labels and body text live. Check at 320px and 200% zoom after changing labels.

## Header themes

The sun and moon in the site header switch between neon (dark, initial) and print (light). The choice persists under tiffany-theme in localStorage. The root layout restores it before paint. ThemeToggle updates the browser theme color on navigation and manual changes. The gallery keeps client artwork in its original colors.

The hero uses public/images/portrait/tiffany.svg. This is a transparent SVG viewport with a traced clip path around the supplied DSC08317.webp, embedded unchanged at 2500 × 764. The trace uses original image coordinates. Edit the path if adjusting the silhouette. Light mode applies grayscale only in CSS. The separate home.webp remains available to the social card generator.
