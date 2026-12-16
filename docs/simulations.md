# Circuit simulations

[Project overview](project-overview.md) · [Repository](../README.md)

## Native Circuit Lab

Open **Digital → Open Free Lab** for independent practice, or **Start Mission → Start Challenge** for a graded lab. Both use the same React editor and TypeScript engine. All simulation runs in the game tab. No Java, external application, iframe, backend or new package is required.

- Click a round output on the right, move the pointer and click a highlighted square input on the left. Dragging directly between pins also works. Escape or right-click cancels. Keyboard users can focus and activate the pin buttons.
- Each destination pin accepts one driver. An occupied input rejects duplicate and conflicting wires. Select the wire or occupied input, then use Delete wire, Delete or Backspace. Reuse an output to branch a signal. The branch dot marks a shared signal. Crossings do not join.
- Click a palette item or drag it onto the grid. Drag a block body to move it. Connections follow pin IDs, independent of screen coordinates. Use × to delete a part and its attached wiring. Zoom, Fit and scroll for larger circuits.
- Simulation runs immediately. Pause holds the sampled switch bits and stops clock advancement. Switches can be staged while paused. Run applies them. Editing topology still changes connectivity. Reset signals clears switch bits and clock memory without removing wires. Restart Mission restores the lesson terminals. Free Lab has a separate Clear workspace button.
- Classroom terminals are fixed in identity and the palette follows the lesson. Free Lab accepts additional switches, LEDs and gates without a preset part count. Use Save workspace to retain the board and switches across visits. The clock starts from reset. Combinational designs with up to six switches show measured truth tables. Clocked designs show a shared edge count and live outputs instead.
- The engine treats disconnected signals as unknown (–). A missing pin, illegal combinational loop or unused classroom gate prevents a pass. An invalid circuit inhibits clock updates. The simulation is ideal single-bit logic with no analog voltages, high-impedance buses or propagation delays.

### Moving around the lab

Drag the empty Free Lab grid with a pointer or touch to pan in any direction. Zoom around the viewport center with + and −. Fit frames the parts and Reset view returns to the origin at 100%. The viewport draws the grid with a repeating CSS gradient. Components and SVG wires share the same world transform. Graded workspaces remain bounded and use the number of inputs, gate count and lowest part to size the board. On narrow displays the default scale stays at or above 72% for interaction. Use Fit for a smaller overview or scroll to reach the other terminals.

### Lecture audio

The active explanation plays automatically when permitted by the browser. Use Play narration, Pause narration, Replay explanation, Mute dialogue or the dialogue volume slider. In a graded lab, revealing a hint switches to its recording. The Listen to menu returns to earlier hints or lab instructions. Master volume and dialogue settings also apply to the opening. Student conversations in the labs remain text-based.

### Device reference

| Palette | Behavior |
| --- | --- |
| AND, OR, NOT, NAND, NOR, XOR, XNOR | Single-bit gates with one or two inputs |
| HA, FA | Half and full adder with separate sum and carry outputs |
| MUX, DEMUX | One-bit 2-to-1 selector and 1-to-2 distributor, selected by S |
| ENC, DEC | Four-input priority encoder with valid flag and two-to-four one-hot decoder |
| CMP | Single-bit less-than, equal and greater-than outputs |
| DFF, TFF, JK | Rising-edge D, toggle and JK flip-flops |
| REG, COUNT | Two-bit enabled parallel register and enabled modulo-four binary counter |

All sequential parts share one virtual clock. Select 0.25–32 Hz after adding a clocked part. Finish wiring to enable Start clock. Change the frequency while running to retain stored bits and the edge count. Pause clock holds the current phase while switches remain interactive. Step one cycle advances two half-periods with exactly one rising edge. Resume clock restarts continuous operation. Reset clock clears memory and returns the signal to LOW without clearing the switch inputs. The global Pause button separately freezes sampling until Run. Hidden tabs suspend automatic ticking. Every storage element samples the same pre-edge signals, then all new states become visible together. Feedback through storage is permitted. Pin 0 represents the least significant bit. Reset starts at zero. Adding switches or deleting parts reinitializes the clock state.

### Architecture and licensing decision

The [Logisim Evolution repository](https://github.com/logisim-evolution/logisim-evolution), its [GPL-3.0 license](https://github.com/logisim-evolution/logisim-evolution/blob/main/LICENSE.md) and [Java propagation architecture](https://github.com/logisim-evolution/logisim-evolution/blob/main/src/main/java/com/cburch/logisim/circuit/Propagator.java) were reviewed. Logisim supports a timed event queue. Space Explorer independently implements a cached dependency walk and discrete shared clock edges for small classroom circuits. No Logisim source, assets or binaries were copied, translated or linked. Reassess licensing before any future incorporation of third-party code.

The live display follows the switches. Run all tests checks every input combination regardless of the currently displayed row. Failures select the first failing vector, show measured and expected results and offer progressively more specific hints. Restart Mission clears only this circuit. The separate confirmed reset is in Settings.

## Subject models

[The experiment registry](../src/simulations/chapterLabs.ts) selects one Level 1 activity per chapter for each field subject. Each model defines its controls, demonstration, objective, readings and pass condition. The scene uses the same functions for demonstrations and submitted solutions. Only the saved challenge can award XP.

| Source | What the model computes |
| --- | --- |
| [Digital](../src/simulations/digital/logic.ts) | Combinational outputs and truth-table verification for the original lab specifications. Clock state is handled by the shared digital engine. |
| [Analog](../src/simulations/analog/level-01.ts) | Closed lamp paths, capacitor discharge under load and clipped transistor gain. |
| [Control](../src/simulations/control-systems/level-01.ts) | Tracking error for a first-order drive and six discrete attitude corrections. |
| [Network](../src/simulations/network-theory/level-01.ts) | Branch currents and voltage drops, equivalent sources and power transfer into a resistive load. |

These are teaching models for the displayed circuits. The older [field models](../src/simulations/legacy/fieldLabs.ts) supply validation rules for previous saved instruments. Keep these rules until those records have a tested migration.

## Free laboratories

Each subject has an explicit browser save slot. The electrical labs use named nets. Tap a terminal and then another to merge their nets. Detach one pin to split it off. Ground is node 0. Positive current enters the first listed pin. Select the component to probe. Run recalculates a finite experiment after edits and Pause holds the last result.

- **Analog** uses modified nodal analysis with voltage source currents, pivoting, a damped Newton iteration and a current residual check. DC approximates inductors by 1 µΩ. The transient starts with no stored energy and uses 400 backward Euler steps. Reduce the time window to resolve fast switching. Diode knees, bipolar saturation and square-law MOS currents are simplified. No breakdown outside the Zener model, temperature solver or reverse transistor operation is provided.
- **Network** shares the linear solver. Select a load resistor to examine source contributions and equivalent sources. Voltage and current division use the equivalent resistance. The mesh readout is a fundamental cycle basis determined by wiring order. KCL and KVL use signed branch readings. Equivalents describe the DC operating point.
- **Control** accepts descending coefficients or expanded polynomials in s. The combined transfer must be proper and order ≤ 10. Negative feedback uses CG/(1+CGH). State integration uses fourth-order Runge–Kutta with pole-based subdivision. A unit impulse jumps the final companion state. Direct feedthrough impulse area is reported separately. Roots are numerical and repeated roots can fail. No symbolic cancellation or nonlinear actuator limits are assumed. Check the simulation horizon before trusting peak or settling estimates.
- **Digital** tests all reset words and, in clocked design missions, all inputs at each reachable pair of student and reference states. The verifier rejects designs exceeding its 512-state budget. Free Lab also includes half and full subtractors.

## Mission boundaries

Levels 2–9 outside digital use interactive equation models with two adjustable values, independent predictions and output tolerances of 8%, 4% and 1.5% by chapter. They use predefined signal paths. Chapters 2 and 3 also require visual construction and a second operating point. See the [advanced laboratory report](advanced-labs.md) for model limits and verification. See [the curriculum](subjects-and-levels.md) for the individual models.
