# Frontend

Next.js App Router, static export. GitHub Pages publishes `out/`. The site reads `content/snapshot.json` at build time. It does not run the design loop.

Use `shared/tokens.css` and the recipe renderer. Avi's motion follows `docs/motion-spec.md`: springs only on the character, the raster portrait stays still, and reduced motion is a poster plus a short fade. Do not add a signup, a download, or a second accent system.

`BASE_PATH` is empty for withavi.com and `/withavi` only for the github.io project path. Lab picks are not written from this static site. Client components do not import the store.
