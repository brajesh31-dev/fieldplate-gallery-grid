# Motion Index Gallery

Filter and re-sort an editorial photo index by collection, title, or date.

Import `mount` from `index.js` and call `mount(host, photos, { mode: "showcase", autoplay: false })`. Each photo has `src`, `title` and optional `alt`, `category` and `place`; the index can also use optional ISO dates. The returned function removes listeners and the rendered study. Use the named controls or keyboard to interact. Motion samples respect the visitor’s reduced-motion preference and stop after interaction.

## Declarative HTML

Load `./motion-index-gallery/index.js` as a module, insert `<fp-motion-index-gallery>`, and assign a photo array to its `.photos` property. Optional `autoplay` runs the embedded demonstration; `view="full"` selects the larger layout.

Showcase: browse the hero and thumbnails, change the category, reorder by title, then reset. Date sorting remains available only when the collection supplies dates. The automatic sequence is off in full mode, reduced motion, hidden tabs, and offscreen. Manual input takes over without simulated clicks or focus.
