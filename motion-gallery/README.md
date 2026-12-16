# motion-gallery

A horizontal triptych with a dominant center image and partial neighbors. Wheel sideways, swipe, or use the navigation; change the transition from wipe to shutter or dissolve. The demonstration shows each transition and resets to the first photograph.

Import `mount` from `./index.js` and use `mount(host, photos, {mode: "showcase", autoplay: true})`. The returned function removes the instance and releases observers and timers. Photos are objects with `src`, `title`, `alt`, `id`, `category`, and `place`; only `src` is required to draw an image.

Use the arrow keys in the focused gallery. Optional demo motion pauses offscreen or while interacting and is omitted for reduced-motion visitors.

## Declarative HTML

Use the arrow keys in the focused gallery. Showcase mode may play a multi-step demonstration only while visible and idle. Real interaction hands control to the visitor; full mode and reduced-motion visitors start manually.
