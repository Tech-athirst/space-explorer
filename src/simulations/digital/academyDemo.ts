import {simulate,type Spec} from './logic.ts'
import {type Memory,type Part,type Kind} from './components.ts'
import {advance,initialClock} from './clock.ts'

export const operators=['AND','OR','NOT','XOR','NAND','NOR'] as const
type Operator=typeof operators[number]
export const demoSpec:Spec={inputs:['A','B','S','EN'],outputs:['COUNT','COUNT:1'],palette:[],target:()=>[]}
function chip(id:string,kind:Kind,...sources:string[]):Part{
  return {id,kind,sources,x:0,y:0}
}
export function demoBoard(operator:Operator){
  return [
    ...demoSpec.inputs.map(id=>chip(id,'switch')),
    ...operators.map(op=>op==='NOT'?chip(op,op,'A'):chip(op,op,'A','B')),
    chip('HA','HA','A','B'),chip('FA','FA','A','B',operator),
    chip('MUX','MUX','HA','FA','S'),chip('DFF','DFF','MUX'),
    chip('REG','REG','DFF','FA:1','EN'),chip('COUNT','COUNT','REG')
  ]
}
export function readBoard(parts:Part[],bits:number[],memory:Memory){
  const result=simulate(parts,demoSpec,bits,memory,true)
  if(result.error)throw Error(result.error)
  return result.values
}

export const startDemo={clock:initialClock,history:[] as number[][]}
export function tickDemo(old:typeof startDemo,parts:Part[],bits:number[],halves:number){
  const clock=advance(old.clock,halves,parts,demoSpec,bits)
  const values=readBoard(parts,bits,clock.memory)
  const sample=[Number(clock.high),...['MUX','DFF','REG','COUNT'].map(id=>values.get(id)!)]
  return {clock,history:[...old.history.slice(-23),sample]}
}
