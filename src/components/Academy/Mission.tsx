import {useStage} from '../../services/navigation'
import {ProfessorTutorial} from '../Labs/ProfessorTutorial'
import {ChallengeComplete} from './ChallengeComplete'
import {Problem} from '../Labs/Problem'
import {lazy} from 'react'
const Practical=lazy(()=>import('../Labs/Practical'))
import {Flight} from './Flight'
import {useMemo,useState} from 'react'
import {activityXP,titles,type Activity} from '../../subjects/academy'
import {challenge,chapterNames} from '../../subjects/chapters'
import {design} from '../../subjects/missions/digital'
import {missions as analog} from '../../subjects/missions/analog'
import {missions as network} from '../../subjects/missions/network'
import {missions as control} from '../../subjects/missions/control'
import {assess,calibration,pretty,type Model} from '../../subjects/missions/model'
import {terminals} from '../../simulations/digital/logic'
import {CircuitLab,type Draft} from '../MissionControl/CircuitLab'
import {Narration} from '../MissionControl/Narration'
import {Plot} from '../Labs/Shared'

type Props={activity:Activity,close:()=>void,complete:(a:Activity,score:number)=>void,best?:number}
type Review={tutorial?:React.ReactNode,submit:(ok:boolean,feedback:string)=>void,hint:()=>void}
export default function Mission({activity,close,complete,best}:Props){
  const {subject:s,chapter:c,level:l}=activity
  const i=c*8+l-2
  const entry=challenge(activity)
  const task=useMemo(()=>s==='digital'?design(i):{analog,network,control}[s][i],[s,i])
  const [advanced,next]=useStage<boolean>('advanced',false)
  const [score,mark]=useStage<number>('result',0)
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
  const tutorial=<ProfessorTutorial><Narration clips={[{speaker,text:task.story,clip:clip+0},{speaker:'Professor Vega',text:task.theory,clip:clip+1}]}/></ProfessorTutorial>
  return <main className={'academy field '+s}>
    <div className="tools"><button onClick={close}>← All {s==='network'?'chapters':'levels'}</button><small>{titles[s]} / {chapterNames[c]} / Challenge {entry.number}</small>
      <strong>{best?'Best '+best+'/100':activityXP(c)+' XP'}</strong></div>
    {s==='digital'&&c>0&&!advanced?<section>
      <Flight index={(c-1)*9+l-1} hint={review.hint} fail={()=>review.submit(false,'Check the first divergent cycle.')} pass={()=>review.submit(true,'Clocked design verified. Complete the supporting logic to earn credit.')}/>
      <p role="status">{feedback}</p>
    </section>:<>
    {score>0&&<article className="missionBrief">
      <h2>{entry.title} · Verified · {score}/100</h2>
      <p>{task.theory}</p><div className="signalChain">{task.equation}</div>
      <ChallengeComplete chapter={c} number={l} score={score}/>
      <p>{feedback}</p><button className="primary" onClick={close}>Return to {s==='network'?'chapters':'levels'}</button>
    </article>}
    {!score&&<>{advanced&&s!=='digital'?<Practical tutorial={tutorial} title={entry.title} index={c*9+l-1} subject={s} pass={()=>review.submit(true,feedback+' The second load case confirms the design remains within tolerance. Compare a less sensitive setting before the next flight.')} fail={why=>review.submit(false,why)} hint={review.hint}/>: 'spec' in task?<Logic tutorial={tutorial} title={(c?'Part 2 · ':'')+entry.title} description={entry.description} d={task} {...review}/>:<Tune tutorial={tutorial} title={entry.title} description={entry.description} m={task} i={i} {...review}/>}
      {c===0&&s!=='digital'&&<Practical title={entry.title} index={l-1} subject={s}/>}
      <p role="status">{feedback}</p><small>Each failed submission costs 5 marks and each hint costs 3, down to 65. Your best score stays saved.</small></>}
    </>}
  </main>
}

export function Logic({tutorial,title,description,d,submit,hint}:Review&{title:string,description?:string,d:ReturnType<typeof design>}){
  const {spec,sequential,blocks}=d
  const initial=()=>({parts:terminals(spec),bits:spec.inputs.map(()=>0)})
  const [draft,save]=useState<Draft>(initial)
  const lesson=useMemo(()=>({...spec,hints:['Trace each LED backwards. Split the expression at its final operation.','One solution uses '+blocks.map(b=>b.kind).join(', ')+'.']}),[spec,blocks])
  return <>
    <Problem title={title}>
    <p>{description} {d.story}</p>
    {description&&<p>{d.theory} <b>{d.equation}</b></p>}
    <p>Build {spec.outputs.join(' and ')} from {spec.inputs.join(', ')} with at most {spec.limit} blocks. Check all {2**spec.inputs.length} words.
      {sequential&&' Every reachable state is checked against all input words. All registers start at zero and sample together.'}</p>
    </Problem>
    {tutorial??<ProfessorTutorial text={sequential
      ?'Start with every register at zero. Trace one word at a time, keeping the old bits until the clock edge. Then compare the new outputs.'
      :'List the input combinations first. For each output, mark the rows where it should light. Build one output at a time and check the switches.'}/>}
    <CircuitLab lesson={lesson} draft={draft} save={save} restart={()=>save(initial())} onHint={hint} onFail={()=>submit(false,'Follow the first failed row from the switches to the indicated output.')}
      pass={()=>submit(true,'All outputs match. Compare your path against this implementation in pin order · '+blocks.map(b=>b.id+' = '+b.kind+'('+b.sources.join(', ')+')').join(' · ')+'. Try reducing depth while keeping the same output traces.')}/>
  </>
}

function Tune({tutorial,title,description,m,i,submit,hint}:Review&{title:string,description:string,m:Model,i:number}){
  const c=i>>3,base=calibration(m,i)
  const [fields,set]=useState(()=>base.map(pretty))
  const [tips,show]=useState(0)
  const x=Number(fields[0]),y=Number(fields[1])
  const {target,actual,good,tol,pass}=assess(m,x,y,c)
  const sweep=useMemo(()=>Array.from({length:81},(_,j)=>m.solve(m.design[0]*(.25+2.75*j/80),y)[0]),[m,y])
  const label=(v:number[])=>m.knobs.map((k,j)=>k+' = '+pretty(v[j])).join(' · ')
  function verify(){
    if(!pass)return submit(false,'Check both adjustment ranges and both output limits. '+m.theory)
    submit(true,'Both readings meet the limits at '+label([x,y])+'. Compare with the nominal design ('+label(m.design)+'). Use the flatter part of the sweep to reduce sensitivity to drift. Outside the bands the original fault can return.')
  }
  return <section>
    <Problem title={title+' · Fault investigation'}>
      <p>{description} {m.story}</p>
      <p>{m.theory} <b>{m.equation}</b></p>
      <p>As found · {label(base)}. Configure both controls. Keep each reading within ±{pretty(tol*100)}% of its target.</p>
      <p>{m.knobs.map((k,j)=>k+' range '+pretty(m.design[j]/4)+'–'+pretty(m.design[j]*3)).join(' · ')}. Targets {m.outputs.map((name,j)=>name+' = '+pretty(target[j])).join(' · ')}.</p>
    </Problem>
    {tutorial}
    <div className="instruments">
    <article><strong>Fault investigation</strong>
      <div className="modelPath">{m.path.split(' → ').map((block,j)=><span key={j}>{block}</span>)}</div>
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
  </section>
}
