import {ProfessorTutorial} from '../Labs/ProfessorTutorial'
import {Problem} from '../Labs/Problem'
import {useMemo,useState} from 'react'
import {flightDesign} from '../../subjects/missions/flight'
import {terminals} from '../../simulations/digital/logic'
import {CircuitLab,type Draft} from '../MissionControl/CircuitLab'

export function Flight({index,pass,fail,hint}:{index:number,pass:()=>void,fail?:()=>void,hint?:()=>void}){
  const d=useMemo(()=>flightDesign(index),[index])
  const {spec,trace}=d
  const initial=()=>({parts:terminals(spec),bits:spec.inputs.map(()=>0)})
  const [draft,save]=useState<Draft>(initial)
  const lesson=useMemo(()=>({...spec,hints:['Separate live decisions from bits retained across edges. Draw a state table starting at zero.', 'Trace the next state from the old outputs before updating any register. A reference build uses '+d.blocks.length+' blocks.']}),[d,spec])
  return <section>
    <Problem title={'Part 1 · '+d.title}>
    <p>{d.story}</p><b>{d.equation}</b>
    <p>Start at zero. Read the outputs before each rising edge, then clock once per word. Build with up to {spec.limit} blocks. The verifier explores reachable states including stalls and repeated inputs.</p>
    <div style={{overflowX:'auto'}}><table className="truth"><caption>Timing diagram · inputs before each rising edge</caption>
      <thead><tr><th>Clock</th>{trace.map((_,i)=><th key={i}>↑{i+1}</th>)}</tr></thead>
      <tbody>{spec.inputs.map((name,j)=><tr key={name}><th>{name}</th>{trace.map((t,i)=><td key={i} className={t.bits[j]?'target':''}>{t.bits[j]}</td>)}</tr>)}</tbody>
    </table></div>
    </Problem>
    <ProfessorTutorial text="Make a column for each stored bit. Read the current outputs first, then update all the bits together on the rising edge. The next column starts with those new values."/>
    <CircuitLab draft={draft} save={save} lesson={lesson} onHint={hint} onFail={fail} restart={()=>save(initial())} pass={pass}/>
    <details><summary>Design review</summary><p>Compare a register with a feedback selector against an enabled register. A live path responds immediately, a registered path holds its value between edges. Minimize storage only if both traces stay identical.</p></details>
  </section>
}
