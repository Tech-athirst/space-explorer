import {useState} from 'react'
import {examples} from '../../simulations/analog/bench'
import {analyze} from '../../simulations/analog/solver'
import {transistor} from '../../subjects/preparation'
import type {CourseSubject} from '../../subjects/academy'
import type {Chapter} from '../../subjects/chapters'

const examplesBySubject:Record<CourseSubject,[string[],string[],string[]]>={
  analog:[
    ['A kilo-ohm is 1000 Ω and a milliamp is 0.001 A. Using I = V/R, 8 V across 4 kΩ gives 8/4000 A = 2 mA.',
     'Power is voltage across the device times current through it. Volts times milliamps gives milliwatts. A diode dropping 1.5 V at 6 mA dissipates 9 mW.'],
    ['For an active NPN bipolar transistor, β multiplies base current. At β = 100, 10 µA becomes 1 mA. A 2 kΩ collector resistor drops 2 V, leaving 7 V from a 9 V rail.',
     'An op-amp drives its output until the feedback tap matches the positive input. With 8 kΩ from output to tap and 2 kΩ from tap to ground, the tap sees one fifth of the output. Gain is 1 + 8/2 = 5.',
     'A capacitor takes longer to charge when resistance or capacitance increases. The corner frequency 1/(2πRC) moves inversely. Tripling R moves a 900 Hz corner to 300 Hz.'],
    ['Each stage amplifies the previous output. Gains of 2 and 7 multiply to 14, provided neither stage clips.',
     'Here β is the fraction of output fed back. Negative feedback gives A/(1+Aβ). For A = 50 and β = 0.02, divide 50 by 1 + 1 to get 25.',
     'At unity loop gain a phase of −180° turns correction into reinforcement. At −130° the gap to that point is 180° − 130° = 50° of phase margin.']
  ],
  digital:[
    ['Each independent switch doubles the input combinations. Start with 0 and 1. Add another switch and each row splits into two, giving 00, 01, 10, 11.',
     'AND requires every input HIGH. OR requires at least one. NOT flips the result. For inputs 0 and 1, OR gives 1, then NOT turns that into 0. Evaluate parentheses first.'],
    ['An open latch follows D. Closing it freezes Q. If you close it while D is 0, raising D later leaves Q at 0.',
     'A counter with n bits has 2ⁿ states starting at zero. A three-bit counter goes from 7 back to 0 on the next enabled tick.',
     'Flip-flops sample together. A new bit takes one tick per stage. With two stages the first tick captures it and the second passes it on.'],
    ['Choose the smallest bit count n with 2ⁿ at least the number of states. Four states fit in two bits. Nine need four.',
     'Clock-to-Q is the time for stored data to appear. Add the longest gate delay and the time the next input must be stable before sampling. With 2, 4 and 1 ns, the minimum period is 7 ns.',
     'A live gate reacts after its physical propagation delay without waiting for a clock. A stored output changes only after a sampling edge.']
  ],
  control:[
    ['A gain multiplies its input. Two stages of 3 and 4 turn a unit input into 3 then 12.',
     'Negative feedback subtracts the measurement. A target of 9 with reading 5 gives error 4. Unity feedback means the measurement equals the output.',
     'At steady state with forward gain 2, y = 2(r − y). Thus 3y = 2r. For r = 12, y = 8 and the remaining error is 4.'],
    ['Percent overshoot measures excess relative to the settled value for a step from zero. A peak of 15 settling at 12 gives 100 × (15−12)/12 = 25%.',
     'Amplitude gain in decibels is 20 log₁₀(ratio). Since 10² = 100, a ratio of 100 gives 40 dB.',
     'For stable unity feedback, error = reference/(1 + steady forward gain). A command of 12 with gain 3 leaves 3 units of error.'],
    ['A state is a variable such as speed that helps predict what happens next. For v′ = −av + bu and u = −Kv, substitution gives v′ = −(a+bK)v. At a = 1, b = 2 and K = 4 the pole is −9.',
     'A pole at −4 per second produces decay exp(−4t). One time constant is 1/4 s, when about 37% remains.',
     'Position accumulates velocity. At constant 5 m/s for 3 seconds the change in position is 5 × 3 = 15 m.']
  ]
}

function TransistorDemo(){
  const [drive,setDrive]=useState(30)
  const circuit=examples.BJT.map(part=>part.id==='I1'?{...part,p:[drive*1e-6]}:part)
  const reading=analyze(circuit)
  return <>
    <h2>How a transistor controls current</h2>
    <p>{transistor[0]}</p><p>{transistor[1]}</p>
    <div className="signalChain">12 V → 1 kΩ → Collector → Emitter → Ground</div>
    <label className="dial">Base current (µA)
      <input type="range" min="0" max="150" step="5" value={drive} onChange={e=>setDrive(+e.target.value)}/>
      <b>{drive} µA</b>
    </label>
    <output aria-live="polite">β = 100 · {reading.regions.Q1} · Collector current {(reading.amps.Q1*1000).toFixed(2)} mA · Collector voltage {reading.nodes.c.toFixed(2)} V</output>
    <p>Slide to zero for cutoff. Increase the drive and watch the collector voltage fall. Above about 118 µA the resistor limits the current. This is saturation, where multiplying by β overestimates the current.</p>
  </>
}

export function PracticeLesson({subject,c}:{subject:CourseSubject,c:Chapter}){
  return <article className="missionBrief">
    <strong>Professor Vega · Before practice</strong>
    {examplesBySubject[subject][c].map(text=><p key={text}>{text}</p>)}
    {subject==='analog'&&c===0&&<TransistorDemo/>}
  </article>
}
