# Network Theory

## 1 · The Academy

### 1.1 · The Circuit Investigation

Build series and parallel circuits and trace current, voltage and power.

Connect the loads in parallel. Give each branch 6 V and 30 mA using the two adjustable resistors.

**Optional bench**

Trace both load currents.

Over 0.01 s, target R4 final voltage 6 V, RMS current 0.03 A, source RMS demand 0.06 A. Match readings and samples within 2% at full and 85% drive.

### 1.2 · Series and parallel networks

Find equivalent resistance and apply voltage and current division.

One heater warms faster even though the supply leads look identical.

A Ω starts at 450 (range 75–900) · B Ω starts at 75 (range 25–300)

Tune Total Ω to 120 and B mA to 45 within ±8%.

**Optional bench**

Compare series and parallel branch loading.

Over 0.01 s, target R4 final voltage 4.5 V, RMS current 0.045 A, source RMS demand 0.075 A. Match readings and samples within 2% at full and 85% drive.

### 1.3 · Junctions and loops

Use Kirchhoff’s current law (KCL) at a node and voltage law (KVL) around a loop.

The bench ammeter reads more than the first lamp draws. Did we lose current?

A Ω starts at 75 (range 37.5–450) · B Ω starts at 375 (range 75–900)

Tune Node V to 6 and A mA to 40 within ±8%.

**Optional bench**

Verify outgoing current at the junction.

Over 0.01 s, target R4 final voltage 6 V, RMS current 0.02 A, source RMS demand 0.06 A. Match readings and samples within 2% at full and 85% drive.

### 1.4 · Node and mesh analysis

Solve for node voltages and independent mesh currents.

Two test batteries seem to push current through the same branch in opposite directions.

A V starts at 6 (range 3–36) · B V starts at 2.25 (range 0.75–9)

Tune Node V to 5.4 and Right mA to 12 within ±8%.

**Optional bench**

Trace opposing source currents through the shared leg.

Over 0.01 s, target R5 final voltage 5.4 V, RMS current 0.054 A, source RMS demand 0.066 A. Match readings and samples within 2% at full and 85% drive.

### 1.5 · Source transformation

Exchange a voltage source and series resistance for a parallel current source model.

Our spare supply is marked in amperes. Can it replace the voltage module?

V volts starts at 13.5 (range 2.25–27) · R Ω starts at 187.5 (range 37.5–450)

Tune Short mA to 60 and Loaded V to 6 within ±8%.

**Optional bench**

Replace a voltage source with its Norton form.

Over 0.01 s, target R3 final voltage 6 V, RMS current 0.02 A, source RMS demand 6 V. Match readings and samples within 2% at full and 85% drive.

### 1.6 · Thévenin and Norton

Reduce a network to equivalent sources at two terminals.

The open test socket reads twelve volts but collapses under a load.

A Ω starts at 75 (range 37.5–450) · B Ω starts at 225 (range 75–900)

Tune Voc V to 12 and Rth Ω to 100 within ±8%.

**Optional bench**

Calculate the open-port equivalent before loading the tap.

Over 0.01 s, target R4 final voltage 8 V, RMS current 0.04 A, source RMS demand 0.066667 A. Match readings and samples within 2% at full and 85% drive.

### 1.7 · Superposition

Separate the effects of independent sources in a linear network.

An auxiliary current injector shifts the reference on our bench.

V volts starts at 9 (range 1.5–18) · I mA starts at 2.25 (range 0.75–9)

Tune Node V to 6 and Injection V to 2 within ±8%.

**Optional bench**

Measure the branch where independent sources combine.

Over 0.01 s, target R4 final voltage 6 V, RMS current 0.003 A, source RMS demand 8.6736e-19 A. Match readings and samples within 2% at full and 85% drive.

### 1.8 · Maximum power transfer

Match the load to a resistive source and check delivered power.

The emergency beacon is brightest with a smaller load than I expected.

Rs Ω starts at 50 (range 25–300) · RL Ω starts at 125 (range 25–300)

Tune Current mA to 50 and Power mW to 250 within ±8%.

**Optional bench**

Deliver peak load power with a finite source impedance.

Over 0.01 s, target R3 final voltage 5 V, RMS current 0.05 A, source RMS demand 0.05 A. Match readings and samples within 2% at full and 85% drive.

### 1.9 · Storage and transients

Study capacitor and inductor fundamentals through RC and RL transient analysis.

Two instruments reach their final readings at different times.

C µF starts at 30 (range 5–60) · L mH starts at 37.5 (range 12.5–150)

Tune RC ms to 2 and RL ms to 0.5 within ±8%.

**Optional bench**

Compare inductive and capacitive rise under one step.

Over 0.008 s, target L5 final voltage 7.6848e-7 V, RMS current 0.047582 A, source RMS demand 0.059612 A. Match readings and samples within 2% at full and 85% drive.

## 2 · Spaceship Construction

### 2.1 · The Power Distribution Network

Repair the ship’s bus using node and mesh analysis and source transformation.

Supply 12 V to both loads. Set the radio to draw 40 mA and the pump 80 mA. Verify the repair in current-source mode.

**Required bench**

Bring radio and pump back onto one distribution bus. Verify source loading.

Over 0.01 s, target R4 final voltage 12 V, RMS current 0.08 A, source RMS demand 0.12 A. Match readings and samples within 2% at full and 85% drive.

### 2.2 · Branch budget

Allocate current between the cabin and flight deck.

The cabin heater and flight deck share one current limited feeder.

Cabin Ω starts at 6 (range 3–36) · Deck Ω starts at 18 (range 6–72)

Tune Cabin A to 1.3333 and Bus V to 16 within ±4%.

**Required bench**

Share the current budget without forcing the deck and cabin to draw equal power.

Over 0.01 s, target R4 final voltage 16 V, RMS current 0.66667 A, source RMS demand 18 V. Match readings and samples within 2% at full and 85% drive.

### 2.3 · Loaded dividers

Compensate for sensor loading on a reference node.

The fuel sensor passes inspection until the recorder plugs in.

R kΩ starts at 30 (range 5–60) · Meter kΩ starts at 12.5 (range 2.5–30)

Tune Sense V to 3 and Sag V to 2 within ±4%.

**Required bench**

Compensate for meter loading. Check output and feed current.

Over 0.01 s, target R4 final voltage 3 V, RMS current 0.0003 A, source RMS demand 0.0006 A. Match readings and samples within 2% at full and 85% drive.

### 2.4 · Bridge balance

Isolate a cable fault with a Wheatstone bridge.

The bridge indicates a fault on an unloaded harness.

A Ω starts at 225 (range 37.5–450) · B Ω starts at 225 (range 75–900)

Tune Left V to 6 and Right V to 6 within ±4%.

**Required bench**

Null the bridge detector while maintaining the intended two arm currents.

Over 0.01 s, target R6 final voltage 0 V, RMS current 0 A, source RMS demand 0.06 A. Match readings and samples within 2% at full and 85% drive.

### 2.5 · Delta to star

Simplify the three-way junction in the power harness.

Three bus links form a triangle. My series reduction would disconnect a port.

AB Ω starts at 15 (range 7.5–90) · BC Ω starts at 112.5 (range 22.5–270)

Tune RA Ω to 10 and RB Ω to 15 within ±4%.

**Required bench**

Verify a delta conversion with a finite load across the third arm.

Over 0.01 s, target R6 final voltage 6.5645 V, RMS current 0.043763 A, source RMS demand 0.11226 A. Match readings and samples within 2% at full and 85% drive.

### 2.6 · Supernodes

Solve the floating battery connection between two rails.

The floating pack fixes the voltage difference but neither rail is grounded.

I mA starts at 4.5 (range 2.25–27) · E V starts at 2.25 (range 0.75–9)

Tune A V to 7 and B V to 4 within ±4%.

**Required bench**

Keep the floating pack between two nodes. Use a supernode to recover both potentials.

Over 0.01 s, target R4 final voltage 4 V, RMS current 0.002 A, source RMS demand 7 V. Match readings and samples within 2% at full and 85% drive.

### 2.7 · Supermeshes

Find the loop currents around a regulated branch.

A test current source sits between two loops and I cannot label its voltage.

E V starts at 18 (range 3–36) · J mA starts at 11.25 (range 3.75–45)

Tune I₁ mA to 50 and I₂ mA to 35 within ±4%.

**Required bench**

Restore the current constraint on the branch shared between the two meshes.

Over 0.01 s, target R4 final voltage 7 V, RMS current 0.035 A, source RMS demand 0.05 A. Match readings and samples within 2% at full and 85% drive.

### 2.8 · Capacitor startup

Predict the charging transient when the backup bus connects.

The avionics reset when the empty capacitor first connects.

R Ω starts at 50 (range 25–300) · C µF starts at 37.5 (range 12.5–150)

Tune Inrush mA to 120 and After 5 ms V to 7.5854 within ±4%.

**Required bench**

Limit startup current without delaying backup power. Include a finite parallel load.

Over 0.01 s, target R4 final voltage 9.693 V, RMS current 0.0070368 A, source RMS demand 0.061189 A. Match readings and samples within 2% at full and 85% drive.

### 2.9 · Relay shutdown

Estimate current decay in an inductive coil.

A relay stays energized after the supply disconnects.

R Ω starts at 15 (range 2.5–30) · L mH starts at 31.25 (range 6.25–75)

Tune Initial V to 10 and Current A to 0.44933 within ±4%.

**Required bench**

Reconstruct the switched coil circuit and check both decay and peak demand.

Over 0.01 s, target L4 final voltage 6.9941 V, RMS current 0.50056 A, source RMS demand 0.50877 A. Match readings and samples within 2% at full and 85% drive.

## 3 · Space Expedition

### 3.1 · The Energy Recovery Mission

Combine two solar sources and match the rescue load for maximum power.

Compare the two panel contributions, then enable both and transfer at least 202 mW to the transmitter.

**Required bench**

Restore the solar combiner. Compare load transfer and reverse current as the stronger panel dims.

Over 0.01 s, target R5 final voltage 4.5 V, RMS current 0.045 A, source RMS demand 0.0375 A. Match readings and samples within 2% at full and 85% drive.

### 3.2 · Cross-feed fault

Locate a reverse current using superposition.

A shaded panel is taking current from the battery. We need the transmitter powered while limiting reverse flow through the weak string.

A Ω starts at 90 (range 15–180) · B Ω starts at 30 (range 10–120)

Tune Bus V to 14.182 and Reverse mA to 136.36 within ±1.5%.

**Required bench**

Prevent excessive reverse current into the shaded panel. Account for both feeder losses and transmitter demand.

Over 0.01 s, target R6 final voltage 12.409 V, RMS current 0.35455 A, source RMS demand 0.49091 A. Match readings and samples within 2% at full and 85% drive.

### 3.3 · Terminal testing

Identify a damaged supply from two external measurements.

A sealed battery module lost its label during a cargo shift. Two test loads survived and we have only their terminal readings.

E V starts at 9 (range 4.5–54) · R Ω starts at 31.25 (range 6.25–75)

Tune 50 Ω V to 12 and 200 Ω V to 16 within ±1.5%.

**Required bench**

Identify the pack behind a shared cable. Verify the parallel test loads without ignoring contact resistance.

Over 0.01 s, target R5 final voltage 10.909 V, RMS current 0.054545 A, source RMS demand 0.27273 A. Match readings and samples within 2% at full and 85% drive.

### 3.4 · Load priority

Trade peak transfer against energy efficiency.

The backup transmitter runs hot. Maximum output alone would waste too much battery power before the return window.

Cable Ω starts at 7.5 (range 1.25–15) · Load Ω starts at 15 (range 5–60)

Tune Efficiency % to 80 and Useful W to 12.8 within ±1.5%.

**Required bench**

Prioritize the transmitter when cabin load competes for the same cable. Verify line loss and power transfer.

Over 0.01 s, target R5 final voltage 14.615 V, RMS current 0.76923 A, source RMS demand 0.92308 A. Match readings and samples within 2% at full and 85% drive.

### 3.5 · Eclipse reserve

Calculate how long stored charge can sustain the radio.

An eclipse arrives early. The radio and oxygen monitor must coast on a shared capacitor until the panels see sunlight again.

C mF starts at 20 (range 10–120) · Monitor Ω starts at 225 (range 75–900)

Tune After 1 s V to 8.5984 and Peak mA to 160 within ±1.5%.

**Required bench**

After eclipse entry the charged reservoir supplies two loads. Restore the monitor feed and check decay with a weak backup supply.

Over 2 s, target R5 final voltage 5.9 V, RMS current 0.029195 A, source RMS demand 0.0077812 A. Match readings and samples within 2% at full and 85% drive.

### 3.6 · Pulse response

Trace an RC sensor after a short pulse.

An optical sensor receives brief pulses from a rotating station. Its output must rise enough to register and decay before the next slot.

Pulse ms starts at 1.5 (range 0.75–9) · C µF starts at 1.5 (range 0.5–6)

Tune Peak V to 3.8843 and Residual V to 1.429 within ±1.5%.

**Required bench**

Recover the optical pulse through a loaded RC ladder. Measure peak response and memory between slots.

Over 0.015 s, target R6 final voltage 1.5242 V, RMS current 0.00018682 A, source RMS demand 0.0024294 A. Match readings and samples within 2% at full and 85% drive.

### 3.7 · Inductive recovery

Track stored energy through an RL switching event.

The cargo clamp releases magnetic energy into a recovery resistor. A damaged switch limits voltage and the crew needs predictable energy dissipation.

R Ω starts at 18 (range 3–36) · L mH starts at 37.5 (range 7.5–90)

Tune Peak V to 24 and Heat mJ to 33.04 within ±1.5%.

**Required bench**

Restore coil energy recovery after interruption. Check both the first peak and the residual load voltage.

Over 0.02 s, target R5 final voltage 21.205 V, RMS current 0.087196 A, source RMS demand 0.64022 A. Match readings and samples within 2% at full and 85% drive.

### 3.8 · Return to sunlight

Sequence the restart of the ship’s power networks.

As sunlight returns, the flight computer must restart before the radio. Simultaneous starts overload the damaged array and reset both controllers.

A Ω starts at 150 (range 25–300) · B Ω starts at 225 (range 75–900)

Tune Computer ms to 6.9315 and Gap ms to 13.863 within ±1.5%.

**Required bench**

Recover two separate startup delays. Retain a finite shared feeder and account for interaction between both storage branches.

Over 0.1 s, target R7 final voltage 10.162 V, RMS current 0.0040616 A, source RMS demand 0.040175 A. Match readings and samples within 2% at full and 85% drive.

### 3.9 · Resonance warning

Measure damping in the RLC distribution filter.

A converter excites the bus filter during a frequency sweep. The resulting ringing disturbs the guidance receiver at each thruster pulse.

R Ω starts at 10 (range 5–60) · L mH starts at 7.5 (range 2.5–30)

Tune Natural Hz to 503.29 and Damping to 0.31623 within ±1.5%.

**Required bench**

Suppress bus ringing under pulsed excitation. Restore the damping path and check the load transient at two drive amplitudes.

Over 0.01 s, target R5 final voltage -4.6397 V, RMS current 0.0092945 A, source RMS demand 0.22308 A. Match readings and samples within 2% at full and 85% drive.

## Ranked design projects

Core · Build a 12 V divider. Feed two parallel 200 Ω loads through 100 Ω. Aim for 6 V across R4.

Advanced · Split a 12 V supply through 100 Ω into two parallel branches. Deliver 40 mA to R3 and 20 mA to R4.

Expert · Connect two independent supplies through their own series resistors to one shared 100 Ω return load R5. Deliver 3.75 V across it.

## Duel questions

1. A 9 V battery drives a 3 kΩ resistor. Current in mA?

2. A 12 V source drives two resistors in series. One drops 7 V. Other drop in V?

3. A node receives 18 mA. One of two exits carries 7 mA. Other current in mA?

4. Three 90 Ω resistors in parallel. Equivalent resistance in Ω?

5. A 2 kΩ upper and 4 kΩ lower resistor divide 9 V. Lower voltage in V?

6. A 4 V load draws 30 mA. Power in mW?

7. A 12 V source behind 600 Ω becomes a Norton source. Current in mA?

8. A 10 V source with 50 Ω series resistance drives a matched load. Load power in W?

9. A 3 kΩ resistor charges 4 µF. Time constant in ms?

10. A 60 mH coil discharges through 10 Ω. Time constant in ms?

11. 12 V feeds a node through 2 kΩ. Two 4 kΩ loads connect it to ground. Power in ONE load in mW?

12. A 24 V divider has 6 Ω above and 3 Ω below. Maximum power in an additional load across the lower resistor in W?

13. A capacitor starts at 2 V and charges toward 18 V. Voltage after two half-lives in V?

14. A 20 mA source in parallel with 600 Ω feeds a series pair of 100 Ω and 500 Ω. Drop across 500 Ω in V?

15. A 6 V node and a 12 V node each feed X through 3 kΩ. X returns through 1 kΩ to ground. X in V?

16. A 4 µF and 12 µF capacitor in series discharge through two parallel 8 kΩ resistors. Time constant in ms?

17. A series circuit has R=6 Ω, XL=12 Ω and XC=4 Ω. At 20 V RMS, real power in W?

18. A 2 A current flows in a 30 mH coil. If current halves, energy released in mJ?
