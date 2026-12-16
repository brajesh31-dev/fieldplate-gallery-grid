# Gallery Stack

Flip through a layered stack of print proofs with drag or keyboard navigation.

Import `mount` from `index.js` and call `mount(host, photos, { mode: "showcase", autoplay: false })`. Each photo has `src`, `title` and optional `alt`, `category` and `place`; the index can also use optional ISO dates. The returned function removes listeners and the rendered study. Use the named controls or keyboard to interact. Motion samples respect the visitor’s reduced-motion preference and stop after interaction.

## Declarative HTML

Load `./gallery-stack/index.js` as a module, insert `<fp-gallery-stack>`, and assign a photo array to its `.photos` property. Optional `autoplay` runs the embedded demonstration; `view="full"` selects the larger layout.

Showcase: the lead portrait peels to the right and fades while the next print holds the exact center. Three passes return to the starting stack. Click, tap, drag, or use the arrow navigation to take over. The automatic sequence is off in full mode, reduced motion, hidden tabs, and offscreen. Manual input takes over without simulated clicks or focus.
