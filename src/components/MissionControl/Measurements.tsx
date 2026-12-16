import {useMemo} from 'react'
import {simulate,type Spec} from '../../simulations/digital/logic'
import type {Draft} from './CircuitLab'

export function Measurements({parts,bits,spec}:{parts:Draft['parts'],bits:number[],spec:Spec}){
  const rows=useMemo(()=>{
    if(spec.inputs.length>6||!spec.outputs.length)return []
    return Array.from({length:2**spec.inputs.length},(_,i)=>{
      const pattern=spec.inputs.map((_,j)=>(i>>(spec.inputs.length-1-j))&1)
      const result=simulate(parts,spec,pattern,{},true)
      return {pattern,outputs:result.actual}
    })
  },[parts,spec])
  if(!rows.length)return <p>Use up to six switches and at least one LED to see the measured table.</p>
  return <div className="readings"><table className="truth">
    <caption>Measured outputs</caption>
    <thead><tr>{[...spec.inputs,...spec.outputs].map(id=><th key={id}>{id}</th>)}</tr></thead>
    <tbody>{rows.map(({pattern,outputs},i)=><tr key={i} className={pattern.join('')===bits.join('')?'current':''}>
      {[...pattern,...outputs].map((v,j)=><td key={j}>{Number.isFinite(v)?v:'–'}</td>)}
    </tr>)}</tbody>
  </table></div>
}
