# Lettering and controls

The supplied SVG sketches are in assets/vectors. Edit the original work, about, contact, numeric pairs and swashes there. For added words edit closed contours, spacing and compositions in scripts/vectors.ts. scripts/symbols.ts authors the supporting pictograms and compound labels. Generated sources are overwritten on regeneration. Run npm run generate:icons and npm run generate:social. Inspect the rendered menu and card sheet at phone and desktop scales.

Mark in src/brand.tsx consumes the optimized local src/art.json via trusted inline markup. Never feed user input or unreviewed SVG into that file. Provide label for meaningful art or leave it decorative next to equivalent live text. Style the wrapper with className and currentColor. Arrow rotates the same silhouette for backward navigation.

The signature stays raster to preserve the original silhouette. Sharp makes a small local version. scripts/generate-icons.ts pads the compact T separately for maskable icons, builds a three-size ICO and creates image cursors. The drawn additions are proposal artwork requiring Tiffany’s review.
