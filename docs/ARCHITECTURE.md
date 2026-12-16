# Fieldplate architecture

The root collection provides presentation, navigation, clipboard helpers, and a single modal host for the full demos. It imports a static component manifest and mounts each companion only as its card approaches the viewport. Runtime photo data is passed as an array, not read from the DOM. Each companion owns its DOM, gestures, keyboard actions, animation and cleanup. The flagship uses the same component implementation on the showcase and full-preview pages.

## Module contract

```js
const dispose = mount(host, photos, {mode: 'showcase', autoplay: true});
// Remove listeners/observers and timers before discarding a preview.
dispose();
```

The photo record supplies `id`, `src`, `alt`, `title`, `category`, `place` and `ratio`. Keep identifiers stable; supply descriptive text and audited image rights when replacing defaults. The project has no backend, analytics, or runtime package dependencies.

## Distribution

Every component folder is a local package. The source zip uses relative npm tarball installs; the offline HTML files embed the flagship reference photographs and need no HTTP server. Serve the source gallery over localhost to test its native module entry points. The current preview is not a registry release.

## Verification

Mechanical checks are not a substitute for browser input. Verify the first paint and the entire loop, then take over using pointer or keyboard. Open the separately sized preview, interact, and close it to verify focus. Test a narrow viewport, reduced motion, and a clean offline installation before any release.
