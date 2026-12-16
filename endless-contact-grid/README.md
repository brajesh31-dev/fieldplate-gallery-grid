# endless-contact-grid

Navigate alternating contact strips, pause motion, and open a contact sheet image.

Import `mount` from `./index.js` and use `mount(host, photos, {mode: "showcase", autoplay: true})`. The returned function removes the instance and releases observers and timers. Photos are objects with `src`, `title`, `alt`, `id`, `category`, and `place`; only `src` is required to draw an image.

Use the arrow keys in the focused gallery. Optional demo motion pauses offscreen or while interacting and is omitted for reduced-motion visitors.

## Declarative HTML

Load `./endless-contact-grid/index.js` as a module, insert `<fp-endless-contact-grid>`, and assign a photo array to its `.photos` property. Optional `autoplay` runs the embedded demonstration; `view="full"` selects the larger layout.
