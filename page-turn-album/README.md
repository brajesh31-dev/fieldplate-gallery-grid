# Page Turn Album

A paper spread with a two-sided leaf that turns across its spine in 3D.

Import `mount` and pass a host plus an array of photos with `src`, `title`, `alt`, and optional `poster` or `place`. It returns a cleanup function. Set `mode: "full"` for a taller stage; optional `autoplay: true` advances only while the component is visible, not engaged, and motion is allowed. Use the controls, arrow keys while focused, or a horizontal swipe.

## Declarative HTML

Load `./page-turn-album/index.js` as a module, insert `<fp-page-turn-album>`, and assign a photo array to its `.photos` property. Optional `autoplay` runs the embedded demonstration; `view="full"` selects the larger layout.

## Showcase sequence

Turn forward twice → thumb the spread → turn back. The cycle repeats only in showcase mode, stops once the user engages, and pauses off-screen or when the document is hidden. Full mode is manual.
