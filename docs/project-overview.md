# Space Explorer — Orbital Academy

Digital Electronics, Analog Electronics, Control Systems and Network Theory each have three independently accessible chapters. Each chapter contains a guided opener and eight additional missions. Select a subject for Storytime and the chapter map. The original digital story remains inside the first exercise.

## Run and verify

Use npm with Node 22.18+ or a current newer Node release for native TypeScript test imports. The current verification environment used Node 26.15.

```sh
npm ci
npm run dev
npm run lint
npm run build
npm test
npm run preview
```

The project uses React 19, TypeScript 7, Vite 8, Oxlint, CSS, inline SVG, Canvas 2D, Web Audio and localStorage. Phaser 4 is installed but unused. No server, database or external state library is required. Fonts resolve locally using system fallbacks. No remote font request is needed.

## Guide

- [Repository layout and screenshots](../README.md)
- [React screens, navigation and saves](architecture.md)
- [Subjects, chapters and digital lab requirements](subjects-and-levels.md)
- [Circuit editor, clock and simulation models](simulations.md)
- [Local rankings and XP](leaderboard.md)
- [Cloudflare Pages deployment](deployment.md)
- [Historical benchmarks](performance-report.md)

## Art direction and opening

See [the art guide](art-direction.md) and [character reference sheet](artforms/characters/cast.webp). Opening.tsx pairs seven illustrated scenes with local narration. Back and Next change scenes. Completing or skipping goes to the live signals demonstration. Replay Introduction is available only inside Lesson 1 and preserves the current mission. The watched flag and mixer levels share the versioned save. See [audio credits](credits.md).

`Storybook.tsx` renders local painted backgrounds, portrait frames, a walking sprite and cut transitions. `studio.css` defines the shared field-guide typography, muted palette and layout. The starfield and optional instrument scanlines are confined to the ship and settings views. The lab renders electrical signals separately from the illustrations.

## Limits, roadmap and instructions for future agents

- Keep the curriculum order and IDs stable. Add migrations before reordering lessons because the saved index and digital groups depend on order. Test fresh, legacy, malformed and replayed sessions. Browser saves are user-editable and simultaneous tabs can conflict.
- Graded labs allow up to 16 gates. Extended devices and shared-clock experiments are available in Free Lab. Wires can cross blocks and manual repositioning may be necessary. Small screens benefit from zoom and panning.
- Ship telemetry and alerts are separate from classroom exercises. Map jumps still spend fuel without a refuel mechanism. Legacy navigation has a flight preview, not a running flight engine.
- Verify changes against both independent circuit fixtures and browser interaction. Do not infer success from a screen, completion animation or active ID. Keep simulation independent of rendering. Avoid per-frame React state and clean up timers and listeners.
- Before expanding, profile on the intended laptop and test touch input on hardware. Enable a preview only after adding its activity, narration, independent completion state and tests. Keep chapter opener progress separate from the eight graded mission records.
