import {useEffect,useState} from 'react'
import {catalog,part,type Element,type Kind} from '../../simulations/analog/solver'
import {examples,linear,type Job,type runBench} from '../../simulations/analog/bench'
import {Plot,Storage} from './Shared'
import {pretty} from '../../subjects/missions/model'

type Result=ReturnType<typeof runBench>
export default function Electrical({network}:{network:boolean}){
  const [parts,set]=useState(network?examples.Divider:examples.BJT)
  const [duration,time]=useState(.01)
  const [selected,pick]=useState(parts.length-1)
  const [pin,select]=useState<[number,number]>()
  const [live,start]=useState(true)
  const [sample,receive]=useState<{parts:Element[],selected:number,duration:number,data:Result|string}>()
  const data=sample?.parts===parts&&sample.selected===selected&&sample.duration===duration?sample.data:undefined
  const kinds=network?linear:Object.keys(catalog) as Kind[]
  const e=parts[selected]
  function replace(list:Element[]){
    set(list);pick(Math.max(0,list.length-1));select(undefined)
  }
  function add(k:Kind){
    let i=1
    while(parts.some(x=>x.id===k+i))i++
    replace([...parts,part(k,k+i,catalog[k][1].split(' ').map(()=>''))])
  }
  function change(item:Element){set(parts.map(p=>p.id===item.id?item:p))}
  function join(row:number,j:number){
    if(!pin){select([row,j]);return}
    const [r,k]=pin,first=parts[r].n[k],last=parts[row].n[j]
    select(undefined)
    if(r===row&&j===k)return
    let index=1
    while(parts.some(x=>x.n.includes('n'+index)))index++
    const node=[first,last].includes('0')?'0':first||last||'n'+index
    set(parts.map((p,i)=>({...p,n:p.n.map((n,h)=>(i===row&&h===j)||(i===r&&h===k)||(n&&(n===first||n===last))?node:n)})))
  }
  function assign(value:string){
    if(!pin)return
    const [i,j]=pin,x=parts[i]
    change({...x,n:x.n.map((n,h)=>h===j?value:n)})
    select(undefined)
  }
  useEffect(()=>{
    if(!live)return
    let worker:Worker|undefined
    const timer=setTimeout(()=>{
      worker=new Worker(new URL('./solver.worker.ts',import.meta.url),{type:'module'})
      worker.onmessage=event=>{receive({parts,selected,duration,data:event.data});worker?.terminate()}
      worker.onerror=()=>receive({parts,selected,duration,data:'Worker failed. Check the circuit and reload.'})
      worker.postMessage({parts,selected,duration,network} satisfies Job)
    },130)
    return ()=>{clearTimeout(timer);worker?.terminate()}
  },[parts,selected,network,live,duration])
  const result=typeof data==='object'?data:null
  const names=Array.from(new Set(parts.flatMap(p=>p.n).filter(Boolean)))
  const reset=()=>{replace(network?examples.Divider:examples.BJT);time(.01);start(true)}
  return <div className="workbench">
    <p>Add a component, then tap two pin buttons to wire them. Equal node labels form one junction. Select a pin and choose Ground for the return. Select a part name to probe or edit it. Use SI units, e.g. 1e-6 F.</p>
    <div className="tools"><strong>Examples</strong>{Object.entries(examples).filter(([,v])=>v.every(p=>kinds.includes(p.k))).map(([name,list])=>
      <button key={name} onClick={()=>replace([...list])}>{name}</button>)}</div>
    <div className="tools">{kinds.map(k=><button key={k} disabled={parts.length>=40} onClick={()=>add(k)}>+ {catalog[k][0]}</button>)}</div>
    <div className="tools"><button disabled={!pin} onClick={()=>assign('0')}>⏚ Ground</button>
      <button disabled={!pin} onClick={()=>assign('')}>Detach pin</button>
      <button onClick={()=>start(!live)}>{live?'Pause':'Run'}</button><button onClick={reset}>Reset</button>
      <button onClick={()=>replace([])}>Blank board</button>
      <label>Window (s) <input type="number" value={duration} min={.000001} step="any" onChange={ev=>time(+ev.target.value)}/></label>
    </div>
    <Storage name={network?'network':'analog'} value={parts} restore={replace} valid={list=>Array.isArray(list)&&list.length<=40&&list.every(p=>kinds.includes(p.k)&&Array.isArray(p.n)&&p.n.length===catalog[p.k as Kind][1].split(' ').length&&p.n.every((n:unknown)=>typeof n==='string')&&Array.isArray(p.p)&&p.p.every(Number.isFinite)&&typeof p.id==='string')}/>
    <div className="instruments">
      <article><strong>Wiring matrix · {parts.length} parts</strong>
        {parts.map((x,i)=><div key={x.id} className="terminalRow">
          <button aria-pressed={i===selected} onClick={()=>pick(i)}>{x.id} · {x.k}</button>
          {x.n.map((n,j)=><button key={j} aria-pressed={pin?.[0]===i&&pin[1]===j} onClick={()=>join(i,j)}>
            {catalog[x.k][1].split(' ')[j]} → {n||'○'}</button>)}
        </div>)}
        <p>{pin?'Choose another pin, ground or detach.':'Named wires'} · {names.map(n=>n+' ('+parts.flatMap(x=>x.n).filter(v=>v===n).length+')').join(' · ')}</p>
        {e&&<><h3>{e.id} / {catalog[e.k][0]}</h3>
          {e.p.map((v,j)=><label key={e.id+j} className="dial">{catalog[e.k][2+2*j]}
            <input type="number" step="any" value={v} onChange={ev=>change({...e,p:e.p.map((n,k)=>k===j?Number(ev.target.value):n)})}/></label>)}
          <button onClick={()=>replace(parts.filter(x=>x!==e))}>Remove {e.id}</button></>}
        <p>{network?'Check the signed branch currents at each node. Select a resistor to disconnect it mathematically for the equivalent-source test.':'Vega · Drive the base with a current source. In the active region Ic ≈ βIb. When the collector approaches saturation the load limits current. For a MOSFET connect a voltage source across G and S.'}</p>
        <details><summary>Device assumptions</summary><p>DC uses the source at t = 0, capacitors open and inductors at 1 µΩ. Transients use 400 backward Euler steps from zero stored energy. Positive current enters the first pin. Ideal wires, piecewise linear diode knees, simplified BJT with 100 Ω base slope and soft saturation, square-law MOS with channel modulation. No reverse transistor model, parasitics or thermal effects.</p></details>
      </article>
      <article><strong>{live?'DC operating point':'Paused · last sample held'}</strong>
        {typeof data==='string'?<p role="alert">{data}</p>:!result||!e||!(e.id in result.f.amps)?<p>{live?'Waiting for a valid circuit…':'Run to measure these settings.'}</p>:<>
          <p>{Object.entries(result.f.nodes).map(([n,v])=>n+' = '+pretty(v)+' V').join(' · ')}</p>
          <p>{e.id} · {pretty(result.v)} V · {pretty(result.f.amps[e.id])} A · {result.f.regions[e.id]}</p>
          {e.n.length===3&&<p>Control {pretty(result.g)} V · base / gate {pretty(result.f.base[e.id])} A</p>}
          {result.warning&&<p role="alert">{result.warning}</p>}
          <Plot samples={result.t} label={'Voltage (V) · '+duration+' s'}/>
          <Plot samples={result.i} label={'Current (A) · '+duration+' s'}/>
          {result.curve&&<Plot samples={result.curve} label={'Device I (A) vs '+(e.n.length===3?(e.k.startsWith('P')?'0 to −10':'0 to 10')+' V at fixed control':'−8 to 2 V')}/>}
          {result.steps.map((line,i)=><p key={i}>{i+1}. {line}</p>)}
        </>}
      </article>
    </div>
  </div>
}
