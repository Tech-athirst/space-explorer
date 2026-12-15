# Space Explorer — project overview

Reviewed all 36 tracked files on [main at f93efb8](https://github.com/Tech-athirst/space-explorer/tree/f93efb84f172b271d1be56bee80d90c216c56f33). This snapshot implements a browser-based spaceship console for a digital electronics game. Players can inspect faults, select repair missions, jump between destinations and save their session locally. **Circuit construction, simulation and mission completion are still planned.**

## Technology stack

React DOM renders TypeScript components with JSX. Vite serves the application and bundles it for production. CSS, inline SVG and Canvas 2D provide the visuals. Browser APIs provide audio and local storage. The project uses npm, TypeScript project references and Oxlint. Phaser is installed for future flight work.

## Complete repository tree

The 36 files at the reviewed revision plus this overview are listed below. Git metadata, installed packages and generated builds are excluded.

```text
space-explorer/
├── .gitignore
├── .oxlintrc.json
├── PROJECT_OVERVIEW.md
├── README.md
├── index.html
├── package-lock.json
├── package.json
├── public/
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── App.css
│   ├── App.tsx
│   ├── assets/
│   │   ├── hero.png
│   │   ├── react.svg
│   │   └── vite.svg
│   ├── components/
│   │   ├── Dashboard/
│   │   │   └── SpaceshipDashboard.tsx
│   │   ├── HUD/
│   │   │   ├── MetallicConsole.tsx
│   │   │   ├── RadarScope.tsx
│   │   │   ├── SciFiFrame.tsx
│   │   │   ├── SpaceBackground.tsx
│   │   │   ├── TechIcons.tsx
│   │   │   ├── TelemetryGauge.tsx
│   │   │   ├── TopCommandBar.tsx
│   │   │   └── WireframeGlobe.tsx
│   │   ├── MainMenu/
│   │   │   └── MainMenu.tsx
│   │   ├── MissionControl/
│   │   │   └── MissionControlScreen.tsx
│   │   ├── Navigation/
│   │   │   └── NavigationScreen.tsx
│   │   └── Settings/
│   │       └── SettingsScreen.tsx
│   ├── data/
│   │   └── gameData.ts
│   ├── index.css
│   ├── main.tsx
│   ├── styles/
│   │   └── theme.css
│   ├── types/
│   │   └── game.ts
│   └── utils/
│       └── audio.ts
├── tsconfig.app.json
├── tsconfig.json
├── tsconfig.node.json
└── vite.config.ts
```

## Architecture and important files

The application is a single React tree. There is no URL router, server, database or separate game loop. React renders the screens and handles game actions. The animated starfield runs independently of ship state.

| Path | Responsibility |
| --- | --- |
| `index.html` → `src/main.tsx` | Loads Google Fonts and mounts React 19 under StrictMode at `#root`. |
| `src/App.tsx` | Owns one `GameState` via `useState`. Selects a screen, passes state and callbacks down, saves changes and configures audio. |
| `src/types/game.ts` | Defines screen IDs, telemetry, missions, subsystems, warnings, settings and map data. |
| `src/data/gameData.ts` | Supplies initial state, five subsystem records, three warnings, five missions, four regions and six destinations. Regions and bodies remain static lookups. |
| `src/components/HUD/` | `TopCommandBar` provides navigation outside the menu. `SciFiFrame` and `MetallicConsole` frame panels. `TelemetryGauge`, `RadarScope`, `WireframeGlobe` and `TechIcons` draw instruments and graphics. `SpaceBackground` draws stars on canvas. |
| `src/index.css` → `src/styles/theme.css` | Global theme variables, HUD profiles, buttons, overlays and animation rules. Individual screens also use inline styles and embedded media queries. `src/App.css` is unreferenced starter CSS. |
| `src/utils/audio.ts` | The shared `sfx` instance synthesizes interaction sounds with Web Audio oscillators and gain envelopes. |
| `package.json`, `package-lock.json` | npm scripts and resolved dependencies. The lockfile includes React 19.3.1, TypeScript 7.0.2, Vite 8.4.3 and Phaser 4.3.0. |
| `vite.config.ts`, `tsconfig*.json`, `.oxlintrc.json` | React plugin, separate application and tooling TypeScript projects, and Oxlint rules. |

The README still describes the Vite template. The artwork in `src/assets/` and `public/` appears to be starter material. The visible ship and instruments are drawn in components.

## Screen flow and persistence

Each screen below lives under `src/components/`. Changing `activeScreen` unmounts the previous screen. Local filters, inspected items and feedback disappear on exit. Shared state survives navigation and normally survives reloads.

- **MainMenu/MainMenu.tsx** starts a new session, continues to the dashboard or opens missions and settings. New Game restores defaults while keeping preferences. Continue preserves current state and sets `hasStarted`.
- **Dashboard/SpaceshipDashboard.tsx** shows telemetry, the active directive, a ship schematic, subsystem details, radar and warnings. A subsystem action selects the first mission with a matching subsystem. A warning uses its explicit `relatedMissionId`. Both lead to Mission Control.
- **MissionControl/MissionControlScreen.tsx** filters the log by status. Inspecting a briefing changes local selection. Both action buttons make the inspected mission the active directive.
- **Navigation/NavigationScreen.tsx** filters destinations by region. Selecting a body changes the target only. Jump checks unlock status, current location and fuel, then calls `App.handleJumpToBody` to deduct the destination cost and replace coordinates. A fresh game starts at Aether Prime with Gatekeeper Station selected. Jumping there reduces fuel from 74 to 65.
- **Settings/SettingsScreen.tsx** controls audio, volume, HUD palette, glow, scanlines and animation. Reset Ship Memory restores initial progress, preserves settings and stays on Settings.

`loadInitialState` reads `space-explorer-stage1-state` from localStorage. It overlays saved fields on defaults and separately merges telemetry and settings. Arrays replace defaults wholesale. An effect writes the complete state after changes, including the active screen. Reset removes the key and the effect writes a fresh snapshot. Saves are browser- and origin-specific.

## Levels and the simulation boundary

The five entries in `INITIAL_MISSIONS` serve as level briefings. Each contains an ID, subsystem, region label, difficulty, topic, required component names, symptom, objectives, estimated time and advertised rewards. The order below carries no unlock requirement.

| Code | Mission ID | Difficulty | Intended exercise | Listed XP |
| --- | --- | --- | --- | ---: |
| MSN-01 | `msn-nav-repair` | Cadet | Build a full adder and check all eight input combinations | 250 |
| MSN-02 | `msn-power-grid` | Cadet | Route power using a multiplexer and combinational gates | 300 |
| MSN-03 | `msn-comms-parity` | Engineer | Check three-bit even parity using XOR/XNOR | 350 |
| MSN-04 | `msn-airlock-door` | Engineer | Build a NAND/NOR pressure interlock | 320 |
| MSN-05 | `msn-engine-control` | Architect | Clock a modulo-eight counter and display its phase | 500 |

MSN-01 starts active. The others start available. `handleSetActiveMission` sets `activeMissionId`, activates the chosen unfinished mission and returns any previously active mission to available. No action assigns `completed`, grants XP or components, clears warnings, repairs subsystems or unlocks regions. Travel is independent of mission selection.

**Initialize Diagnostic Bay** selects the mission and displays a Stage 3 message. The Circuit Bench gauge shows 100% for the active ID and 45% otherwise. Component names and objectives are display strings. There is no circuit editor, gate or wire model, signal evaluator, clock, truth-table checker or saved circuit. The Stage 2 flight panel also shows a placeholder. Its text mentions Phaser 3, while the installed dependency is Phaser 4 and no source file imports it.

## Feature status

| Area | Implemented | Incomplete or placeholder |
| --- | --- | --- |
| Ship | Inspect telemetry, subsystem faults and warning links | Dynamic damage, repairs and warning resolution |
| Travel | Static map, target selection, instant jumps and fuel deductions | Flight, docking, collision handling, refueling and unlock progression |
| Missions | Briefings, filters, active directive and persisted selection | Playable puzzles, grading, completion, rewards and rank progression |
| Electronics | Topic labels, parts lists and diagnostic feedback | Interactive bench, executable logic, probes and saved wiring |
| Session | Local autosave, continue, reset and HUD preferences | Save migrations, recovery feedback and cross-device sync |

## Potential bugs and limitations

These findings come from source inspection. The checks below have not been exercised in a browser.

| Priority | Finding and reproduction | Recommended change |
| --- | --- | --- |
| High | **Old saves can hide levels or break rendering.** A saved missions array overrides newly added defaults. An empty array leaves the dashboard reading `activeMission.code` from an undefined fallback. Invalid JSON is caught, but valid JSON with an incompatible shape can pass through. | Version and validate saves. Store progress by stable ID, merge it with current definitions and repair missing selections. |
| High | **Fuel can strand a session.** Repeated jumps consume finite fuel. Below six units every destination is unaffordable. There is no refuel action. | Provide recovery or reserve enough fuel for a return trip. |
| Medium | **Filters leave hidden selections actionable.** Choose Completed on a fresh log. The list is empty while the prior briefing and buttons remain. Region filtering likewise leaves the previous target eligible for a jump. | Derive selection from visible records or clearly identify a pinned selection. Disable actions on an empty result. |
| Medium | **Progress can be lost without warning.** Reset Ship Memory acts immediately. Settings also reports persistence as active even when storage writes fail silently. | Confirm resets and surface failed saves. |
| Medium | **Completed status can conflict with the active ID.** With a completed record in a test save, selecting it preserves completed status while demoting the active mission. The ID and status filters then disagree. | Define replay behavior and test the invariant before enabling completion. |
| Low | **Location equality ignores Z and sector.** Two future destinations with matching X/Y within 0.2 would count as the same location. | Track current body ID separately from selected target ID. |
| Low | **Static stars can disappear on resize.** With animation disabled, resizing resets canvas dimensions and clears pixels without scheduling another draw. | Redraw after resize even in static mode. |

Additional checks worth adding include keyboard access to clickable radar SVG groups, narrow-screen layout, and silence at zero volume. The audio envelope currently sets a minimum peak gain of 0.001.

## Recommended development workflow

1. Use Node.js 22.12+ and npm. Run the following from a repository checkout. Use `npm run preview` after building to inspect the production bundle.

   ```sh
   npm ci
   npm run dev
   # Stop the dev server or run the checks in another terminal.
   npm run lint
   npm run build
   ```

2. Trace a feature from `src/types/game.ts` through `src/data/gameData.ts` to its callback in `App.tsx` and the consuming screen. Keep transient view state local. Test schema changes against both a fresh session and a saved session.
3. For a new mission, choose a stable ID, link its subsystem and any warning, and check dashboard selection. Multiple missions for one subsystem need an explicit selection rule. Verify the mission appears with an existing save.
4. For the first playable circuit, start with MSN-01. Define typed input pins, gates, wires and outputs in a pure TypeScript module. Reject missing inputs and combinational cycles. Test all eight combinations against expected sum and carry before connecting the editor. Add explicit clock and reset semantics for MSN-05.
5. Make completion a single state transition that grants rewards once, updates subsystem health, resolves related warnings and selects the next directive. Test repeat submission and reload. Keep flight rendering independent of circuit evaluation.
6. Before merging, check New Game → dashboard warning → mission → navigation → jump → reload. Verify fuel, coordinates, directive and preferences. Check locked travel, empty filters, storage failures and reset in a disposable browser profile.

**Verification for this review** — An isolated checkout with Node.js 26.15.0 passed `npm ci --offline --ignore-scripts --no-audit`, `npm run lint` and `npm run build` (TypeScript plus Vite). The repository has no automated test script, test suite or tracked CI workflow. Browser behavior remains unverified.

## Recommended development roadmap

These are proposed milestones. Only the Stage 2 and Stage 3 labels come from the current interface.

1. **Stabilize the console.** Add regression tests for old saves, empty filters, fuel exhaustion and reset. Make the active mission and target consistent across screens. A returning player should see newly added missions without losing prior progress.
2. **Stage 2 flight.** Resolve the Phaser version mismatch before using version-specific APIs. Mount a single scene on Navigation and dispose of it on exit. Keep fuel, position and docking updates in one shared transition. Verify that entering and leaving twice creates no duplicate game loop or fuel charge.
3. **Stage 3 circuit bench.** Deliver MSN-01 end to end using the pure evaluator described above. For inputs A, B and carry-in, sum is their XOR and carry-out is high when at least two inputs are high. Check both outputs on all eight rows. Show the first failing row and allow another attempt.
4. **Progression and remaining levels.** Link passing results to one-time rewards and repairs. Define explicit expected outputs for MSN-02 through MSN-04. For MSN-05, test reset, rising edges and wraparound from seven to zero. Verify progress survives reload and repeated submissions.
5. **Release checks.** Automate lint, build and tests in CI. Exercise keyboard navigation, narrow layouts, reduced motion, audio settings and unavailable storage in a browser.

## Instructions for future AI coding agents

- Start with the current branch, working tree and any applicable repository instructions. Compare HEAD with the reviewed revision above. Treat this document as a snapshot and verify behavior in the current source.
- Trace the user action through the screen callback, shared state update and persistence effect before editing. Keep unrelated changes intact and scope the diff to the requested work.
- Preserve mission, subsystem and destination IDs referenced by saves. When changing a persisted shape, provide a migration and a fixture for an older save. Use an isolated browser profile for destructive reset checks.
- Keep circuit evaluation independent of React, Phaser and the DOM. Keep descriptive text separate from executable checks. Never infer a pass from the active ID or Circuit Bench gauge.
- Keep updates pure under StrictMode. Clean up listeners, animation frames and game instances on unmount. Avoid dependency or lockfile changes unless the task requires them.
- Run the relevant checks above, inspect the final diff and report what passed, what failed and what remains untested. Update this overview when behavior changes. Keep documentation-only commits separate from implementation.
