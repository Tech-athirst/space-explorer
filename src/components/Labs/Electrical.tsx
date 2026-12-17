import {Canvas} from './Canvas'
import {useHistory,location,type Point} from './useHistory'
import {SymbolMark} from './Symbol'
import {join,wires} from '../../simulations/analog/wiring'
import {useEffect,useState} from 'react'
import {catalog,part,type Element,type Kind} from '../../simulations/analog/solver'
import {examples,linear,type Job,type runBench} from '../../simulations/analog/bench'
import {Plot,Storage} from './Shared'
import {pretty} from '../../subjects/missions/model'

type Result=ReturnType<typeof runBench>
export default function Electrical({network,initial,slot,seconds=.01,measurement,verify}:{measurement?:React.ReactNode,network:boolean,initial?:Element[],slot?:string,seconds?:number,verify?:(parts:Element[])=>void}){
  const base=network?(initial??examples.Divider):[]
  const kit=!network&&verify?initial:undefined
  const {now:parts,edit,undo,redo,previous,following}=useHistory(base)
  const [selected,pick]=useState(base.length-1)
  const [pin,select]=useState<string>()
  const [cursor,seek]=useState(399)
  const [notice,say]=useState('')
  const set=(list:Element[])=>{edit(list.map((x,i)=>({...x,...location(x,i)})));select(undefined);say('')}
  const [meter,probe]=useState('Probe')
  const [duration,time]=useState(seconds)

  const [live,start]=useState(true)
  const [sample,receive]=useState<{parts:Element[],selected:number,duration:number,data:Result|string}>()
  const data=sample?.parts===parts&&sample.selected===selected&&sample.duration===duration?sample.data:undefined
  const kinds=network?linear:Object.keys(catalog) as Kind[]
  const e=parts[selected]
  function replace(list:Element[]){
    set(list);pick(Math.max(0,list.length-1));select(undefined)
  }
  function add(key:string,pos:Point,copy?:Element){
    if(kit){
      const item=kit.find(x=>x.id===key)
      if(item&&!parts.some(x=>x.id===key))replace([...parts,{...item,...pos,n:item.n.map(()=>'')}])
      return
    }
    const k=key as Kind
    if(!kinds.includes(k))return
    if(parts.length>=40){say('This solver accepts up to 40 components.');return}
    let i=1
    while(parts.some(x=>x.id===k+i))i++
    const item=part(k,k+i,catalog[k][1].split(' ').map(()=>''),...copy?.p??[])
    replace([...parts,{...item,...pos,initial:copy?.initial,angle:copy?.angle}])
  }
  function change(item:Element){set(parts.map(p=>p.id===item.id?item:p))}
  function connect(key:string){
    if(!pin){select(key);return}
    const next=join(parts,pin,key)
    if(next!==parts)set(next)
    select(undefined)
  }
  function assign(value:string,key=pin){
    if(!key)return
    const [id,j]=key.split(':'),x=parts.find(t=>t.id===id)
    if(x)change({...x,n:x.n.map((n,h)=>h===+j?value:n)})
  }
  const library:Record<string,[string,string][] >={}
  if(kit){
    library['Assigned parts']=kit.filter(x=>!parts.some(p=>p.id===x.id))
      .map(x=>[x.id,x.id+' · '+catalog[x.k][0]+' '+pretty(x.p[0])+' '+catalog[x.k][2]])
  }else for(const k of kinds){
    const g=['DC','I','AC','Pulse'].includes(k)?'Sources':['R','C','L','VR'].includes(k)?'Passive':['D','LED','Z'].includes(k)?'Diodes':'Transistors'
    ;(library[g]??=[]).push([k,catalog[k][0]])
  }
  useEffect(()=>{
    if(!live||!parts.length)return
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
  const reset=()=>{replace(base);time(seconds);start(true);seek(399)}
  return <div className="workbench">
    {!initial&&<div className="tools"><strong>Examples</strong>{Object.entries(examples).filter(([,v])=>v.every(p=>kinds.includes(p.k))).map(([name,list])=>
      <button key={name} onClick={()=>replace([...list])}>{name}</button>)}</div>}
    <Canvas library={library} active={e?.id??''} selected={pin} pin={connect} cut={key=>assign('',key)}
      select={id=>pick(parts.findIndex(x=>x.id===id))}
      move={(id,pos)=>change({...parts.find(x=>x.id===id)!,...pos})}
      rotate={()=>change({...e,angle:((e.angle??0)+90)%360})}
      duplicate={kit?undefined:()=>{const pos=location(e,selected);add(e.k,{x:pos.x+45,y:pos.y+125},e)}}
      remove={()=>replace(parts.filter(x=>x!==e))} drop={add}
      undo={undo&&(()=>{undo();select(undefined);pick(Math.max(0,(previous?.length??1)-1))})} redo={redo&&(()=>{redo();select(undefined);pick(Math.max(0,(following?.length??1)-1))})}
      links={wires(parts)} tiles={parts.map(x=>({...x,label:x.id+' · '+x.k+' '+pretty(x.p[0]),
        body:<SymbolMark k={x.k} on={(result?.f.amps[x.id]??0)>.0001}/>,
        pins:x.n.map((n,j)=>({key:x.id+':'+j,x:[-60,60,0][j],y:j===2?56:0,label:catalog[x.k][1].split(' ')[j]+' '+(n==='0'?'⏚':n)}))}))}/>
    <p>Add a component, then tap two pin buttons to wire them. Equal node labels form one junction. Select a pin and choose Ground for the return. Select a part name to probe or edit it. Use SI units, e.g. 1e-6 F.</p>
    {notice&&<p role="alert">{notice}</p>}
    <div className="tools"><button disabled={!pin} onClick={()=>assign('0')}>⏚ Ground</button>
      <button disabled={!pin} onClick={()=>assign('')}>Detach pin</button>
      <button onClick={()=>{if(!live)seek(399);start(!live)}}>{live?'Pause':'Run'}</button><button onClick={()=>{start(false);seek(-1)}}>Stop</button>
      <button disabled={!result||cursor===399&&!live} onClick={()=>{start(false);seek(live?0:cursor+1)}}>Step sample</button>
      <button onClick={reset}>Reset</button>
      <button onClick={()=>replace([])}>Blank board</button>
      <label>Window (s) <input type="number" value={duration} min={.000001} step="any" onChange={ev=>time(+ev.target.value)}/></label>
    </div>
    <Storage name={slot??(network?'network':'analog')} value={parts} restore={replace} valid={list=>Array.isArray(list)&&list.length<=40&&list.every(p=>kinds.includes(p.k)&&Array.isArray(p.n)&&p.n.length===catalog[p.k as Kind][1].split(' ').length&&p.n.every((n:unknown)=>typeof n==='string')&&Array.isArray(p.p)&&p.p.every(Number.isFinite)&&typeof p.id==='string')}/>
    {measurement}
    {verify&&<button className="primary" disabled={!result||!live} onClick={()=>{
      // The grader measures the first source and last load, independent of placement order.
      const order=kit?.map(p=>p.id)
      verify(order?[...parts].sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id)):parts)
    }}>Certify circuit</button>}
    <div className="instruments">
      <article><strong>Wiring matrix · {parts.length} parts</strong>
        {parts.map((x,i)=><div key={x.id} className="terminalRow">
          <button aria-pressed={i===selected} onClick={()=>pick(i)}>{x.id} · {x.k}</button>
          {x.n.map((n,j)=><button key={j} aria-pressed={pin===x.id+':'+j} onClick={()=>connect(x.id+':'+j)}>
            {catalog[x.k][1].split(' ')[j]} → {n||'○'}</button>)}
        </div>)}
        <p>{pin?'Choose another pin, ground or detach.':'Named wires'} · {names.map(n=>n+' ('+parts.flatMap(x=>x.n).filter(v=>v===n).length+')').join(' · ')}</p>
        {e&&<><h3>{e.id} / {catalog[e.k][0]}</h3>
          {['NPN','PNP','PMOS','NMOS','D','LED','Z'].includes(e.k)&&<label>Device model <select value={e.k} onChange={ev=>{
            const k=ev.target.value as Kind
            change({...e,k,p:part(k,e.id,e.n).p})
          }}>{(e.k.endsWith('MOS')?['NMOS','PMOS']:e.n.length===3?['NPN','PNP']:['D','LED','Z']).map(k=><option key={k}>{k}</option>)}</select></label>}
          {['C','L'].includes(e.k)&&<label>Initial {e.k==='C'?'voltage V':'current A'} <input type="number" step="any" value={e.initial??0} onChange={ev=>change({...e,initial:+ev.target.value})}/></label>}
          {e.p.map((v,j)=><label key={e.id+j} className="dial">{catalog[e.k][2+2*j]}
            <input type="number" step="any" value={v} onChange={ev=>change({...e,p:e.p.map((n,k)=>k===j?Number(ev.target.value):n)})}/></label>)}
          <button onClick={()=>replace(parts.filter(x=>x!==e))}>Remove {e.id}</button></>}
        <p>{network?'Check the signed branch currents at each node. Select a resistor to disconnect it mathematically for the equivalent-source test.':'Vega · Drive the base with a current source. In the active region Ic ≈ βIb. When the collector approaches saturation the load limits current. For a MOSFET connect a voltage source across G and S.'}</p>
        <details><summary>Device assumptions</summary><p>DC uses the source at t = 0, capacitors open and inductors at 1 µΩ. Transients use 400 backward Euler steps with configurable C and L initial conditions. Positive current enters the first pin. Ideal wires, piecewise linear diode knees, simplified BJT with 100 Ω base slope and soft saturation, square-law MOS with channel modulation. No reverse transistor model, parasitics or thermal effects.</p></details>
      </article>
      <article><strong>{live?'DC operating point':cursor<0?'Stopped':'Paused · last sample held'}</strong>
        {cursor<0?<p>Run or step to inspect a sample.</p>:typeof data==='string'?<p role="alert">{data}</p>:!result||!e||!(e.id in result.f.amps)?<p>{live?'Waiting for a valid circuit…':'Run to measure these settings.'}</p>:<>
          <p>{Object.entries(result.f.nodes).map(([n,v])=>n+' = '+pretty(v)+' V').join(' · ')}</p>
          <p>{e.id} · {pretty(result.v)} V · {pretty(result.f.amps[e.id])} A · {result.f.regions[e.id]}</p>
          {e.n.length===3&&<p>Control {pretty(result.g)} V · base / gate {pretty(result.f.base[e.id])} A</p>}
          {result.warning&&<p role="alert">{result.warning}</p>}
          <p>DC power · {pretty(result.v*result.f.amps[e.id]+(e.n.length===3?result.g*result.f.base[e.id]:0))} W</p>
          <details><summary>All branch currents</summary>{Object.entries(result.f.amps).map(([id,i])=><p key={id}>{id} · {pretty(i)} A</p>)}</details>
          <div className="tools">{['Probe','Voltmeter','Ammeter','Oscilloscope'].map(k=><button key={k} aria-pressed={meter===k} onClick={()=>probe(k)}>{k}</button>)}</div>
          <p>{e.id} at {pretty(duration*(cursor+1)/400)} s · {meter!=='Ammeter'&&pretty(result.t[cursor])+' V '}{meter!=='Voltmeter'&&pretty(result.i[cursor])+' A'}</p>
          <input aria-label="Sample" type="range" min="0" max="399" value={cursor} onChange={ev=>{start(false);seek(+ev.target.value)}}/>
          <Plot samples={result.t} label={'Voltage (V) · '+duration+' s'}/>
          <Plot samples={result.i} label={'Current (A) · '+duration+' s'}/>
          {result.curve&&<Plot samples={result.curve} label={'Device I (A) vs '+(e.n.length===3?(e.k.startsWith('P')?'0 to −10':'0 to 10')+' V at fixed control':'−8 to 2 V')}/>}
          {result.steps.map((line,i)=><p key={i}>{i+1}. {line}</p>)}
        </>}
      </article>
    </div>
  </div>
}
