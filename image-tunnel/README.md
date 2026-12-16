# Image Tunnel

A two-sided perspective corridor with paired photo planes and an explicit travel scrubber.

Import `mount` and pass a host plus an array of photos with `src`, `title`, `alt`, and optional `poster` or `place`. It returns a cleanup function. Set `mode: "full"` for a taller stage; optional `autoplay: true` advances only while the component is visible, not engaged, and motion is allowed. Use the controls, arrow keys while focused, or a horizontal swipe.

## Declarative HTML

Load `./image-tunnel/index.js` as a module, insert `<fp-image-tunnel>`, and assign a photo array to its `.photos` property. Optional `autoplay` runs the embedded demonstration; `view="full"` selects the larger layout.
