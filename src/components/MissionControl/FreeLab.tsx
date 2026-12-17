import {Storage} from "../Labs/Shared"
import {arity,library} from "../../simulations/digital/components"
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

export function FreeLab({slot='digital'}:{slot?:string}){
  const [draft,save]=useState(initial)
  const lesson=useMemo(()=>({
    ...base,hints:[],
    inputs:draft.parts.filter(p=>p.kind==='switch').map(p=>p.id),
    outputs:draft.parts.filter(p=>p.kind==='led').map(p=>p.id)
  }),[draft.parts])
  const board=<CircuitLab free lesson={lesson} draft={draft} save={save} restart={()=>save(initial())}/>
  return <>
    {slot!=='digital'&&board}
    <h2>Free Lab <small>Independent practice • shared clock</small></h2>
    <Storage name={slot} value={draft} restore={save} valid={d=>Array.isArray(d.parts)&&Array.isArray(d.bits)&&d.bits.every(v=>v===0||v===1)&&
      d.parts.filter(p=>p.kind==='switch').length===d.bits.length&&new Set(d.parts.map(p=>p.id)).size===d.parts.length&&
      d.parts.every(p=>Object.hasOwn(library,p.kind)&&typeof p.id==='string'&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&
        Array.isArray(p.sources)&&p.sources.length===arity(p.kind)&&p.sources.every(s=>typeof s==='string'))}/>
    <button onClick={()=>{
      const parts=terminals(base)
      parts[2].sources=['G1']
      save({parts:[...parts,{id:'G1',kind:'XOR',sources:['A','B'],x:340,y:180}],bits:[1,0]})
    }}>Load XOR example</button>
    {slot==='digital'&&board}
  </>
}
