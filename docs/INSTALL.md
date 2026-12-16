# Install one Fieldplate component

The collection cards are separate, dependency-free packages. Installing one does not install the other nineteen.

## GitHub Packages

Configure the owner scope once in your project:

```sh
npm config set @brajesh31-dev:registry https://npm.pkg.github.com
```

Authenticate to GitHub Packages with a classic personal access token that has `read:packages` and permission to read the package. Set the token in your local user configuration or CI environment; never copy it to a published repository. GitHub Actions can use a permitted `GITHUB_TOKEN`.

Then copy the versioned command from the card, for example:

```sh
npm install @brajesh31-dev/fieldplate-gallery-stack@0.2.1
```

Import the named package from JavaScript, then supply photographs using its `.photos` property or the exported `mount` function. No public npmjs.com publish is involved.

## Copy source with shadcn

Use the card's copy-source command from a project where the shadcn CLI is configured. This copies original Web Component JavaScript, its usage guide, and license to `public/fieldplate/<component>/`. It does not convert the component to React or install a second copy as an npm dependency.

## No GitHub Packages authentication

Download a versioned archive from the GitHub Release or use the card's direct archive command. It installs the same package bytes from Pages without registry credentials. The SHA-256 manifest can be checked separately from npm's own integrity validation.
