# Fieldplate Gallery Grid

A compact, interactive photography showcase. The standalone HTML works offline without a server. The editable project has a separate responsive layout engine and original images.

## Two levels

- **Showcase:** The sample is clipped to a bounded card on load. The idle demo reveals the grid, highlights a photograph, filters to Nature, opens the inline viewer, advances twice, closes it and resets to All. Hover or keyboard focus stops the clock; a real filter selection or photo selection turns it off so the gallery doesn't overwrite your interaction. Pause/Resume is available, but playback starts on its own.
- **Show Preview:** This opens the actual gallery at viewport size, with the same selected filter and original images. Select a photo for a full-screen lightbox. Arrow keys or touch navigate within the active filter; Escape closes the lightbox first and preserves focus. Back returns to the compact card.

## Motion and verification

The original entrance lasts 460 ms per tile with a 43 ms stagger. Filter reflow lasts 350 ms; the lightbox entrance lasts 320 ms. The repeating interaction holds each action for approximately 0.65–1.75 seconds. These are preview implementation timings, not extracted reference values. Reduced motion disables autoplay and shortens transitions.

Run `node --test test/core.test.mjs` for filtering and layout geometry. Run `python build-preview.py` to assemble the standalone HTML, then `node test/browser.cjs` in an environment with Playwright and Chromium for the end-to-end flow. This preview has not been published or released.
