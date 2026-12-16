import {library,isClocked,type Part} from './components.ts'

// Each destination slot owns one wire. Multiple slots can reference the same output.
export type Pin = {id:string, port:number}
export const samePin = (a:Pin|undefined,b:Pin) => a?.id===b.id && a.port===b.port
export const sourceId = (p:Pin) => p.port===-1?p.id:p.id+':'+(-1-p.port)
export const driver = (source:string) => source.split(':')[0]
export const sourcePort = (source:string) => -1-Number(source.split(':')[1]??0)

export function connectionError(parts:Part[],from:Pin,to:Pin){
  const nodes=new Map(parts.map(p=>[p.id,p]))
  const src=nodes.get(from.id),dest=nodes.get(to.id)
  if(!src||src.kind==='led'||from.port>=0||-from.port>library[src.kind].outputs.length)return 'Start at an output on the right.'
  if(!dest||to.port<0||to.port>=dest.sources.length)return 'Choose a left input pin.'
  const occupied=dest.sources[to.port]
  if(occupied)return occupied===sourceId(from)?'Already connected.':'Input occupied. Delete its wire first.'
  const seen=new Set<string>()
  function dependsOnDestination(id:string):boolean{
    const node=nodes.get(id)
    if(node&&isClocked(node))return false
    if(id===to.id)return true
    if(seen.has(id))return false
    seen.add(id)
    return !!nodes.get(id)?.sources.some(s=>!!s&&dependsOnDestination(driver(s)))
  }
  if(dependsOnDestination(from.id))return 'This wire would create a combinational loop.'
}

export function setWire(parts:Part[],to:Pin,source:string){
  return parts.map(p=>p.id!==to.id?p:{
    ...p,sources:p.sources.map((s,i)=>i===to.port?source:s)
  })
}
