// The same strings are used for the captions and the local Professor Vega recordings.
export const lectures={
  analog:[
    ['Voltage is the difference in electric potential between two points. Wire the battery, switch, resistor and lamp in one loop.',
     'Current is the flow of charge. Open the switch and it stops. Resistance limits that flow. Double the total resistance and the current falls by half.'],
    ['Our ship needs steady power. A diode passes current in one direction. A bridge uses both halves of the wave to charge the capacitor.',
     'Between peaks, the capacitor discharges into the load. A larger capacitor slows the drop. Keep the regulator input above seven volts for a steady five volt output.'],
    ['We just picked up a faint beacon. A small change in base current controls a larger change in collector current. That makes a transistor useful as an amplifier.',
     'Watch the collector voltage. It falls as current rises. Bias it near the middle of the supply so both halves of the signal fit without clipping.']
  ],
  control:[
    ['A control system uses an input to guide an output. The reference is where we want the robot to go. The output is where it actually stops.',
     'An open loop sends a command without checking the result. Close the loop and the sensor reports position. The difference between target and position is the error.'],
    ['Our ship needs a steering controller. Follow the diagram from the heading command to the thrusters. Each block models one part of the ship.',
     'The sensor sends the heading back. The controller multiplies the error by its gain. Increase the gain and watch how far the ship turns in two seconds.'],
    ['A cargo shift has knocked us off course. Feed the measured angle back with the wrong sign and each correction makes the tilt worse.',
     'Use negative feedback. Proportional control pushes harder when the error is large. Too much gain can make the ship swing past the target.']
  ],
  network:[
    ['Voltage drives current through resistance. Divide volts by ohms to get amperes. Multiply voltage by current to find power in watts.',
     'In series, the voltage drops add up to the supply. With parallel branches, the incoming current splits. These are Kirchhoff’s voltage and current laws.'],
    ['Do a node check first. The feed and the combined load divide the voltage. The branch with less resistance takes more current.',
     'Try a mesh check around each loop. Then transform the supply into a current source with the same resistance in parallel. The bus voltage should stay the same.'],
    ['Test each solar panel separately. Add their voltage contributions to get the full response. That is superposition.',
     'The Thevenin model uses an open circuit voltage. Norton uses a short circuit current. Both have the same resistance. Match the load to that resistance for maximum power.']
  ],
  digital:[
    [],
    ['Our spaceship needs a flight computer. Start with the display. If two circuits give the same output for every input, use the simpler one. Then build the adders.'],
    ['We’re in orbit. The docking computer must check both alignment sensors and the enable key. If the sensors disagree, warn the pilot even when the key is off.']
  ]
}

export function professorLines(subject:keyof typeof lectures,c:number){
  return lectures[subject][c].map((text,i)=>({speaker:'Professor Vega' as const,text,clip:'vega-'+subject+'-'+c+'-'+i}))
}
