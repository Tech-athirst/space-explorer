import type {Element} from './solver.ts'
export function join(parts:Element[],a:string,b:string){
  const [id,p]=a.split(':'),[other,q]=b.split(':')
  const first=parts.find(e=>e.id===id)!.n[+p],last=parts.find(e=>e.id===other)!.n[+q]
  if(a===b||first&&first===last)return parts
  let i=1
  while(parts.some(e=>e.n.includes('n'+i)))i++
  const name=[first,last].includes('0')?'0':first||last||'n'+i
  return parts.map(e=>({...e,n:e.n.map((n,j)=>[a,b].includes(e.id+':'+j)||(n&&(n===first||n===last))?name:n)}))
}
export function wires(parts:Element[]){
  const hubs=new Map<string,string>()
  return parts.flatMap(e=>e.n.flatMap((n,j)=>{
    const b=e.id+':'+j,a=hubs.get(n)
    if(!n)return []
    if(!a){hubs.set(n,b);return []}
    return [{a,b,cut:b,label:'Net '+n+' · detach '+b}]
  }))
}
