# Security

Please use GitHub's private vulnerability reporting for an issue that exposes users or their data. Include the affected component and version, expected behavior, and the smallest reproducer. Do not post credentials, private asset links, or identifying information.

Fieldplate is a static Web Component collection. It has no account, analytics, server-side uploads or production secrets. Package manifests declare no runtime dependencies. If you replace sample photos with remote URLs, load them from origins you trust and consider your own site's Content Security Policy and referrer policy.

Local archives are built with scripts disabled during package testing and include a SHA-256 manifest. A package's registry, archive, and Git source are distinct distribution channels; only verified channels should be described as live.
