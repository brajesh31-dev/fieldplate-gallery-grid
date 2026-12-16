# Hover Gallery

An editorial title rail with an image pane driven equally by pointer, focus, and touch.

Import `mount` from `index.js` and call `mount(host, photos, { mode: "showcase", autoplay: false })`. Each photo has `src`, `title` and optional `alt`, `category` and `place`; the index can also use optional ISO dates. The returned function removes listeners and the rendered study. Use the named controls or keyboard to interact. Motion samples respect the visitor’s reduced-motion preference and stop after interaction.

## Declarative HTML

Load `./hover-gallery/index.js` as a module, insert `<fp-hover-gallery>`, and assign a photo array to its `.photos` property. Optional `autoplay` runs the embedded demonstration; `view="full"` selects the larger layout.

Showcase: raise the left, right, and near-center cards through the layered collage, then reset. Hover, focus, and touch can each take over the collage. The automatic sequence is off in full mode, reduced motion, hidden tabs, and offscreen. Manual input takes over without simulated clicks or focus.
