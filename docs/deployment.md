# Deploying Space Explorer to Cloudflare Pages

Space Explorer builds to a static site. These instructions cover a future deployment. Local verification does not publish the site.

## Before connecting GitHub

1. Review `git status --short`. Make sure the new folders, source files, lockfile, tests and all runtime media are included in the intended commit. Local untracked files are invisible to the Pages builder.
2. Keep `node_modules/`, `dist/`, private configuration, credentials and build caches out of Git. Anything in `public/` will be copied into the public site.
3. Use the Node version from [the version pin](../.node-version). Verify from a clean working tree with the following commands.

```sh
npm ci
npm test
npm run lint
npm run build
npm run preview
```

Use the URL printed by preview. Test the introduction, narration after a user gesture, the four subject maps, graded circuits, the clock and saved progress. Open a nested path such as `/academy/digital/chapter/1` and refresh. Check the console and Network panel for errors. A script or audio request that returns HTML indicates an incorrect asset path even if the status is 200.

## Pages settings

Only connect the repository and authorize the first build when ready to publish. Choose the production branch containing the reviewed changes.

| Setting | Value |
| --- | --- |
| Root directory | Repository root |
| Framework | React (Vite) or manual settings |
| Build command | `npm run build` |
| Output directory | `dist` |
| Node.js | 26.15.0 via `.node-version` on the v3 build image |
| Runtime environment variables, secrets, bindings and Functions | None |

Cloudflare documents the [React build settings](https://developers.cloudflare.com/pages/configuration/build-configuration/) and [Node version selection](https://developers.cloudflare.com/pages/configuration/build-image/). Install development dependencies in the build environment so TypeScript and Vite are available. Publish only the build output.

## Routes and media

- Pages provides [SPA fallback](https://developers.cloudflare.com/pages/configuration/serving-pages/) when the build has no root `404.html`. Keep that default. No `_redirects` rule is needed.
- React chooses screens from state and saved progress. A nested URL reloads the application shell. There is no path-to-lesson mapping or shareable lesson URL.
- Serve at the site root. The Vite entry assets use `/assets/`. Images and recordings use `/artforms/` and `/audio/`. These stay valid under nested paths. A subdirectory deployment would require a separate base-path review.
- The [Free plan limits](https://developers.cloudflare.com/pages/platform/limits/) include 20,000 files and 25 MiB per file. Check the build with `find dist -type f | wc -l` and `find dist -type f -size +25M`. Verify that the generated solver worker and all lazy chunks are included.
- The production media set has 17 WebP images, one SVG icon and 367 Ogg Opus recordings. The opening uses illustrations and browser animation. There are no video files. Verify Opus playback on the target browsers, especially older mobile browsers. Autoplay blocking may require the existing sound control.

## Progress and release checks

Browser storage belongs to the current origin. Localhost, branch previews, the production Pages domain and a custom domain each have independent saves. Choose a stable student-facing origin before students start. No existing save is uploaded or transferred by deploying. Read [leaderboard behavior](leaderboard.md) before promising cross-device progress.

After a future deployment, repeat the local smoke tests over HTTPS and check media response types, nested reloads and mobile audio. Verify the build log uses the intended revision and Node version. Keep the last known good build available for rollback.
