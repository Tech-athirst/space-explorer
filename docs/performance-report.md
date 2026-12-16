# Space Explorer performance report

## Verification on 16 December 2026

These results supersede earlier measurements for the classroom and Free Lab. The historical sections below describe earlier builds.

### Browser and coverage

Built the project with `npm run build` and served the production bundle with `npm run preview -- --host 127.0.0.1 --port 4186 --strictPort`. Used Chrome 145.0.7632.116 in headless mode through the DevTools protocol with disposable profiles. The host reported an Intel Core i7-8550U with eight logical threads. Chrome reported ANGLE Vulkan SwiftShader. **Intel integrated GPU performance is unverified.** Neither the physical display nor laptop speakers were tested.

* Traversed the seven opening scenes, all three lessons and all ten graded labs. Built and tested signals, AND, OR, NOT, universal gates, XOR, Boolean simplification, half adder, full adder and graduation through the UI. The test profile finished with 1,400 XP. Visited Dashboard, Navigation, Settings, Campaigns and Missions. The first briefing was also targeted using a temporary save fixture and reload. No real player save was used.
* Inspected screenshots of the opening, navigation screens and boards. No blocking overlap was evident in these samples. Checked Fit and zoom at widths of 390 and 1,440 CSS pixels for every graded solution. Parts stayed within the logical board and wire counts held. A zoomed board can still require scrolling. Viewport emulation does not test physical touch input.
* In Free Lab a wired counter lit its LED on one step. Changing 4 to 8 Hz after about one second produced 12 rising edges in about two seconds. Pause held for 350 ms, Step added one edge, Resume advanced again and Reset cleared the output. A 32 Hz sample produced 50 edges in 1.555 s with correct output parity. Repeated rate changes kept one active clock visibility listener and pause removed it.
* Moved a connected switch to x = −30, checked the two connections and fit 46 components at 390 px. Started another wire on a 77-part board, dragged the background, zoomed out, resized to 980 px and used Fit. Completing the wire produced the expected B-to-L9 connection. Compared the SVG endpoints of all 75 wires against the pin centers at 980 and 1,300 px. The maximum offset was below 0.005 CSS pixels. Deleting the added wire restored the original 74. This exercises click-to-connect with a pending wire. It does not establish multi-touch pinch behavior.
* The browser logged a missing favicon during the original traversal. Linked a local SVG and checked subsequent Free Lab runs for console errors.

### Stress measurements

Built a 76-part Free Lab circuit with two switches, an enabled counter, 64 cascaded inverters, nine LEDs and 74 wires. Each roughly 4.5-second window toggled the spare switch every 300 ms. The camera workload also dispatched a pointer move each animation frame during a captured drag and alternated zoom buttons every 300 ms. The clock ran continuously through both active windows.

| Build and workload | rAF/s | p95 frame gap (ms) | p95 next callback (ms) | Chrome CPU | Main thread busy | JS heap (MiB) |
|---|---:|---:|---:|---:|---:|---:|
| Original, stopped | 59.7 | 16.8 | 17.6 | 54% | 12% | 4.4 |
| Original, 32 Hz | 60.0 | 16.8 | 22.8 | 197% | 71% | 8.4 |
| Original, 32 Hz and camera | 56.2 | 33.3 | 34.8 | 359% | 91% | 15.5 |
| Phase update only, ~400 MHz, stopped | 14.5 | 133.4 | 165.1 | 359% | 90% | 4.2 |
| Phase update only, ~400 MHz, 32 Hz | 11.6 | 166.6 | 201.8 | 371% | 100% | 6.5 |
| Phase update only, ~400 MHz, 32 Hz and camera | 7.7 | 283.3 | 465.3 | 400% | 100% | 5.4 |
| Final, stopped | 60.1 | 16.8 | 18.9 | 55% | 12% | 3.0 |
| Final, 32 Hz | 59.4 | 16.8 | 19.2 | 168% | 57% | 7.9 |
| Final, 32 Hz and camera | 59.2 | 16.8 | 26.9 | 316% | 70% | 5.7 |
| Final repeat, stopped | 58.2 | 16.8 | 81.6 | 72% | 18% | 4.1 |
| Final repeat, 32 Hz | 10.1 | 250.0 | 277.3 | 270% | 99% | 5.9 |
| Final repeat, 32 Hz and camera | 4.5 | 383.3 | 404.1 | 312% | 100% | 4.1 |

Chrome CPU sums process CPU time, with 100% representing one core. Main thread busy uses the change in DevTools TaskDuration divided by elapsed time. Heap is used JS heap at the end of each window, excluding native allocations and graphics memory. Callback rate approximates animation cadence. The latency column measures a scripted click to the following animation callback, including zoom work in the camera case. It excludes device latency and pixel presentation. The short windows give only about 15 input samples each.

The initial run had 144 and 145 active edges and no frame gap above 50 ms. Heap after leaving and forcing GC was 2.32 MiB. During later runs the host reported about 400 MHz on all cores. One run with other audit work in progress dropped to 15.2, 8.5 and 6.8 callbacks/s respectively. The repeat in the table had 149 and 145 edges and 2.23 MiB after GC. Late frames extend sampling windows. The clock catches up on logical edges, so intermediate visual states can be missed. These are snapshots under varying conditions, not a controlled speedup comparison or proof of leak-free operation.

The first final run recorded 144 edges in each active window with zero gaps above 50 ms and 2.30 MiB after GC. A CPU frequency sample during this run exceeded 3 GHz. Clocked main-thread occupancy fell from 71% to 57% and camera occupancy from 91% to 70% relative to the original run. The initial CPU frequency was not recorded. Treat the magnitude as indicative.

On the repeat, the host again reported approximately 400 MHz. The two active windows counted 147 and 156 rising edges, with 33 and 21 frame gaps over 50 ms respectively. Post-GC heap was 2.24 MiB. The measured stutter is severe. The cause of the frequency change was not established.

### Findings and changes

1. **Clock updates.** At 32 Hz the original editor could render on both halves of each cycle even though only rising edges change register values. The simulation hook now tracks exact phase separately and updates the phase label on falling edges. Rising edges still publish the memory and edge count together. Delayed ticks still execute every due rising edge.
2. **Wire rendering.** The SVG renderer rebuilt the node index, branch counts and Bézier paths on every render. It also inserted and removed a glow path as each bit changed. Geometry now depends on the displayed part list, including live drag positions. Stable path elements change visibility with the signal. This trades one retained hidden path per inactive connection for less DOM churn. No signal effects were disabled.
3. **Remaining risk.** Large circuits still evaluate every connected stage and render all parts. Rapid camera motion plus changing signals used more than three logical cores even in the faster final run. The 400 MHz results show a real responsiveness risk in low-power conditions. Measure longer sessions on the intended laptop with hardware acceleration, battery and AC power before setting a supported circuit size. Profile painting and simulation separately before adding workers or virtualization.

### Professor audio

Chrome decoded all 76 lecture recordings and seven opening clips through Web Audio in the final build. Every file contained non-silent samples and ran for more than a second. Combined duration was 457.26 seconds. A second decoder produced 83 distinct PCM hashes. The lecture clips alone total about 395 seconds and occupy 2.0 MiB. Their whole-clip RMS levels ranged from −25.5 to −20.2 dBFS. This is an amplitude check, not a perceived loudness measurement.

Replaced 32 affected clips and retained 44 original lecture clips. The retakes cover ten component lists, nine objectives, three theory clips, seven hints, two summaries and the signal example. No missing or duplicate recording required replacement.

The browser traversal checked the active clip URL, advancing playback, nonzero volume, pause, resume, replay and cleanup on transitions. Tested dialogue mute with looping music still playing and effects enabled. Verified slider scaling against saved volume. Some playlist transitions used 8× playback to exercise sequencing. Chrome was launched with autoplay allowed. These checks cannot establish pronunciation or physical speaker output.

Listened to decoded samples at normal speed from the professor's opening and all three lesson groups. The same voice was recognizable throughout. Technical words sometimes ran together, with uneven pauses in component lists. Input A frequently sounded like “I” and SUM sometimes sounded like “swim” or was spelled out. Used the existing LibriTTS high Piper speaker 3 offline for affected lines, including explicit pronunciation for A, lower-case sum, and spoken carry-in and carry-out. Checked the retakes against the lesson scripts, including Boolean operators and binary one-zero. Left the seven opening clips unchanged. No model or runtime dependency was added. The voice is still synthetic. Listening covered samples of the original collection, not a full transcription audit.

### Regression checks

Production build, lint, Git whitespace checks and 53 of 53 Node tests passed. The complete original course run was followed by a check of the rendering changes. That browser process ended after lab nine, so graduation and the final navigation checks were repeated from a nine-lab fixture in a clean profile. After installing the retakes and rebuilding, the full course traversal ran uninterrupted through all ten labs, graduation, 1,400 XP and the navigation checks. The final clock check counted 50 edges in 1.561 seconds. No further console errors appeared in those checks.

## Native simulator update

### Wire failure and fix

The original lab stored two separate pin clicks. It never tracked an in-progress wire or committed a pointer drag. A drag therefore had no electrical effect. Tiny pins, no preview and automatic replacement of an occupied input made it hard to distinguish a valid click sequence from a failed one. Wiring.tsx now tracks the source, draws a cursor-following SVG path, highlights compatible inputs and snaps the endpoints to the same geometry used for the pin buttons. Electrical edges reference IDs and port numbers. Crossing curves are independent. Shared outputs have junction dots. Deletion is explicit and invalid connections are rejected.

### Performance after adding sequential devices

The TypeScript engine caches evaluated signals per snapshot. Drag previews update the SVG path without setting React state on every pointer move. The clock uses one optional 0.25–32 Hz clock with a single pending timeout and samples current values without rescheduling on every input change. The free lab caps measured combinational tables at 64 rows. No worker, simulation frame loop or third-party runtime was added.

In a diagnostic comparison, moving stars and live wire effects together produced 43.8 callbacks/s on a two-stage chain. Pausing the background and simplifying wire effects produced 60.0. The active dialogue sample increased from 30 to 55 callbacks/s with background motion paused and scene animation stepped. Keeping the moving stars with the adjusted scene produced 29.6. These are short observations, not independent estimates for each individual effect.

Balanced now holds the star layers stationary while an academy screen is visible, uses stepped wire movement and a translucent stroke for the glow, and retains classroom animation. High Quality keeps full motion and filters. Performance holds the starfield stationary throughout the game and reduces secondary character motion. Verified the computed animation state in Chrome.

| Final Balanced sample | Callback Hz | p95 interval | Intervals over 25 ms |
| --- | ---: | ---: | ---: |
| AND → NOT → LED, both inputs HIGH | 60.0 | 16.8 ms | 0 / 133 |
| Two-bit counter on automatic clock | 60.0 | 16.8 ms | 0 / 133 |
| Bridge dashboard | 59.1 | 16.8 ms | 2 / 131 |
| Classroom dialogue | 59.6 | 16.8 ms | 1 / 132 |

The test used a local Vite production build in Chrome 145, Linux SwiftShader, 1440 × 900 at DPR 1, external HTTPS blocked, about 2.2 seconds per sample. The measured metric is requestAnimationFrame cadence. Host load varied between runs. Hardware-accelerated laptop performance, large layouts, mobile touch behavior and long-session memory remain unverified. Production bundle sizes were 328.17 kB JavaScript and 19.56 kB CSS before compression.

### Verification and limits

- Lint, production build and all 32 Node tests passed. Tests cover gate truth tables, all ten classroom designs, arithmetic, routing and encoding devices, comparators, state sampling, feedback, disconnected inputs, conflicts and fan-out.
- Chrome pointer input built A and B → AND → GO. The LED values for 00, 01, 10 and 11 were 0, 0, 0 and 1. Tests also moved a wired gate, selected and deleted its output wire, reconnected it, rejected duplicate and incompatible connections, cancelled by Escape and right-click, then checked pause, resume and signal reset.
- Chrome exercised all ten missions, story skip/replay, reload and graduation. Separate switch sweeps confirmed both adder LEDs on all four and eight rows. Free Lab checks covered a gate chain, multi-output counter, manual wraparound and automatic stepping. No runtime exceptions or console errors were observed in those tests. The complete extended device matrix was tested in Node, not exhaustively through browser gestures.
- Free Lab is temporary. Its grid is viewport-sized and its component count is limited by browser resources. Pause freezes input sampling and automatic edges, not structural edits. Clocked parts use a shared rising edge. No individual asynchronous clocks or delay modeling. Manual placement can obscure wires behind other blocks.

## Earlier Level 1 implementation and retest

The default Balanced preset now draws the starfield only at mount, quality changes and resize. The biggest change is replacing repeated full-screen canvas drawing with CSS translation of prepainted layers. The earlier diagnostic record below describes the old implementation.

### Production measurements

Chrome 145 headless, Linux, ANGLE SwiftShader software rendering, 1440 × 900, DPR 1, external HTTPS blocked, local production bundle, 650 ms settling time followed by about 2.2 seconds per sample. The observer counted requestAnimationFrame intervals. These are callback rates, not guaranteed frame presentations on the target Intel laptop.

| Scene | Callback Hz | p95 interval | Intervals over 25 ms |
| --- | ---: | ---: | ---: |
| Original dashboard, old run B | 44.7 / 39.3 | 33.4 / 33.5 ms | 76 / 186 |
| Balanced menu | 60.0 | 16.7 ms | 0 / 133 |
| Balanced dashboard, two windows | 60.0 / 60.0 | 16.7 / 16.8 ms | 0 / 265 |
| First story during dialogue | 54.6 | 33.4 ms | 11 / 121 |
| First lab before wiring | 60.0 | 16.8 ms | 0 / 133 |

The original and new runs share browser, dimensions and renderer, but happened separately. Randomized stars, host contention, changed screen content and short samples preclude a precise speedup claim. A previous pass on the new dashboard recorded one long interval out of 265. The results support the change in approach. They do not guarantee 60 FPS in all scenes.

### Implemented changes and trade-offs

1. **Background.** The memoized SpaceBackground renders 141 stars on three planes for High Quality, 68 on two planes for Balanced and 24 on one plane for Performance. The resize listener coalesces repaint requests and cancels outstanding work in cleanup. No recurring canvas drawing loop remains. Depth groups trade independent velocities for fewer drawing commands. At this viewport each 1600 × 900 RGBA plane takes about 5.5 MiB before browser overhead. Larger displays cost more memory.
2. **Effects.** Balanced and Performance bypass live panel/header backdrop blurs and ship SVG filters. Performance also removes large panel shadows, the background grid and flowing wire dashes while retaining color-coded HIGH signals. High Quality keeps the expensive effects. Translucency, light pulses and character movement remain available. Saved quality changes applied immediately and restored the correct number of planes on reload in Chrome.
3. **Lifecycle.** Static mode now disables CSS animations instead of making infinite timelines extremely short. Chrome reported zero active animations on the static dashboard. Tab visibility pauses CSS motion. Dialogue, board and music timers skip work while hidden and clean up on unmount. Audio skips silent tones, limits hover bursts and uses scheduled oscillator stops. Hidden intervals can still wake periodically.
4. **React and storage.** Drag previews, pin selection, animated board examples and dialogue typing use local state. Game updates do not drive background redraws. Repeat screen/body selections avoid redundant updates where possible. Writes are coalesced over 90 ms. Only a pending write flushes on pagehide. The browser test caught and verified a fix for an idle page overwriting storage. A crash during the pending window can lose the last change.
5. **Assets.** Classroom graphics use local inline SVG and the music uses Web Audio. No new external image, JavaScript or audio dependencies. The Level 1 bundle is about 316 kB JS and 15.5 kB CSS before compression. Classroom code is included at startup. Google Fonts delivery was excluded from measurements.

### Remaining risks and follow-up

- The story is the slowest measured scene. Record a longer hardware trace of the animated SVG, typing and board before isolating more layers. No separate GPU utilization measurement or physical laptop profiling was available.
- The idle first lab is not a full-adder stress benchmark. Active dashed SVG wires, crossings, dragging and repeated verification can cost more. The editor limits each board to 16 gates and the curriculum to eight input vectors. Performance mode uses steady illuminated wires.
- Browser testing covered the ten-mission path, error and retry, XP replay protection, graphics presets, storage migration and a narrow viewport. It did not include a long heap soak, physical touch input, all browser engines or audible playback assessment. Test those before release.
- Keep the previous investigation below as a historical baseline. Its recommendations describe the pre-classroom revision.

---

## Historical investigation before Level 1 changes

Reviewed revision `afc4cfa` on 15 December 2026. This is a diagnostic report. No optimizations have been applied.

### Decision

**Start with the moving canvas and the blurred panels above it.** On the dashboard, holding the canvas pixels still while keeping the JavaScript loop and HUD animations running reduced the share of frame intervals over 25 ms from **41% to 5%**. Removing backdrop processing in a separate diagnostic also improved frame pacing. The results point to the cost of drawing and compositing the changing background. They give little reason to start with a React rewrite, asset compression or fewer stars.

This was a software-rendered reproduction. The relative cost on the player's hardware, especially the split between CPU rasterization and GPU compositing, remains unknown. The diagnostic variants were temporary browser-only controls, not proposed visual changes.

### Ranked findings

#### 1. High — full-window canvas changes on every animation frame

**Evidence.** `src/components/HUD/SpaceBackground.tsx:21–83` clears the viewport, constructs two stationary radial gradients with four color stops, fills the viewport twice, then draws 140 stars and a subset of streaks. `src/App.tsx` mounts it outside the screen branches, so it runs on every screen even without input. At 1440 × 900 the two fills cover 2.59 million pixel positions per frame, or about 156 million per second at 60 Hz, before clearing and compositing. This is requested area, not measured memory traffic. The backing store uses CSS pixels without a device-pixel-ratio multiplier.

**Impact.** In run B, suppressing clear and fill calls raised mean callback rate from 42.0 to 57.3 Hz. Star updates, gradient construction and scheduling continued. Skipping only the two large fills in run A gave no reliable improvement. The experiment isolates the combined cost of changing pixels and downstream rendering, not a specific canvas instruction. Motion also advances a fixed distance per callback, so dropped frames visibly slow the stars and high-refresh displays accelerate them.

**Proposed fix and trade-off.** Render stationary nebulae once behind the stars and refresh them on resize. Measure that change separately. If full-layer updates still dominate, test a pre-rendered, tiled starfield moved with compositor transforms at several depth speeds. Use elapsed time with a bounded delta after stalls. Preserve density, streaks and motion. Extra layers consume memory and too few speed groups can change the apparent depth. Compare recordings before accepting the change.

#### 2. High — backdrop blur over moving content

**Evidence.** Five dashboard panels use `src/styles/theme.css:155–193` with 6 px backdrop blur, polygon clipping, translucent gradients and inset/outer shadows. `src/components/HUD/TopCommandBar.tsx:37–38` adds 8 px blur and a shadow. Changing pixels behind these surfaces can require repeated sampling and filtering even while React is idle.

**Impact.** In run A, bypassing backdrop filters increased mean callback rate from 31.7 to 41.3 Hz and reduced both p95 intervals from about 50 to 33 ms. With canvas writes suppressed, bypassing blur added only about 2.7 Hz in run B. These effects overlap. Do not add the improvements together.

**Proposed fix and trade-off.** Profile the header and panels separately. Test a cached blurred background for stationary scenery under panels, with moving stars composited separately. Keep the frosted appearance and compare screenshots, scrolling and motion at panel edges. Caching increases layer memory and may change how moving stars diffuse. Prefer the current appearance if the target device shows no gain.

#### 3. Medium — Static mode leaves CSS animations active

**Evidence.** `src/styles/theme.css:453–476` changes duration to 0.001 ms while retaining infinite iterations. After reloading with animations disabled, Chrome reported five running dashboard animations at that duration, including radar rotations and a pulse. The canvas correctly stops scheduling frames. The tiny duration does not imply a million browser paints per second.

**Impact.** Confirmed unnecessary animation timelines in Static mode, with possible flicker or residual work. Pausing CSS animation alone did not improve ordinary animated dashboard performance in run A. Static-mode power cost was not measured.

**Proposed fix and trade-off.** Pause CSS animations only when the user selects Static. Specify consistent resting positions if needed. Keep the animated mode intact. Redraw the static canvas on resize because assigning width or height clears it. Pausing may freeze a pulse mid-cycle.

#### 4. Low to medium — avoidable interaction renders and synchronous saves

**Evidence.** `src/App.tsx:38–116` creates new objects even for repeated screen, destination or mission selection. Mission selection maps the array again. Each changed state reference triggers serialization and synchronous localStorage writes. The dashboard snapshot was 5,917 characters. `src/components/Settings/SettingsScreen.tsx:98–106` routes every volume change through App and also configures audio directly. The mounted screen and header can render again. Inactive screens are unmounted. Canvas animation does not call React state setters.

**Impact.** Likely small for individual clicks, potentially noticeable on slider drags or slow storage. Zero storage writes were recorded during all idle samples after startup. No evidence of a sustained React update loop. React commit counts and interaction latency were not measured.

**Proposed fix and trade-off.** Return the previous state on genuine no-ops. Preview volume locally and coalesce persistence, flushing the final value on release, keyboard completion and page exit. Keep important game saves immediate. Delayed persistence can lose the last adjustment. Profile before adding memoization or splitting state.

#### 5. Low confidence — hover paints, SVG filters and sound bursts

**Evidence.** `src/styles/theme.css:276–350` transitions all properties and changes glow shadows. Dashboard, Navigation, Mission Control and TopCommandBar also use broad transitions. `src/components/HUD/TechIcons.tsx:185–202,274` applies Gaussian blur to ship artwork. RadarScope and WireframeGlobe rotate SVG elements. MainMenu floats the ship. The dashboard had 125 SVG descendants. Most continuous CSS animation uses transform or opacity. Node count alone does not establish a bottleneck.

There are 17 hover sound call sites across the source. `src/audio/effects.ts` reuses one lazy AudioContext and schedules oscillator stops. Rapid pointer movement can overlap short tones. Volume zero still schedules work with a minimum gain of 0.001. `src/App.tsx:118–130` performs audio side effects inside a state updater that development StrictMode can invoke twice.

**Impact.** Plausible short spikes on pointer movement or first audio use. No measured contribution to idle lag. Hiding the grid and scanline overlay had little consistent effect.

**Proposed fix and trade-off.** Trace rapid hover before changing effects. Restrict transitions to intended properties, test opacity blending between prepainted glows, skip zero-volume tones and keep updater functions pure. Extra glow layers cost memory. Rate-limiting sound can reduce feedback. Retain the existing artwork and animations.

### Measurement record

Compared all 36 original tracked files with the checkout used for the existing Vite production build. They matched byte for byte. No packages were installed. Tests used isolated headless Chrome 145 on Linux, ANGLE SwiftShader software rendering, a visible dashboard tab at 1440 × 900 and DPR 1, default animated settings and blocked external HTTPS requests. Google Fonts therefore used fallback fonts. No real player saves were used.

Each run used two approximately 2.2-second windows per condition, with 350 ms settling time and reversed order on the second pass. A separate requestAnimationFrame observer counted callback intervals. Rates are callbacks per second, not verified display presentations. p95 is the 95th percentile interval per window. A 60 Hz budget is 16.7 ms. The 25 ms threshold flags conspicuous misses. Compare within runs because baseline performance varied.

| Run and temporary diagnostic | Hz, first / second | p95 ms, first / second | Intervals over 25 ms |
| --- | ---: | ---: | ---: |
| A · unchanged | 27.3 / 36.1 | 50.1 / 50.0 | 106 / 140 |
| A · bypass backdrop filters | 35.2 / 47.4 | 33.4 / 33.4 | 83 / 183 |
| A · skip large canvas fills only | 28.7 / 30.4 | 50.0 / 49.9 | 124 / 132 |
| A · hide canvas, continue drawing | 28.9 / 29.8 | 50.0 / 50.0 | 120 / 131 |
| A · pause CSS animations | 25.7 / 27.5 | 66.6 / 50.0 | 117 / 118 |
| B · unchanged | 44.7 / 39.3 | 33.4 / 33.5 | 76 / 186 |
| B · hide grid and scanlines | 44.1 / 43.0 | 49.9 / 33.4 | 64 / 193 |
| B · suppress canvas clear and fill calls | 59.1 / 55.5 | 16.8 / 33.3 | 12 / 253 |
| B · suppress canvas writes and bypass blur | 60.0 / 60.0 | 16.8 / 16.7 | 0 / 266 |

Chrome Performance counters in unchanged run B showed 2,003–2,059 ms of renderer task time per window, including just 15–18 ms of script and 25–27 ms of layout. With canvas writes suppressed, task time fell to 102–121 ms while script was 12–15 ms. Task duration is not GPU utilization. This supports investigating rendering work first. Short samples, randomized stars and host load limit precision. No benefit is guaranteed on a hardware-accelerated display.

### Other checks and exclusions

- **Loops and cleanup.** One application requestAnimationFrame scheduling site, one mounted SpaceBackground and one resize listener. The effect depends only on the animation flag, removes the listener and cancels the pending callback on cleanup. StrictMode setup and cleanup are not evidence of duplicate persistent loops. No periodic timers, active Phaser scene, simulation worker or background polling found. No explicit visibility handler. Browsers usually throttle hidden tabs. Hidden-tab behavior was not measured.
- **Memory.** Stars are allocated once per effect, then mutated in place. Gradient objects are short-lived. Resize resets the backing store twice per event, so coalescing resizes may help during window dragging. No obvious unbounded collection or leaked application listener was found. A long-session heap test is still needed to rule out retention.
- **Assets.** The build contains 295,208 bytes of JavaScript (85,574 bytes with local gzip) and 7,656 bytes of CSS. The starter PNG and SVG assets are not referenced by the active interface. Phaser is installed but unused. The three Google Fonts families in `index.html` can affect first paint and text layout. Network startup was not measured and does not explain the reproduced steady-state slowdown.

### Validation plan after approval

1. Record 30-second production traces on the affected device at its normal resolution and refresh rate. Capture menu, dashboard, navigation, slider drag, rapid hover and resize separately. Compare frame intervals, paint, raster, compositor work, main-thread tasks and GPU activity.
2. Test one visual-preserving change at a time against the same scene. Repeat at least three times. Compare p95 intervals, missed-frame share and input latency. Check appearance in motion, including scanlines, both glow settings and the radar.
3. Toggle animations and navigate repeatedly. Check pending callbacks, listener counts, retained heap and audio nodes after idle recovery. Verify one active starfield loop in animated mode and none in Static mode.
4. Prioritize changes that improve frame pacing on the affected device without altering the visual design. Do not treat a software-renderer diagnostic as a shipping performance target.

## Illustrated story and audio revision

Earlier measurements predate this revision. The introduction reuses the WebP scenery and portrait atlas with CSS motion. No movie, frame renderer or video decoder is required. The sound folder adds roughly 3.5 MiB to the build. The game requests one music source at a time and one narration clip per active opening scene. Track changes use a single audio element with bounded 360 ms fades. Hidden tabs pause playback and the existing animation pause rules remain active. Interaction effects use brief noise buffers on demand.

Retest rapid screen changes, backgrounding and audio decoding on an eighth-generation Intel laptop before drawing conclusions about frame time. No fresh hardware benchmark is available.


## Clock, workspace and lecture playback

The clock uses elapsed time and batches missed half periods into one React update. Each rising edge still advances the entire sequential circuit. There is no continuous grid rendering loop. Dragging the background updates a transform and background position directly. The DOM still contains all parts and connected SVG paths, so very large circuits can increase layout and simulation costs. The clock is educational and cannot guarantee real-time deadlines.

Headless Chrome checks covered a 46-part free circuit layout, negative coordinates, a wired counter, and the graded labs at 390 and 1440 CSS pixels. The recorded speech library has 76 local clips. Only the active narration is loaded. Tests check media playback and navigation cleanup. These results are functional checks, not a hardware frame-rate benchmark.
