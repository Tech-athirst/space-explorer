# Contributing to Space Explorer

Start with the [project overview](docs/project-overview.md) and [course map](docs/subjects-and-levels.md). Describe the student-facing problem in an issue or pull request. Include steps to reproduce it with a fresh browser profile and the affected subject, chapter and lab.

## Local workflow

1. Create a topic branch. Use the Node version in `.node-version` and run `npm ci`.
2. Run `npm run dev` and reproduce the problem. Use a disposable profile when testing save migration or resets.
3. Keep changes focused. Put calculations in `src/simulations/` and interactions in `src/components/`. Keep subject IDs and XP history stable. Add migration tests before changing a saved format.
4. Add a regression test for the behavior. Circuit tests should compare against independent expected results, including invalid inputs.
5. Run `npm test`, `npm run lint`, `npm run build` and `npm run preview`. Check the affected screen on narrow and wide viewports, reload it and confirm that leaving it stops dialogue and clocks.
6. Describe what changed and what you tested. Include screenshots for interface changes and flag any untested devices.

## Assets and privacy

Use the [art guide](docs/art-direction.md). Keep runtime graphics in `public/artforms/` and recorded audio in `public/audio/`. Store documentation images in `docs/artforms/`. Match filename case exactly and use site-root paths for public assets. Record provenance and permissions in [credits](docs/credits.md).

Keep generated output, dependency folders, credentials, student data and browser profiles out of commits. Review the staged diff and filenames before publishing. See [LICENSE](LICENSE) for the current licensing status.
