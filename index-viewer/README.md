# Index Viewer

A quiet, single-image proof viewer. Hidden left and right hit areas navigate back and forward; the same targets become visible through focus indicators.

Import `mount` and pass a host plus an array of photos with `src`, `title`, `alt`, and optional `poster` or `place`. It returns a cleanup function. Set `mode: "full"` for a taller stage; optional `autoplay: true` advances only while the component is visible, not engaged, and motion is allowed. Click the left or right half of the proof, use arrow keys while focused, or swipe.

## Declarative HTML

Load `./index-viewer/index.js` as a module, insert `<fp-index-viewer>`, and assign a photo array to its `.photos` property. Optional `autoplay` runs the embedded demonstration; `view="full"` selects the larger layout.

## Showcase sequence

A visible demonstration cursor taps Next twice, then Previous, and clears before it repeats. The cycle repeats only in showcase mode, stops once the user engages, and pauses off-screen or when the document is hidden. Full mode is manual.
