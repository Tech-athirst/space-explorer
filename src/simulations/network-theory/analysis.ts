import {analyze,part,voltage,type Element,type Frame} from '../analog/solver.ts'
const fmt=(n:number)=>Number(n.toPrecision(5))
export function analyzeNetwork(parts:Element[],f:Frame,load:Element){
  const result:string[]=[]
  const names=Object.keys(f.nodes)
  const drop=(e:Element)=>f.nodes[e.n[0]]-f.nodes[e.n[1]]
  for(const name of names.filter(n=>n!=='0')){
    const edges=parts.filter(e=>e.n.includes(name))
    const currents=edges.map(e=>(e.n[0]===name?1:-1)*f.amps[e.id])
    result.push('KCL at '+name+' · '+edges.map((e,i)=>(currents[i]<0?'−':'+')+e.id).join(' ')+' (signed outgoing A) · '+currents.map(fmt).join(' + ')+' = '+fmt(currents.reduce((a,b)=>a+b,0)))
  }
  // Each chord closes a fundamental cycle. Its current is that cycle's
  // coefficient because no other fundamental cycle contains the chord.
  const tree=new Map(names.map(n=>[n,[] as Element[]]))
  function path(a:string,b:string,from=''):Array<[Element,number]>|null{
    if(a===b)return []
    for(const e of tree.get(a)!){
      const next=e.n[0]===a?e.n[1]:e.n[0]
      if(next===from)continue
      const rest=path(next,b,a)
      if(rest)return [[e,e.n[0]===a?1:-1],...rest]
    }
    return null
  }
  for(const e of parts){
    const [a,b]=e.n,rest=path(b,a)
    if(!rest){tree.get(a)!.push(e);tree.get(b)!.push(e);continue}
    const loop:[Element,number][]=[[e,1],...rest]
    const values=loop.map(([p,s])=>drop(p)*s)
    result.push('Loop '+loop.map(([p,s])=>(s<0?'−':'+')+p.id).join(' ')+' · mesh basis current '+fmt(f.amps[e.id])+' A. KVL in volts · '+values.map(fmt).join(' + ')+' = '+fmt(values.reduce((a,b)=>a+b,0)))
  }
  if(load.k!=='R')return [...result,'Select a load resistor to calculate source equivalents.']
  const [a,b]=load.n
  const at=(p:Element[])=>{const v=analyze(p).nodes;return (v[a]??0)-(v[b]??0)}
  const sources=parts.filter(e=>voltage(e.k)||e.k==='I')
  const zero=(e:Element)=>voltage(e.k)?part('DC',e.id,e.n,0):e.k==='I'?part('I',e.id,e.n,0):e
  const linear=parts.filter(e=>e!==load)
  try{
    const pieces=sources.map(s=>at(parts.map(e=>e===s?e:zero(e))))
    result.push('Superposition · keep one source at a time, short other voltage sources and open other current sources. '+sources.map((s,i)=>s.id+' '+fmt(pieces[i])+' V').join(' + ')+' = '+fmt(pieces.reduce((x,y)=>x+y,0))+' V')
    if(![a,b].every(n=>linear.some(e=>e.n.includes(n))))throw Error()
    const v=at(linear)
    const r=at([...linear.map(zero),part('I','test',[b,a],1)])
    result.push('Disconnect '+load.id+' · open voltage = '+fmt(v)+' V. Zero sources, inject 1 A from '+b+' to '+a+' · Rth = '+fmt(r)+' Ω.')
    if(r>1e-9){
      result.push('Norton current = Voc / Rth = '+fmt(v/r)+' A. Peak power at RL = Rth is Voc² / (4 Rth) = '+fmt(v*v/(4*r))+' W.')
      result.push('Division · Vload = Voc × RL / (Rth + RL) = '+fmt(v*load.p[0]/(r+load.p[0]))+' V. Iload = In × Rth / (Rth + RL) = '+fmt(v/(r+load.p[0]))+' A.')
    }else result.push('Ideal stiff source. No finite matched load.')
  }catch{result.push('Open port is floating or singular. Check the selected load and return path.')}
  return result
}
