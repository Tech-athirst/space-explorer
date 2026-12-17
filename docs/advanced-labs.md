# Advanced laboratory implementation report

## Student workflow

Open a subject and choose **Open Free Lab**. Drag a library item into the workspace or tap to place it. Select two ports to wire, tap a wire to detach, drag the background to pan and use Fit to reframe. Undo and redo cover the last 50 edits. The electrical symbols and terminal matrix edit the same named nets. Use the ground command on a selected pin. A repeated net label denotes a junction, while a crossing alone creates no connection.

The control lab opens on a feedback diagram. Switch to **Transfer function editor** for the original single-system analysis. Set the two summing signs in top-to-bottom order. Branch outputs by connecting each destination separately. Select blocks to inspect signals alongside all inputs and instruments. Logger exports CSV.

## Curriculum and assessment

The [curriculum](subjects-and-levels.md) and SVGs include the engineering extensions. Run `node scripts/curriculum.mjs` after changing the mission files under `src/subjects/missions/`.

- Digital adds 18 timed builds at the start of every level in Chapters 2 and 3. The original supporting logic follows the clocked build. Use the timing diagram to wire the circuit and submit. The verifier explores reachable pairs of register states with a 512-pair safety budget. Alternate equivalent circuits can pass. The ripple divider models settled falling-edge propagation. There is no analog timing, metastability or setup/hold simulation.
- The three field subjects have 99 visual exercises. The 27 Academy exercises are optional. The 54 later exercises require a second verified design after the instrument tuning. Construction starts with missing leads. Expedition removes more connections and adds interconnected paths. Fixed equipment and test signals define the challenge. Free Lab allows independent designs.
- Electrical certification compares final load voltage, RMS current, source demand and sampled transient voltages with a reference at rated and 85% drive. Control compares plant and effort traces over eight seconds at full and 60% command. The verifier measures the response automatically. Another 18 standalone repair challenges use the same checks. The original XP rules remain in place. Existing completions retain their credit.
- Verified field workspaces save locally per activity. Save workspace also writes to that slot, so saving a new draft replaces its earlier design. Load workspace restores the diagram. Original course progress and Free Lab saves remain separate. Flight qualification attempts restart on exit. New instructions are text alongside existing voiced lessons.

## Model limits

Electrical analysis uses modified nodal analysis and 400 backward Euler samples. Stop clears the visible trace and Step advances a computed sample. Probe tools read the selected branch without loading the circuit. The diode, LED, BJT and MOS models are approximate. Variable resistance has a 1 mΩ floor. Some advanced exercises isolate a subcircuit such as a feedback divider, timing arm or output stage. The visual bench does not simulate an entire integrated amplifier or oscillator IC.

The block worker integrates continuous canonical states with fourth-order Runge–Kutta over 1,600 intervals and solves simultaneous direct feedthrough equations. Delay rounds to a sample, impulse uses one pulse of equivalent area, derivatives are filtered and state space is scalar. Step statistics are window estimates. Poles, zeros and stability labels apply to individual blocks. Use the original editor for a known equivalent loop transfer. General graph pole extraction and Bode plots remain future work.

## Verification

Automated checks include analytic responses, invalid loops, connected net measurements, overlapping detection, counter wrap, priority abort and reference and rejection cases. The reference tests check consistency. They do not constitute independent engineering validation of every exercise.

Production Chrome tests used an isolated browser profile and software rendering. Pointer checks covered placement in both editors, terminal wiring, moving a wired part, rotation, undo/redo, property edits, saved boards and measured outputs. A 5 V supply produced 5 mA at 1 kΩ and 2.5 mA at 2 kΩ. The default feedback graph settled at 5/6. Browser runs submitted all 54 required field qualifications. Physical touchscreen, GPU and cross-browser testing remain outstanding.

Chrome also passed the ten original digital labs and all 18 added clocked builds through the editor. The production build and lint checks passed. The automated suite passed 307 tests.
