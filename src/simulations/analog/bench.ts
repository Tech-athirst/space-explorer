import {part,analyze,transient,device,type Element,type Kind} from './solver.ts'
import {analyzeNetwork} from '../network-theory/analysis.ts'

export const examples:Record<string,Element[]>={
  Lamp:[part('DC','V1',['a','0'],5),part('R','R1',['a','b'],330),part('LED','L1',['b','0'])],
  Divider:[part('DC','V1',['a','0'],12),part('R','R1',['a','b'],1000),part('R','R2',['b','0'],2000)],
  Bridge:[part('DC','V1',['a','0'],10),part('R','R1',['a','b'],100),part('R','R2',['a','c'],200),part('R','R3',['b','0'],200),part('R','R4',['c','0'],100),part('R','R5',['b','c'],100)],
  Solar:[part('DC','V1',['a','0'],12),part('DC','V2',['b','0'],6),part('R','R1',['a','c'],200),part('R','R2',['b','c'],200),part('R','R3',['c','0'],100)],
  RC:[part('DC','V1',['a','0']),part('R','R1',['a','b']),part('C','C1',['b','0'])],
  RL:[part('DC','V1',['a','0']),part('R','R1',['a','b'],10),part('L','L1',['b','0'])],
  Rectifier:[part('AC','V1',['a','0'],5,200),part('D','D1',['a','b']),part('R','R1',['b','0'])],
  BJT:[part('DC','V1',['a','0'],12),part('R','R1',['a','c']),part('I','I1',['0','b'],.00004),part('NPN','Q1',['c','0','b'])],
  MOSFET:[part('DC','V1',['a','0'],10),part('DC','V2',['g','0'],3),part('R','R1',['a','d']),part('NMOS','M1',['d','0','g'])]
}
export const linear:Kind[]=['DC','AC','Pulse','I','R','C','L']
export type Job={parts:Element[],selected:number,duration:number,network:boolean}
export function runBench({parts,selected,duration,network}:Job){
  const e=parts[selected]
  if(!e)throw Error('Select a component to measure.')
  const [a,b,h]=e.n
  if(parts.some(p=>p.n.some(n=>n!=='0'&&parts.filter(q=>q.n.includes(n)).length<2)))throw Error('Unconnected terminal. Connect each named node to another part.')
  for(const p of parts){
    if(p.n.some(n=>!n))throw Error(p.id+' has an open pin. Connect every terminal, including the return.')
    if(p.n[0]===p.n[1])throw Error(p.id+' is shorted. Detach one pin and check the junctions.')
  }
  const f=analyze(parts)
  const frames=transient(parts,duration)
  const steps=network?analyzeNetwork(parts,f,e):[]
  const v=f.nodes[a]-f.nodes[b],g=f.nodes[h]-f.nodes[b]
  const sign=e.k==='PNP'||e.k==='PMOS'?-1:1
  const curve=e.k!=='VR'&&!linear.includes(e.k)?Array.from({length:161},(_,j)=>{
    const x=h?sign*j/16:j/16-8
    return device(e,x,g).i
  }):null
  return {f,steps,curve,v,g,t:frames.map(x=>x.nodes[a]-x.nodes[b]),i:frames.map(x=>x.amps[e.id]),
    warning:parts.some(p=>p.k==='LED'&&f.nodes[p.n[0]]<f.nodes[p.n[1]])?'Reverse-biased LED at DC. Probe A relative to K. Connect A toward the positive rail through a series resistor.':parts.some(q=>['AC','Pulse'].includes(q.k)&&q.p[1]*duration>20)?'Under-sampled source. Shorten the time window to 20 cycles or less.':''}
}
