import {useState} from 'react'
import {examples} from '../../simulations/analog/bench'
import {analyze} from '../../simulations/analog/solver'

export function TransistorDemo(){
  const [drive,setDrive]=useState(30)
  const circuit=examples.BJT.map(part=>part.id==='I1'?{...part,p:[drive*1e-6]}:part)
  const reading=analyze(circuit)
  return <>
    <h2>How a transistor controls current</h2>

    <div className="signalChain">12 V → 1 kΩ → Collector → Emitter → Ground</div>
    <label className="dial">Base current (µA)
      <input type="range" min="0" max="150" step="5" value={drive} onChange={e=>setDrive(+e.target.value)}/>
      <b>{drive} µA</b>
    </label>
    <output aria-live="polite">β = 100 · {reading.regions.Q1} · Collector current {(reading.amps.Q1*1000).toFixed(2)} mA · Collector voltage {reading.nodes.c.toFixed(2)} V</output>
    <p>Slide to zero for cutoff. Increase the drive and watch the collector voltage fall. Above about 118 µA the resistor limits the current. This is saturation, where multiplying by β overestimates the current.</p>
  </>
}

export function MosfetSwitch({next}:{next:()=>void}){
  const [gate,setGate]=useState(0)
  const circuit=examples.MOSFET.map(p=>p.id==='V2'?{...p,p:[gate]}:p)
  const reading=analyze(circuit)
  const drain=reading.nodes.d
  const on=drain<2
  return <article className="missionBrief">
    <strong>Part 1 · NMOS switch</strong>
    <h2>Pull the sensor line below 2 V</h2>
    <p>A MOSFET is a field-effect transistor with an insulated gate. A BJT uses base current. This N-channel MOSFET uses voltage between gate and source to control current from drain to source.</p>
    <div className="signalChain">10 V → 1 kΩ → drain → source → ground</div>
    <p>The source is grounded. At or below the 1 V threshold the channel is off and the resistor pulls the drain up to 10 V. Above threshold, rising gate voltage increases current. At 6 mA the resistor drops 6 V, leaving 4 V at the drain.</p>
    <label className="dial">Gate voltage (V)
      <input type="range" min="0" max="5" step="0.1" value={gate} onChange={e=>setGate(+e.target.value)}/>
      <b>{gate.toFixed(1)} V</b>
    </label>
    <output aria-live="polite">{reading.regions.M1} · Drain {drain.toFixed(2)} V · Current {(reading.amps.M1*1000).toFixed(2)} mA</output>
    <p>{on?'The switch is conducting strongly. Continue to the sensor’s charging circuit.':'Raise the gate voltage and watch how the drain voltage falls.'}</p>
    <button className="primary" disabled={!on} onClick={next}>Part 2 · Sensor startup →</button>
  </article>
}
