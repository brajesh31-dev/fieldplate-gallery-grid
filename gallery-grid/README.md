# Fieldplate Gallery Grid

A dependency-free Web Component for photo collections. It renders a compact, filterable contact sheet or a viewport-sized preview and opens photographs in a filter-scoped lightbox.

## Use in HTML

```html
<script type="module" src="./gallery-grid/index.js"></script>
<fieldplate-gallery-grid autoplay></fieldplate-gallery-grid>
```

For a separate full-screen page:

```html
<fieldplate-gallery-grid view="full"></fieldplate-gallery-grid>
```

Use `full-preview-url="./full-preview.html"` on the compact element to open a separate page instead of its built-in full-screen dialog. Default theme is light. Set `theme="dark"` for a dark surface. `layout="masonry"` is default; `uniform` and `mixed` are also supported. `embedded` hides the compact listing controls when the containing page supplies controls. `autoplay` is optional and only runs in the showcase.

## Bring your photos

```js
await customElements.whenDefined('fieldplate-gallery-grid');
document.querySelector('fieldplate-gallery-grid').photos = [
  { id: 'west', src: './west.webp', title: 'West pier',
    category: 'Travel', place: 'Western coast', alt: 'A pier in fog', ratio: 1.5 }
];
```

Use unique IDs and meaningful alt text. The width-to-height ratio drives the masonry calculation. `layout="mixed"` also accepts a per-photo `shape` of `wide`, `square` or `tall`. Photos with the same category are navigated together. Titles and captions are rendered as text.

## Motion and accessibility

Tiles enter as they scroll into view. Hover and keyboard focus reveal the caption and zoom the image. Filtering reflows retained tiles. A blurred pullback sits behind the viewer; captions and the counter update with the selection. A full showcase loop demonstrates filtering and the lightbox rather than replaying just the opening animation. Motion pauses offscreen and respects the operating system's reduced-motion setting. The lightbox supports arrows, swipes, Escape, and returns keyboard focus to the triggering tile.

## Source and packaging

`template.html` and `style.css` define the presentation; `runtime.mjs` handles interaction; `engine.mjs` calculates layout; `element.mjs` exposes the custom element. From the project root run `python build-preview.py` to generate the distributable `index.js`. Install locally using `npm install ./gallery-grid` from this project root, or include the generated module directly in HTML. Keep the component's `assets/` folder next to the module to use the built-in original photographs. This package has not been published to a registry.
