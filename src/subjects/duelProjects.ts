import {fixture,checkCircuit} from './missions/electrical.ts'
import {rig,checkDiagram} from './missions/guidance.ts'
import {arity,verify,type Part,type Spec} from '../simulations/digital/logic.ts'
import type {Element} from '../simulations/analog/solver.ts'
import type {Block} from '../simulations/control-systems/blocks.ts'
import type {Subject} from './academy.ts'

export const projects={
  digital:[
    'Light the beacon when exactly one of A and B is on.',
    'Light the beacon when A and B are both on or override C is on.',
    'Build a voting circuit. Light the beacon when at least two of A, B and C are on.'
  ],
  network:[
    'Build a 12 V divider. Feed two parallel 200 Ω loads through 100 Ω. Aim for 6 V across R4.',
    'Split a 12 V supply through 100 Ω into two parallel branches. Deliver 40 mA to R3 and 20 mA to R4.',
    'Connect two independent supplies through their own series resistors to one shared 100 Ω return load R5. Deliver 3.75 V across it.'
  ],
  analog:[
    'Build a lamp driver. Feed the 100 Ω load R3 through a limiting resistor from 6 V for 15 mA.',
    'Drive the LED forward from 5 V through the assigned current limiter. Put its cathode at ground.',
    'Bias an NPN with the current source feeding its base. Ground the emitter and power the collector through R4 from 12 V.'
  ],
  control:[
    'Build an open-loop cascade. Drive the gain from the step, then the plant. Scope plant output and measure controller effort.',
    'Close a negative feedback loop around the proportional controller and plant. Scope plant output and measure controller effort.',
    'Build a negative feedback servo. Add the disturbance to controller output before the plant. Scope plant output and measure controller effort before the sum.'
  ]
}
export const fixtures={network:[0,1,3],analog:[0,2,5],control:[3,0,16]}
export function beacon(level:number):Spec & {hints:string[]}{
  return {inputs:level?['A','B','C']:['A','B'],outputs:['LED'],palette:['AND','OR','NOT','XOR'],hints:[],
    target:(a,b,c)=>[level===0?a^b:level===1?(a&b)|c:Number(a+b+c>=2)]}
}

// Reject additional devices and arbitrary model parameters before running the solvers.
export function gradeBuild(subject:Subject,level:number,submission:unknown){
  if(!Array.isArray(submission)||submission.length>20)throw Error('Submit your design.')
  const labels=(values:string[],count:number)=>Array.isArray(values)&&values.length===count&&
    values.every(v=>typeof v==='string'&&/^[A-Za-z0-9_]{1,20}$/.test(v)&&!Object.hasOwn(Object.prototype,v))
  if(subject==='digital'){
    const spec=beacon(level)
    const parts:Part[]=submission
    if(new Set(parts.map(p=>p.id)).size!==parts.length||!parts.some(p=>p.id==='LED')||
      !spec.inputs.every(id=>parts.some(p=>p.id===id))||parts.some(p=>
        !(spec.inputs.includes(p.id)?p.kind==='switch':p.id==='LED'?p.kind==='led':
          typeof p.id==='string'&&/^G\d+$/.test(p.id)&&spec.palette.some(g=>g===p.kind))||
        !labels(p.sources,arity(p.kind))))throw Error('Connect all inputs using the assigned gates.')
    if(verify(parts,spec).failed)throw Error('Check the truth table.')
  }else if(subject==='control'){
    const {items}=rig(fixtures.control[level])
    const blocks:Block[]=submission
    if(blocks.length!==items.length)throw Error('Keep the assigned blocks.')
    checkDiagram(items.map(r=>{
      const b=blocks.find(x=>x.id===r.id)
      if(!b||b.kind!==r.kind||!labels(b.inputs,r.inputs.length)||JSON.stringify(b.params)!==JSON.stringify(r.params))
        throw Error('Connect all assigned blocks without changing parameters.')
      return {...r,inputs:b.inputs}
    }),items)
  }else{
    const {parts,window}=fixture(subject,fixtures[subject][level])
    const circuit:Element[]=submission
    if(circuit.length!==parts.length)throw Error('Use every assigned part once.')
    const wired=parts.map(r=>{
      const p=circuit.find(x=>x.id===r.id)
      if(!p||p.k!==r.k||!labels(p.n,r.n.length)||JSON.stringify(p.p)!==JSON.stringify(r.p))
        throw Error('Wire all pins and keep assigned values.')
      return {...r,n:p.n}
    })
    if(!wired.some(p=>p.n.includes('0')))throw Error('Ground the return.')
    checkCircuit(wired,parts,window)
  }
}
