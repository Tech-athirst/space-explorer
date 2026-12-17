import type {CourseSubject} from './academy.ts'
export type LessonPlan={
  name:string,story:string,concept:string,formula:string,
  clip:number,steps:string[],practice:[string,number,string][]
}
export const tutorials:Record<CourseSubject,LessonPlan[]>={
 digital:[
  {name:'From switches to decisions',story:'The academy lift moved while its door was open. Mira has disconnected the motor. Make the indicator safe before she reconnects it.',
   concept:'A wire carries a bit. LOW is 0 and HIGH is 1. A switch sets a bit and an LED shows it. AND needs both inputs, OR needs either, and NOT flips one. A truth table lists every possible input word.',
   formula:'n switches → 2ⁿ rows. XOR is 1 when the bits differ.',clip:1,
   steps:['Try a two-seat taxi. A and B mean the seats are occupied. The driver wants a lamp when exactly one seat is free.','List 00, 01, 10, 11. Only 01 and 10 have one empty seat. That is XOR.','In the construction area, connect each switch to one XOR input. Wire its output to the LED. Toggle both switches and check all four rows.'],
   practice:[['Three switches can each be OFF (0) or ON (1). How many rows does a truth table need to show every possible combination of their states?',8,'Each additional switch doubles the number of combinations.'],['A = 1, B = 0. What is A AND B?',0,'AND requires both switches.'],['What does NOT (0 OR 0) produce?',1,'Evaluate OR first and invert the result.']]},
  {name:'Remembering a signal',story:'The telemetry lamp blinks too quickly for Kai to read. Capture the command on a clock edge and hold it while the next message arrives.',
   concept:'An enabled latch follows D while open. A D flip-flop samples only on a rising edge. Registers group bits. A shift register passes each old bit to the next stage. A binary counter increments once per enabled edge and wraps after its last word.',
   formula:'Q⁺ = enable ? D : Q     ·     n-bit count⁺ = (count + 1) mod 2ⁿ',clip:5,
   steps:['Imagine two buckets in a line. Both start empty, 00. On a tick the first takes D and the second takes the old first bit.','With D = 1 the first edge gives 10. Lower D before the next edge and the pair becomes 01.','In the editor connect a switch to DFF, then a second DFF to the first output. Connect the second output to the lamp. Use Step one cycle twice.'],
   practice:[['A closed latch holds 1. D falls to 0. What is Q?',1,'A closed latch retains its old value.'],['A two-bit counter starts at 3. What is its value after one enabled edge?',0,'There are only four states.'],['How many rising edges move a new bit from the input to the output of three cascaded D flip-flops?',3,'All stages sample their old inputs together.']]},
  {name:'Design a flight controller',story:'The drone bay receives a noisy launch command. A single pulse must never open the doors. Build a controller that distinguishes a request from a confirmed action.',
   concept:'An FSM combines stored state with logic that computes the next state. A Moore output depends on state. A Mealy output also sees live inputs. Merge equivalent states only when every input gives compatible outputs and transitions.',
   formula:'Tclock ≥ tCQ + longest logic delay + setup time (zero skew)',clip:22,
   steps:['For a conveyor, use IDLE, CHECK and RUN. Two consecutive ready samples permit RUN. A failed check returns to IDLE.','Three states require two bits. Reserve the unused word for recovery. For a live stop, mask RUN immediately and clear the register on the next edge.','If clock-to-Q takes 2 ns, logic 6 ns and setup 1 ns, allow at least 9 ns. Factor repeated gates or pipeline a long path, accounting for the added cycle.'],
   practice:[['Minimum binary state bits for five distinct states?',3,'Two bits encode just four states.'],['Clock-to-Q 1 ns, logic 5 ns, setup 2 ns. Minimum period in ns?',8,'Add the three delays.'],['A live abort masks RUN immediately. How many edges must pass before this mask acts?',0,'The mask is a combinational path.']]}
 ],
 analog:[
  {name:'Ohm’s law, KVL and KCL',story:'Nia has two instruments on one supply. Check the voltage across each and the current in the shared feed before connecting the instruments.',
   concept:'Voltage is the electrical potential difference between two points. Current is charge flowing per second. Resistance limits current. In series, the same current flows through each resistor and voltage drops add up to the supply (Kirchhoff’s voltage law, KVL). Parallel branches share voltage. At their junction the incoming current equals the sum of outgoing currents (Kirchhoff’s current law, KCL).',
   formula:'I = V/R · P = VI · Vs = Vfeed + Vbranch · Ifeed = IA + IB',clip:1,
   steps:['Connect a 9 V source through a 1 kΩ feed resistor to two parallel 1 kΩ loads. Their combined resistance is 500 Ω, since equal branches each carry half the total current.',
     'Total resistance is 1.5 kΩ. The feed carries 9 V / 1.5 kΩ = 6 mA. The feed drops 6 V, leaving 3 V across each branch. Check KVL with 6 V + 3 V = 9 V.',
     'Each branch draws 3 V / 1 kΩ = 3 mA. Check KCL with 3 mA + 3 mA = 6 mA. Now try the 6 V supply in the demo and adjust the feed resistance.'],
   practice:[['A 6 V source feeds 2 kΩ. Current in mA?',3,'Volts divided by kilo-ohms gives milliamps.'],['Two series resistors share a 12 V supply. One drops 5 V. What voltage in volts is across the other?',7,'KVL means both drops add to the supply voltage.'],['A junction receives 15 mA. One of its two outgoing branches carries 6 mA. How many mA leave through the second branch?',9,'KCL means the two outgoing currents sum to the incoming current.']]},
  {name:'Amplify without clipping',story:'The hangar microphone sends a distorted test call. Set a quiet operating point and find a gain that leaves room for both peaks.',
   concept:'Bias sets the no-signal collector voltage. The collector resistor converts current changes to inverted voltage changes. Negative feedback in an op-amp trades gain for predictable response. A first-order low-pass falls by about 3 dB at its corner.',
   formula:'Vc = Vcc − Ic Rc · noninverting gain = 1 + Rf/Rg · fc = 1/(2πRC)',clip:6,
   steps:['With 8 V rails choose a collector voltage near 4 V. A 2 kΩ collector resistor then needs 2 mA.','At β = 100 that means a 20 µA base current. Increase drive and look for the collector approaching saturation.','A separate noninverting buffer with Rf = 6 kΩ and Rg = 2 kΩ has gain 4. A 0.1 V input gives 0.4 V if the rails allow it.'],
   practice:[['10 V supply, 3 mA and 2 kΩ. Collector volts?',4,'Subtract the resistor drop from the supply.'],['Noninverting gain with 9 kΩ feedback and 3 kΩ to ground?',4,'Add one to the resistor ratio.'],['An RC corner is 600 Hz. Double C. New corner in Hz?',300,'Frequency scales inversely with capacitance.']]},
  {name:'Protect the receiver',story:'The expedition antenna picks up a strong local transmitter. Rescue the weak signal without clipping the first stage or making the feedback loop oscillate.',
   concept:'Cascaded gains multiply. A stage clipped by its rails loses information permanently. Negative feedback reduces sensitivity to gain changes. Extra poles add phase lag and can turn correction into reinforcement near crossover.',
   formula:'Acl = A/(1 + Aβ) · phase margin = 180° + loop phase at unity gain',clip:23,
   steps:['A 20 mV input needs 1 V. The total gain is 50. If stage one can swing 0.3 V, its gain cannot exceed 15.','Try 10 followed by 5. The intermediate signal is 0.2 V. Reversing the gain split changes headroom and noise sensitivity.','Check stability independently. At −125° loop phase the margin is 55°. A dominant pole can reduce crossover frequency and improve margin at the cost of bandwidth.'],
   practice:[['Two linear stages have gains 6 and 4. Total gain?',24,'Multiply stage gains.'],['A = 100, feedback fraction 0.04. Closed-loop gain?',20,'Divide A by 1 + Aβ.'],['Phase is −140° at crossover. Margin in degrees?',40,'Measure the distance to −180°.']]}
 ],
 control:[
  {name:'Close the loop',story:'Pip overshoots a painted stop line. Tess needs a controller that can sense the remaining distance before sending the next command.',
   concept:'A plant converts input to output. Its transfer function is Y(s)/U(s) with zero initial conditions. In an open loop a command travels forward only. Close the loop by subtracting the sensor output at the summing junction.',
   formula:'Forward path L = CG · negative feedback T = L/(1 + LH)',clip:3,
   steps:['A heater has steady gain 2. A command of 3 produces 6 without a sensor.','With unity feedback and proportional gain 1, y = 2(3 − y). Rearrange to 3y = 6, so y = 2.','In the diagram editor inspect the summing signs. Change proportional gain, then compare the step input and scope output.'],
   practice:[['Two cascaded gains 2 and 5. Forward gain?',10,'Series gains multiply.'],['Reference 8, measured 6. Error with negative feedback?',2,'Subtract the measurement.'],['Forward gain 3 and unity feedback. Output for a steady command of 8?',6,'Multiply the command by 3/(1+3).']]},
  {name:'Read the response',story:'A faster camera mount is shaking the image. Compare pole location, tracking error and the time trace before choosing a gain.',
   concept:'Stable continuous-time poles lie left of the imaginary axis. Root locus tracks closed-loop poles as gain changes. Rise time measures speed, overshoot measures the peak excess and settling time checks the final band. Bode plots show magnitude in dB and phase versus logarithmic frequency.',
   formula:'G = K/[s(s+2)] · poles = −1 ± √(1−K) · Bode magnitude = 20 log₁₀ |G(jω)|',clip:12,
   steps:['Close a unity loop around K/[s(s+2)]. Its characteristic equation is s²+2s+K = 0.','At K = 2 the poles are −1 ± j. Raising K moves them vertically, so the oscillation frequency rises without faster exponential decay.','Read the open-loop phase at 0 dB. A smaller phase margin suggests less damping. For a stable finite DC loop gain L, unit-step tracking error is 1/(1+L).'],
   practice:[['A step settles at 10 after peaking at 12. Overshoot percentage?',20,'Divide the excess by the final value and multiply by 100.'],['Magnitude ratio 10. Gain in dB?',20,'Use 20 times the base-ten logarithm.'],['Stable unity loop with DC gain 4 and command 10. Final error?',2,'Divide the command by 1 plus DC gain.']]},
  {name:'Coordinate two loops',story:'A cargo pod changes mass during descent. Tune the inner velocity loop before asking the outer position controller to settle the pod.',
   concept:'State space tracks internal variables with x′ = Ax + Bu and y = Cx + Du. State feedback u = r − Kx moves the poles of A − BK. Keep the inner loop faster than the outer loop. Integral action removes persistent error but can wind up. Filter derivative action to limit noise.',
   formula:'Velocity v′ = −av + bu · closed pole = −(a + bK) · position p′ = v',clip:21,
   steps:['Take a = 2 and b = 1. To place the inner pole at −8, choose K = 6.','The velocity time constant is 0.125 s. Start with an outer loop several times slower and compare effort with settling time.','Inject a disturbance. Increase damping if the response rings. Check that the control demand fits the actuator before increasing integral gain.'],
   practice:[['For v′ = −av + bu and u = −Kv, with a = 3, b = 2 and K = 2, what is the closed-loop pole?',-7,'Use −(a + bK).'],['A velocity pole is −5 per second. Time constant in seconds?',.2,'Take the reciprocal of the decay rate.'],['For p′ = v and constant v = 3 m/s, distance in 4 s?',12,'Integrate velocity over the interval.']]}
 ]
}
