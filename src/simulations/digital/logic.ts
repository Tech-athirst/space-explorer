import { library, isClocked, outputKey, type Part, type Gate, type Memory } from './components.ts'
import { driver, sourcePort } from './wires.ts'
export { gates,arity,type Part,type Gate } from './components.ts'

export type Spec = {
  inputs:string[], outputs:string[], palette:Gate[], target:(...bits:number[])=>number[]
  reference?:Part[]
  limit?:number
}
export function terminals(spec:Spec):Part[] {
  return [spec.inputs,spec.outputs].flatMap((group,side)=>group.map((id,i)=>({
    id,kind:side?'led' as const:'switch' as const,x:side?750:18,
    y:Math.round(440*(i+1)/(group.length+1))-30,sources:side?['']:[]
  })))
}

export function vectors(spec:Spec) {
  return Array.from({length:2**spec.inputs.length},(_,i)=>{
    const bits=spec.inputs.map((_,j)=>(i>>(spec.inputs.length-j-1))&1)
    return {bits,expected:spec.target(...bits)}
  })
}

// Evaluate a stable snapshot once per input change. A clocked output is a
// source for this snapshot, even when its own D input depends on its Q.
export function simulate(parts:Part[],spec:Spec,bits:number[],memory:Memory={},free=false) {
  const nodes=new Map(parts.map(p=>[p.id,p]))
  const values=new Map<string,number>()
  const visiting=new Set<string>()
  const used=new Set<string>()
  const errors=new Set<string>()
  const inputs=new Map(spec.inputs.map((id,i)=>[id,bits[i]]))
  function pins(p:Part):number[]{
    return library[p.kind].inputs.map((label,i)=>{
      const source=p.sources[i]??''
      const src=nodes.get(driver(source))
      if(!src||-sourcePort(source)>library[src.kind].outputs.length||source!==outputKey(src.id,-sourcePort(source)-1)){
        errors.add(p.id+' needs a wire on input '+(i+1)+' ('+label+').')
        return NaN
      }
      return read(source)
    })
  }
  function read(key:string):number {
    if(values.has(key))return values.get(key)!
    const p=nodes.get(driver(key))
    if(!p)return NaN
    if(visiting.has(p.id)){
      errors.add('Feedback loop at '+p.id+'. Remove the returning wire.')
      return NaN
    }
    visiting.add(p.id)
    used.add(p.id)
    const device=library[p.kind]
    let outputs:number[]
    if(p.kind==='switch')outputs=[inputs.get(p.id)??NaN]
    else if(device.edge)outputs=memory[p.id]??device.outputs.map(()=>0)
    else {
      const args=pins(p)
      outputs=args.every(Number.isFinite)?(device.evaluate?.(args)??args):Array(Math.max(1,device.outputs.length)).fill(NaN)
    }
    visiting.delete(p.id)
    outputs.forEach((v,i)=>values.set(outputKey(p.id,i),v))
    return values.get(key)??NaN
  }
  const actual=spec.outputs.map(read)
  const registers=parts.filter(isClocked)
  const next:Memory={}
  for(const p of registers){
    read(p.id)
    const args=pins(p)
    const device=library[p.kind]
    const old=device.outputs.map((_,i)=>read(outputKey(p.id,i)))
    if(args.every(Number.isFinite))next[p.id]=device.edge!(args,old)
  }
  const count=parts.length-spec.inputs.length-spec.outputs.length
  for(const p of parts){
    if(!free&&p.kind!=='switch'&&p.kind!=='led'&&!used.has(p.id))errors.add('Connect '+p.id+' to an output or delete it.')
    read(p.id)
  }
  if(spec.limit!==undefined&&count>spec.limit)errors.add('Simplify to at most '+spec.limit+' gate.')
  // Commit all registers simultaneously, or hold every register on invalid wiring.
  return {values,actual,error:[...errors][0],next:errors.size?memory:next}
}

export function verify(parts:Part[],spec:Spec){
  const rows=vectors(spec).map(row=>{
    const {actual,error}=simulate(parts,spec,row.bits)
    const bad=row.expected.findIndex((v,i)=>v!==actual[i])
    return {...row,actual,error,bad}
  })
  if(spec.reference){
    // Sample repeat, transition and hold cases from reset, including counter wrap.
    const cases=vectors(spec)
    transitions: for(const first of cases)for(const second of cases){
      let memory:Memory={},reference:Memory={}
      for(const [step,{bits}] of [first,second,first,first,second,second].entries()){
        const result=simulate(parts,spec,bits,memory,true)
        const oracle=simulate(spec.reference,spec,bits,reference,true)
        const bad=oracle.actual.findIndex((v,i)=>v!==result.actual[i])
        if(result.error||bad!==-1){
          rows.push({bits,actual:result.actual,expected:oracle.actual,bad,error:result.error||'After '+step+' clock edges with words '+first.bits.join('')+' and '+second.bits.join('')+', check stored state.'})
          break transitions
        }
        memory=result.next;reference=oracle.next
      }
    }
  }
  const failed=rows.find(r=>r.error||r.bad>=0)
  return {rows,failed}
}
