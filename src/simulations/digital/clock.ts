import type {Memory} from './components.ts'
import {simulate,type Spec} from './logic.ts'
import type {Part} from './components.ts'

export const frequencies=[0.25,0.5,1,2,4,8,16,32]
export const initialClock={edges:0,high:false,memory:{} as Memory}

// Apply every rising edge, even if the browser delivered several half periods together.
export function advance(clock:typeof initialClock,halves:number,parts:Part[],spec:Spec,bits:number[]){
  const rising=Math.floor((halves+Number(!clock.high))/2)
  let memory=clock.memory
  for(let i=0;i<rising;i++)memory=simulate(parts,spec,bits,memory,true).next
  return {edges:clock.edges+rising,high:halves%2?!clock.high:clock.high,memory}
}
