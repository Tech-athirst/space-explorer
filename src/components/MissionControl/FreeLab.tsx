import {useMemo, useState} from 'react'
import {devices,gates,type Gate} from '../../simulations/digital/components'
import {terminals,type Spec} from '../../simulations/digital/logic'
import {CircuitLab,type Draft} from './CircuitLab'

const base:Spec={
  inputs:['A','B'],outputs:['LED'],palette:Object.keys({...gates,...devices}) as Gate[],
  target:()=>[]
}
function initial():Draft{
  return {parts:terminals(base),bits:[0,0]}
}

export function FreeLab(){
  const [draft,save]=useState(initial)
  const lesson=useMemo(()=>({
    ...base,hints:[],
    inputs:draft.parts.filter(p=>p.kind==='switch').map(p=>p.id),
    outputs:draft.parts.filter(p=>p.kind==='led').map(p=>p.id)
  }),[draft.parts])
  return <>
    <h2>Free Lab <small>Independent practice • temporary workspace</small></h2>
    <CircuitLab free lesson={lesson} draft={draft} save={save} restart={()=>save(initial())}/>
  </>
}
