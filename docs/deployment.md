# Deploying Space Explorer

## Full game on Cloudflare Workers

The entry point is `server/worker.mjs`. The [Wrangler configuration](../wrangler.jsonc) maps `/api/*` to the Worker and serves Vite assets from `dist`. The first migration creates the SQLite-backed Academy Durable Object. Keep the binding, class name and object identifier stable between releases.

1. Use the pinned Node version. Run `npm ci`, `npm test`, `npm run lint` and `npm run build`.
2. Verify packaging with `npx wrangler@4 deploy --dry-run`. Test locally with `npx wrangler@4 dev --local`. The Vite dev and preview servers use their own development database under the ignored `.wrangler/local` directory.
3. For a future release, check the existing space-explorer Worker’s custom domains, routes and build settings. Use `npm run build` and `npx wrangler@4 deploy` from the repository root. An assets-only deploy omits the API. Review the migration before publishing.
4. Verify with two browser profiles using different pilot names. Create a room, join by code, submit five answers each and check that both show the same result. Test manual backup and restore using disposable data.

### Optional Google login

Create a Web application OAuth client in Google Cloud. Add the exact authorized JavaScript origin `https://space-explorer.orbital-circuits.workers.dev` and each additional origin used for testing. Set the public client ID as `GOOGLE_CLIENT_ID` under Worker variables, or add a `vars` object with that key to wrangler.jsonc for Git deployments. Never add a Google client secret. For Vite, export the variable before launching the server. Leave it unset to disable Google sign-in.

[Google Identity Services](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token) supplies an ID token. The server verifies its signature, audience, issuer and lifetime and looks up the Google subject. On first sign-in choose a unique pilot name. Google identities have separate accounts and cannot claim existing pilot names. Verify first sign-in and repeat login on the deployed origin before advertising this option.

### Operational limits

The server stores pilot names, bcrypt password hashes, hashed legacy keys and recovery codes, optional Google subject identifiers, hashed seven-day sessions, optional course snapshots, room answers and win counters. Forgot password requires the latest one-time recovery code. Password changes and resets rotate this code and invalidate earlier sessions. Legacy pilots must know their original key to set a password. There is no email recovery. Keep private keys out of Git, logs and chat. Expired rooms are pruned when creating rooms and expired sessions on sign-in. A backup request is limited to 400,000 bytes. Backups include saved workbench slots. For larger archives use Download backup. Automatic uploads require opt-in and pause on errors, sign-out or restore. Local data remains shared by users of the same browser profile. Restoring validates the snapshot and keeps the previous local save in `space-explorer-v3-before-restore`.

The current design uses one Durable Object and polls about every two seconds during play. Check request quotas and add abuse controls before public promotion. The shared leaderboard is intended for casual matches. Review [Durable Objects](https://developers.cloudflare.com/durable-objects/get-started/) and [asset routing](https://developers.cloudflare.com/workers/static-assets/routing/worker-script/) when changing hosting.

## Optional guest-only deployment on Pages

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
