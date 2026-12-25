// Numeric answer, in the units specified in the prompt.
type Item=[prompt:string,answer:number]
export const bank:Record<string,Item[]>={
 network:[
  ['A 9 V battery drives a 3 kΩ resistor. Current in mA?',3],
  ['A 12 V source drives two resistors in series. One drops 7 V. Other drop in V?',5],
  ['A node receives 18 mA. One of two exits carries 7 mA. Other current in mA?',11],
  ['Three 90 Ω resistors in parallel. Equivalent resistance in Ω?',30],
  ['A 2 kΩ upper and 4 kΩ lower resistor divide 9 V. Lower voltage in V?',6],
  ['A 4 V load draws 30 mA. Power in mW?',120],
  ['A 12 V source behind 600 Ω becomes a Norton source. Current in mA?',20],
  ['A 10 V source with 50 Ω series resistance drives a matched load. Load power in W?',0.5],
  ['A 3 kΩ resistor charges 4 µF. Time constant in ms?',12],
  ['A 60 mH coil discharges through 10 Ω. Time constant in ms?',6]
 ],
 analog:[
  ['A diode drops 2 V at 15 mA. Power in mW?',30],
  ['A 9 V supply drives a 3 V LED through 300 Ω. Current in mA?',20],
  ['A full-wave bridge runs on 60 Hz AC. Ripple frequency in Hz?',120],
  ['A bridge receives 10 V peak. Two conducting diodes each drop 0.7 V. Peak output in V?',8.6],
  ['A 5 V Zener and load share a 12 mA feed. The load uses 8 mA. Zener current in mA?',4],
  ['An active BJT has β = 120 and base current 25 µA. Collector current in mA?',3],
  ['A 2 kΩ collector resistor carries 2 mA from 12 V. Collector voltage in V?',8],
  ['An NMOS gate is at 5 V and its source is at 2 V. Vgs in V?',3],
  ['Ideal noninverting op-amp with 18 kΩ feedback and 2 kΩ to ground. Gain?',10],
  ['Two linear stages have gains of −3 and −5. Overall gain?',15]
 ],
 digital:[
  ['How many different input words can four switches produce?',16],
  ['A = 1, B = 0. What is NAND(A,B)?',1],
  ['What is the decimal value of unsigned binary 10110?',22],
  ['How many select bits does an 8-to-1 multiplexer need?',3],
  ['How many output lines does a full 4-bit address decoder have?',16],
  ['How many ones are in a full adder’s two output bits when all three inputs are HIGH?',2],
  ['A three-bit up counter starts at 6. What is its decimal value after five ticks?',3],
  ['A 120 Hz clock drives two cascaded divide-by-two stages. Output in Hz?',30],
  ['How many bits are needed to encode nine states at minimum?',4],
  ['Clock-to-Q is 2 ns, logic delay 7 ns and setup 1 ns. Minimum period in ns at zero skew?',10]
 ],
 control:[
  ['The target is 12 and the sensor reads 7. Negative feedback error?',5],
  ['A sensor reads 1 V at 0 m and 7 V at 3 m. Sensitivity in V/m?',2],
  ['A command of 3 drives two forward gains of 2 and 5 in series. Open-loop output?',30],
  ['What is the DC gain of 18/(s+3)?',6],
  ['A stable unity feedback loop has forward DC gain 4. Final error for a step of 15?',3],
  ['A first-order pole is at −5 per second. Time constant in seconds?',0.2],
  ['A step response peaks at 25 and settles at 20. Overshoot in percent?',25],
  ['An amplitude ratio is 100. Magnitude in dB?',40],
  ['Loop phase at unity gain is −135 degrees. Phase margin in degrees?',45],
  ['For v′ = −3v + 2u and u = −4v, what is the closed-loop pole?',-11]
 ]
}

export const advanced:Record<string,Item[]>={
 network:[
  ['12 V feeds a node through 2 kΩ. Two 4 kΩ loads connect it to ground. Power in ONE load in mW?',9],
  ['A 24 V divider has 6 Ω above and 3 Ω below. Maximum power in an additional load across the lower resistor in W?',8],
  ['A capacitor starts at 2 V and charges toward 18 V. Voltage after two half-lives in V?',14],
  ['A 20 mA source in parallel with 600 Ω feeds a series pair of 100 Ω and 500 Ω. Drop across 500 Ω in V?',5],
  ['A 6 V node and a 12 V node each feed X through 3 kΩ. X returns through 1 kΩ to ground. X in V?',3.6],
  ['A 4 µF and 12 µF capacitor in series discharge through two parallel 8 kΩ resistors. Time constant in ms?',12],
  ['A series circuit has R=6 Ω, XL=12 Ω and XC=4 Ω. At 20 V RMS, real power in W?',24],
  ['A 2 A current flows in a 30 mH coil. If current halves, energy released in mJ?',45]
 ],
 analog:[
  ['A 12 V supply biases a BJT via 2 kΩ at its collector. β=100, IB=20 µA, VE=1 V. VCE in V?',7],
  ['A +4 gain stage feeds an ideal inverting stage with Rin=3 kΩ and Rf=15 kΩ. Output for 80 mV input in V?',-1.6],
  ['A full-wave 50 Hz supply drives 60 mA. Using linear discharge, capacitance for 0.5 V ripple in µF?',1200],
  ['NMOS saturation current is 2 mA at VGS=3 V. VT=1 V. Square-law current at VGS=6 V in mA?',12.5],
  ['A common-emitter stage has gm=40 mS, collector resistor 3 kΩ and AC load 6 kΩ. Ignore ro and degeneration. Signed gain?',-80],
  ['A 2 MHz single-pole op-amp uses 19 kΩ feedback and 1 kΩ to ground in noninverting mode. Approximate bandwidth in kHz?',100],
  ['An ideal summing inverter takes 1 V via 10 kΩ and −2 V via 5 kΩ. Feedback is 20 kΩ. Output in V?',6],
  ['An ideal 6 V Zener is fed by 15 V through 300 Ω with a 600 Ω load. Zener dissipation in mW?',120]
 ],
 digital:[
  ['A 5-bit up-counter starts at 27. A divide-by-4 stage supplies one tick per four input pulses. Value after 76 input pulses?',14],
  ['A pipeline has logic delays 6, 8 and 3 ns. Each stage adds 2 ns of register overhead. Maximum clock frequency in MHz?',100],
  ['An 8-bit two’s complement word 11110110 is shifted arithmetically right once. Signed decimal result?',-5],
  ['A 4-bit register starts at 1011. Shift left three times, entering bits 0, 1, 1 at the LSB in that order. Unsigned decimal result?',11],
  ['How many 2-to-1 multiplexers form a full binary tree selecting one of 32 inputs?',31],
  ['A 16 KiB byte-addressed memory uses 32-byte blocks. How many address bits select the block, excluding the offset?',9],
  ['A 10 MHz clock feeds a modulo-25 divider followed by three toggle flip-flops in cascade. Final frequency in kHz?',50],
  ['Clock period 12 ns, clock-to-Q 2 ns, logic 6 ns, setup 1 ns. Capture clock arrives 1 ns later than launch. Setup slack in ns?',4]
 ],
 control:[
  ['Unity negative feedback around K/(s(s+4)) gives natural frequency 5 rad/s. Damping ratio?',0.4],
  ['An inner unity negative feedback loop has forward gain 4. In series with gain 5 inside outer unity negative feedback, final output for step 10?',8],
  ['Unity negative feedback with G=12/(s(s+3)). Steady error for a ramp of slope 6?',1.5],
  ['The characteristic polynomial is s³+4s²+5s+K. Positive K at marginal stability?',20],
  ['A loop has phase −150° at crossover. An added delay introduces 12° lag there. New phase margin in degrees?',18],
  ['For x′=2x+3u with u=−Kx, what K places the pole at −10?',4],
  ['A second-order system has poles −3 ± 4j. Damping ratio?',0.6],
  ['A PI controller has Kp=3 and Ki=2. Error holds at 4 for 3 s starting with zero integral. Output just before 3 s?',36]
 ]
}
