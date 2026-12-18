<!-- Ultra AI - Ultra Cube Tech - All rights reserved. [UCUBETECH-COPYRIGHT] -->

# distribution/releases

Release manifests produced by the Directory-Control-Systems distribution
controller (control/directory-control-systems/controllers/distribution-controller.js).

- `node control/directory-control-systems/main.js distribution build releases`
  writes `release-<version>.json` here (version comes from the root `package.json`).
- `distribution package <component>` writes `<component>-<version>.tar.gz` here.
- Generated files are ignored by git (see `.gitignore` in this folder). This
  README keeps the directory tracked so the DCS health check reports it as
  `available` instead of `degraded`.

Typed release archives built by `scripts/release-packages.mjs` go to the
gitignored `release-assets/<tag>/` folder, not here.
