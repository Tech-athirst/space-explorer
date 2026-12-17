import {ProfessorTutorial} from '../Labs/ProfessorTutorial'
import {Problem} from '../Labs/Problem'
import {useEffect,useMemo,useState} from 'react'
import {fixture,damage} from '../../subjects/missions/electrical'
import {rig,damagedDiagram} from '../../subjects/missions/guidance'
import {pretty} from '../../subjects/missions/model'
import type {Element} from '../../simulations/analog/solver'
import type {Block} from '../../simulations/control-systems/blocks'
import Electrical from './Electrical'
import Blocks from './Blocks'

type Props={tutorial?:React.ReactNode,title?:string,subject:'network'|'analog'|'control',index:number,pass?:()=>void,fail?:(s:string)=>void,hint?:()=>void}
type Request={items:Block[]|Element[]}
export default function Practical({tutorial,title,subject,index,pass,fail,hint}:Props){
  const chapter=index>=27?Math.max(1,Math.floor((index-27)/3)):Math.floor(index/9)
  const slot='qualification-'+subject+'-'+index
  const [expanded,show]=useState(false)
  const open=subject==='analog'||!!pass||expanded
  const [report,say]=useState('')
  const [targets,set]=useState('')
  const [request,send]=useState<Request>()
  const [tips,help]=useState(0)
  const assignment=useMemo(()=>{
    if(subject==='control'){
      const {brief,items}=rig(index)
      const b=items.find(t=>t.id==='B3')!
      const key='Gain' in b.params?'Gain':'P'
      return {brief,items:damagedDiagram(items,chapter),fixed:b.label+' '+key+' · '+pretty(Number(b.params[key])*2)+' at twice rated proportional setting.',
        guide:items.flatMap(t=>t.inputs.map((id,j)=>id+' → '+t.id+' input '+(j+1)))}
    }
    const {brief,parts,window}=fixture(subject,index)
    const r=parts.find(t=>t.k==='R')!
    return {brief,parts:damage(parts,chapter),window,fixed:r.id+' bank · two equal '+pretty(2*r.p[0])+' Ω resistors in parallel.',
      guide:parts.map(t=>t.id+' pins → '+t.n.join(', '))}
  },[subject,index,chapter])
  useEffect(()=>{
    if(!open)return
    const worker=new Worker(new URL('./exam.worker.ts',import.meta.url),{type:'module'})
    worker.onmessage=({data})=>{
      worker.terminate()
      if(data.error){say(data.error);if(request)fail?.(data.error);send(undefined);return}
      set(data.targets)
      if(!request)return
      try{localStorage.setItem('academy-workbench-'+slot,JSON.stringify(request.items))}
      catch{say('Verified, but the circuit could not be saved. Free local storage and retry.');send(undefined);return}
      say('Verified at both operating points. The design is saved in this browser.')
      send(undefined);pass?.()
    }
    worker.onerror=()=>{say('Cannot run verification. Reopen the bench and retry.');send(undefined)}
    worker.postMessage({subject,index,submission:request?.items})
    return ()=>worker.terminate()
  },[open,request,subject,index,slot,pass,fail])
  function certify(items:Block[]|Element[]){
    say('Testing both operating points…');send({items})
  }
  if(!open)return <button onClick={()=>show(true)}>Open visual {subject==='control'?'diagram':'circuit'} exercise</button>
  const measurement=<>
    <div className="tools"><button disabled={tips>=2} onClick={()=>{help(tips+1);hint?.()}}>Wiring hint {tips}/2</button></div>
    {tips>0&&<p>{assignment.guide.slice(0,tips===1?2:Math.ceil(assignment.guide.length*.7)).join(' · ')}</p>}
  </>
  return <section className="qualification">
    <Problem title={(title?title+' · ':'')+(pass?'Flight qualification':'Visual practice')+' '+(index>=27?10+(index-27)%3:index%9+1)}>
    <p>{assignment.brief}</p>
    {subject==='analog'&&<p>Place each assigned part once, in any order. Wire the circuit and ground the return. Use Wiring hint to see which pins share a node.{chapter>0&&' '+assignment.fixed}</p>}
    {subject!=='analog'&&chapter>0&&<p>{chapter===2?'Reconstruct the disconnected paths.':'Trace the damaged links.'} Keep the assigned equipment.
      {'items' in assignment?' Connect the command through the controller to the plant. Return sensor measurements to the negative port of the error junction where installed. Match effort as well as output.':' Join like nodes, using 0 for chassis. Preserve device and source settings. Each missing lead is the first pin in its component.'}
      {' '}{assignment.fixed}</p>}
    <p aria-live="polite"><b>{targets}</b></p>
    <p>Run the bench, then certify to save a verified design. Use Save workspace for drafts.</p>
    </Problem>
    {tutorial??<ProfessorTutorial text={'items' in assignment
      ?'Trace the command to the plant, then check the sign of each return path. Compare the scope at one second and eight seconds before changing a gain.'
      :'Follow the path from the source through the load and back to ground. Check the node labels, then probe the load at the last sample. Watch the units on the meter.'}/>}
    <fieldset disabled={!!request}>
      {assignment.items?<Blocks base={assignment.items} slot={slot} measurement={measurement} verify={certify}/>:
        <Electrical key={slot} network={subject==='network'} initial={assignment.parts} seconds={assignment.window} slot={slot} measurement={measurement} verify={certify}/>}
    </fieldset>
    <p role="status">{report}</p>

  </section>
}
