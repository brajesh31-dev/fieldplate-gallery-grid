# portrait-team-cards

Choose a profile to reveal its portrait and field notes.

Import `mount` from `./index.js` and use `mount(host, photos, {mode: "showcase", autoplay: true})`. The returned function removes the instance and releases observers and timers. Photos are objects with `src`, `title`, `alt`, `id`, `category`, and `place`; only `src` is required to draw an image.

Use the arrow keys in the focused gallery. Optional demo motion pauses offscreen or while interacting and is omitted for reduced-motion visitors.

## Declarative HTML

Load `./portrait-team-cards/index.js` as a module, insert `<fp-portrait-team-cards>`, and assign a photo array to its `.photos` property. Optional `autoplay` runs the embedded demonstration; `view="full"` selects the larger layout.
