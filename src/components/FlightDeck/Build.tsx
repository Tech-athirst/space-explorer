import {memo,useMemo,useState} from 'react'
import {beacon,fixtures,projects} from '../../subjects/duelProjects'
import {terminals} from '../../simulations/digital/logic'
import {rig} from '../../subjects/missions/guidance'
import {fixture} from '../../subjects/missions/electrical'
import {CircuitLab,type Draft} from '../MissionControl/CircuitLab'
import Blocks from '../Labs/Blocks'
import Electrical from '../Labs/Electrical'
import type {Subject} from '../../subjects/academy'

type Props={subject:Subject,level:number,send:(parts:unknown[])=>void}
function Logic({level,send}:Props){
  const lesson=useMemo(()=>beacon(level),[level])
  const blank=()=>({parts:terminals(lesson),bits:lesson.inputs.map(()=>0)})
  const [draft,save]=useState<Draft>(blank)
  return <CircuitLab lesson={lesson} draft={draft} save={save} restart={()=>save(blank())} pass={()=>send(draft.parts)}/>
}
export default memo(function Build(props:Props){
  const {subject,level,send}=props
  const slot='duel-'+subject+'-'+level
  const board=useMemo(()=>{
    if(subject==='digital')return null
    if(subject==='control')return rig(fixtures.control[level]).items.map(b=>({...b,inputs:b.inputs.map(()=>'')}))
    return fixture(subject,fixtures[subject][level]).parts.map(p=>({...p,n:p.n.map(()=>'')}))
  },[subject,level])
  return <section className="qualification">
    <h2>5. Design challenge</h2><p>{projects[subject][level]}</p>
    <p>{subject==='digital'?'Run all tests to submit a passing design.':'Keep the assigned values. Wire every terminal and certify to submit. You can retry until time runs out.'}</p>
    {subject==='digital'?<Logic {...props}/>:subject==='control'?
      <Blocks slot={slot} base={board as ReturnType<typeof rig>['items']} verify={send}/>:
      <Electrical slot={slot} network={subject==='network'} initial={board as ReturnType<typeof fixture>['parts']} verify={send}/>}
  </section>
})
