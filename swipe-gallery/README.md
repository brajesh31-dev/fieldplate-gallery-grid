# Swipe Gallery

A continuous edge-to-edge portrait strip. Scale follows the distance to the center while the selected subject and nearby captions stay readable.

Import `mount` from `index.js` and call `mount(host, photos, { mode: "showcase", autoplay: false })`. Each photo has `src`, `title` and optional `alt`, `category` and `place`; the index can also use optional ISO dates. The returned function removes listeners and the rendered study. Use the named controls or keyboard to interact. Motion samples respect the visitor’s reduced-motion preference and stop after interaction.

## Declarative HTML

Load `./swipe-gallery/index.js` as a module, insert `<fp-swipe-gallery>`, and assign a photo array to its `.photos` property. Optional `autoplay` runs the embedded demonstration; `view="full"` selects the larger layout.

Showcase: snap to a neighbor, display a non-modal detail demonstration, snap again, then return to the opening slide. The automatic sequence is off in full mode, reduced motion, hidden tabs, and offscreen. Manual input takes over without simulated clicks or focus.
