# Flight curriculum

Four subjects, twelve chapters and 135 interactive activities. Each chapter starts with an instrument or digital lab sequence. Chapter 1 adds optional visual exercises for field subjects. Chapters 2 and 3 require a second design qualification. Electrical pin lists use SI units and node 0 for chassis. Control inputs are listed top to bottom. The linked SVGs are signal paths and functional block diagrams. Digital port suffixes start at zero, with the first output written as the bare ID.

Simulation status describes the model used. Automated checks cover reference configurations and rejection cases. The index does not certify independent educational review of each lesson.

## Digital Electronics

### Chapter 1 · The Academy · Beginner to intermediate

#### 1 · Signals and logic gates

A loose jumper has been keeping Kai up at night. Start with a single switch and a light you can trust. The training lift has two keys. Kai and Mira must both be ready before it moves. The lab has two leak sensors. Either one has to be able to sound the alarm. Kai’s desk lamp needs battery backup. A sensor reports whether mains power is available. The battery rack needs two lights. One warns of a missing battery. The other shows that the whole rack is empty. Two receivers are copying a signal from orbit. Mira wants to catch any bit that comes through differently.

Join Kai and Mira for six bench exercises, from a switch to a mismatch detector.

[Live gate editor and exhaustive truth tables](diagrams/digital-electronics/chapter-01/level-01/signals-and-logic-gates.svg) · A → LED

**Assessment**  Make the LED follow switch A in both positions. (50 XP) Light GO only when A and B are HIGH. (75 XP) Turn ALERT on for A, B or both. Keep it dark only for 00. (75 XP) Light BACKUP when A is LOW and extinguish it when A is HIGH. (100 XP) Light INCOMP unless both bays are full. Light EMPTY only when both are empty. Use NAND and NOR parts. (125 XP) Light DIFF exactly when A and B differ. (125 XP)

#### 2 · Binary messages

Two crew call buttons report one caller even when both are held.

Translate crew messages between decimal and binary.

[Combinational editor](diagrams/digital-electronics/chapter-01/level-02/binary-messages.svg) · Switches · A, B

**Assessment**  Build within 5 blocks and match all words.

#### 3 · Truth table design

The bench alarm trips while the trainer is disabled.

Derive gate networks from required output rows.

[Combinational editor](diagrams/digital-electronics/chapter-01/level-03/truth-table-design.svg) · Switches · A, B, E

**Assessment**  Build within 6 blocks and match all words.

#### 4 · Logic minimization

An old relay bank uses three stages to reject an occupied channel.

Factor a redundant expression to reduce gate count.

[Combinational editor](diagrams/digital-electronics/chapter-01/level-04/logic-minimization.svg) · Switches · A, B

**Assessment**  Build within 2 blocks and match all words.

#### 5 · Data selectors

Our test probe reads the wrong sensor when the selector goes high.

Route sensor bits through multiplexers.

[Combinational editor](diagrams/digital-electronics/chapter-01/level-05/data-selectors.svg) · Switches · A, B, S

**Assessment**  Build within 5 blocks and match all words.

#### 6 · Address decoding

Writing address two wakes the wrong lamp.

Select one memory location from address bits.

[Combinational editor](diagrams/digital-electronics/chapter-01/level-06/address-decoding.svg) · Switches · A, B

**Assessment**  Build within 5 blocks and match all words.

#### 7 · State storage

The instruction lamp tracks every glitch between samples.

Capture a command in a flip-flop.

[Clocked logic editor](diagrams/digital-electronics/chapter-01/level-07/state-storage.svg) · Switches · D

**Assessment**  Build within 5 blocks and match all words and sampled transitions.

#### 8 · Register transfers

The training register overwrites both bits on idle cycles.

Move a word between clocked registers.

[Clocked logic editor](diagrams/digital-electronics/chapter-01/level-08/register-transfers.svg) · Switches · A, B, E

**Assessment**  Build within 5 blocks and match all words and sampled transitions.

#### 9 · Timing practical

The scope shows the old and new readings arriving together.

Compare the delays of two clocked samples.

[Clocked logic editor](diagrams/digital-electronics/chapter-01/level-09/timing-practical.svg) · Switches · D

**Assessment**  Build within 6 blocks and match all words and sampled transitions.

#### 10 · Cargo mismatch

Light CHECK when the two tag bits differ, but only while the scanner is enabled.

Light CHECK when the two tag bits differ, but only while the scanner is enabled.

[Combinational editor](diagrams/digital-electronics/chapter-01/level-10/cargo-mismatch.svg) · Switches · A, B, EN

**Assessment**  Build within 6 blocks and match all words.

#### 11 · Quiet channel

Accept either radio request only when the mute switch is off.

Accept either radio request only when the mute switch is off.

[Combinational editor](diagrams/digital-electronics/chapter-01/level-11/quiet-channel.svg) · Switches · A, B, MUTE

**Assessment**  Build within 7 blocks and match all words.

#### 12 · Power selector

Route the selected battery reading to the console and warn when both sources fail.

Route the selected battery reading to the console and warn when both sources fail.

[Combinational editor](diagrams/digital-electronics/chapter-01/level-12/power-selector.svg) · Switches · A, B, S

**Assessment**  Build within 6 blocks and match all words.

### Chapter 2 · Spaceship Construction · Intermediate

#### 1 · Flight computer

The flight tablet is running low on power. Make a simpler version of its display circuit. The flight computer needs to add two bits. One lamp can’t show every possible result. A second column on the navigation computer has to accept a carry from its neighbour.

Simplify the flight display and build half and full adders in three practicals.

[Live gate editor and exhaustive truth tables + Accumulator input](diagrams/digital-electronics/chapter-02/level-01/flight-computer.svg) · AB + A¬B = A → Y

**Assessment**  Simplify Y = (A · B) + (A · ¬B). Use at most one gate. Unneeded switches may stay unconnected. (150 XP) Add A and B. Drive SUM and CARRY separately. (175 XP) Add A, B and Cin. Produce SUM and Cout for all eight combinations. (225 XP) Sample the half-adder word only on enabled clocks. Hold both bits through stalls. Pass reachable-state verification.

#### 2 · Arithmetic unit

The flight computer reports carry even in subtraction mode.

Select addition or subtraction for the navigation bus.

[Combinational editor + Registered ALU](diagrams/digital-electronics/chapter-02/level-02/arithmetic-unit.svg) · Switches · A, B, S

**Assessment**  Build within 9 blocks and match all words. Build a one-bit ALU with mode S (0 add, 1 subtract). Commit the low bit and carry or borrow together on E. Pass reachable-state verification.

#### 3 · Parity transmitter

A flipped telemetry bit goes unnoticed during launch checks.

Protect outgoing telemetry with a check bit.

[Combinational editor + Serial receiver](diagrams/digital-electronics/chapter-02/level-03/parity-transmitter.svg) · Switches · A, B, C

**Assessment**  Build within 6 blocks and match all words. Shift one bit per enabled edge. Present both parallel bits and their live parity even when stalled. Pass reachable-state verification.

#### 4 · Sensor hub

Two instruments share a cable but idle data still reaches the recorder.

Share a single bus between instruments.

[Combinational editor + Serializer](diagrams/digital-electronics/chapter-02/level-04/sensor-hub.svg) · Switches · A, B, S, E

**Assessment**  Build within 6 blocks and match all words. Load A into TX and B into a second stage when L is high. Shift B into TX then zero-fill on subsequent low clocks. EMPTY means both stages are zero. Pass reachable-state verification.

#### 5 · Memory bank

A write changes both one-bit memory cells.

Connect register storage to the flight computer.

[Clocked logic editor + Dual-cell transfer](diagrams/digital-electronics/chapter-02/level-05/memory-bank.svg) · Switches · D, S, E

**Assessment**  Build within 9 blocks and match all words and sampled transitions. Write D only to the cell selected by S when W is asserted. Read the selected cell live and indicate equal contents. Pass reachable-state verification.

#### 6 · Clock distribution

A slow diagnostic port receives a pulse on every enabled cycle.

Coordinate timing across the command deck.

[Clocked logic editor + Ripple divider](diagrams/digital-electronics/chapter-02/level-06/clock-distribution.svg) · Switches · E

**Assessment**  Build within 5 blocks and match all words and sampled transitions. Drive a two-stage falling-edge ripple divider. Decode the last enabled count before wrap. The editor observes settled values after the internal cascade. Pass reachable-state verification.

#### 7 · Launch counter

The launch timer wraps without reporting its terminal count.

Design a synchronous count-up timer.

[Clocked logic editor + Synchronous decoder](diagrams/digital-electronics/chapter-02/level-07/launch-counter.svg) · Switches · E

**Assessment**  Build within 6 blocks and match all words and sampled transitions. Use synchronous storage to divide enabled ticks by four. In mode zero flag count three, in mode one flag either odd-parity count. Mask END while stalled. Pass reachable-state verification.

#### 8 · Sequencer

The hatch sequence forgets a start request after one pulse.

Order the launch checks with a state machine.

[Clocked logic editor + Ring sequencer](diagrams/digital-electronics/chapter-02/level-08/sequencer.svg) · Switches · GO, STOP

**Assessment**  Build within 8 blocks and match all words and sampled transitions. Inject one token with SEED on the first enabled edge, then rotate it A to B to C to A. Any later seed ORs into the return line. Freeze when disabled. Pass reachable-state verification.

#### 9 · Integration test

A corrupted bus word drives the panel during integration tests.

Trace a corrupted word through the assembled ship.

[Combinational editor + Johnson generator](diagrams/digital-electronics/chapter-02/level-09/integration-test.svg) · Switches · A, B, P

**Assessment**  Build within 8 blocks and match all words. Invert the last stage of a three-stage shift register on return. Gate all transfers with E. Decode the all-zero state to mark the six-step frame. Pass reachable-state verification.

#### 10 · Sample and hold

Capture the selected antenna signal on a clock edge only if WRITE is high.

Capture the selected antenna signal on a clock edge only if WRITE is high.

[Clocked logic editor](diagrams/digital-electronics/chapter-02/level-10/sample-and-hold.svg) · Switches · A, B, S, WRITE

**Assessment**  Build within 7 blocks and match all words and sampled transitions.

#### 11 · Event prescaler

Toggle a bit on accepted events and indicate when the next event will wrap it.

Toggle a bit on accepted events and indicate when the next event will wrap it.

[Clocked logic editor](diagrams/digital-electronics/chapter-02/level-11/event-prescaler.svg) · Switches · EVENT, EN

**Assessment**  Build within 7 blocks and match all words and sampled transitions.

#### 12 · Serial mirror

Capture two successive bits and report when the two stored samples differ.

Capture two successive bits and report when the two stored samples differ.

[Clocked logic editor](diagrams/digital-electronics/chapter-02/level-12/serial-mirror.svg) · Switches · D

**Assessment**  Build within 7 blocks and match all words and sampled transitions.

### Chapter 3 · Space Expedition · Intermediate to advanced

#### 1 · Orbital docking

Final assessment. Two alignment sensors and a key control the docking console. A wrong permission could damage the shuttle.

Check the alignment sensors and the pilot’s key before authorizing docking.

[Live gate editor and exhaustive truth tables + Docking supervisor](diagrams/digital-electronics/chapter-03/level-01/orbital-docking.svg) · A·B·E → CLEAR   /   A⊕B → FAULT

**Assessment**  Light CLEAR only if E, A and B are HIGH. Light FAULT whenever A and B differ, regardless of E. (300 XP) The docking key now needs two consecutive aligned samples. READY remembers one valid sample. DOCK remembers two, with immediate abort X overriding the stored decision. ALARM warns of disagreement or abort. Pass reachable-state verification.

#### 2 · Telemetry fault

A radiation burst corrupts the downlink. The pilot misses a brief parity warning before the recorder can sample it.

Find parity errors in a damaged transmission.

[Clocked logic editor + Parity quarantine](diagrams/digital-electronics/chapter-03/level-02/telemetry-fault.svg) · Switches · A, B, C, P

**Assessment**  Build within 8 blocks and match all words and sampled transitions. Report live parity mismatch. Latch any mismatch until reset R. Two consecutive bad words must force LOCK even while reset is held. Pass reachable-state verification.

#### 3 · Clock recovery

A beacon crosses into the ship clock domain. The receiver treats a sustained high level as repeated arrivals.

Synchronize an incoming stream with the ship clock.

[Clocked logic editor + Asynchronous beacon](diagrams/digital-electronics/chapter-03/level-03/clock-recovery.svg) · Switches · D

**Assessment**  Build within 9 blocks and match all words and sampled transitions. Sample through two registers. Accept only synchronized rising edges while enabled. Toggle a history bit on each accepted edge. Model logic timing, excluding analog metastability. Pass reachable-state verification.

#### 4 · Memory rescue

A damaged memory bank returns stale coordinates. The spare bank must take over only on enabled reads.

Switch to spare storage on a read fault.

[Combinational editor + Memory scrubber](diagrams/digital-electronics/chapter-03/level-04/memory-rescue.svg) · Switches · A, B, F, E

**Assessment**  Build within 7 blocks and match all words. F selects the spare bank. Route writes only to that bank when selected. Gate reads with E. DIRTY must report disagreement sampled before the latest write. Pass reachable-state verification.

#### 5 · Bus contention

Two payload controllers request the bus together during a camera sweep. Mixed data would corrupt the image.

Isolate conflicting instrument drivers.

[Combinational editor + Round-robin arbiter](diagrams/digital-electronics/chapter-03/level-05/bus-contention.svg) · Switches · A, B, X, Y

**Assessment**  Build within 10 blocks and match all words. When requests collide, grant A first and alternate on every contested clock. Preserve priority across idle cycles. WAIT reports a collision one cycle later. Pass reachable-state verification.

#### 6 · Range arithmetic

The signed altitude estimate wraps during descent. A carry alone gives false warnings for negative numbers.

Detect overflow in the ranging computer.

[Combinational editor + Navigation pipeline](diagrams/digital-electronics/chapter-03/level-06/range-arithmetic.svg) · Switches · A, B, C

**Assessment**  Build within 6 blocks and match all words. Select addition or subtraction with S. Accept a transaction only on E. After the second rising edge deliver the low bit and carry or borrow. Bubbles clear VALID but retain the last output. Pass reachable-state verification.

#### 7 · Beacon code

The rescue radio mistakes a single high sample for the station signature. Noise has already triggered two false calls.

Recognize the station’s binary signature.

[Clocked logic editor + Overlapping rescue code](diagrams/digital-electronics/chapter-03/level-07/beacon-code.svg) · Switches · D

**Assessment**  Build within 9 blocks and match all words and sampled transitions. Build a Mealy detector for 101. In 10101 assert HIT twice. Register a sticky SEEN flag. R masks HIT immediately and clears history and SEEN at the edge. Pass reachable-state verification.

#### 8 · Return sequence

The return sequencer can fire in the same cycle as arming. The crew also needs an immediate abort during the burn.

Repair the state transitions for re-entry.

[Clocked logic editor + Moore flight controller](diagrams/digital-electronics/chapter-03/level-08/return-sequence.svg) · Switches · ARM, OK, ABORT

**Assessment**  Build within 9 blocks and match all words and sampled transitions. Encode idle, armed and running with two state bits. GO latches ARM. OK starts RUN from ARM, clearing ARM on the following edge. Abort X masks RUN immediately and returns to idle at the next edge. SAFE decodes idle. Pass reachable-state verification.

#### 9 · Landing clearance

Dust obscures one landing sensor. A single bad contact must neither authorize touchdown nor prevent a valid two-sensor vote.

Vote across redundant landing sensors.

[Combinational editor + Landing interlock](diagrams/digital-electronics/chapter-03/level-09/landing-clearance.svg) · Switches · A, B, C

**Assessment**  Build within 12 blocks and match all words. Require a live majority plus the preceding majority for LAND. An abort cancels both trust and permission. Extend a disagreement warning by one cycle so the recorder catches it. Pass reachable-state verification.

#### 10 · Interlock memory

Remember a fault until reset. Inhibit the actuator on both live and stored faults.

Remember a fault until reset. Inhibit the actuator on both live and stored faults.

[Clocked logic editor](diagrams/digital-electronics/chapter-03/level-10/interlock-memory.svg) · Switches · FAULT, RESET, GO

**Assessment**  Build within 10 blocks and match all words and sampled transitions.

#### 11 · Two-key launch

Arm on a key sample. Fire only with a later confirmation and no live abort. Abort clears the stored key.

Arm on a key sample. Fire only with a later confirmation and no live abort. Abort clears the stored key.

[Clocked logic editor](diagrams/digital-electronics/chapter-03/level-11/two-key-launch.svg) · Switches · KEY, OK, X

**Assessment**  Build within 10 blocks and match all words and sampled transitions.

#### 12 · Packet watchdog

Remember whether a parity mismatch occurred on both the current and preceding sample. Suppress the data during either mismatch.

Remember whether a parity mismatch occurred on both the current and preceding sample. Suppress the data during either mismatch.

[Clocked logic editor](diagrams/digital-electronics/chapter-03/level-12/packet-watchdog.svg) · Switches · A, B, P

**Assessment**  Build within 10 blocks and match all words and sampled transitions.

## Analog Electronics

### Chapter 1 · The Academy · Beginner to intermediate

#### 1 · The First Circuit

Nia brings a dark indicator from the training ship to the academy bench. The lamp and battery are good, but all four leads are missing.

Wire a DC lamp and explore voltage, current, resistance and Ohm’s law.

[Interactive chapter instrument](diagrams/analog-electronics/chapter-01/level-01/the-first-circuit.svg) · Battery → switch → resistor → 100 Ω lamp → 0 V

**Assessment**  Build a single loop with all four parts. Close the switch and draw 15 mA at 6 V. Optional circuit. Check the lamp branch with a current-limiting resistor. Verify load and source readings at full and 85% drive.

#### 2 · Inside a semiconductor

The training probe changes capacitance when I reverse its junction.

Explore charge carriers and a junction’s depletion region.

[Interactive two-parameter model](diagrams/analog-electronics/chapter-01/level-02/inside-a-semiconductor.svg) · Reverse V = 1.05 · C₀ pF = 50

**Assessment**  Tune Width ratio to 2 and C pF to 20 within 8%. Optional circuit. Measure the reverse-biased junction using its parallel small-signal capacitance. Verify load and source readings at full and 85% drive.

#### 3 · Diode curves

The test diode heats up before the indicator reaches full brightness.

Measure forward conduction and diode heating.

[Interactive two-parameter model](diagrams/analog-electronics/chapter-01/level-03/diode-curves.svg) · Vf V = 1.05 · R Ω = 322.5

**Assessment**  Tune I mA to 10 and Diode mW to 7 within 8%. Optional circuit. Find the LED operating current from the load line. Verify load and source readings at full and 85% drive.

#### 4 · Rectification

Our charger wastes every other half cycle.

Turn alternating voltage into pulses with a bridge.

[Interactive two-parameter model](diagrams/analog-electronics/chapter-01/level-04/rectification.svg) · AC peak V = 5 · Line Hz = 37.5

**Assessment**  Tune Peak V to 8.6 and Pulse Hz to 100 within 8%. Optional circuit. Wire a full bridge with a floating AC secondary. Trace both half cycles. Verify load and source readings at full and 85% drive.

#### 5 · Voltage references

The calibration rail drops when I plug in the meter.

Use a Zener diode to hold a reference voltage.

[Interactive two-parameter model](diagrams/analog-electronics/chapter-01/level-05/voltage-references.svg) · R Ω = 525 · Load mA = 15

**Assessment**  Tune Zener mA to 8 and Resistor mW to 140 within 8%. Optional circuit. Keep a reverse-biased Zener above its knee even when supply falls. Verify load and source readings at full and 85% drive.

#### 6 · Transistor bias

The microphone transistor sits against a supply rail.

Find the active region of a bipolar transistor.

[Interactive two-parameter model](diagrams/analog-electronics/chapter-01/level-06/transistor-bias.svg) · β = 60 · Ib µA = 37.5

**Assessment**  Tune Collector mA to 6 and Vc V to 6 within 8%. Optional circuit. Set the collector load and check the active region. Verify load and source readings at full and 85% drive.

#### 7 · Small-signal gain

A whisper barely moves the trace on the scope.

Compare a weak waveform with its amplified output.

[Interactive two-parameter model](diagrams/analog-electronics/chapter-01/level-07/small-signal-gain.svg) · Ic µA = 780 · Rc kΩ = 1.5

**Assessment**  Tune gm mS to 20 and Gain magnitude to 40 within 8%. Optional circuit. Inject a small sine through a base resistor and measure collector swing. Verify load and source readings at full and 85% drive.

#### 8 · Operational amplifiers

The inspection camera needs a larger positive output without inverting the image signal.

Set closed-loop gain with a resistor pair.

[Interactive two-parameter model](diagrams/analog-electronics/chapter-01/level-08/operational-amplifiers.svg) · Rf kΩ = 20 · Rg kΩ = 12.5

**Assessment**  Tune Output V to 1 and Divider µA to 20 within 8%. Optional circuit. Check the noninverting amplifier feedback divider at a fixed output. Verify load and source readings at full and 85% drive.

#### 9 · Oscillators and filters

The tone generator runs above the passband of our filter.

Generate a tone and shape its spectrum.

[Interactive two-parameter model](diagrams/analog-electronics/chapter-01/level-09/oscillators-and-filters.svg) · R kΩ = 24 · C nF = 7.5

**Assessment**  Tune Tone Hz to 994.72 and Transmission to 0.70898 within 8%. Optional circuit. Tune the frequency-selective series and shunt arms of a Wien bridge. Verify load and source readings at full and 85% drive.

#### 10 · Bench indicator

Independent construction exercise

Protect a status LED and measure its voltage under reduced drive.

[Circuit editor](diagrams/analog-electronics/chapter-01/level-10/bench-indicator.svg) · Bench indicator

**Assessment**  Build and verify the design. Required circuit. Protect a status LED and measure its voltage under reduced drive. Verify load and source readings at full and 85% drive.

#### 11 · Sensor startup

Independent construction exercise

Measure the charging voltage of a loaded sensor capacitor.

[Circuit editor](diagrams/analog-electronics/chapter-01/level-11/sensor-startup.svg) · Sensor startup

**Assessment**  Build and verify the design. Required circuit. Measure the charging voltage of a loaded sensor capacitor. Verify load and source readings at full and 85% drive.

#### 12 · Transistor switch

Independent construction exercise

Check sink current and collector headroom on a relay driver.

[Circuit editor](diagrams/analog-electronics/chapter-01/level-12/transistor-switch.svg) · Transistor switch

**Assessment**  Build and verify the design. Required circuit. Check sink current and collector headroom on a relay driver. Verify load and source readings at full and 85% drive.

### Chapter 2 · Spaceship Construction · Intermediate

#### 1 · Power and Signal Systems

In the hangar, Sol connects the ship’s radio to the test supply. The receiver resets at every dip in voltage.

Repair a rectifier, smoothing capacitor and regulator for the instrument bus.

[Interactive chapter instrument](diagrams/analog-electronics/chapter-02/level-01/power-and-signal-systems.svg) · 10 V peak AC → rectifier → capacitor → regulator → radio

**Assessment**  Install a full bridge and regulator. Keep the regulator input at or above 7 V and the radio at 5 V throughout both cycles. Required circuit. Repair the rectifier and reservoir before the regulator. Limit ripple during the second cycle. Verify load and source readings at full and 85% drive.

#### 2 · Battery monitor

Connecting the flight computer pulls the battery monitor below its expected voltage.

Scale pack voltage with a loaded divider.

[Interactive two-parameter model](diagrams/analog-electronics/chapter-02/level-02/battery-monitor.svg) · Top kΩ = 17.5 · Bottom kΩ = 7.5

**Assessment**  Tune Sense V to 3.84 and Drain mA to 0.576 within 4%. Required circuit. Restore the loaded battery monitor. Include the input resistance of the meter. Verify load and source readings at full and 85% drive.

#### 3 · Reference rail

The propulsion reference wanders when the regulator warms.

Set the bias for a voltage reference.

[Interactive two-parameter model](diagrams/analog-electronics/chapter-02/level-03/reference-rail.svg) · R₁ Ω = 375 · R₂ Ω = 937.5

**Assessment**  Tune Vout V to 5 and Bias mA to 5 within 4%. Required circuit. Reconstruct the regulator sense network and verify the reference tap under line variation. Verify load and source readings at full and 85% drive.

#### 4 · Sensor bias

The temperature probe drifts as the transistor warms.

Establish a transistor operating point.

[Interactive two-parameter model](diagrams/analog-electronics/chapter-02/level-04/sensor-bias.svg) · Vb V = 1.85 · Re kΩ = 1.125

**Assessment**  Tune Ve V to 3 and Ie mA to 2 within 4%. Required circuit. Restore the follower bias. Retain emitter degeneration when the supply changes. Verify load and source readings at full and 85% drive.

#### 5 · Instrument amplifier

The pressure bridge produces a tiny differential reading on top of a large common voltage.

Set an op-amp gain for the pressure sensor.

[Interactive two-parameter model](diagrams/analog-electronics/chapter-02/level-05/instrument-amplifier.svg) · Rg kΩ = 1.5 · Vref V = 0.9

**Assessment**  Tune Gain to 51 and Output V to 1.71 within 4%. Required circuit. Balance the two input paths of the pressure bridge and verify the differential pickup. Verify load and source readings at full and 85% drive.

#### 6 · Noise suppression

The pump injects a ten kilohertz whine into the science sensor.

Reject switching ripple with a passive filter.

[Interactive two-parameter model](diagrams/analog-electronics/chapter-02/level-06/noise-suppression.svg) · R kΩ = 5 · C nF = 12.5

**Assessment**  Tune Delay µs to 100 and Ripple ratio to 0.15718 within 4%. Required circuit. Stop switching ripple reaching the ADC. Account for input loading. Verify load and source readings at full and 85% drive.

#### 7 · Pilot oscillator

The pilot oscillator skips pulses on the bench.

Build a stable reference tone.

[Interactive two-parameter model](diagrams/analog-electronics/chapter-02/level-07/pilot-oscillator.svg) · A kΩ = 6 · B kΩ = 7.5

**Assessment**  Tune Hz to 6000 and Duty % to 58.333 within 4%. Required circuit. Exercise the timing capacitor under alternating charge and discharge commands. Verify load and source readings at full and 85% drive.

#### 8 · Receiver stages

The detector loads our preamplifier and cuts the received amplitude.

Match an amplifier to a detector.

[Interactive two-parameter model](diagrams/analog-electronics/chapter-02/level-08/receiver-stages.svg) · Gain = 15 · Rs kΩ = 1.5

**Assessment**  Tune Detector mV to 500 and Open mV to 600 within 4%. Required circuit. Match the detector to the preamp through a coupling capacitor. Verify load and source readings at full and 85% drive.

#### 9 · Power acceptance

The regulator overheats under the cabin test load.

Check regulator heating under load.

[Interactive two-parameter model](diagrams/analog-electronics/chapter-02/level-09/power-acceptance.svg) · Load A = 0.75 · θ °C/W = 15

**Assessment**  Tune Heat W to 3.5 and Junction °C to 67 within 4%. Required circuit. Validate the pass transistor and load before accepting the cabin supply. Observe headroom and heat. Verify load and source readings at full and 85% drive.

#### 10 · Bias divider

Independent construction exercise

Reconstruct a loaded base divider for the hangar microphone.

[Circuit editor](diagrams/analog-electronics/chapter-02/level-10/bias-divider.svg) · Bias divider

**Assessment**  Build and verify the design. Required circuit. Reconstruct a loaded base divider for the hangar microphone. Verify load and source readings at full and 85% drive.

#### 11 · Hum filter

Independent construction exercise

Recover the loaded RC input filter feeding the amplifier.

[Circuit editor](diagrams/analog-electronics/chapter-02/level-11/hum-filter.svg) · Hum filter

**Assessment**  Build and verify the design. Required circuit. Recover the loaded RC input filter feeding the amplifier. Verify load and source readings at full and 85% drive.

#### 12 · Reference buffer

Independent construction exercise

Connect the follower and verify the current delivered to its load.

[Circuit editor](diagrams/analog-electronics/chapter-02/level-12/reference-buffer.svg) · Reference buffer

**Assessment**  Build and verify the design. Required circuit. Connect the follower and verify the current delivered to its load. Verify load and source readings at full and 85% drive.

### Chapter 3 · Space Expedition · Intermediate to advanced

#### 1 · Signal Recovery

After launch, the crew hears a broken beacon. Nia finds the receiver’s base lead disconnected and its bias set too high.

Recover a faint beacon by biasing a transistor amplifier.

[Interactive chapter instrument](diagrams/analog-electronics/chapter-03/level-01/signal-recovery.svg) · Beacon → base → NPN transistor → collector → receiver

**Assessment**  Connect the beacon. Set the collector to 5 V at rest and recover a 2 V peak-to-peak signal without clipping. Required circuit. Diagnose gain loss under supply sag. Keep the collector away from both rails and check the loaded AC output. Verify load and source readings at full and 85% drive.

#### 2 · Antenna matching

Ice detunes the antenna. The crew needs a narrow resonance at the relay frequency before the next contact window.

Transfer a weak signal into the receiver.

[Interactive two-parameter model](diagrams/analog-electronics/chapter-03/level-02/antenna-matching.svg) · L µH = 5 · C pF = 75

**Assessment**  Tune Resonance kHz to 5032.9 and Width kHz to 159.15 within 1.5%. Required circuit. Recover antenna resonance. Keep cable losses in series with the coil and verify the loaded receiver response. Verify load and source readings at full and 85% drive.

#### 3 · Interference hunt

The cooling pump masks the distress tone. A broad filter would also erase the medical channel on the adjacent band.

Reject a narrow unwanted tone.

[Interactive two-parameter model](diagrams/analog-electronics/chapter-03/level-03/interference-hunt.svg) · R kΩ = 12 · Q = 15

**Assessment**  Tune Notch Hz to 1989.4 and Width Hz to 99.472 within 1.5%. Required circuit. Reject the pump tone with a series LC trap to chassis. Preserve a finite loss path and measure the residual. Verify load and source readings at full and 85% drive.

#### 4 · Thermal drift

Sunlight heats the receiver by forty degrees. The collector now clips the peaks of the navigation signal.

Compensate for changing transistor bias.

[Interactive two-parameter model](diagrams/analog-electronics/chapter-03/level-04/thermal-drift.svg) · Vb V = 1.31 · Re kΩ = 1.25

**Assessment**  Tune Hot mA to 2 and Shift µA to 80 within 1.5%. Required circuit. Recover hot bias using emitter degeneration. Check the 0.62 V knee and the collector resistor at two rail voltages. Verify load and source readings at full and 85% drive.

#### 5 · Beacon tracker

Doppler shift moves the beacon away from the tracking oscillator. The tracking voltage must stay inside the converter range.

Retune a drifting frequency reference.

[Interactive two-parameter model](diagrams/analog-electronics/chapter-03/level-05/beacon-tracker.svg) · Slope Hz/V = 150 · Control V = 1.5

**Assessment**  Tune Tone Hz to 1000 and Reserve Hz to 130 within 1.5%. Required circuit. Filter control ripple before the tuning input without losing the DC tracking voltage. Verify load and source readings at full and 85% drive.

#### 6 · Sensor isolation

The probe cable breaks its shield. The spare buffer has finite input resistance and its bias current corrupts weak samples.

Buffer a high-impedance science probe.

[Interactive two-parameter model](diagrams/analog-electronics/chapter-03/level-06/sensor-isolation.svg) · Input MΩ = 9.5 · Bias nA = 3.75

**Assessment**  Tune Signal V to 0.95 and Offset mV to 4.75 within 1.5%. Required circuit. Guard the science probe. Restore the high impedance MOS stage and measure the loaded output under two sensor drives. Verify load and source readings at full and 85% drive.

#### 7 · Emergency supply

The relay opens during battery changeover. The oscillator needs stored energy to hold its rail while the backup contact closes.

Estimate the hold-up time during a power interruption.

[Interactive two-parameter model](diagrams/analog-electronics/chapter-03/level-07/emergency-supply.svg) · C µF = 705 · Load mA = 25

**Assessment**  Tune Hold ms to 23.5 and Usable mJ to 2.115 within 1.5%. Required circuit. Bridge a supply interruption. Isolate the source with a diode, then check reservoir discharge and load current. Verify load and source readings at full and 85% drive.

#### 8 · Audio recovery

The rescue transmission sounds broken. Our envelope detector must suppress carrier ripple without losing speech between peaks.

Extract speech from a modulated carrier.

[Interactive two-parameter model](diagrams/analog-electronics/chapter-03/level-08/audio-recovery.svg) · R kΩ = 5 · C nF = 7.5

**Assessment**  Tune After 10 µs to 0.90484 and After 200 µs to 0.13534 within 1.5%. Required circuit. Reconstruct the envelope detector and a second smoothing pole. Check recovery over several cycles. Verify load and source readings at full and 85% drive.

#### 9 · Home signal

The last relay is below the horizon. Two surviving receiver stages must share gain without overloading the first stage.

Rebuild the complete link to the academy.

[Interactive two-parameter model](diagrams/analog-electronics/chapter-03/level-09/home-signal.svg) · Preamp A = 37.5 · Driver B = 7.5

**Assessment**  Tune Intermediate mV to 100 and Final mV to 1000 within 1.5%. Required circuit. Restore both transistor stages of the relay. Check collector loading and the effect of supply sag on the final receiver. Verify load and source readings at full and 85% drive.

#### 10 · Rail collapse

Independent construction exercise

Test a loaded reference against reduced solar voltage and ripple.

[Circuit editor](diagrams/analog-electronics/chapter-03/level-10/rail-collapse.svg) · Rail collapse

**Assessment**  Build and verify the design. Required circuit. Test a loaded reference against reduced solar voltage and ripple. Verify load and source readings at full and 85% drive.

#### 11 · Line coupling

Independent construction exercise

Restore DC isolation and the AC passband of a two-section link.

[Circuit editor](diagrams/analog-electronics/chapter-03/level-11/line-coupling.svg) · Line coupling

**Assessment**  Build and verify the design. Required circuit. Restore DC isolation and the AC passband of a two-section link. Verify load and source readings at full and 85% drive.

#### 12 · Emergency audio

Independent construction exercise

Recover a degenerated amplifier stage and its AC output path.

[Circuit editor](diagrams/analog-electronics/chapter-03/level-12/emergency-audio.svg) · Emergency audio

**Assessment**  Build and verify the design. Required circuit. Recover a degenerated amplifier stage and its AC output path. Verify load and source readings at full and 85% drive.

## Control Systems

### Chapter 1 · The Academy · Beginner to intermediate

#### 1 · The Autonomous Robot

Tess sends Pip to a paint mark in the academy. The new wheels carry the robot too far because the motor never checks the distance.

Give Pip a position command and compare open and closed loops.

[Interactive chapter instrument](diagrams/control-systems/chapter-01/level-01/the-autonomous-robot.svg) · Reference → error → controller → wheels → position

**Assessment**  Set the reference to 2 m. Use feedback to stop within 0.12 m of the mark after two seconds. Optional diagram. Drive Pip to the mark using position feedback. Compare output and effort at full and 60% command.

#### 2 · Measuring motion

Pip reports a metre of travel before leaving its cradle.

Relate sensor readings to actual rover position.

[Interactive two-parameter model](diagrams/control-systems/chapter-01/level-02/measuring-motion.svg) · k V/m = 0.5 · b V = 0.25

**Assessment**  Tune Rest V to 0.2 and End V to 2.2 within 8%. Optional diagram. Reconstruct the encoder scale. Compare the reference and sensor channels. Compare output and effort at full and 60% command.

#### 3 · System models

The wheel drive slows down when I fit the camera.

Build a mathematical model of the wheel drive.

[Interactive two-parameter model](diagrams/control-systems/chapter-01/level-03/system-models.svg) · Mass kg = 4.5 · Drag Ns/m = 1.5

**Assessment**  Tune Lag s to 1.5 and Speed m/s to 3 within 8%. Optional diagram. Recover wheel velocity from applied force and viscous drag. Compare output and effort at full and 60% command.

#### 4 · Transfer functions

Can we predict the steering response without moving Pip?

Connect input and output in the Laplace domain.

[Interactive two-parameter model](diagrams/control-systems/chapter-01/level-04/transfer-functions.svg) · K = 2 · a = 1.5

**Assessment**  Tune DC gain to 2 and G(1) to 1.3333 within 8%. Optional diagram. Follow a steering step and verify its DC ratio. Compare output and effort at full and 60% command.

#### 5 · Block reduction

My two cascaded amplifiers keep fighting the feedback sensor.

Simplify cascaded blocks and feedback paths.

[Interactive two-parameter model](diagrams/control-systems/chapter-01/level-05/block-reduction.svg) · K = 4.5 · H = 0.625

**Assessment**  Tune Forward to 6 and Closed to 1.5 within 8%. Optional diagram. Reduce the cascade to one closed loop. Preserve the sensor factor. Compare output and effort at full and 60% command.

#### 6 · First-order response

The camera trigger opens before the servo settles.

Measure a time constant after a command step.

[Interactive two-parameter model](diagrams/control-systems/chapter-01/level-06/first-order-response.svg) · A ° = 15 · τ s = 0.375

**Assessment**  Tune At 1 s ° to 25.94 and 90% time s to 1.1513 within 8%. Optional diagram. Check the camera shutter lag at two step sizes. Compare output and effort at full and 60% command.

#### 7 · Second-order response

Pip swings past the line on every turn.

Relate damping to oscillation and overshoot.

[Interactive two-parameter model](diagrams/control-systems/chapter-01/level-07/second-order-response.svg) · ζ = 0.45 · ω rad/s = 3.75

**Assessment**  Tune Peak excess % to 37.233 and Peak time s to 0.65866 within 8%. Optional diagram. Observe the first overshoot of the mount. Compare output and effort at full and 60% command.

#### 8 · Tracking accuracy

The rover follows a moving lamp with a constant gap.

Compare steady errors for different commands.

[Interactive two-parameter model](diagrams/control-systems/chapter-01/level-08/tracking-accuracy.svg) · K = 2.5 · Speed m/s = 2.5

**Assessment**  Tune Gap m to 0.4 and Lag s to 0.2 within 8%. Optional diagram. Measure ramp error through a unity feedback integrator. Compare output and effort at full and 60% command.

#### 9 · Time-domain practical

We need to certify the drive before loading it aboard.

Predict rise time and final speed on the rover.

[Interactive two-parameter model](diagrams/control-systems/chapter-01/level-09/time-domain-practical.svg) · K = 4.5 · Step A = 6

**Assessment**  Tune Rise s to 0.54931 and Final speed to 6 within 8%. Optional diagram. Recover feedback speed without changing the motor pole. Compare output and effort at full and 60% command.

#### 10 · Optical tracker

Independent construction exercise

Close a proportional tracking loop and check its final response.

[Block diagram](diagrams/control-systems/chapter-01/level-10/optical-tracker.svg) · Optical tracker

**Assessment**  Build and verify the design. Required diagram. Close a proportional tracking loop and check its final response. Compare output and effort at full and 60% command.

#### 11 · Valve actuator

Independent construction exercise

Measure the lag of a valve driven by a ramp.

[Block diagram](diagrams/control-systems/chapter-01/level-11/valve-actuator.svg) · Valve actuator

**Assessment**  Build and verify the design. Required diagram. Measure the lag of a valve driven by a ramp. Compare output and effort at full and 60% command.

#### 12 · Pulse relay

Independent construction exercise

Compare a pulse command with the measured actuator position.

[Block diagram](diagrams/control-systems/chapter-01/level-12/pulse-relay.svg) · Pulse relay

**Assessment**  Build and verify the design. Required diagram. Compare a pulse command with the measured actuator position. Compare output and effort at full and 60% command.

### Chapter 2 · Spaceship Construction · Intermediate

#### 1 · Navigation Control

Pip’s sensor is now mounted on the ship. Tess needs the navigation system to turn toward the hangar exit on the steering stand.

Connect a heading sensor and tune steering gain on the test stand.

[Interactive chapter instrument](diagrams/control-systems/chapter-02/level-01/navigation-control.svg) · Heading command → controller → thrusters → heading

**Assessment**  Connect the sensor and command 30°. Bring heading error below 3° after two seconds. Required diagram. Close the thruster heading loop and measure command effort. Compare output and effort at full and 60% command.

#### 2 · Thruster model

The first thruster test shows a sluggish valve.

Identify actuator lag from test data.

[Interactive two-parameter model](diagrams/control-systems/chapter-02/level-02/thruster-model.svg) · K N/V = 7.5 · τ s = 0.15

**Assessment**  Tune Thrust N to 30 and Half rise s to 0.13863 within 4%. Required diagram. Compare lagged thrust with the command when valve pressure oscillates. Compare output and effort at full and 60% command.

#### 3 · Stability criteria

The steering stand vibrates as we increase loop gain.

Check a characteristic equation with Routh–Hurwitz.

[Interactive two-parameter model](diagrams/control-systems/chapter-02/level-03/stability-criteria.svg) · b = 6 · K = 7.5

**Assessment**  Tune Row s¹ to 2 and Row s⁰ to 6 within 4%. Required diagram. Recover a stable cubic return loop and inspect the error signal. Compare output and effort at full and 60% command.

#### 4 · Root locus

The gimbal poles split when we change the motor.

Track closed-loop poles as gain changes.

[Interactive two-parameter model](diagrams/control-systems/chapter-02/level-04/root-locus.svg) · a = 1 · K = 9

**Assessment**  Tune Pole centre to -1 and Imaginary magnitude to 3.3166 within 4%. Required diagram. Reduce gimbal ringing while maintaining feedback tracking. Compare output and effort at full and 60% command.

#### 5 · Frequency sweep

The antenna loses amplitude during a sweep.

Measure gain and phase across frequencies.

[Interactive two-parameter model](diagrams/control-systems/chapter-02/level-05/frequency-sweep.svg) · K = 3 · τ s = 0.1875

**Assessment**  Tune Magnitude to 1.4142 and Phase ° to -45 within 4%. Required diagram. Measure amplitude and phase against a second sinusoidal drive. Compare output and effort at full and 60% command.

#### 6 · Bode plots

The radar mount needs more phase reserve.

Read crossover frequency and phase margin.

[Interactive two-parameter model](diagrams/control-systems/chapter-02/level-06/bode-plots.svg) · K = 2 · τ s = 0.375

**Assessment**  Tune Crossover rad/s to 2.9814 and Margin ° to 48.19 within 4%. Required diagram. Check the integrator and lag near crossover with a sinusoidal command. Compare output and effort at full and 60% command.

#### 7 · Nyquist test

Our flexible boom passes close to the critical point.

Inspect the loop around the critical point.

[Interactive two-parameter model](diagrams/control-systems/chapter-02/level-07/nyquist-test.svg) · K = 4.5 · τ s = 1.5

**Assessment**  Tune Real to -0.36 and Distance to 0.8 within 4%. Required diagram. Compare a flexible boom with two repeated lag poles against a test perturbation. Compare output and effort at full and 60% command.

#### 8 · PID tuning

The integrator fixes drift but the nose still bounces.

Balance proportional, integral and derivative actions.

[Interactive two-parameter model](diagrams/control-systems/chapter-02/level-08/pid-tuning.svg) · P = 3 · D = 1.5

**Assessment**  Tune s² term to 3 and Routh row to 4.6667 within 4%. Required diagram. Recover the integral path and damp the steering servo with filtered derivative action. Compare output and effort at full and 60% command.

#### 9 · Flight rehearsal

We swapped the dummy payload for a heavier survey pod.

Test the navigation loop with a changing payload.

[Interactive two-parameter model](diagrams/control-systems/chapter-02/level-09/flight-rehearsal.svg) · K N/m = 24 · B Ns/m = 12.5

**Assessment**  Tune ω rad/s to 2 and ζ to 0.625 within 4%. Required diagram. Check the loaded suspension against an oscillating payload force. Compare output and effort at full and 60% command.

#### 10 · Camera damping

Independent construction exercise

Restore a second-order camera servo with a filtered derivative.

[Block diagram](diagrams/control-systems/chapter-02/level-10/camera-damping.svg) · Camera damping

**Assessment**  Build and verify the design. Required diagram. Restore a second-order camera servo with a filtered derivative. Compare output and effort at full and 60% command.

#### 11 · Wheel slip

Independent construction exercise

Reject a torque disturbance using feedback and integral action.

[Block diagram](diagrams/control-systems/chapter-02/level-11/wheel-slip.svg) · Wheel slip

**Assessment**  Build and verify the design. Required diagram. Reject a torque disturbance using feedback and integral action. Compare output and effort at full and 60% command.

#### 12 · Reference sweep

Independent construction exercise

Rebuild a damped feedback path and measure the response to two tones.

[Block diagram](diagrams/control-systems/chapter-02/level-12/reference-sweep.svg) · Reference sweep

**Assessment**  Build and verify the design. Required diagram. Rebuild a damped feedback path and measure the response to two tones. Compare output and effort at full and 60% command.

### Chapter 3 · Space Expedition · Intermediate to advanced

#### 1 · Stabilize the Ship

A crate slides during the expedition. The ship tilts 20 degrees and the controller pushes it farther away from level.

Correct the feedback sign and settle a disturbed attitude with proportional control.

[Interactive chapter instrument](diagrams/control-systems/chapter-03/level-01/stabilize-the-ship.svg) · Level target → proportional correction → tilt sensor ↺

**Assessment**  Restore negative feedback. Reduce the tilt below 0.5° in six corrections without swinging more than 2° past level. Required diagram. The hull has rotated during cargo movement. Reject a sudden external torque without reversing feedback polarity. Compare output and effort at full and 60% command.

#### 2 · Gyro drift

After a cold eclipse the gyro shows rotation even at rest. The star tracker confirms two calibration rates before we lose sight of Earth.

Separate sensor bias from real rotation.

[Interactive two-parameter model](diagrams/control-systems/chapter-03/level-02/gyro-drift.svg) · Bias b = 0.75 · Scale k = 0.6

**Assessment**  Tune Low °/s to 0.4 and High °/s to 8.4 within 1.5%. Required diagram. Restore the rate loop after gyro drift. Subtract the measured sensor bias before forming the outer error. Compare output and effort at full and 60% command.

#### 3 · Cargo shift

The cargo sled slipped outward during a burn. Our old attitude controller now overshoots and threatens the solar array.

Re-estimate inertia after a payload transfer.

[Interactive two-parameter model](diagrams/control-systems/chapter-03/level-03/cargo-shift.svg) · Radius m = 3 · K = 12

**Assessment**  Tune ω rad/s to 1 and Overshoot % to 28.06 within 1.5%. Required diagram. The cargo shift changed rotational inertia. Suppress a periodic torque while tracking the new heading. Compare output and effort at full and 60% command.

#### 4 · Disturbance rejection

A coolant vent is applying a continuous torque. The wheel drive needs to hold the dish steady without responding to every vibration.

Counter a persistent external torque.

[Interactive two-parameter model](diagrams/control-systems/chapter-03/level-04/disturbance-rejection.svg) · P = 15 · D = 5

**Assessment**  Tune Offset rad to 0.1 and Decay /s to 0.33333 within 1.5%. Required diagram. The coolant vent applies steady torque. Use integral correction without sacrificing transient damping. Compare output and effort at full and 60% command.

#### 5 · Delayed commands

A damaged relay has added latency to the docking camera. The loop crosses unity while the last correction is still in transit.

Evaluate the effect of communication lag.

[Interactive two-parameter model](diagrams/control-systems/chapter-03/level-05/delayed-commands.svg) · K = 4.5 · Delay s = 0.15

**Assessment**  Tune Margin ° to 55.623 and Reserve s to 0.3236 within 1.5%. Required diagram. A delayed beacon correction reaches the controller after the primary measurement. Rebuild the delayed feedback path and test for sustained oscillation. Compare output and effort at full and 60% command.

#### 6 · Fuel limits

One fuel line is blocked. A requested ten newtons would saturate our remaining valves during the braking pulse.

Handle actuator saturation during a course change.

[Interactive two-parameter model](diagrams/control-systems/chapter-03/level-06/fuel-limits.svg) · Limit N = 3 · Pulse s = 3

**Assessment**  Tune Δv m/s to 1.2 and Travel m to 2.4 within 1.5%. Required diagram. Restore a fuel-limited braking pulse through the actuator lag. Add an opposing disturbance and compare velocity and demanded thrust. Compare output and effort at full and 60% command.

#### 7 · Approach guidance

The docking corridor is narrow and the approach camera is losing frames. A fast outer loop now excites the slower velocity servo.

Coordinate position and velocity loops.

[Interactive two-parameter model](diagrams/control-systems/chapter-03/level-07/approach-guidance.svg) · K = 3 · a = 7.5

**Assessment**  Tune ω rad/s to 3.4641 and ζ to 0.86603 within 1.5%. Required diagram. The inner velocity servo must stabilize before position capture. Reconnect the nested loops and restore disturbance rejection. Compare output and effort at full and 60% command.

#### 8 · Backup autopilot

The main tracker keeps dropping frames above the landing site. Switching straight to the noisy backup jolts the steering loop.

Transfer control between redundant sensors.

[Interactive two-parameter model](diagrams/control-systems/chapter-03/level-08/backup-autopilot.svg) · Weight w = 0.125 · Trim b = 0.225

**Assessment**  Tune Mean to 4.2 and Variance to 0.8125 within 1.5%. Required diagram. The backup tracker disagrees with the primary. Combine both independent readings before returning the blended signal. Compare output and effort at full and 60% command.

#### 9 · Precision landing

Our survey pod must land on a short lunar shelf. A partial payload release changed the mass and the range finder gives us only one powered descent.

Follow the descent profile under changing load.

[Interactive two-parameter model](diagrams/control-systems/chapter-03/level-09/precision-landing.svg) · Thrust N = 150 · Mass kg = 7.5

**Assessment**  Tune Distance m to 3.8186 and Impulse Ns to 95.465 within 1.5%. Required diagram. Control descent during a changing gravity estimate. Reconnect velocity damping and position feedback, then compare the two load cases. Compare output and effort at full and 60% command.

#### 10 · Recovery beacon

Independent construction exercise

Suppress a delayed sensor disturbance while following a ramp.

[Block diagram](diagrams/control-systems/chapter-03/level-10/recovery-beacon.svg) · Recovery beacon

**Assessment**  Build and verify the design. Required diagram. Suppress a delayed sensor disturbance while following a ramp. Compare output and effort at full and 60% command.

#### 11 · Payload capture

Independent construction exercise

Restore velocity feedback on a loaded positioning loop.

[Block diagram](diagrams/control-systems/chapter-03/level-11/payload-capture.svg) · Payload capture

**Assessment**  Build and verify the design. Required diagram. Restore velocity feedback on a loaded positioning loop. Compare output and effort at full and 60% command.

#### 12 · Berthing assist

Independent construction exercise

Combine a filtered PID path and inner velocity loop under changing external force.

[Block diagram](diagrams/control-systems/chapter-03/level-12/berthing-assist.svg) · Berthing assist

**Assessment**  Build and verify the design. Required diagram. Combine a filtered PID path and inner velocity loop under changing external force. Compare output and effort at full and 60% command.

## Network Theory

### Chapter 1 · The Academy · Beginner to intermediate

#### 1 · The Circuit Investigation

The academy’s emergency lights dim when a second lamp is fitted. Rebuild the test harness and find out why.

Build series and parallel circuits and trace current, voltage and power.

[Interactive chapter instrument](diagrams/network-theory/chapter-01/level-01/the-circuit-investigation.svg) · 12 V → 100 Ω → A ∥ B → ground

**Assessment**  Connect the loads in parallel. Give each branch 6 V and 30 mA using the two adjustable resistors. Optional circuit. Trace both load currents. Verify load and source readings at full and 85% drive.

#### 2 · Junctions and loops

The bench ammeter reads more than the first lamp draws. Did we lose current?

Use Kirchhoff’s current law (KCL) at a node and voltage law (KVL) around a loop.

[Interactive two-parameter model](diagrams/network-theory/chapter-01/level-02/junctions-and-loops.svg) · A Ω = 75 · B Ω = 375

**Assessment**  Tune Node V to 6 and A mA to 40 within 8%. Optional circuit. Verify outgoing current at the junction. Verify load and source readings at full and 85% drive.

#### 3 · Series and parallel networks

One heater warms faster even though the supply leads look identical.

Find equivalent resistance and apply voltage and current division.

[Interactive two-parameter model](diagrams/network-theory/chapter-01/level-03/series-and-parallel-networks.svg) · A Ω = 450 · B Ω = 75

**Assessment**  Tune Total Ω to 120 and B mA to 45 within 8%. Optional circuit. Compare series and parallel branch loading. Verify load and source readings at full and 85% drive.

#### 4 · Node and mesh analysis

Two test batteries seem to push current through the same branch in opposite directions.

Solve for node voltages and independent mesh currents.

[Interactive two-parameter model](diagrams/network-theory/chapter-01/level-04/node-and-mesh-analysis.svg) · A V = 6 · B V = 2.25

**Assessment**  Tune Node V to 5.4 and Right mA to 12 within 8%. Optional circuit. Trace opposing source currents through the shared leg. Verify load and source readings at full and 85% drive.

#### 5 · Source transformation

Our spare supply is marked in amperes. Can it replace the voltage module?

Exchange a voltage source and series resistance for a parallel current source model.

[Interactive two-parameter model](diagrams/network-theory/chapter-01/level-05/source-transformation.svg) · V volts = 13.5 · R Ω = 187.5

**Assessment**  Tune Short mA to 60 and Loaded V to 6 within 8%. Optional circuit. Replace a voltage source with its Norton form. Verify load and source readings at full and 85% drive.

#### 6 · Thévenin and Norton

The open test socket reads twelve volts but collapses under a load.

Reduce a network to equivalent sources at two terminals.

[Interactive two-parameter model](diagrams/network-theory/chapter-01/level-06/th-venin-and-norton.svg) · A Ω = 75 · B Ω = 225

**Assessment**  Tune Voc V to 12 and Rth Ω to 100 within 8%. Optional circuit. Calculate the open-port equivalent before loading the tap. Verify load and source readings at full and 85% drive.

#### 7 · Superposition

An auxiliary current injector shifts the reference on our bench.

Separate the effects of independent sources in a linear network.

[Interactive two-parameter model](diagrams/network-theory/chapter-01/level-07/superposition.svg) · V volts = 9 · I mA = 2.25

**Assessment**  Tune Node V to 6 and Injection V to 2 within 8%. Optional circuit. Measure the branch where independent sources combine. Verify load and source readings at full and 85% drive.

#### 8 · Maximum power transfer

The emergency beacon is brightest with a smaller load than I expected.

Match the load to a resistive source and check delivered power.

[Interactive two-parameter model](diagrams/network-theory/chapter-01/level-08/maximum-power-transfer.svg) · Rs Ω = 50 · RL Ω = 125

**Assessment**  Tune Current mA to 50 and Power mW to 250 within 8%. Optional circuit. Deliver peak load power with a finite source impedance. Verify load and source readings at full and 85% drive.

#### 9 · Storage and transients

Two instruments reach their final readings at different times.

Study capacitor and inductor fundamentals through RC and RL transient analysis.

[Interactive two-parameter model](diagrams/network-theory/chapter-01/level-09/storage-and-transients.svg) · C µF = 30 · L mH = 37.5

**Assessment**  Tune RC ms to 2 and RL ms to 0.5 within 8%. Optional circuit. Compare inductive and capacitive rise under one step. Verify load and source readings at full and 85% drive.

### Chapter 2 · Spaceship Construction · Intermediate

#### 1 · The Power Distribution Network

The same harness now runs the ship’s radio and coolant pump. A replacement feeder has left both loads below their operating voltage.

Repair the ship’s bus using node and mesh analysis and source transformation.

[Interactive chapter instrument](diagrams/network-theory/chapter-02/level-01/the-power-distribution-network.svg) · 24 V → feed → 300 Ω ∥ pump → ground

**Assessment**  Supply 12 V to both loads. Set the radio to draw 40 mA and the pump 80 mA. Verify the repair in current-source mode. Required circuit. Bring radio and pump back onto one distribution bus. Verify source loading. Verify load and source readings at full and 85% drive.

#### 2 · Branch budget

The cabin heater and flight deck share one current limited feeder.

Allocate current between the cabin and flight deck.

[Interactive two-parameter model](diagrams/network-theory/chapter-02/level-02/branch-budget.svg) · Cabin Ω = 6 · Deck Ω = 18

**Assessment**  Tune Cabin A to 1.3333 and Bus V to 16 within 4%. Required circuit. Share the current budget without forcing the deck and cabin to draw equal power. Verify load and source readings at full and 85% drive.

#### 3 · Loaded dividers

The fuel sensor passes inspection until the recorder plugs in.

Compensate for sensor loading on a reference node.

[Interactive two-parameter model](diagrams/network-theory/chapter-02/level-03/loaded-dividers.svg) · R kΩ = 30 · Meter kΩ = 12.5

**Assessment**  Tune Sense V to 3 and Sag V to 2 within 4%. Required circuit. Compensate for meter loading. Check output and feed current. Verify load and source readings at full and 85% drive.

#### 4 · Supernodes

The floating pack fixes the voltage difference but neither rail is grounded.

Solve the floating battery connection between two rails.

[Interactive two-parameter model](diagrams/network-theory/chapter-02/level-04/supernodes.svg) · I mA = 4.5 · E V = 2.25

**Assessment**  Tune A V to 7 and B V to 4 within 4%. Required circuit. Keep the floating pack between two nodes. Use a supernode to recover both potentials. Verify load and source readings at full and 85% drive.

#### 5 · Supermeshes

A test current source sits between two loops and I cannot label its voltage.

Find the loop currents around a regulated branch.

[Interactive two-parameter model](diagrams/network-theory/chapter-02/level-05/supermeshes.svg) · E V = 18 · J mA = 11.25

**Assessment**  Tune I₁ mA to 50 and I₂ mA to 35 within 4%. Required circuit. Restore the current constraint on the branch shared between the two meshes. Verify load and source readings at full and 85% drive.

#### 6 · Delta to star

Three bus links form a triangle. My series reduction would disconnect a port.

Simplify the three-way junction in the power harness.

[Interactive two-parameter model](diagrams/network-theory/chapter-02/level-06/delta-to-star.svg) · AB Ω = 15 · BC Ω = 112.5

**Assessment**  Tune RA Ω to 10 and RB Ω to 15 within 4%. Required circuit. Verify a delta conversion with a finite load across the third arm. Verify load and source readings at full and 85% drive.

#### 7 · Bridge balance

The bridge indicates a fault on an unloaded harness.

Isolate a cable fault with a Wheatstone bridge.

[Interactive two-parameter model](diagrams/network-theory/chapter-02/level-07/bridge-balance.svg) · A Ω = 225 · B Ω = 225

**Assessment**  Tune Left V to 6 and Right V to 6 within 4%. Required circuit. Null the bridge detector while maintaining the intended two arm currents. Verify load and source readings at full and 85% drive.

#### 8 · Capacitor startup

The avionics reset when the empty capacitor first connects.

Predict the charging transient when the backup bus connects.

[Interactive two-parameter model](diagrams/network-theory/chapter-02/level-08/capacitor-startup.svg) · R Ω = 50 · C µF = 37.5

**Assessment**  Tune Inrush mA to 120 and After 5 ms V to 7.5854 within 4%. Required circuit. Limit startup current without delaying backup power. Include a finite parallel load. Verify load and source readings at full and 85% drive.

#### 9 · Relay shutdown

A relay stays energized after the supply disconnects.

Estimate current decay in an inductive coil.

[Interactive two-parameter model](diagrams/network-theory/chapter-02/level-09/relay-shutdown.svg) · R Ω = 15 · L mH = 31.25

**Assessment**  Tune Initial V to 10 and Current A to 0.44933 within 4%. Required circuit. Reconstruct the switched coil circuit and check both decay and peak demand. Verify load and source readings at full and 85% drive.

### Chapter 3 · Space Expedition · Intermediate to advanced

#### 1 · The Energy Recovery Mission

A solar array is damaged in orbit. Two surviving panels must share a rescue transmitter. Find the load that delivers the strongest distress call.

Combine two solar sources and match the rescue load for maximum power.

[Interactive chapter instrument](diagrams/network-theory/chapter-03/level-01/the-energy-recovery-mission.svg) · 12 V via 200 Ω + 6 V via 200 Ω → load → ground

**Assessment**  Compare the two panel contributions, then enable both and transfer at least 202 mW to the transmitter. Required circuit. Restore the solar combiner. Compare load transfer and reverse current as the stronger panel dims. Verify load and source readings at full and 85% drive.

#### 2 · Eclipse reserve

An eclipse arrives early. The radio and oxygen monitor must coast on a shared capacitor until the panels see sunlight again.

Calculate how long stored charge can sustain the radio.

[Interactive two-parameter model](diagrams/network-theory/chapter-03/level-02/eclipse-reserve.svg) · C mF = 20 · Monitor Ω = 225

**Assessment**  Tune After 1 s V to 8.5984 and Peak mA to 160 within 1.5%. Required circuit. After eclipse entry the charged reservoir supplies two loads. Restore the monitor feed and check decay with a weak backup supply. Verify load and source readings at full and 85% drive.

#### 3 · Cross-feed fault

A shaded panel is taking current from the battery. We need the transmitter powered while limiting reverse flow through the weak string.

Locate a reverse current using superposition.

[Interactive two-parameter model](diagrams/network-theory/chapter-03/level-03/cross-feed-fault.svg) · A Ω = 90 · B Ω = 30

**Assessment**  Tune Bus V to 14.182 and Reverse mA to 136.36 within 1.5%. Required circuit. Prevent excessive reverse current into the shaded panel. Account for both feeder losses and transmitter demand. Verify load and source readings at full and 85% drive.

#### 4 · Terminal testing

A sealed battery module lost its label during a cargo shift. Two test loads survived and we have only their terminal readings.

Identify a damaged supply from two external measurements.

[Interactive two-parameter model](diagrams/network-theory/chapter-03/level-04/terminal-testing.svg) · E V = 9 · R Ω = 31.25

**Assessment**  Tune 50 Ω V to 12 and 200 Ω V to 16 within 1.5%. Required circuit. Identify the pack behind a shared cable. Verify the parallel test loads without ignoring contact resistance. Verify load and source readings at full and 85% drive.

#### 5 · Load priority

The backup transmitter runs hot. Maximum output alone would waste too much battery power before the return window.

Trade peak transfer against energy efficiency.

[Interactive two-parameter model](diagrams/network-theory/chapter-03/level-05/load-priority.svg) · Cable Ω = 7.5 · Load Ω = 15

**Assessment**  Tune Efficiency % to 80 and Useful W to 12.8 within 1.5%. Required circuit. Prioritize the transmitter when cabin load competes for the same cable. Verify line loss and power transfer. Verify load and source readings at full and 85% drive.

#### 6 · Pulse response

An optical sensor receives brief pulses from a rotating station. Its output must rise enough to register and decay before the next slot.

Trace an RC sensor after a short pulse.

[Interactive two-parameter model](diagrams/network-theory/chapter-03/level-06/pulse-response.svg) · Pulse ms = 1.5 · C µF = 1.5

**Assessment**  Tune Peak V to 3.8843 and Residual V to 1.429 within 1.5%. Required circuit. Recover the optical pulse through a loaded RC ladder. Measure peak response and memory between slots. Verify load and source readings at full and 85% drive.

#### 7 · Inductive recovery

The cargo clamp releases magnetic energy into a recovery resistor. A damaged switch limits voltage and the crew needs predictable energy dissipation.

Track stored energy through an RL switching event.

[Interactive two-parameter model](diagrams/network-theory/chapter-03/level-07/inductive-recovery.svg) · R Ω = 18 · L mH = 37.5

**Assessment**  Tune Peak V to 24 and Heat mJ to 33.04 within 1.5%. Required circuit. Restore coil energy recovery after interruption. Check both the first peak and the residual load voltage. Verify load and source readings at full and 85% drive.

#### 8 · Resonance warning

A converter excites the bus filter during a frequency sweep. The resulting ringing disturbs the guidance receiver at each thruster pulse.

Measure damping in the RLC distribution filter.

[Interactive two-parameter model](diagrams/network-theory/chapter-03/level-08/resonance-warning.svg) · R Ω = 10 · L mH = 7.5

**Assessment**  Tune Natural Hz to 503.29 and Damping to 0.31623 within 1.5%. Required circuit. Suppress bus ringing under pulsed excitation. Restore the damping path and check the load transient at two drive amplitudes. Verify load and source readings at full and 85% drive.

#### 9 · Return to sunlight

As sunlight returns, the flight computer must restart before the radio. Simultaneous starts overload the damaged array and reset both controllers.

Sequence the restart of the ship’s power networks.

[Interactive two-parameter model](diagrams/network-theory/chapter-03/level-09/return-to-sunlight.svg) · A Ω = 150 · B Ω = 225

**Assessment**  Tune Computer ms to 6.9315 and Gap ms to 13.863 within 1.5%. Required circuit. Recover two separate startup delays. Retain a finite shared feeder and account for interaction between both storage branches. Verify load and source readings at full and 85% drive.
