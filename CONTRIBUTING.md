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

## Adding teaching material

- Keep chapter descriptions in `src/subjects/chapters.ts`. Edit the corresponding story, theory, wiring or numerical model in `src/subjects/missions/`. Index additional levels by zero-based chapter × 8 + level number − 2. Preserve released IDs. New slots require a save migration and score adjustments.
- Use `src/subjects/digital/lessons.ts` for original logic exercises and `src/simulations/<subject>/level-01.ts` for field openers. Add known solutions and counterexamples to `tests/`. Check units, assumptions, singular inputs, wrong connections and feedback polarity.
- Run `node scripts/curriculum.mjs` to refresh the index and SVG sources. Inspect connections, labels and units at normal zoom. Commit diagrams with the teaching code.
- Keep cast descriptions and prologues in `src/subjects/prologues.ts`. Use `node scripts/voice-lines.mjs analog` (or digital, network, control) to list recording IDs, speaker IDs and scripts. Supply licensed local Opus clips and compare audio with captions.
- Reuse the portrait and scene layers in `src/components/Storybook.tsx` and `src/components/Academy/Storytime.tsx`. Respect disabled animation and reduced motion. Keep source art, licensing notes and preview images organized as above.
- Update the relevant guide in `docs/` and link new guides from README. Distinguish manual checks from automated model checks.
