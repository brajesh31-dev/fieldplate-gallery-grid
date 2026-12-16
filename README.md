# Fieldplate Gallery Grid

A playable original photography contact sheet. The standalone HTML works in your browser without a server. The editable preview consists of HTML, CSS and JavaScript with a separate layout engine.

## What to try

- Filter to a category. Select an image, then move within that category with the left and right arrow keys. Escape returns to the original tile.
- Switch between masonry, square crops, and mixed shapes. Masonry uses three wide-screen columns, two tablet columns, and one phone column.
- Leave the gallery idle to see the loop. It highlights a visible tile without changing the filter or opening a dialog. The loop pauses while the grid is used, while the tab is hidden, when the viewer is open, and when reduced motion is requested. The pause button is optional; no start button is required.
- Use the light or dark presentation. The images were made for the preview; the captions are illustrative.

## Motion notes

These are the implemented preview timings, not claims about the reference's source values: 460 ms entrance, 43 ms stagger, 350 ms filter reflow, 440 ms image drift, 320 ms viewer, 2.85 seconds between idle spotlights. Reduced motion disables the loop and the longer transitions.

Run `node --test test/core.test.mjs` to verify filtering, responsive geometry and spotlight logic. No GitHub repository or registry package has been published for this preview.
