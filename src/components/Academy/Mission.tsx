import {lazy} from 'react'
const Practical=lazy(()=>import('../Labs/Practical'))
import {Flight} from './Flight'
import {useMemo,useState} from 'react'
import {activityXP,titles,type Activity} from '../../subjects/academy'
import {levels,chapterNames} from '../../subjects/chapters'
import {design} from '../../subjects/missions/digital'
import {missions as analog} from '../../subjects/missions/analog'
import {missions as network} from '../../subjects/missions/network'
import {missions as control} from '../../subjects/missions/control'
import {assess,calibration,pretty,type Model} from '../../subjects/missions/model'
import {simulate,terminals,vectors} from '../../simulations/digital/logic'
import {CircuitLab,type Draft} from '../MissionControl/CircuitLab'
import {Narration} from '../MissionControl/Narration'
import {Plot} from '../Labs/Shared'

type Props={activity:Activity,close:()=>void,complete:(a:Activity,score:number)=>void,best?:number}
type Review={submit:(ok:boolean,feedback:string)=>void,hint:()=>void}
export default function Mission({activity,close,complete,best}:Props){
  const {subject:s,chapter:c,level:l}=activity
  const i=c*8+l-2
  const entry=levels(s,c)[l-1]
  const task=useMemo(()=>s==='digital'?design(i):{analog,network,control}[s][i],[s,i])
  const [line,showLine]=useState(0)
  const [advanced,next]=useState(false)
  const [score,mark]=useState(0)
  const [feedback,say]=useState('')
  const [cost,charge]=useState(0)
  const review:Review={hint:()=>charge(n=>n+3),submit:(ok,why)=>{
    say(why)
    if(!ok){charge(n=>n+5);return}
    if(c>0&&!advanced){next(true);window.scrollTo(0,0);return}
    const grade=Math.max(65,100-cost)
    mark(grade);complete(activity,grade);window.scrollTo(0,0)
  }}
  const clip=s+'-mission-'+i+'-'
  const speaker=({digital:'Mira',analog:'Nia',network:'Ravi',control:'Tess'} as const)[s]
  return <main className={'academy field '+s}>
    <div className="tools"><button onClick={close}>← All chapters</button><small>{titles[s]} / {chapterNames[c]} / Level {l}</small>
      <strong>{best?'Best '+best+'/100':activityXP(c)+' XP'}</strong></div>
    <h1>{entry.title}</h1>
    <article className="missionBrief">
      <strong>{entry.description}</strong>
      {!score?<>{line===1&&<p>{task.story}</p>}<Narration advance={showLine} clips={[{speaker,text:task.story,clip:clip+0},{speaker:'Professor Vega',text:task.theory,clip:clip+1}]}/></>:
      <h2>Verified · {score}/100</h2>}
      {(line===0||score>0)&&<p>{task.theory}</p>}<div className="signalChain">{task.equation}</div>
      {score>0&&<><p>{feedback}</p><button className="primary" onClick={close}>Return to chapters</button></>}
    </article>
    {!score&&<>{advanced&&s!=='digital'?<Practical index={c*9+l-1} subject={s} pass={()=>review.submit(true,feedback+' The second load case confirms the design remains within tolerance. Compare a less sensitive setting before the next flight.')} fail={why=>review.submit(false,why)} hint={review.hint}/>:advanced?<Flight index={(c-1)*9+l-1} hint={review.hint} fail={()=>review.submit(false,'Check the first divergent cycle.')} pass={()=>review.submit(true,'Both builds verified. Your output and state transitions match across reachable input sequences. Compare enabled registers with feedback multiplexers when optimizing area.')}/>: 'spec' in task?<Logic d={task} {...review}/>:<Tune m={task} i={i} {...review}/>}
      {c===0&&s!=='digital'&&<Practical index={l-1} subject={s}/>}
      <p role="status">{feedback}</p><small>Both the prediction and design must pass. Each failed submission costs 5 marks and each hint costs 3, down to 65. Your best score stays saved.</small></>}
  </main>
}

function Logic({d,submit,hint}:Review&{d:ReturnType<typeof design>}){
  const {spec,sequential,blocks,parts}=d
  const initial=()=>({parts:terminals(spec),bits:spec.inputs.map(()=>0)})
  const [draft,save]=useState<Draft>(initial)
  const [answer,set]=useState('')
  const lesson=useMemo(()=>({...spec,hints:['Trace each LED backwards. Split the expression at its final operation.','One solution uses '+blocks.map(b=>b.kind).join(', ')+'.']}),[spec,blocks])
  const cases=vectors(spec)
  const count=cases.filter(({bits,expected})=>sequential?simulate(parts,spec,bits,simulate(parts,spec,bits).next).actual[0]:expected[0]).length
  return <>
    <p>Build {spec.outputs.join(' and ')} from {spec.inputs.join(', ')} with at most {spec.limit} blocks. Check all {cases.length} words.
      {sequential&&' The table shows reset values. Every reachable state is checked against all input words. All registers start at zero and sample together.'}</p>
    <label>How many input words make {spec.outputs[0]} HIGH {sequential?'after one rising edge from reset with the input held':'in the table'}? <input type="number" value={answer} onChange={e=>set(e.target.value)}/></label>
    <CircuitLab lesson={lesson} draft={draft} save={save} restart={()=>save(initial())} onHint={hint} onFail={()=>submit(false,'Follow the first failed row from the switches to the indicated output.')}
      pass={()=>submit(answer!==''&&+answer===count,answer!==''&&+answer===count?
        'All outputs match. Compare your path against this implementation in pin order · '+blocks.map(b=>b.id+' = '+b.kind+'('+b.sources.join(', ')+')').join(' · ')+'. Try reducing depth while keeping the same output traces.':
        'Wiring passed. Recount only the first output, resetting memory before each test word.')}/>
  </>
}

function Tune({m,i,submit,hint}:Review&{m:Model,i:number}){
  const c=i>>3,base=calibration(m,i)
  const [fields,set]=useState(()=>base.map(pretty))
  const [answer,predict]=useState('')
  const [diagnosis,select]=useState('')
  const [tips,show]=useState(0)
  const x=Number(fields[0]),y=Number(fields[1])
  const {target,actual,good,tol,pass}=assess(m,x,y,c)
  const test=[m.design[0]*.9,m.design[1]*1.1]
  const expected=m.solve(test[0],test[1])[0]
  const fault=m.solve(base[0],base[1])[1]-target[1]
  const direction=Math.abs(fault)<1e-9?'equal':fault>0?'above':'below'
  const sweep=useMemo(()=>Array.from({length:81},(_,j)=>m.solve(m.design[0]*(.25+2.75*j/80),y)[0]),[m,y])
  const label=(v:number[])=>m.knobs.map((k,j)=>k+' = '+pretty(v[j])).join(' · ')
  function verify(){
    if(diagnosis!==direction)return submit(false,'Compare the second reading at the original settings with its nominal target. Check the sign of the difference.')
    if(!answer||Math.abs(+answer-expected)>Math.max(1e-8,.01*Math.abs(expected)))return submit(false,'Recalculate the independent test point using the equation above. Check units and round only at the end.')
    if(!pass)return submit(false,'Check both adjustment ranges and both output limits. '+m.theory)
    submit(true,'Your prediction agrees with '+pretty(expected)+'. Both readings meet the limits at '+label([x,y])+'. Compare with the nominal design ('+label(m.design)+'). Use the flatter part of the sweep to reduce sensitivity to drift. Outside the bands the original fault can return.')
  }
  return <div className="instruments">
    <article><strong>Fault investigation</strong>
      <div className="modelPath">{m.path.split(' → ').map((block,j)=><span key={j}>{block}</span>)}</div>
      <p>As found · {label(base)}. Diagnose the discrepancy, predict the test reading, then configure both controls. Keep each reading within ±{pretty(tol*100)}% of its target.</p>
      <label>At the original settings, {m.outputs[1]} was
        <select value={diagnosis} onChange={e=>select(e.target.value)}><option value="">Choose…</option>{['above','equal','below'].map(k=><option key={k}>{k}</option>)}</select> relative to target.</label>
      <p>Independent test · {label(test)}</p>
      <label>Predict {m.outputs[0]} within 1% <input value={answer} type="number" step="any" onChange={e=>predict(e.target.value)}/></label>
      <div className="tools"><button disabled={tips===2} onClick={()=>{show(tips+1);hint()}}>Hint {tips}/2</button></div>
      {tips>0&&<p>Hold {m.knobs[1]} fixed. Follow the sweep to see how {m.knobs[0]} affects {m.outputs[0]}.</p>}
      {tips>1&&<p>Compare a small increase in {m.knobs[0]} with the same percentage change in {m.knobs[1]}. Use the output that changes most to narrow the search.</p>}
    </article>
    <article><strong>Live test bench</strong>
      {m.knobs.map((k,j)=><label key={k} className="dial">{k} ({pretty(m.design[j]/4)} – {pretty(m.design[j]*3)})
        <input type="number" step="any" min={m.design[j]/4} max={m.design[j]*3} value={fields[j]} onChange={e=>set(fields.map((v,n)=>j===n?e.target.value:v))}/></label>)}
      {m.outputs.map((name,j)=><p key={name}>{name} · {pretty(actual[j])} / target {pretty(target[j])} · {good[j]?'✓':!Number.isFinite(actual[j])?'invalid':actual[j]<target[j]?'low':'high'}</p>)}
      {sweep.every(Number.isFinite)?<Plot samples={sweep} label={m.outputs[0]+' vs '+m.knobs[0]+' · full range'}/>:<p>The sweep crosses the model boundary. Check the equation and the current point.</p>}
      <div className="tools"><button className="primary" onClick={verify}>Verify mission</button><button onClick={()=>set(base.map(pretty))}>Restore fault</button></div>
    </article></div>
}
