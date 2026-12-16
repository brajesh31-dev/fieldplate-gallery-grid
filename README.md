# Fieldplate

Fieldplate is a light, single-column gallery of 20 live photography components. Every card contains an interactive preview, its own full-size view, a local npm install command, a copyable HTML integration, an AI prompt, and direct access to its usage notes.

## Open it

| Entry | What opens |
| --- | --- |
| `index.html` | The full 20-component collection |
| `preview-showcase.html` | The compact Gallery Grid with the complete idle demonstration |
| `preview-full.html` | Gallery Grid directly at viewport size, without the compact card |

The portable HTML files in the delivery ZIP run directly in your browser. For editable source, run `npm run serve` from this folder and open `http://localhost:8000/`. Run `npm run build` when you change the authored flagship source. It regenerates its distribution module and all three portable HTML files in the parent directory.

## Install a single component

See [Install one Fieldplate component](docs/INSTALL.md) for the authenticated GitHub Packages registry and the public source/download options.

```sh
npm install @brajesh31-dev/fieldplate-gallery-grid@0.2.1
```

The card includes a named GitHub Packages command, a shadcn source command and a direct archive command. Each installs (or copies) just that component. All dependencies are internal to the standalone module or its own original sample assets. To regenerate the tarballs using your local source, run `npm run pack:local`; checksums are written in `packages/SHA256SUMS`. The same version is available through GitHub Packages and as direct archives. No packages are published on public npmjs.com.

## Interaction and motion

The flagship demonstrates its actual behaviors: staggered reveal as tiles enter the viewport, image zoom and caption on hover or focus, filter reflow, a blurred pullback behind the viewer, and next/previous through the active selection with a live counter. The compact autoplay sequence demonstrates the same filter and viewer rather than opening the full collection. The viewport-size preview is manual. User input can stop autoplay, and reduced motion disables the automatic demo.

Each companion independently owns its interaction. The collection does not use a video in place of the components. Gallery photos were created for this preview and may be replaced through the documented `.photos` property. The shared set ties most cards together. Gallery Stack and Swipe Gallery have separate original portrait and studio studies chosen for their motion.

For the refreshed collection, each card runs its own sequence of real interactions when visible. Taking over with pointer, keyboard or touch keeps the interface under your control; the full preview never starts a scripted sequence. The previous 0.1.0 archives remain available at their original Pages URLs.

## Project map

- [Gallery Grid integration](gallery-grid/README.md): Web Component attributes, data shape, motion, and local installs.
- [Architecture](docs/ARCHITECTURE.md): independent module contract and packaging.
- [Component manifest](collection-data.mjs): flagship, four direct companions and 15 additional companions.
- [Machine-readable context](llms.txt): links for code assistants.
- [MIT license](LICENSE): original project code.

## Tests

`npm test` runs filtering and layout checks. With Playwright and Chromium available, `npm run test:browser` checks the two standalone views and the 20 full previews using the actual offline HTML outputs, including at least two scripted transitions in every live card. Registry publishing is outside this preview delivery.
