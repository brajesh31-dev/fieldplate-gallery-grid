# Showcase motion

The first level is the bounded, interactive card. The second level is the viewport-sized, manual preview. Automatic motion does not replace the component or require a play button. It is a timed run of the same component states used by filters, gesture handlers, tabs, and controls.

## Recorded motion studies

- **Gallery Stack:** A narrow front print leaves toward the right and fades while the next photograph takes its centered place. The intervening prints are subtle underlayers rather than a spread of equal-width cards.
- **Swipe Gallery:** The portraits move in a continuous shallow rail. As the rail moves, the frame near the center grows while neighbors shrink progressively. Dragging maps to the same focal change continuously; it does not switch to a separate slideshow.
- **Gallery Grid:** The compact demo moves from reveal and caption to category selection, a portrait-proportioned lightbox, two next-photo actions, close and reset. The page underneath remains visible through the subdued blur. Full preview opens independently and remains manual.

The remaining components have individual scripts. Where their interaction is an album turn, a folder reveal, a panel expansion, a depth scrub, or a color choice, that action appears in the card demo rather than every card simply advancing photographs. Each component README describes its manual controls.

## Verification

The collection-level browser test exercises two automatic state changes in each card, checks that the scripted sequence does not take keyboard focus, and checks a reduced-motion card remains still. The separate browser suite verifies that every card also opens a manually controlled full preview.
