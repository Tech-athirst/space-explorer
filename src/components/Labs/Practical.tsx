import {useEffect,useMemo,useState} from 'react'
import {fixture,damage} from '../../subjects/missions/electrical'
import {rig,damagedDiagram} from '../../subjects/missions/guidance'
import {pretty} from '../../subjects/missions/model'
import type {Element} from '../../simulations/analog/solver'
import type {Block} from '../../simulations/control-systems/blocks'
import Electrical from './Electrical'
import Blocks from './Blocks'

type Props={subject:'network'|'analog'|'control',index:number,pass?:()=>void,fail?:(s:string)=>void,hint?:()=>void}
type Request={items:Block[]|Element[],reading:string}
export default function Practical({subject,index,pass,fail,hint}:Props){
  const chapter=Math.floor(index/9)
  const slot='qualification-'+subject+'-'+index
  const [open,show]=useState(!!pass)
  const [report,say]=useState('')
  const [targets,set]=useState('')
  const [reading,record]=useState('')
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
    return {brief,parts:damage(parts,chapter),window,load:parts.at(-1)!.id,fixed:r.id+' bank · two equal '+pretty(2*r.p[0])+' Ω resistors in parallel.',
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
      if(!request.reading.trim()||Math.abs(Number(request.reading)-data.reading)>Math.max(.000001,Math.abs(data.reading)*.03)){
        const msg='Check the final probe reading at the specified window and use the indicated sign. Record at least four significant figures.'
        say(msg);fail?.(msg);send(undefined);return
      }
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
    say('Testing both operating points…');send({items,reading})
  }
  if(!open)return <button onClick={()=>show(true)}>Open visual {subject==='control'?'diagram':'circuit'} exercise</button>
  return <section className="qualification">
    <h2>{pass?'Flight qualification':'Visual practice'} · {index%9+1}</h2>
    <p>{assignment.brief}</p>
    {chapter>0&&<p>{chapter===2?'Reconstruct the disconnected paths.':'Trace the damaged links.'} Keep the assigned equipment.
      {'items' in assignment?' Connect the command through the controller to the plant. Return sensor measurements to the negative port of the error junction where installed. Match effort as well as output.':' Join like nodes, using 0 for chassis. Preserve device and source settings. Each missing lead is the first pin in its component.'}
      {' '}{assignment.fixed}</p>}
    <strong>{targets}</strong>
    <p>Record {'items' in assignment?'the final B6 reading at 8 s':assignment.load+' voltage in V at the last scope sample'}. Run the bench, then certify to save a verified design. Use Save workspace for drafts.</p>
    <label>Measured value <input type="number" step="any" value={reading} onChange={e=>record(e.target.value)}/></label>
    <div className="tools"><button disabled={tips>=2} onClick={()=>{help(tips+1);hint?.()}}>Wiring hint {tips}/2</button></div>
    {tips>0&&<p>{assignment.guide.slice(0,tips===1?2:Math.ceil(assignment.guide.length*.7)).join(' · ')}</p>}
    <p role="status">{report}</p>
    <fieldset disabled={!!request}>
      {assignment.items?<Blocks base={assignment.items} slot={slot} verify={certify}/>:
        <Electrical network={subject==='network'} initial={assignment.parts} seconds={assignment.window} slot={slot} verify={certify}/>}
    </fieldset>
  </section>
}
