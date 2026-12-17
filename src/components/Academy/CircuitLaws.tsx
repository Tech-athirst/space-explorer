import {useState} from 'react'
import {bus} from '../../simulations/network-theory/level-01'

export function CircuitLaws({next}:{next:()=>void}){
  const [feed,setFeed]=useState(200)
  const [branch,setBranch]=useState(500)
  const f=bus(9,feed,1000,branch,true)
  const balanced=Math.abs(f.drop-4.5)<1e-6&&Math.abs(f.ib-.003)<1e-9
  return <article className="missionBrief">
    <strong>Part 1 · Kirchhoff’s laws</strong>
    <h2>Drop 4.5 V across the feed and send 3 mA through branch B</h2>
    <p>A 9 V supply feeds two parallel loads through one resistor. A is fixed at 1 kΩ. Both branches see the same voltage. Use KVL to find that voltage, then use Ohm’s law to choose B. Use KCL to size the feed for the combined current.</p>
    <div className="signalChain">9 V → Feed → (A ∥ B) → Ground</div>
    <label className="dial">Branch B (Ω)
      <input type="range" min="500" max="3000" step="100" value={branch} onChange={e=>setBranch(+e.target.value)}/><b>{branch} Ω</b>
    </label>
    <label className="dial">Feed (Ω)
      <input type="range" min="100" max="1000" step="10" value={feed} onChange={e=>setFeed(+e.target.value)}/><b>{feed} Ω</b>
    </label>
    <p>KVL · {f.drop.toFixed(2)} V feed + {f.node.toFixed(2)} V across each load = 9 V</p>
    <p>KCL · {(f.input*1000).toFixed(2)} mA in = {(f.ia*1000).toFixed(2)} mA through A + {(f.ib*1000).toFixed(2)} mA through B</p>
    <p role="status">{balanced?'Both targets met. Now wire the lamp.':'Changing either resistance affects both readings.'}</p>
    <button className="primary" disabled={!balanced} onClick={next}>Part 2 · Wire the lamp →</button>
  </article>
}
