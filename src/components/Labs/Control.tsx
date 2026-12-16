import Blocks from './Blocks'
import {useMemo,useState} from 'react'
import {initial,response,type Settings} from '../../simulations/control-systems/transfer'
import {pretty} from '../../subjects/missions/model'
import {Plot,Storage} from './Shared'
const presets={Servo:initial,Integrator:{...initial,num:'1',den:'s',closed:true},Resonance:{...initial,num:'16',den:'s^2 + 0.8s + 16'}}
const format=(roots:number[][])=>roots.map(([x,y])=>pretty(x)+(Math.abs(y)>1e-7?(y>0?' + ':' − ')+pretty(Math.abs(y))+'j':'')).join(', ')||'none'
export default function Control(){
  const [graph,toggle]=useState(true)
  return <>
    <div className="tools"><button aria-pressed={graph} onClick={()=>toggle(true)}>Block diagram</button><button aria-pressed={!graph} onClick={()=>toggle(false)}>Transfer function editor</button></div>
    <div hidden={!graph}><Blocks/></div><div hidden={graph}><TransferEditor/></div>
  </>
}
function TransferEditor(){
  const [draft,set]=useState(initial)
  const [held,hold]=useState<Settings>()
  const model=held??draft
  const result=useMemo(()=>{try{return response(model)}catch(e){return String(e)}},[model])
  function field(k:keyof Settings,title:string){
    const num=typeof initial[k]==='number'
    return <label className="dial">{title}<input type={num?'number':'text'} step="any" value={String(draft[k])}
      onChange={e=>set({...draft,[k]:num?+e.target.value:e.target.value})}/></label>
  }
  return <div className="workbench">
    <div className="tools">{Object.entries(presets).map(([k,v])=><button key={k} onClick={()=>set(v)}>{k}</button>)}
      <button onClick={()=>hold(held?undefined:draft)}>{held?'Run':'Pause'}</button><button onClick={()=>{set(initial);hold(undefined)}}>Reset</button></div>
    <Storage name="control" value={draft} restore={set} valid={v=>Object.entries(initial).every(([k,x])=>typeof v[k as keyof Settings]===typeof x)}/>
    <div className="instruments"><article>
      <strong>Input → C(s) → G(s) → output</strong>
      <p>Enter s^2+3s+2 or 1,3,2. Use P = 1, I = D = 0 for the bare plant.</p>
      {field('num','G numerator')}{field('den','G denominator')}
      {field('p','Proportional')}{field('i','Integral')}{field('d','Derivative')}
      <label><input type="checkbox" checked={draft.closed} onChange={e=>set({...draft,closed:e.target.checked})}/> Close negative feedback · CG / (1 + CGH)</label>
      {draft.closed&&<>{field('hn','H numerator')}{field('hd','H denominator')}</>}
      <label className="dial">Input<select value={draft.wave} onChange={e=>set({...draft,wave:e.target.value})}>{['Impulse','Step','Ramp','Sine','Square','Custom'].map(k=><option key={k}>{k}</option>)}</select></label>
      {draft.wave==='Custom'&&field('custom','Evenly spaced samples')}
      {field('amp','Amplitude / slope')}{field('hz','Frequency Hz')}{field('duration','Duration s')}{field('state','Initial states (optional)')}
      <p>Canonical states in ascending derivative order. Leave blank for zero. Custom samples interpolate linearly. Ideal PID, no actuator limits.</p>
    </article><article><strong>{held?'Paused · last calculation':'Live response'} · 0–{model.duration} s</strong>
      {typeof result==='string'?<p role="alert">{result}</p>:<>
        <Plot samples={result.drive} label="Input"/><Plot samples={result.output} label="Output"/>
        {model.wave==='Impulse'&&<p>Impulse area shown over one sample. Output shows the regular part only. Direct impulse area {pretty(result.direct*model.amp)}.</p>}
        <p>{result.stability} · poles {format(result.poles)}</p><p>Zeros · {format(result.zeros)}</p>
        {result.error!==undefined&&<p>Final tracking error · {pretty(result.error)}</p>}
        {result.overshoot!==undefined?<p>Peak overshoot {pretty(result.overshoot)}% · rise (10–90%) {result.rise===undefined?'not reached':pretty(result.rise)+' s'} · settling (2%) {result.settle===undefined?'not reached':pretty(result.settle)+' s'}</p>:<p>Timing metrics require a stable step with nonzero final output and zero initial state.</p>}
        <small>800 intervals. Peak and settling estimates cover only this window. Extend it to check late oscillations. Poles include uncancelled internal modes.</small>
      </>}
    </article></div>
  </div>
}
