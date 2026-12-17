import {expansion} from './extensions.ts'
import type {Subject} from './academy'

export const chapterNames=['The Academy','Spaceship Construction','Space Expedition'] as const
export const chapterScenes=['classroom','hangar','orbit'] as const
export const chapterGoals=['Learn the basics at the academy bench.','Build and test the ship in the hangar.','Launch into orbit and keep the crew on course.']
export const chapters=[0,1,2] as const
export type Chapter=typeof chapters[number]
export function isChapter(i:number):i is Chapter{return i===0||i===1||i===2}
export const digitalGroups=[[0,1,2,3,4,5],[6,7,8],[9]]
export function digitalChapter(i:number):Chapter{return i<6?0:i<9?1:2}

type Entry=[title:string,description:string]
type Plan=[Entry,Entry,Entry,Entry,Entry,Entry,Entry,Entry,Entry]
const plans:Record<Subject,[Plan,Plan,Plan]>={
  digital:[
    [
      ['Signals and logic gates','Join Kai and Mira for six bench exercises, from a switch to a mismatch detector.'],
      ['Binary messages','Translate crew messages between decimal and binary.'],
      ['Truth table design','Derive gate networks from required output rows.'],
      ['Logic minimization','Factor a redundant expression to reduce gate count.'],
      ['Data selectors','Route sensor bits through multiplexers.'],
      ['Address decoding','Select one memory location from address bits.'],
      ['State storage','Capture a command in a flip-flop.'],
      ['Register transfers','Move a word between clocked registers.'],
      ['Timing practical','Compare the delays of two clocked samples.']
    ],[
      ['Flight computer','Simplify the flight display and build half and full adders in three practicals.'],
      ['Arithmetic unit','Select addition or subtraction for the navigation bus.'],
      ['Parity transmitter','Protect outgoing telemetry with a check bit.'],
      ['Sensor hub','Share a single bus between instruments.'],
      ['Memory bank','Connect register storage to the flight computer.'],
      ['Clock distribution','Coordinate timing across the command deck.'],
      ['Launch counter','Design a synchronous count-up timer.'],
      ['Sequencer','Order the launch checks with a state machine.'],
      ['Integration test','Trace a corrupted word through the assembled ship.']
    ],[
      ['Orbital docking','Check the alignment sensors and the pilot’s key before authorizing docking.'],
      ['Telemetry fault','Find parity errors in a damaged transmission.'],
      ['Clock recovery','Synchronize an incoming stream with the ship clock.'],
      ['Memory rescue','Switch to spare storage on a read fault.'],
      ['Bus contention','Isolate conflicting instrument drivers.'],
      ['Range arithmetic','Detect overflow in the ranging computer.'],
      ['Beacon code','Recognize the station’s binary signature.'],
      ['Return sequence','Repair the state transitions for re-entry.'],
      ['Landing clearance','Vote across redundant landing sensors.']
    ]
  ],
  analog:[
    [
      ['The First Circuit','Wire a DC lamp and explore voltage, current, resistance and Ohm’s law.'],
      ['Inside a semiconductor','Explore charge carriers and a junction’s depletion region.'],
      ['Diode curves','Measure forward conduction and diode heating.'],
      ['Rectification','Turn alternating voltage into pulses with a bridge.'],
      ['Voltage references','Use a Zener diode to hold a reference voltage.'],
      ['Transistor bias','Find the active region of a bipolar transistor.'],
      ['Small-signal gain','Compare a weak waveform with its amplified output.'],
      ['Operational amplifiers','Set closed-loop gain with a resistor pair.'],
      ['Oscillators and filters','Generate a tone and shape its spectrum.']
    ],[
      ['Power and Signal Systems','Repair a rectifier, smoothing capacitor and regulator for the instrument bus.'],
      ['Battery monitor','Scale pack voltage with a loaded divider.'],
      ['Reference rail','Set the bias for a voltage reference.'],
      ['Sensor bias','Establish a transistor operating point.'],
      ['Instrument amplifier','Set an op-amp gain for the pressure sensor.'],
      ['Noise suppression','Reject switching ripple with a passive filter.'],
      ['Pilot oscillator','Build a stable reference tone.'],
      ['Receiver stages','Match an amplifier to a detector.'],
      ['Power acceptance','Check regulator heating under load.']
    ],[
      ['Signal Recovery','Recover a faint beacon by biasing a transistor amplifier.'],
      ['Antenna matching','Transfer a weak signal into the receiver.'],
      ['Interference hunt','Reject a narrow unwanted tone.'],
      ['Thermal drift','Compensate for changing transistor bias.'],
      ['Beacon tracker','Retune a drifting frequency reference.'],
      ['Sensor isolation','Buffer a high-impedance science probe.'],
      ['Emergency supply','Estimate the hold-up time during a power interruption.'],
      ['Audio recovery','Extract speech from a modulated carrier.'],
      ['Home signal','Rebuild the complete link to the academy.']
    ]
  ],
  network:[
    [
      ['The Circuit Investigation','Build series and parallel circuits and trace current, voltage and power.'],
      ['Junctions and loops','Use Kirchhoff’s current law (KCL) at a node and voltage law (KVL) around a loop.'],
      ['Series and parallel networks','Find equivalent resistance and apply voltage and current division.'],
      ['Node and mesh analysis','Solve for node voltages and independent mesh currents.'],
      ['Source transformation','Exchange a voltage source and series resistance for a parallel current source model.'],
      ['Thévenin and Norton','Reduce a network to equivalent sources at two terminals.'],
      ['Superposition','Separate the effects of independent sources in a linear network.'],
      ['Maximum power transfer','Match the load to a resistive source and check delivered power.'],
      ['Storage and transients','Study capacitor and inductor fundamentals through RC and RL transient analysis.']
    ],[
      ['The Power Distribution Network','Repair the ship’s bus using node and mesh analysis and source transformation.'],
      ['Branch budget','Allocate current between the cabin and flight deck.'],
      ['Loaded dividers','Compensate for sensor loading on a reference node.'],
      ['Supernodes','Solve the floating battery connection between two rails.'],
      ['Supermeshes','Find the loop currents around a regulated branch.'],
      ['Delta to star','Simplify the three-way junction in the power harness.'],
      ['Bridge balance','Isolate a cable fault with a Wheatstone bridge.'],
      ['Capacitor startup','Predict the charging transient when the backup bus connects.'],
      ['Relay shutdown','Estimate current decay in an inductive coil.']
    ],[
      ['The Energy Recovery Mission','Combine two solar sources and match the rescue load for maximum power.'],
      ['Eclipse reserve','Calculate how long stored charge can sustain the radio.'],
      ['Cross-feed fault','Locate a reverse current using superposition.'],
      ['Terminal testing','Identify a damaged supply from two external measurements.'],
      ['Load priority','Trade peak transfer against energy efficiency.'],
      ['Pulse response','Trace an RC sensor after a short pulse.'],
      ['Inductive recovery','Track stored energy through an RL switching event.'],
      ['Resonance warning','Measure damping in the RLC distribution filter.'],
      ['Return to sunlight','Sequence the restart of the ship’s power networks.']
    ]
  ],
  control:[
    [
      ['The Autonomous Robot','Give Pip a position command and compare open and closed loops.'],
      ['Measuring motion','Relate sensor readings to actual rover position.'],
      ['System models','Build a mathematical model of the wheel drive.'],
      ['Transfer functions','Connect input and output in the Laplace domain.'],
      ['Block reduction','Simplify cascaded blocks and feedback paths.'],
      ['First-order response','Measure a time constant after a command step.'],
      ['Second-order response','Relate damping to oscillation and overshoot.'],
      ['Tracking accuracy','Compare steady errors for different commands.'],
      ['Time-domain practical','Predict rise time and final speed on the rover.']
    ],[
      ['Navigation Control','Connect a heading sensor and tune steering gain on the test stand.'],
      ['Thruster model','Identify actuator lag from test data.'],
      ['Stability criteria','Check a characteristic equation with Routh–Hurwitz.'],
      ['Root locus','Track closed-loop poles as gain changes.'],
      ['Frequency sweep','Measure gain and phase across frequencies.'],
      ['Bode plots','Read crossover frequency and phase margin.'],
      ['Nyquist test','Inspect the loop around the critical point.'],
      ['PID tuning','Balance proportional, integral and derivative actions.'],
      ['Flight rehearsal','Test the navigation loop with a changing payload.']
    ],[
      ['Stabilize the Ship','Correct the feedback sign and settle a disturbed attitude with proportional control.'],
      ['Gyro drift','Separate sensor bias from real rotation.'],
      ['Cargo shift','Re-estimate inertia after a payload transfer.'],
      ['Disturbance rejection','Counter a persistent external torque.'],
      ['Delayed commands','Evaluate the effect of communication lag.'],
      ['Fuel limits','Handle actuator saturation during a course change.'],
      ['Approach guidance','Coordinate position and velocity loops.'],
      ['Backup autopilot','Transfer control between redundant sensors.'],
      ['Precision landing','Follow the descent profile under changing load.']
    ]
  ]
}
export function levels(subject:Subject,chapter:Chapter){
  const extra=subject==='network'?[]:expansion[subject].slice(chapter*3,chapter*3+3)
  return [...plans[subject][chapter],...extra].map(([title,description],i)=>({title,description,number:i+1,locked:false}))
}
