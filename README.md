# Space Explorer — Electronics Learning Academy

Build a docking interlock, repair a power supply and stabilize a spacecraft. Space Explorer teaches electronics through a narrated adventure with interactive circuits, live measurements and engineering challenges. Circuits run in the browser. Optional pilot accounts, backups and live duels use a Cloudflare Worker.

![Space Explorer homepage with the academy crew and flight computer](docs/artforms/screenshots/homepage.webp)

[Quick start](#quick-start) · [Question bank](questions/) · [Architecture](docs/architecture.md) · [Deployment](docs/deployment.md) · [Contributing](CONTRIBUTING.md)

## Inside the academy

**The Academy** introduces a concept at the workbench. **Spaceship Construction** applies it to an onboard system. **Space Expedition** asks the student to diagnose a problem in flight. Follow Network Theory → Analog Electronics → Digital Electronics → Control Systems. The subject menu stays open and new challenges unlock in teaching order. Existing grades and saved checkpoints remain accessible.

| Subject | The Academy | Spaceship Construction | Space Expedition |
| --- | --- | --- | --- |
| Digital Electronics | Signals and gates | Flight computer | Orbital docking |
| Analog Electronics | Lamp circuit | Regulated supply | Signal recovery |
| Control Systems | Autonomous robot | Navigation control | Ship stabilization |
| Network Theory | Circuit investigation | Power distribution | Energy recovery |

**135 playable challenges.** Digital Electronics, Analog Electronics and Control Systems each have three levels. A story, narrated concept, live experiment, worked example and three practice checks unlock each set of 12 challenges. Finish all 12 to advance. Revisit any completed tutorial from its challenge list. Network Theory retains three chapters of nine activities. The table lists chapter openers. The digital openers contain ten original labs. Later levels add 24 logic design challenges and 72 parameter studies with two performance targets. See the [curriculum and diagrams](docs/subjects-and-levels.md) for individual requirements and model types.

| Digital Electronics · docking logic | Analog Electronics · lamp circuit |
| --- | --- |
| ![Connected gates driving independent clearance and fault outputs](docs/artforms/screenshots/digital-docking.webp) | ![Professor Vega explains a closed circuit with an adjustable resistor](docs/artforms/screenshots/analog-lamp.webp) |

- Connect switches, gates and LEDs, then verify every row of a truth table.
- Qualify 18 clocked designs, from registered arithmetic and data conversion to an overlapping detector, pipeline and flight controller.
- Drag, wire and probe electrical parts or assemble multi-input feedback diagrams. See the [advanced laboratory report](docs/advanced-labs.md).
- Explore sequential logic in Free Lab with a pannable grid, adjustable clock and single stepping.
- Compare waveforms, test feedback and measure voltage, current and power in guided simulations.
- Listen to local dialogue and explanations with pause, replay and volume controls.
- Resume graded work in the same browser. [Rankings](docs/leaderboard.md) shows one local profile. A separate duel leaderboard compares Elo ratings across pilot accounts.

## Quick start

Use Node.js 26.15.0 as pinned in [.node-version](.node-version), with npm. From the repository root, run

```sh
npm ci
npm run dev
```

Open the address Vite prints. Choose **Start Learning**, select a subject, then watch or skip its prologue. Pick a chapter and level or choose **Open Free Lab** on the subject map. Use **Save workspace** before leaving a free experiment. Each subject has one local slot.

| Command | Purpose |
| --- | --- |
| `npm test` | Run the Node test suite for simulations, recordings and saves |
| `npm run lint` | Check source with Oxlint |
| `npm run build` | Type-check and bundle the static site into `dist/` |
| `npm run preview` | Serve that production build locally |

## Technology and repository

React 19 and TypeScript 7 provide the interface and simulation code. Vite 8 bundles the application. SVG, Canvas, CSS, Web Audio and local Ogg recordings handle the presentation. Vite provides a local SQLite API for development. Cloudflare runs the same game rules with SQLite-backed Durable Object storage.

```text
public/
  artforms/      Characters, backgrounds, chapter covers, animation atlas and icon
  audio/         Music, narration, dialogue and sound effects
src/
  App.tsx        Screen selection, course state and XP awards
  audio/         Mixer, score and effects
  components/    Screens, editor, instruments, story and controls
  game/          Opening script and initial game data
  services/      Browser saves and migrations
  simulations/   Digital, analog, control systems, network theory and legacy models
  styles/        Shared interface and presentation styles
  subjects/      Chapter catalog, digital lessons, scripts and scoring
  types/         Shared TypeScript definitions
questions/       Playable prompts by subject and duel pool
server/          Accounts, cloud backups and duel scoring
scripts/         Curriculum generator and dialogue manifests
docs/            Guides, level diagrams, credits and reference artwork
tests/           Independent circuit fixtures and automated checks
```

See the [project overview](docs/project-overview.md) and [simulation guide](docs/simulations.md) for implementation details.

## Flight deck

Choose **Pilot login** to create an account. Choose a password and store the one-time recovery code safely. Existing players can log in with their old key and select **Set password**. Use **Enable automatic backup** on a trusted browser or **Back up now** for a single upload. On a new device, restore the cloud backup first. Downloadable files include course data and saved workspaces. Save your lab workspace before leaving it. To play online, open **Play ranked duel** on two devices with different accounts on the same deployment. Choose a subject or Random. Select **Find random opponent** to match with another waiting player, or **Create private room** and share the eight-digit room number. The other player enters it under **Join room**. A search expires after 15 seconds without a heartbeat. Both players have five minutes for the same four numerical questions and a circuit or control diagram design.

Choose **My spacecraft** to track the power bus, receiver, flight computer and autopilot. Completing the four courses unlocks a return flight using copies of your final instrument settings and your graduation logic circuit.

## Cloudflare Workers

Use the [deployment checklist](docs/deployment.md) for accounts and online competition. Static hosting supports guest lessons only.

## Roadmap and contributions

Planned work includes independent curriculum review, additional circuit construction tasks, physical-device performance checks and anti-abuse controls for competitive play. These items have no release dates. See [CONTRIBUTING.md](CONTRIBUTING.md) for the development workflow, [LICENSE](LICENSE) for project licensing status and [credits](docs/credits.md) for media sources.
