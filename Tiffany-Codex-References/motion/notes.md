# Tiffany Larson • Navigation lettering

Three editable word drawings and the controls for the mobile motion study. Each word is a series of separate letter groups, in reading order. The custom T is a compact concept. Use Tiffany’s approved artwork for the main signature.

## Layout

Use a dark plum work index (#140B1B), a broad chartreuse menu (#BAFF42) and a warm paper form background (#FFF5DF). Set the small type and project names in Space Grotesk. The menu pairs upright numbers with the hand-drawn titles. Each tap target occupies its full row. Keep all three items visible in short viewports by reducing spacing first, and allow scrolling when needed.

## Motion

The sample film shows a change of selected project, a menu opening from the top, a section choice and a contact field gaining focus. It loops to the start. Treat the tap rings as demonstration cues only.

1. Ease the top and bottom menu strokes toward the center and rotate them into an X while hiding the center stroke.
2. Reveal the menu using a curved SVG mask. Stagger the letters by 45–55 ms, moving them up about 16 px as they appear. Preserve the transforms that place each glyph. Animate a wrapper around each group.
3. Move the arrow to the destination on focus or selection. Keep the active page marked independently via aria-current.
4. Reveal Contact from below. Let the first focused field trade its thin line for the tapered underline. Keep a high-contrast focus outline and ordinary labels.
5. With reduced motion, show each destination immediately. Let Escape close the menu and return focus to the opener. Use real links to /, /about and /contact. Keep the existing /home/ project URLs.

## Next.js

Inline each SVG as JSX with fillRule in place of fill-rule to inherit currentColor. Supply a visually hidden text label inside each link and hide the decorative SVG from assistive technology. SVG files opened independently render black by default. Use the paths as CSS masks if you prefer external files.

The form and project list in the film are illustrative states. There is no form submission or data connection in this study.
