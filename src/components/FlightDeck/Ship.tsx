import {useState} from 'react'
import type {Progress} from '../../services/save'
import {chapterScores,titles,type Subject} from '../../subjects/academy'
import {chapterNames} from '../../subjects/chapters'
import {route,systems} from '../../subjects/route'
import {experiments,defaults} from '../../simulations/chapterLabs'
import {simulate,verify} from '../../simulations/digital/logic'
import {lessons} from '../../subjects/digital/lessons'
import {Scope} from '../Academy/TracePanel'
import './deck.css'

type Props={progress:Progress,enter:(s:Subject)=>void,finish:()=>void}
function ReturnFlight({progress,enter,finish}:Props){
  const {academy}=progress
  const [bits,setBits]=useState([0,1,0])
  const [config,edit]=useState(()=>{
    const saved=(s:'network'|'analog'|'control')=>academy.journey[s].drafts[2]??defaults(s,2)
    return {network:[1,saved('network')[1]],analog:[105,...saved('analog').slice(1)],control:[0,saved('control')[1]]}
  })
  const [docked,dock]=useState(false)
  const spec=lessons.find(l=>l.id==='graduation')!
  const parts=progress.drafts[spec.id]?.parts
  if(!parts||verify(parts,spec).failed)return <button onClick={()=>enter('digital')}>Rebuild the docking clearance circuit in Digital Level 3</button>
  if(docked)return <article className="missionBrief"><h2>Docking complete</h2><p>Both alignment sensors agree. The crew hears the return beacon and the ship locks onto the academy station.</p></article>
  const lab=(['network','analog','control'] as const).map(s=>({s,task:experiments[s][2],reading:experiments[s][2].measure(config[s])}))
  const [clear,fault]=simulate(parts,spec,bits).actual
  const ready=lab.every(l=>l.reading.pass)&&clear===1&&fault===0
  return <section>
    <h2>Return flight · Lost contact</h2>
    <p>One solar panel cut out, the radio is clipping and a reversed feedback cable is driving the ship off course. Repair the flight copies of your saved systems. Your lesson drafts stay intact.</p>
    <div className="crewScores">
      {lab.map(({s,task,reading})=><article className="missionBrief" key={s}>
        <strong>{systems[s]} · {reading.pass?'Ready':'Fault'}</strong><p>{task.goal}</p>
        {task.controls.map(([label,min,max,step,,options],i)=>{
          const change=(n:number)=>edit({...config,[s]:config[s].map((v,j)=>i===j?n:v)})
          return <label className="dial" key={label}>{label}{options?<select value={config[s][i]} onChange={e=>change(+e.target.value)}>
            {options.map((o,j)=><option key={o} value={j}>{o}</option>)}</select>:<>
            <input type="range" min={min} max={max} step={step} value={config[s][i]} onChange={e=>change(+e.target.value)}/>{config[s][i]}</>}</label>
        })}
        <p>{Object.entries(reading.values).map(([k,v])=>k+' '+v).join(' · ')}</p>
        {!!reading.traces.length&&<Scope reading={reading}/>}
      </article>)}
      <article className="missionBrief"><strong>Flight computer · {clear?'Ready':fault?'Misaligned':'Waiting'}</strong>
        <p>Your saved graduation circuit controls clearance. Align sensors A and B, then enable the key E.</p>
        <div className="tools">{spec.inputs.map((k,i)=><button key={k} aria-pressed={!!bits[i]} onClick={()=>setBits(bits.map((v,j)=>i===j?1-v:v))}>{k} · {bits[i]}</button>)}</div>
        <p>CLEAR {clear} · FAULT {fault}</p>
        <button className="primary" disabled={!ready} onClick={()=>{dock(true);finish();window.scrollTo(0,0)}}>Dock spacecraft</button>
      </article>
    </div>
  </section>
}
export default function Ship(props:Props){
  const {progress,enter}=props
  const rows=chapterScores(progress.completed,progress.academy)
  const [flight,fly]=useState(false)
  const ready=rows.every(r=>r.passed===r.total)
  return <main className="academy field deck">
    <small>Shipyard / {progress.academy.launched?'Return flight complete':ready?'Cleared for launch':'Assembly in progress'}</small>
    <h1>Orbital Explorer</h1>
    <div className="course">
      <div><p>Each challenge advances one system. Finish its three chapters to qualify it for flight.</p>
        {route.map(s=>{
          const section=rows.filter(r=>r.subject===s)
          const next=section.find(r=>r.passed<r.total)
          const count=section.reduce((n,r)=>n+r.passed,0),total=section[0].total*3
          return <div key={s} className="subsystem"><strong>{systems[s]} · {count}/{total}</strong>
            <progress aria-label={systems[s]} value={count} max={total}/>
            <button onClick={()=>enter(s)}>{titles[s]} · {next?chapterNames[next.stage]:'Flight ready'} →</button></div>
        })}
      </div>
      <div><img className="painting chapterCover" src="/artforms/chapter-covers/digital-2.webp" alt="Flight crew above Earth"/>
        <button className="primary" disabled={!ready||flight} onClick={()=>fly(true)}>{ready?'Launch return mission':'Complete all four systems to launch'}</button></div>
    </div>
    {flight&&<ReturnFlight {...props}/>}
  </main>
}
