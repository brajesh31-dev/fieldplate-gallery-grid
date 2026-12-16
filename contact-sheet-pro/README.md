# Contact Sheet Pro

An image-first proof board with page navigation and persistent shortlist marks.

Import `mount` from `index.js` and call `mount(host, photos, { mode: "showcase", autoplay: false })`. Each photo has `src`, `title` and optional `alt`, `category` and `place`; the index can also use optional ISO dates. The returned function removes listeners and the rendered study. Use the named controls or keyboard to interact. Motion samples respect the visitor’s reduced-motion preference and stop after interaction.

## Declarative HTML

Load `./contact-sheet-pro/index.js` as a module, insert `<fp-contact-sheet-pro>`, and assign a photo array to its `.photos` property. Optional `autoplay` runs the embedded demonstration; `view="full"` selects the larger layout.

Showcase: select the next product thumbnail, display the detail, zoom that visual, then reset. The viewer and shortlist are manual; scripted actions never edit the shortlist. The automatic sequence is off in full mode, reduced motion, hidden tabs, and offscreen. Manual input takes over without simulated clicks or focus.
