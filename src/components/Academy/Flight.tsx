import {useMemo,useState} from 'react'
import {flightDesign} from '../../subjects/missions/flight'
import {terminals} from '../../simulations/digital/logic'
import {CircuitLab,type Draft} from '../MissionControl/CircuitLab'

export function Flight({index,pass,fail,hint}:{index:number,pass:()=>void,fail?:()=>void,hint?:()=>void}){
  const d=useMemo(()=>flightDesign(index),[index])
  const {spec,trace}=d
  const initial=()=>({parts:terminals(spec),bits:spec.inputs.map(()=>0)})
  const [draft,save]=useState<Draft>(initial)
  const [answer,set]=useState('')
  const [error,say]=useState('')
  const lesson=useMemo(()=>({...spec,hints:['Separate live decisions from bits retained across edges. Draw a state table starting at zero.', 'Trace the next state from the old outputs before updating any register. A reference build uses '+d.blocks.length+' blocks.']}),[d,spec])
  const expected=trace.map(t=>t.actual[0]).join('')
  return <section>
    <h2>Flight qualification · {d.title}</h2>
    <p>{d.story}</p><div className="signalChain">{d.equation}</div>
    <p>Start at zero. Read the outputs before each rising edge, then clock once per word. Build with up to {spec.limit} blocks. The verifier explores reachable states including stalls and repeated inputs.</p>
    <p>{spec.inputs.join(' ')} · {trace.map(t=>t.bits.join('')).join(' → ')}</p>
    <label>Predict {spec.outputs[0]} over the ten samples, one bit per word <input type="text" inputMode="numeric" maxLength={10} value={answer} onChange={e=>set(e.target.value)}/></label>
    <CircuitLab draft={draft} save={save} lesson={lesson} onHint={hint} onFail={fail} restart={()=>save(initial())} pass={()=>{
      if(answer===expected){pass();return}
      fail?.()
      say('Circuit verified. Check prediction at sample '+(expected.split('').findIndex((v,i)=>answer[i]!==v)+1)+'. The new state becomes visible on the following word.')
    }}/>
    {error&&<p role="alert">{error}</p>}
    <details><summary>Design review</summary><p>Compare a register with a feedback selector against an enabled register. A live path responds immediately, a registered path holds its value between edges. Minimize storage only if both traces stay identical.</p></details>
  </section>
}
