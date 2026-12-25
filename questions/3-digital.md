# Digital Electronics

## 1 · The Academy

### Tutorial practice

1. Three switches can each be OFF (0) or ON (1). How many rows does a truth table need to show every possible combination of their states?

2. A = 1, B = 0. What is A AND B?

3. What does NOT (0 OR 0) produce?

### 1.1 · Signals and logic gates

Join Kai and Mira for six bench exercises, from a switch to a mismatch detector.

**Understanding Digital Signals** · Make the LED follow switch A in both positions. Inputs A → LED.

**The AND Gate** · Light GO only when A and B are HIGH. Inputs A, B → GO.

**The OR Gate** · Turn ALERT on for A, B or both. Keep it dark only for 00. Inputs A, B → ALERT.

**The NOT Gate** · Light BACKUP when A is LOW and extinguish it when A is HIGH. Inputs A → BACKUP.

**The NAND and NOR Gates** · Light INCOMP unless both bays are full. Light EMPTY only when both are empty. Use NAND and NOR parts. Inputs A, B → INCOMP, EMPTY.

**XOR and XNOR** · Light DIFF exactly when A and B differ. Inputs A, B → DIFF.

### 1.2 · Truth table design

Derive gate networks from required output rows.

The bench alarm trips while the trainer is disabled.

Inputs A, B, E → TRIP. Maximum 6 blocks. Check all input words.

### 1.3 · Quiet channel

Accept either radio request only when the mute switch is off.

Accept either radio request only when the mute switch is off.

Inputs A, B, MUTE → RX. Maximum 7 blocks. Check all input words.

### 1.4 · Cargo mismatch

Light CHECK when the two tag bits differ, but only while the scanner is enabled.

Light CHECK when the two tag bits differ, but only while the scanner is enabled.

Inputs A, B, EN → CHECK. Maximum 6 blocks. Check all input words.

### 1.5 · Logic minimization

Factor a redundant expression to reduce gate count.

An old relay bank uses three stages to reject an occupied channel.

Inputs A, B → Y. Maximum 2 blocks. Check all input words.

### 1.6 · Binary messages

Translate crew messages between decimal and binary.

Two crew call buttons report one caller even when both are held.

Inputs A, B → LOW, HIGH. Maximum 5 blocks. Check all input words.

### 1.7 · Data selectors

Route sensor bits through multiplexers.

Our test probe reads the wrong sensor when the selector goes high.

Inputs A, B, S → OUT. Maximum 5 blocks. Check all input words.

### 1.8 · Power selector

Route the selected battery reading to the console and warn when both sources fail.

Route the selected battery reading to the console and warn when both sources fail.

Inputs A, B, S → BUS, WARN. Maximum 6 blocks. Check all input words.

### 1.9 · Address decoding

Select one memory location from address bits.

Writing address two wakes the wrong lamp.

Inputs A, B → PORT. Maximum 5 blocks. Check all input words.

### 1.10 · State storage

Capture a command in a flip-flop.

The instruction lamp tracks every glitch between samples.

Inputs D → Q. Maximum 5 blocks. Check all input words and reachable states from zero.

### 1.11 · Register transfers

Move a word between clocked registers.

The training register overwrites both bits on idle cycles.

Inputs A, B, E → LO, HI. Maximum 5 blocks. Check all input words and reachable states from zero.

### 1.12 · Timing practical

Compare the delays of two clocked samples.

The scope shows the old and new readings arriving together.

Inputs D → NOW, LATE. Maximum 6 blocks. Check all input words and reachable states from zero.

## 2 · Spaceship Construction

### Tutorial practice

1. A closed latch holds 1. D falls to 0. What is Q?

2. A two-bit counter starts at 3. What is its value after one enabled edge?

3. How many rising edges move a new bit from the input to the output of three cascaded D flip-flops?

### 2.1 · Accumulator input

Sample the half-adder word only on enabled clocks. Hold both bits through stalls.

Inputs A, B, E → SUM, CARRY. Maximum 6 blocks. Check all input words and reachable states from zero.

**Supporting logic · Flight computer**

Simplify the flight display and build half and full adders in three practicals.

**Boolean Algebra Laboratory** · Simplify Y = (A · B) + (A · ¬B). Use at most one gate. Unneeded switches may stay unconnected. Inputs A, B → Y. Limit 1 blocks.

**The First Half Adder** · Add A and B. Drive SUM and CARRY separately. Inputs A, B → SUM, CARRY.

**The Full Adder** · Add A, B and Cin. Produce SUM and Cout for all eight combinations. Inputs A, B, Cin → SUM, Cout.

### 2.2 · Sample and hold

Capture the selected antenna signal on a clock edge only if WRITE is high.

Capture the selected antenna signal on a clock edge only if WRITE is high.

Inputs A, B, S, WRITE → Q. Maximum 7 blocks. Check all input words and reachable states from zero.

### 2.3 · Registered ALU

Build a one-bit ALU with mode S (0 add, 1 subtract). Commit the low bit and carry or borrow together on E.

Inputs A, B, S, E → BIT, FLAG. Maximum 8 blocks. Check all input words and reachable states from zero.

**Supporting logic · Arithmetic unit**

Select addition or subtraction for the navigation bus.

The flight computer reports carry even in subtraction mode.

Inputs A, B, S → BIT, FLAG. Maximum 9 blocks. Check all input words.

### 2.4 · Serial receiver

Shift one bit per enabled edge. Present both parallel bits and their live parity even when stalled.

Inputs D, E → LOW, HIGH, P. Maximum 9 blocks. Check all input words and reachable states from zero.

**Supporting logic · Parity transmitter**

Protect outgoing telemetry with a check bit.

A flipped telemetry bit goes unnoticed during launch checks.

Inputs A, B, C → P. Maximum 6 blocks. Check all input words.

### 2.5 · Serial mirror

Capture two successive bits and report when the two stored samples differ.

Capture two successive bits and report when the two stored samples differ.

Inputs D → NEW, OLD, DIFF. Maximum 7 blocks. Check all input words and reachable states from zero.

### 2.6 · Serializer

Load A into TX and B into a second stage when L is high. Shift B into TX then zero-fill on subsequent low clocks. EMPTY means both stages are zero.

Inputs A, B, L → TX, EMPTY. Maximum 10 blocks. Check all input words and reachable states from zero.

**Supporting logic · Sensor hub**

Share a single bus between instruments.

Two instruments share a cable but idle data still reaches the recorder.

Inputs A, B, S, E → DATA. Maximum 6 blocks. Check all input words.

### 2.7 · Dual-cell transfer

Write D only to the cell selected by S when W is asserted. Read the selected cell live and indicate equal contents.

Inputs D, W, S → READ, AGREE. Maximum 11 blocks. Check all input words and reachable states from zero.

**Supporting logic · Memory bank**

Connect register storage to the flight computer.

A write changes both one-bit memory cells.

Inputs D, S, E → Q0, Q1. Maximum 9 blocks. Check all input words and reachable states from zero.

### 2.8 · Event prescaler

Toggle a bit on accepted events and indicate when the next event will wrap it.

Toggle a bit on accepted events and indicate when the next event will wrap it.

Inputs EVENT, EN → Q, WRAP. Maximum 7 blocks. Check all input words and reachable states from zero.

### 2.9 · Ripple divider

Drive a two-stage falling-edge ripple divider. Decode the last enabled count before wrap. The editor observes settled values after the internal cascade.

Inputs E → Q0, Q1, WRAP. Maximum 7 blocks. Check all input words and reachable states from zero.

**Supporting logic · Clock distribution**

Coordinate timing across the command deck.

A slow diagnostic port receives a pulse on every enabled cycle.

Inputs E → HALF. Maximum 5 blocks. Check all input words and reachable states from zero.

### 2.10 · Synchronous decoder

Use synchronous storage to divide enabled ticks by four. In mode zero flag count three, in mode one flag either odd-parity count. Mask END while stalled.

Inputs E, M → A, B, END. Maximum 12 blocks. Check all input words and reachable states from zero.

**Supporting logic · Launch counter**

Design a synchronous count-up timer.

The launch timer wraps without reporting its terminal count.

Inputs E → Q0, Q1, END. Maximum 6 blocks. Check all input words and reachable states from zero.

### 2.11 · Ring sequencer

Inject one token with SEED on the first enabled edge, then rotate it A to B to C to A. Any later seed ORs into the return line. Freeze when disabled.

Inputs SEED, E → A, B, C. Maximum 11 blocks. Check all input words and reachable states from zero.

**Supporting logic · Sequencer**

Order the launch checks with a state machine.

The hatch sequence forgets a start request after one pulse.

Inputs GO, STOP → RUN. Maximum 8 blocks. Check all input words and reachable states from zero.

### 2.12 · Johnson generator

Invert the last stage of a three-stage shift register on return. Gate all transfers with E. Decode the all-zero state to mark the six-step frame.

Inputs E → A, B, C, SYNC. Maximum 14 blocks. Check all input words and reachable states from zero.

**Supporting logic · Integration test**

Trace a corrupted word through the assembled ship.

A corrupted bus word drives the panel during integration tests.

Inputs A, B, P → BAD, DATA. Maximum 8 blocks. Check all input words.

## 3 · Space Expedition

### Tutorial practice

1. Minimum binary state bits for five distinct states?

2. Clock-to-Q 1 ns, logic 5 ns, setup 2 ns. Minimum period in ns?

3. A live abort masks RUN immediately. How many edges must pass before this mask acts?

### 3.1 · Docking supervisor

The docking key now needs two consecutive aligned samples. READY remembers one valid sample. DOCK remembers two, with immediate abort X overriding the stored decision. ALARM warns of disagreement or abort.

Inputs A, B, E, X → READY, DOCK, ALARM. Maximum 14 blocks. Check all input words and reachable states from zero.

**Supporting logic · Orbital docking**

Check the alignment sensors and the pilot’s key before authorizing docking.

**Graduation • Docking Clearance** · Light CLEAR only if E, A and B are HIGH. Light FAULT whenever A and B differ, regardless of E. Inputs A, B, E → CLEAR, FAULT.

### 3.2 · Interlock memory

Remember a fault until reset. Inhibit the actuator on both live and stored faults.

Remember a fault until reset. Inhibit the actuator on both live and stored faults.

Inputs FAULT, RESET, GO → LOCK, RUN. Maximum 10 blocks. Check all input words and reachable states from zero.

### 3.3 · Two-key launch

Arm on a key sample. Fire only with a later confirmation and no live abort. Abort clears the stored key.

Arm on a key sample. Fire only with a later confirmation and no live abort. Abort clears the stored key.

Inputs KEY, OK, X → ARM, FIRE. Maximum 10 blocks. Check all input words and reachable states from zero.

### 3.4 · Parity quarantine

Report live parity mismatch. Latch any mismatch until reset R. Two consecutive bad words must force LOCK even while reset is held.

Inputs A, B, P, R → ERROR, LOCK. Maximum 13 blocks. Check all input words and reachable states from zero.

**Supporting logic · Telemetry fault**

Find parity errors in a damaged transmission.

A radiation burst corrupts the downlink. The pilot misses a brief parity warning before the recorder can sample it.

Inputs A, B, C, P → FAULT, LATCH. Maximum 8 blocks. Check all input words and reachable states from zero.

### 3.5 · Packet watchdog

Remember whether a parity mismatch occurred on both the current and preceding sample. Suppress the data during either mismatch.

Remember whether a parity mismatch occurred on both the current and preceding sample. Suppress the data during either mismatch.

Inputs A, B, P → REPEAT, DATA. Maximum 10 blocks. Check all input words and reachable states from zero.

### 3.6 · Asynchronous beacon

Sample through two registers. Accept only synchronized rising edges while enabled. Toggle a history bit on each accepted edge. Model logic timing, excluding analog metastability.

Inputs D, E → SYNC, STROBE, COUNT. Maximum 11 blocks. Check all input words and reachable states from zero.

**Supporting logic · Clock recovery**

Synchronize an incoming stream with the ship clock.

A beacon crosses into the ship clock domain. The receiver treats a sustained high level as repeated arrivals.

Inputs D → SYNC, EDGE. Maximum 9 blocks. Check all input words and reachable states from zero.

### 3.7 · Memory scrubber

F selects the spare bank. Route writes only to that bank when selected. Gate reads with E. DIRTY must report disagreement sampled before the latest write.

Inputs D, W, F, E → READ, DIRTY. Maximum 13 blocks. Check all input words and reachable states from zero.

**Supporting logic · Memory rescue**

Switch to spare storage on a read fault.

A damaged memory bank returns stale coordinates. The spare bank must take over only on enabled reads.

Inputs A, B, F, E → READ, SPARE. Maximum 7 blocks. Check all input words.

### 3.8 · Round-robin arbiter

When requests collide, grant A first and alternate on every contested clock. Preserve priority across idle cycles. WAIT reports a collision one cycle later.

Inputs A, B → GA, GB, WAIT. Maximum 14 blocks. Check all input words and reachable states from zero.

**Supporting logic · Bus contention**

Isolate conflicting instrument drivers.

Two payload controllers request the bus together during a camera sweep. Mixed data would corrupt the image.

Inputs A, B, X, Y → DATA, ERROR. Maximum 10 blocks. Check all input words.

### 3.9 · Navigation pipeline

Select addition or subtraction with S. Accept a transaction only on E. After the second rising edge deliver the low bit and carry or borrow. Bubbles clear VALID but retain the last output.

Inputs A, B, S, E → Y, FLAG, VALID. Maximum 11 blocks. Check all input words and reachable states from zero.

**Supporting logic · Range arithmetic**

Detect overflow in the ranging computer.

The signed altitude estimate wraps during descent. A carry alone gives false warnings for negative numbers.

Inputs A, B, C → SUM, OV. Maximum 6 blocks. Check all input words.

### 3.10 · Overlapping rescue code

Build a Mealy detector for 101. In 10101 assert HIT twice. Register a sticky SEEN flag. R masks HIT immediately and clears history and SEEN at the edge.

Inputs D, R → HIT, SEEN. Maximum 15 blocks. Check all input words and reachable states from zero.

**Supporting logic · Beacon code**

Recognize the station’s binary signature.

The rescue radio mistakes a single high sample for the station signature. Noise has already triggered two false calls.

Inputs D → MATCH, LAST. Maximum 9 blocks. Check all input words and reachable states from zero.

### 3.11 · Moore flight controller

Encode idle, armed and running with two state bits. GO latches ARM. OK starts RUN from ARM, clearing ARM on the following edge. Abort X masks RUN immediately and returns to idle at the next edge. SAFE decodes idle.

Inputs GO, OK, X → ARM, RUN, SAFE. Maximum 16 blocks. Check all input words and reachable states from zero.

**Supporting logic · Return sequence**

Repair the state transitions for re-entry.

The return sequencer can fire in the same cycle as arming. The crew also needs an immediate abort during the burn.

Inputs ARM, OK, ABORT → READY, FIRE. Maximum 9 blocks. Check all input words and reachable states from zero.

### 3.12 · Landing interlock

Require a live majority plus the preceding majority for LAND. An abort cancels both trust and permission. Extend a disagreement warning by one cycle so the recorder catches it.

Inputs A, B, C, X → VOTE, LAND, WARN. Maximum 16 blocks. Check all input words and reachable states from zero.

**Supporting logic · Landing clearance**

Vote across redundant landing sensors.

Dust obscures one landing sensor. A single bad contact must neither authorize touchdown nor prevent a valid two-sensor vote.

Inputs A, B, C → VOTE, WARN. Maximum 12 blocks. Check all input words.

## Ranked design projects

Core · Light the beacon when exactly one of A and B is on.

Advanced · Light the beacon when A and B are both on or override C is on.

Expert · Build a voting circuit. Light the beacon when at least two of A, B and C are on.

## Duel questions

1. How many different input words can four switches produce?

2. A = 1, B = 0. What is NAND(A,B)?

3. What is the decimal value of unsigned binary 10110?

4. How many select bits does an 8-to-1 multiplexer need?

5. How many output lines does a full 4-bit address decoder have?

6. How many ones are in a full adder’s two output bits when all three inputs are HIGH?

7. A three-bit up counter starts at 6. What is its decimal value after five ticks?

8. A 120 Hz clock drives two cascaded divide-by-two stages. Output in Hz?

9. How many bits are needed to encode nine states at minimum?

10. Clock-to-Q is 2 ns, logic delay 7 ns and setup 1 ns. Minimum period in ns at zero skew?

11. A 5-bit up-counter starts at 27. A divide-by-4 stage supplies one tick per four input pulses. Value after 76 input pulses?

12. A pipeline has logic delays 6, 8 and 3 ns. Each stage adds 2 ns of register overhead. Maximum clock frequency in MHz?

13. An 8-bit two’s complement word 11110110 is shifted arithmetically right once. Signed decimal result?

14. A 4-bit register starts at 1011. Shift left three times, entering bits 0, 1, 1 at the LSB in that order. Unsigned decimal result?

15. How many 2-to-1 multiplexers form a full binary tree selecting one of 32 inputs?

16. A 16 KiB byte-addressed memory uses 32-byte blocks. How many address bits select the block, excluding the offset?

17. A 10 MHz clock feeds a modulo-25 divider followed by three toggle flip-flops in cascade. Final frequency in kHz?

18. Clock period 12 ns, clock-to-Q 2 ns, logic 6 ns, setup 1 ns. Capture clock arrives 1 ns later than launch. Setup slack in ns?
