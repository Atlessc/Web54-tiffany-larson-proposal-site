# Motion

`src/hero-swap.ts` uses the Web Animations API for the hero entrance. A module-level flag tracks visits. Reload the document to replay the intro. The hero remains visible without JavaScript.

`src/preview-art.tsx` keeps the last decoded Index cover visible while its replacement loads. A directional polygon reveals the incoming image over 410 ms. Native scrolling and ordinary links preserve browser history.

CSS animates navigation swashes, the close control, menu lettering, contact feedback, page entry and pointer reactions. Edit --fast, --ease and the reduced-motion media blocks together. Fine-pointer cursors have native fallbacks. Test with reduced motion enabled before loading and while animations are running.
