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
