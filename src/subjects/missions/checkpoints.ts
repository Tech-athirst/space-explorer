// Independent predictions for the existing field instruments.
export const checkpoints={
  analog:[
    ['I = V/(R + 100 Ω)','At 3 V with a 200 Ω series resistor, what current flows in mA?',10],
    ['Vpeak = 10 − 2 × 0.7 V','What peak voltage in volts reaches the capacitor through the full bridge?',8.6],
    ['Ic = 100 Ib, Vc = 10 − Ic Rc','For a 40 µA base current and 1 kΩ collector resistor, predict Vc in volts.',6]
  ],
  control:[
    ['y∞ = 2Kr/(1+2KH)','With H = 1, K = 2 and r = 5 m, predict final position in metres.',4],
    ['e∞ = r/(1+K) with feedback','At 30° and K = 5, predict steady error in degrees.',5],
    ['θ[n+1] = (1−K)θ[n] with negative feedback','From 20° with K = 0.5, predict tilt in degrees after two corrections.',5]
  ],
  network:[
    ['Iin = IA + IB','Two parallel branches draw 20 and 30 mA. What is the feed current in mA?',50],
    ['IN = Vs/Rs','Convert 24 V behind 200 Ω into a Norton source. Give its current in mA.',120],
    ['Rth = Ra Rb/(Ra+Rb)','With both panel voltages zeroed, what is the equivalent resistance in ohms of the two 200 Ω branches?',100]
  ]
} as const

export const questions={
  analog:['The battery is fine. Could a break anywhere in the loop turn off the lamp?',
    'The radio cuts out between peaks. Can the capacitor hold the voltage up until the next one?',
    'The beacon is there, but one peak is flat. Did I set the base current too high?'],
  control:['Pip keeps passing the mark. How can the motors tell when to slow down?',
    'Our heading falls short even with feedback. Should I increase the gain?',
    'The tilt grows after each correction. Are we turning the ship the wrong way?'],
  network:['I wired the lamps in series. Why does the second lamp go out when I disconnect the first?',
    'The pump takes twice the radio current. Should their branch voltages still match?',
    'The panels have different voltages. Can I work out each contribution separately?']
} as const
