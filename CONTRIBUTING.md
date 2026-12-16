# Contributing

Each component lives at the repository root with its own module, README, and package manifest. Keep companion packages dependency-free and do not couple them to collection page internals. Preserve a clear fallback when the user requests reduced motion.

Before proposing a change, run `npm test`, `npm run build`, and `npm run pack:local`. Try the compact card and its full-size view with pointer and keyboard; also test a narrow touch viewport and verify that closing a viewer restores focus. Keep original image credits and rights documentation with any new photography.

Scope commits to a single changed file in this repository.
