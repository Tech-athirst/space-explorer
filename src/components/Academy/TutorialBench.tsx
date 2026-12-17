import {bus} from '../../simulations/network-theory/level-01'
import {Problem} from '../Labs/Problem'
import {tutorials} from '../../subjects/tutorials'
import {lazy,useMemo,useState} from 'react'
import {Plot} from '../Labs/Shared'
import {FreeLab} from '../MissionControl/FreeLab'
import {examples} from '../../simulations/analog/bench'
import {analyze} from '../../simulations/analog/solver'
import {response,initial} from '../../simulations/control-systems/transfer'
import {rig} from '../../subjects/missions/guidance'
import {pretty} from '../../subjects/missions/model'
import type {CourseSubject} from '../../subjects/academy'
import type {Chapter} from '../../subjects/chapters'
const Electrical=lazy(()=>import('../Labs/Electrical'))
const Blocks=lazy(()=>import('../Labs/Blocks'))
type Props={c:Chapter,done:()=>void}

function LogicDemo({c,done}:Props){
  const [a,setA]=useState(0),[b,setB]=useState(0)
  const [gate,choose]=useState('AND')
  const [memory,store]=useState(0)
  const [latch,follow]=useState(0)
  const [previous,shift]=useState(0)
  const [period,time]=useState(10)
  const [count,tick]=useState(0)
  const [log,record]=useState<string[]>([])
  const logic=(x:number,y:number)=>({AND:x&y,OR:x|y,XOR:x^y,NOT:1-x})[gate]!
  const next=c===1?b?a:memory:b?0:a?Math.min(2,memory+1):0
  const states=['Idle','Check','Run']
  const output=c===0?logic(a,b):c===1?memory:Number(memory===2&&!b)
  function edge(){
    if(c===1)shift(memory)
    store(next);tick(n=>(n+1)%4)
    record(rows=>[...rows.slice(-5),a+''+b+' → '+(c===1?next:states[next])])
    if(c===1?b&&a:next===2)done()
  }
  function flip(first:boolean){
    const x=first?1-a:a,y=first?b:1-b
    setA(x);setB(y)
    if(c===1&&y)follow(x)
    if(!c&&gate==='AND'&&x&&y)done()
  }
  return <>
    <div className="signalPath">
      <div>{[0,1].map(j=><button key={j} aria-pressed={!!(j?b:a)} onClick={()=>flip(!j)}>
        {['AB',['D','Enable'],['Ready','Stop']][c][j]} · {j?b:a}</button>)}</div>
      <span>→</span>
      {!c?<select aria-label="Gate" value={gate} onChange={e=>{choose(e.target.value);if(e.target.value==='AND'&&a&&b)done()}}>{['AND','OR','XOR','NOT'].map(k=><option key={k}>{k}</option>)}</select>:
        <button onClick={edge}>↑ Clock edge</button>}
      <span>→</span><strong className={output?'hotBit':''}>LED · {output?'HIGH':'LOW'}</strong>
    </div>
    {c===0?<table className="truth"><caption>Live truth table {gate==='NOT'&&'· NOT uses only A'}</caption>
      <thead><tr><th>A</th><th>B</th><th>LED</th></tr></thead><tbody>{[0,1,2,3].map(n=><tr key={n} className={n===2*a+b?'current':''}><td>{n>>1}</td><td>{n%2}</td><td>{logic(n>>1,n%2)}</td></tr>)}</tbody></table>:
      <><p>{c===1?'Latch = '+latch+' · Q = '+memory+' · two stages (Q → previous Q) = '+memory+previous+' · free-running count '+count.toString(2).padStart(2,'0'):'State '+states[memory]+' · next '+states[next]+'. STOP masks RUN immediately.'}</p>
        <p>Edge log · {log.join(' / ')||'Awaiting first sample'}</p><button onClick={()=>{tick(0);store(0);follow(b?a:0);shift(0);record([])}}>Reset state</button></>}
    {c===1&&<p>Change D with Enable HIGH. The latch responds immediately. Q waits for the edge. The second stage always samples the old Q.</p>}
    {c===2&&<><label className="dial">Clock period (ns)<input type="range" min="4" max="16" value={period} onChange={e=>time(+e.target.value)}/>{period}</label>
      <p>2 ns clock-to-Q + 6 ns logic + 1 ns setup · slack {period-9} ns. {period<9?'Timing violation. The ideal edge simulation cannot guarantee hardware behavior.':'Setup met.'}</p></>}
  </>
}

function AnalogDemo({c,done}:Props){
  const [x,set]=useState([330,40,10][c])
  if(c===0){
    const f=bus(6,x,1000,1000,true)
    return <>
      <p>6 V → feed resistor → two parallel 1 kΩ branches → ground</p>
      <label className="dial">Feed resistance (Ω)
        <input type="range" min="100" max="1200" step="10" value={x} onChange={e=>{
          const v=+e.target.value
          set(v)
          if(bus(6,v,1000,1000,true).node===3)done()
        }}/><b>{x} Ω</b>
      </label>
      <div aria-live="polite">
        <p>KVL · {f.drop.toFixed(2)} V feed + {f.node.toFixed(2)} V branch = 6 V</p>
        <p>KCL · {(f.input*1000).toFixed(2)} mA in = {(f.ia*1000).toFixed(2)} mA + {(f.ib*1000).toFixed(2)} mA out</p>
      </div>
      <meter aria-label="Branch voltage" min="0" max="6" value={f.node}/>
    </>
  }
  const parts=examples.BJT.map(p=>p.id==='I1'?{...p,p:[x*1e-6]}:p)
  const f=c===1?analyze(parts):null
  const gain=100/(1+x),wave=Array.from({length:121},(_,i)=>Math.max(-3,Math.min(3,.5*gain*Math.sin(i*Math.PI/30))))
  return <>
    <p>{f?'12 V → 1 kΩ → NPN collector · β = 100':'0.5 V peak → amplifier A = 100 → feedback β → limiter'}</p>
    <label className="dial">{f?'Base current µA':'Feedback %'} <input type="range" min={f?10:1} max={f?130:40} value={x} onChange={e=>{
      const v=+e.target.value;set(v)
      if(c===1?v===60:50/(1+v)<=3&&50/(1+v)>=2.5)done()
    }}/><b>{x}</b></label>
    {f?<><p>Collector {pretty(f.nodes.c)} V · {f.regions.Q1} · {pretty(f.amps.R1*1000)} mA</p>
      <meter min="0" max={12} value={f.nodes.c}/></>:
      <><Plot samples={wave} label="Clamped output V"/><p>Gain {pretty(gain)} · {gain*.5>3?'Clipping':'Linear range'} · unclipped peak {pretty(.5*gain)} V</p></>}
  </>
}

function ServoDemo({c,done}:Props){
  const [gain,set]=useState(1)
  const [closed,close]=useState(false)
  const result=useMemo(()=>response({...initial,num:String(gain),den:c===1?'s^2+2s':c===2?'s^2+'+(2+gain)+'s':'s+1',closed:c!==0||closed,duration:10}),[gain,c,closed])
  const w=Array.from({length:81},(_,i)=>10**(i/20-2))
  return <>
    <p>{['Step → K → 1/(s+1) → position','Unity feedback around K/[s(s+2)]','u = K(r − p − v), p′ = v, v′ = −2v + u'][c]}</p>
    {!c&&<button aria-pressed={closed} onClick={()=>{close(!closed);if(!closed&&gain>=3)done()}}>{closed?'Closed loop':'Open loop'} · switch</button>}
    <label className="dial">Gain K<input type="range" min="0.5" max="10" step=".5" value={gain} onChange={e=>{
      const k=+e.target.value;set(k)
      if(!c?closed&&k>=3:c===1?k>1:k===6)done()
    }}/><b>{gain}</b></label>
    <Plot label="Step response · 0–10 s" samples={result.output}/>
    <p>{result.stability} · poles {result.poles.map(([x,y])=>pretty(x)+(y?' + j('+pretty(y)+')':'')).join(', ')} · final error {pretty(result.error??NaN)} · overshoot {pretty(result.overshoot??NaN)}%</p>
    {c===1&&<><Plot label="Bode magnitude · dB" samples={w.map(x=>20*Math.log10(gain/(x*Math.hypot(x,2))))}/>
      <Plot label="Phase · degrees" samples={w.map(x=>-90-Math.atan(x/2)*180/Math.PI)}/><p>Log scale · 0.01, 0.1, 1, 10, 100 rad/s. Follow the pole readout as K changes.</p></>}
    {c===2&&<p>Inner velocity pole −{2+gain} · outer loop poles shown above.</p>}
  </>
}
const goals={
  digital:['Make the AND lamp light.','Set D and enable HIGH, then clock the bit into Q.','Hold READY for two edges without STOP to reach RUN.'],
  analog:['Adjust the feed resistor for 3 V across each parallel branch.','Center the collector at 6 V on a 12 V supply.','Reduce gain until the sine just fits the ±3 V rails. Aim for a peak of 2.5–3 V.'],
  control:['Close the loop and reduce final error to 0.25 or less.','Raise K until the poles become a complex pair.','Tune the inner pole to −8 while keeping outer position feedback.']
}
const instructions={
  digital:['Select AND and turn both A and B to 1.','Set D and Enable to 1, then press ↑ Clock edge.','Set Ready to 1 and Stop to 0, then press ↑ Clock edge twice.'],
  analog:['Adjust feed resistance until the branch voltage is 3 V.','Adjust Base current until Collector reads 6 V.','Adjust Feedback until the unclipped peak is 2.5–3 V.'],
  control:['Switch to Closed loop and increase Gain K until final error is at most 0.25.','Raise Gain K until the poles have an imaginary part.','Adjust Gain K until the inner velocity pole reads −8.']
}
export function TutorialBench({subject,c,done,steps,experiment,professor}:{professor:React.ReactNode,subject:CourseSubject,steps:string[],experiment:boolean}&Props){
  const plan=tutorials[subject][c]
  const slot='tutorial-'+subject+'-'+c
  const [expanded,show]=useState(subject==='analog')
  const demo=useMemo(()=>subject==='control'?rig([0,12,24][c]).items:[],[subject,c])
  const Demo={digital:LogicDemo,control:ServoDemo,analog:AnalogDemo}[subject]
  return <>
    <button aria-expanded={expanded} onClick={()=>show(!expanded)}>{expanded?'Hide':'Open'} construction area</button>
    <Problem key={steps.length} title={plan.name+(steps.length?' · Example '+steps.length+' / 3':' · Experiment')}>
      {steps.length?steps.map((v,i)=><p key={i}>{i+1}. {v}</p>):<p>{goals[subject][c]}</p>}
      <p><b>{plan.formula}</b></p>
    </Problem>
    {professor}
    {expanded&&<div className="tutorialBuild">{subject==='digital'?<FreeLab slot={slot}/>:subject==='analog'?<Electrical network={false} initial={[]} slot={slot}/>:<Blocks base={demo} slot={slot}/>}</div>}
    <article className="missionBrief">
      <strong>Guided demo</strong>
      <Demo c={c} done={done}/>
      <p role="status">{experiment?'✓ Experiment complete':instructions[subject][c]+' '+(steps.length?'Finish this demo and all three example steps to unlock Practice.':'You can open the worked example for help.')}</p>
    </article>
  </>
}
