# Analog Electronics

## 1 · The Academy

### Tutorial practice

1. A 6 V source feeds 2 kΩ. Current in mA?

2. Two series resistors share a 12 V supply. One drops 5 V. What voltage in volts is across the other?

3. A junction receives 15 mA. One of its two outgoing branches carries 6 mA. How many mA leave through the second branch?

### 1.1 · Ohm’s law, KVL and KCL

Balance voltage drops and branch currents, then wire a DC lamp.

With 9 V, a series feed and two parallel loads (A = 1 kΩ), set the feed drop to 4.5 V and branch B current to 3 mA.

Build a single loop with all four parts. Close the switch and draw 15 mA at 6 V.

**Optional bench**

Check the lamp branch with a current-limiting resistor.

Over 0.01 s, target R3 final voltage 1.5 V, RMS current 0.015 A, source RMS demand 0.015 A. Match readings and samples within 2% at full and 85% drive.

### 1.2 · Inside a semiconductor

Explore charge carriers and a junction’s depletion region.

The training probe changes capacitance when I reverse its junction.

Reverse V starts at 1.05 (range 0.525–6.3) · C₀ pF starts at 50 (range 10–120)

Tune Width ratio to 2 and C pF to 20 within ±8%.

**Optional bench**

Measure the reverse-biased junction using its parallel small-signal capacitance.

Over 0.000001 s, target C4 final voltage 2.0852 V, RMS current 0.000066196 A, source RMS demand 0.000066203 A. Match readings and samples within 2% at full and 85% drive.

### 1.3 · Diode curves

Measure forward conduction and diode heating.

The test diode heats up before the indicator reaches full brightness.

Vf V starts at 1.05 (range 0.175–2.1) · R Ω starts at 322.5 (range 107.5–1290)

Tune I mA to 10 and Diode mW to 7 within ±8%.

**Optional bench**

Find the LED operating current from the load line.

Over 0.01 s, target LED3 final voltage 1.9842 V, RMS current 0.0070136 A, source RMS demand 0.0070136 A. Match readings and samples within 2% at full and 85% drive.

### 1.4 · Bench indicator

Protect a status LED and measure its voltage under reduced drive.

**Required bench**

Protect a status LED and measure its voltage under reduced drive.

Over 0.01 s, target LED3 final voltage 2.0231 V, RMS current 0.01026 A, source RMS demand 0.01026 A. Match readings and samples within 2% at full and 85% drive.

### 1.5 · Rectification

Turn alternating voltage into pulses with a bridge.

Our charger wastes every other half cycle.

AC peak V starts at 5 (range 2.5–30) · Line Hz starts at 37.5 (range 12.5–150)

Tune Peak V to 8.6 and Pulse Hz to 100 within ±8%.

**Optional bench**

Wire a full bridge with a floating AC secondary. Trace both half cycles.

Over 0.04 s, target R6 final voltage 0 V, RMS current 0.011446 A, source RMS demand 0.011446 A. Match readings and samples within 2% at full and 85% drive.

### 1.6 · Voltage references

Use a Zener diode to hold a reference voltage.

The calibration rail drops when I plug in the meter.

R Ω starts at 525 (range 87.5–1050) · Load mA starts at 15 (range 3–36)

Tune Zener mA to 8 and Resistor mW to 140 within ±8%.

**Optional bench**

Keep a reverse-biased Zener above its knee even when supply falls.

Over 0.01 s, target R4 final voltage 5.1464 V, RMS current 0.010293 A, source RMS demand 0.019582 A. Match readings and samples within 2% at full and 85% drive.

### 1.7 · BJT bias

Find the active region of a bipolar junction transistor.

The microphone transistor sits against a supply rail.

β starts at 60 (range 30–360) · Ib µA starts at 37.5 (range 12.5–150)

Tune Collector mA to 6 and Vc V to 6 within ±8%.

**Optional bench**

Set the collector load and check the active region.

Over 0.01 s, target R4 final voltage 6 V, RMS current 0.006 A, source RMS demand 0.006 A. Match readings and samples within 2% at full and 85% drive.

### 1.8 · BJT switch

Check sink current and collector headroom on a relay driver.

**Required bench**

Check sink current and collector headroom on a relay driver.

Over 0.01 s, target R4 final voltage 4.4 V, RMS current 0.002 A, source RMS demand 0.002 A. Match readings and samples within 2% at full and 85% drive.

### 1.9 · Small-signal gain

Compare a weak waveform with its amplified output.

A whisper barely moves the trace on the scope.

Ic µA starts at 780 (range 130–1560) · Rc kΩ starts at 1.5 (range 0.5–6)

Tune gm mS to 20 and Gain magnitude to 40 within ±8%.

**Optional bench**

Inject a small sine through a base resistor and measure collector swing.

Over 0.02 s, target R5 final voltage 4.5455 V, RMS current 0.0045907 A, source RMS demand 0.0045907 A. Match readings and samples within 2% at full and 85% drive.

### 1.10 · MOSFET sensor switch

Control a MOSFET with gate voltage, then measure the charging voltage of the sensor capacitor.

Pull the drain below 2 V by adjusting the NMOS gate from 0–5 V. Use a 10 V supply and 1 kΩ pull-up.

**Required bench**

Control a MOSFET with gate voltage, then measure the charging voltage of the sensor capacitor.

Over 0.012 s, target C4 final voltage 2.8173 V, RMS current 0.0029519 A, source RMS demand 0.0032145 A. Match readings and samples within 2% at full and 85% drive.

### 1.11 · Operational amplifiers

Set closed-loop gain with a resistor pair.

The inspection camera needs a larger positive output without inverting the image signal.

Rf kΩ starts at 20 (range 10–120) · Rg kΩ starts at 12.5 (range 2.5–30)

Tune Output V to 1 and Divider µA to 20 within ±8%.

**Optional bench**

Check the noninverting amplifier feedback divider at a fixed output.

Over 0.01 s, target R3 final voltage 0.2 V, RMS current 0.00002 A, source RMS demand 0.00002 A. Match readings and samples within 2% at full and 85% drive.

### 1.12 · Oscillators and filters

Generate a tone and shape its spectrum.

The tone generator runs above the passband of our filter.

R kΩ starts at 24 (range 4–48) · C nF starts at 7.5 (range 2.5–30)

Tune Tone Hz to 994.72 and Transmission to 0.70898 within ±8%.

**Optional bench**

Tune the frequency-selective series and shunt arms of a Wien bridge.

Over 0.003 s, target R5 final voltage -0.0012412 V, RMS current 0.000014122 A, source RMS demand 0.000020249 A. Match readings and samples within 2% at full and 85% drive.

## 2 · Spaceship Construction

### Tutorial practice

1. 10 V supply, 3 mA and 2 kΩ. Collector volts?

2. Noninverting gain with 9 kΩ feedback and 3 kΩ to ground?

3. An RC corner is 600 Hz. Double C. New corner in Hz?

### 2.1 · Power and Signal Systems

Repair a rectifier, smoothing capacitor and regulator for the instrument bus.

Install a full bridge and regulator. Keep the regulator input at or above 7 V and the radio at 5 V throughout both cycles.

**Required bench**

Repair the rectifier and reservoir before the regulator. Limit ripple during the second cycle.

Over 0.04 s, target R4 final voltage 6.026 V, RMS current 0.05457 A, source RMS demand 0.40474 A. Match readings and samples within 2% at full and 85% drive.

### 2.2 · Battery monitor

Scale pack voltage with a loaded divider.

Connecting the flight computer pulls the battery monitor below its expected voltage.

Top kΩ starts at 17.5 (range 8.75–105) · Bottom kΩ starts at 7.5 (range 2.5–30)

Tune Sense V to 3.84 and Drain mA to 0.576 within ±4%.

**Required bench**

Restore the loaded battery monitor. Include the input resistance of the meter.

Over 0.01 s, target R4 final voltage 3.84 V, RMS current 0.000192 A, source RMS demand 0.000576 A. Match readings and samples within 2% at full and 85% drive.

### 2.3 · Reference rail

Set the bias for a voltage reference.

The propulsion reference wanders when the regulator warms.

R₁ Ω starts at 375 (range 62.5–750) · R₂ Ω starts at 937.5 (range 187.5–2250)

Tune Vout V to 5 and Bias mA to 5 within ±4%.

**Required bench**

Reconstruct the regulator sense network and verify the reference tap under line variation.

Over 0.01 s, target R3 final voltage 1.25 V, RMS current 0.005 A, source RMS demand 0.005 A. Match readings and samples within 2% at full and 85% drive.

### 2.4 · Sensor bias

Establish a transistor operating point.

The temperature probe drifts as the transistor warms.

Vb V starts at 1.85 (range 0.925–11.1) · Re kΩ starts at 1.125 (range 0.375–4.5)

Tune Ve V to 3 and Ie mA to 2 within ±4%.

**Required bench**

Restore the follower bias. Retain emitter degeneration when the supply changes.

Over 0.01 s, target R4 final voltage 2.998 V, RMS current 0.0019987 A, source RMS demand 0.0019789 A. Match readings and samples within 2% at full and 85% drive.

### 2.5 · Bias divider

Reconstruct a loaded base divider for the hangar microphone.

**Required bench**

Reconstruct a loaded base divider for the hangar microphone.

Over 0.01 s, target R6 final voltage 4.2285 V, RMS current 0.001922 A, source RMS demand 0.0022056 A. Match readings and samples within 2% at full and 85% drive.

### 2.6 · Reference buffer

Connect the follower and verify the current delivered to its load.

**Required bench**

Connect the follower and verify the current delivered to its load.

Over 0.01 s, target R5 final voltage 4.4156 V, RMS current 0.0036796 A, source RMS demand 0.007524 A. Match readings and samples within 2% at full and 85% drive.

### 2.7 · Instrument amplifier

Set an op-amp gain for the pressure sensor.

The pressure bridge produces a tiny differential reading on top of a large common voltage.

Rg kΩ starts at 1.5 (range 0.25–3) · Vref V starts at 0.9 (range 0.3–3.6)

Tune Gain to 51 and Output V to 1.71 within ±4%.

**Required bench**

Balance the two input paths of the pressure bridge and verify the differential pickup.

Over 0.01 s, target R6 final voltage -0.012314 V, RMS current 1.2314e-7 A, source RMS demand 0.0049876 A. Match readings and samples within 2% at full and 85% drive.

### 2.8 · Noise suppression

Reject switching ripple with a passive filter.

The pump injects a ten kilohertz whine into the science sensor.

R kΩ starts at 5 (range 2.5–30) · C nF starts at 12.5 (range 2.5–30)

Tune Delay µs to 100 and Ripple ratio to 0.15718 within ±4%.

**Required bench**

Stop switching ripple reaching the ADC. Account for input loading.

Over 0.0005 s, target R4 final voltage -0.15166 V, RMS current 0.0000011976 A, source RMS demand 0.000068724 A. Match readings and samples within 2% at full and 85% drive.

### 2.9 · Hum filter

Recover the loaded RC input filter feeding the amplifier.

**Required bench**

Recover the loaded RC input filter feeding the amplifier.

Over 0.05 s, target R4 final voltage -0.16935 V, RMS current 0.000007631 A, source RMS demand 0.000060603 A. Match readings and samples within 2% at full and 85% drive.

### 2.10 · Pilot oscillator

Build a stable reference tone.

The pilot oscillator skips pulses on the bench.

A kΩ starts at 6 (range 1–12) · B kΩ starts at 7.5 (range 2.5–30)

Tune Hz to 6000 and Duty % to 58.333 within ±4%.

**Required bench**

Exercise the timing capacitor under alternating charge and discharge commands.

Over 0.001 s, target R4 final voltage 0.48462 V, RMS current 0.00010857 A, source RMS demand 0.00020066 A. Match readings and samples within 2% at full and 85% drive.

### 2.11 · Receiver stages

Match an amplifier to a detector.

The detector loads our preamplifier and cuts the received amplitude.

Gain starts at 15 (range 7.5–90) · Rs kΩ starts at 1.5 (range 0.5–6)

Tune Detector mV to 500 and Open mV to 600 within ±4%.

**Required bench**

Match the detector to the preamp through a coupling capacitor.

Over 0.01 s, target R5 final voltage 1.9081e-14 V, RMS current 4.2421e-9 A, source RMS demand 4.2421e-9 A. Match readings and samples within 2% at full and 85% drive.

### 2.12 · Power acceptance

Check regulator heating under load.

The regulator overheats under the cabin test load.

Load A starts at 0.75 (range 0.125–1.5) · θ °C/W starts at 15 (range 3–36)

Tune Heat W to 3.5 and Junction °C to 67 within ±4%.

**Required bench**

Validate the pass transistor and load before accepting the cabin supply. Observe headroom and heat.

Over 0.01 s, target R4 final voltage 5.0748 V, RMS current 0.050748 A, source RMS demand 0.050495 A. Match readings and samples within 2% at full and 85% drive.

## 3 · Space Expedition

### Tutorial practice

1. Two linear stages have gains 6 and 4. Total gain?

2. A = 100, feedback fraction 0.04. Closed-loop gain?

3. Phase is −140° at crossover. Margin in degrees?

### 3.1 · Signal Recovery

Recover a faint beacon by biasing a transistor amplifier.

Connect the beacon. Set the collector to 5 V at rest and recover a 2 V peak-to-peak signal without clipping.

**Required bench**

Diagnose gain loss under supply sag. Keep the collector away from both rails and check the loaded AC output.

Over 0.02 s, target R7 final voltage 3.7889 V, RMS current 0.00042013 A, source RMS demand 0.005448 A. Match readings and samples within 2% at full and 85% drive.

### 3.2 · Thermal drift

Compensate for changing transistor bias.

Sunlight heats the receiver by forty degrees. The collector now clips the peaks of the navigation signal.

Vb V starts at 1.31 (range 0.655–7.86) · Re kΩ starts at 1.25 (range 0.25–3)

Tune Hot mA to 2 and Shift µA to 80 within ±1.5%.

**Required bench**

Recover hot bias using emitter degeneration. Check the 0.62 V knee and the collector resistor at two rail voltages.

Over 0.01 s, target R5 final voltage 3.9637 V, RMS current 0.0019818 A, source RMS demand 0.0019818 A. Match readings and samples within 2% at full and 85% drive.

### 3.3 · Sensor isolation

Buffer a high-impedance science probe.

The probe cable breaks its shield. The spare buffer has finite input resistance and its bias current corrupts weak samples.

Input MΩ starts at 9.5 (range 4.75–57) · Bias nA starts at 3.75 (range 1.25–15)

Tune Signal V to 0.95 and Offset mV to 4.75 within ±1.5%.

**Required bench**

Guard the science probe. Restore the high impedance MOS stage and measure the loaded output under two sensor drives.

Over 0.01 s, target R6 final voltage 3.0335 V, RMS current 0.0020223 A, source RMS demand 1.25e-7 A. Match readings and samples within 2% at full and 85% drive.

### 3.4 · Antenna matching

Transfer a weak signal into the receiver.

Ice detunes the antenna. The crew needs a narrow resonance at the relay frequency before the next contact window.

L µH starts at 5 (range 2.5–30) · C pF starts at 75 (range 25–300)

Tune Resonance kHz to 5032.9 and Width kHz to 159.15 within ±1.5%.

**Required bench**

Recover antenna resonance. Keep cable losses in series with the coil and verify the loaded receiver response.

Over 0.000001 s, target R5 final voltage 0.024791 V, RMS current 0.0013387 A, source RMS demand 0.0013387 A. Match readings and samples within 2% at full and 85% drive.

### 3.5 · Interference hunt

Reject a narrow unwanted tone.

The cooling pump masks the distress tone. A broad filter would also erase the medical channel on the adjacent band.

R kΩ starts at 12 (range 2–24) · Q starts at 15 (range 5–60)

Tune Notch Hz to 1989.4 and Width Hz to 99.472 within ±1.5%.

**Required bench**

Reject the pump tone with a series LC trap to chassis. Preserve a finite loss path and measure the residual.

Over 0.003 s, target R6 final voltage 0.0028738 V, RMS current 0.0000033453 A, source RMS demand 0.00069286 A. Match readings and samples within 2% at full and 85% drive.

### 3.6 · Beacon tracker

Retune a drifting frequency reference.

Doppler shift moves the beacon away from the tracking oscillator. The tracking voltage must stay inside the converter range.

Slope Hz/V starts at 150 (range 25–300) · Control V starts at 1.5 (range 0.5–6)

Tune Tone Hz to 1000 and Reserve Hz to 130 within ±1.5%.

**Required bench**

Filter control ripple before the tuning input without losing the DC tracking voltage.

Over 0.01 s, target R6 final voltage 1.8191 V, RMS current 0.000013466 A, source RMS demand 0.00056269 A. Match readings and samples within 2% at full and 85% drive.

### 3.7 · Emergency supply

Estimate the hold-up time during a power interruption.

The relay opens during battery changeover. The oscillator needs stored energy to hold its rail while the backup contact closes.

C µF starts at 705 (range 117.5–1410) · Load mA starts at 25 (range 5–60)

Tune Hold ms to 23.5 and Usable mJ to 2.115 within ±1.5%.

**Required bench**

Bridge a supply interruption. Isolate the source with a diode, then check reservoir discharge and load current.

Over 0.04 s, target R5 final voltage 4.5937 V, RMS current 0.017289 A, source RMS demand 0.13231 A. Match readings and samples within 2% at full and 85% drive.

### 3.8 · Rail collapse

Test a loaded reference against reduced solar voltage and ripple.

**Required bench**

Test a loaded reference against reduced solar voltage and ripple.

Over 0.04 s, target R6 final voltage 4.6549 V, RMS current 0.0050648 A, source RMS demand 0.034969 A. Match readings and samples within 2% at full and 85% drive.

### 3.9 · Audio recovery

Extract speech from a modulated carrier.

The rescue transmission sounds broken. Our envelope detector must suppress carrier ripple without losing speech between peaks.

R kΩ starts at 5 (range 2.5–30) · C nF starts at 7.5 (range 2.5–30)

Tune After 10 µs to 0.90484 and After 200 µs to 0.13534 within ±1.5%.

**Required bench**

Reconstruct the envelope detector and a second smoothing pole. Check recovery over several cycles.

Over 0.002 s, target R8 final voltage 1.8601 V, RMS current 0.00019744 A, source RMS demand 0.0010953 A. Match readings and samples within 2% at full and 85% drive.

### 3.10 · Line coupling

Restore DC isolation and the AC passband of a two-section link.

**Required bench**

Restore DC isolation and the AC passband of a two-section link.

Over 0.008 s, target R7 final voltage 0.088726 V, RMS current 0.000056653 A, source RMS demand 0.00031409 A. Match readings and samples within 2% at full and 85% drive.

### 3.11 · Emergency audio

Recover a degenerated amplifier stage and its AC output path.

**Required bench**

Recover a degenerated amplifier stage and its AC output path.

Over 0.008 s, target R7 final voltage 1.8148 V, RMS current 0.00076607 A, source RMS demand 0.0023377 A. Match readings and samples within 2% at full and 85% drive.

### 3.12 · Home signal

Rebuild the complete link to the academy.

The last relay is below the horizon. Two surviving receiver stages must share gain without overloading the first stage.

Preamp A starts at 37.5 (range 6.25–75) · Driver B starts at 7.5 (range 2.5–30)

Tune Intermediate mV to 100 and Final mV to 1000 within ±1.5%.

**Required bench**

Restore both transistor stages of the relay. Check collector loading and the effect of supply sag on the final receiver.

Over 0.01 s, target R8 final voltage 5.538 V, RMS current 0.0005538 A, source RMS demand 0.0094333 A. Match readings and samples within 2% at full and 85% drive.

## Ranked design projects

Core · Build a lamp driver. Feed the 100 Ω load R3 through a limiting resistor from 6 V for 15 mA.

Advanced · Drive the LED forward from 5 V through the assigned current limiter. Put its cathode at ground.

Expert · Bias an NPN with the current source feeding its base. Ground the emitter and power the collector through R4 from 12 V.

## Duel questions

1. A diode drops 2 V at 15 mA. Power in mW?

2. A 9 V supply drives a 3 V LED through 300 Ω. Current in mA?

3. A full-wave bridge runs on 60 Hz AC. Ripple frequency in Hz?

4. A bridge receives 10 V peak. Two conducting diodes each drop 0.7 V. Peak output in V?

5. A 5 V Zener and load share a 12 mA feed. The load uses 8 mA. Zener current in mA?

6. An active BJT has β = 120 and base current 25 µA. Collector current in mA?

7. A 2 kΩ collector resistor carries 2 mA from 12 V. Collector voltage in V?

8. An NMOS gate is at 5 V and its source is at 2 V. Vgs in V?

9. Ideal noninverting op-amp with 18 kΩ feedback and 2 kΩ to ground. Gain?

10. Two linear stages have gains of −3 and −5. Overall gain?

11. A 12 V supply biases a BJT via 2 kΩ at its collector. β=100, IB=20 µA, VE=1 V. VCE in V?

12. A +4 gain stage feeds an ideal inverting stage with Rin=3 kΩ and Rf=15 kΩ. Output for 80 mV input in V?

13. A full-wave 50 Hz supply drives 60 mA. Using linear discharge, capacitance for 0.5 V ripple in µF?

14. NMOS saturation current is 2 mA at VGS=3 V. VT=1 V. Square-law current at VGS=6 V in mA?

15. A common-emitter stage has gm=40 mS, collector resistor 3 kΩ and AC load 6 kΩ. Ignore ro and degeneration. Signed gain?

16. A 2 MHz single-pole op-amp uses 19 kΩ feedback and 1 kΩ to ground in noninverting mode. Approximate bandwidth in kHz?

17. An ideal summing inverter takes 1 V via 10 kΩ and −2 V via 5 kΩ. Feedback is 20 kΩ. Output in V?

18. An ideal 6 V Zener is fed by 15 V through 300 Ω with a 600 Ω load. Zener dissipation in mW?
