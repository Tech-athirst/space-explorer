// SI units, positive current enters the first pin. Nodes are named nets.
// Voltage sources add branch-current unknowns. RLC histories are updated only
// after Newton has converged, so a failed iteration never advances time.
export const catalog={
 DC:['DC supply','+ −','V',5],AC:['Sine source','+ −','Peak V',2,'Hz',50,'Offset V',0],
 Pulse:['Pulse source','+ −','High V',5,'Hz',50,'Low V',0],
 I:['Current source','+ −','A',.001],R:['Resistor','+ −','Ω',1000],
 C:['Capacitor','+ −','F',.000001],L:['Inductor','+ −','H',.01],
 LED:['LED','A K','Forward V',1.9,'Slope Ω',12,'Reverse Ω',1e8],
 VR:['Variable resistor','+ −','Maximum Ω',10000,'Position (0–1)',.5],
 D:['Diode','A K','Forward V',.7,'Slope Ω',5,'Reverse Ω',1e8],
 Z:['Zener','A K','Forward V',.7,'Slope Ω',5,'Breakdown V',5.1],
 NPN:['NPN','C E B','β',100,'Knee V',.7,'Saturation V',.2],
 PNP:['PNP','C E B','β',100,'Knee V',.7,'Saturation V',.2],
 NMOS:['NMOS','D S G','Threshold V',1,'k (A/V²)',.002,'λ (1/V)',.01],
 PMOS:['PMOS','D S G','Threshold V',1,'k (A/V²)',.002,'λ (1/V)',.01]
} as const
export type Kind=keyof typeof catalog
export type Element={id:string,k:Kind,n:string[],p:number[],x?:number,y?:number,angle?:number,initial?:number}
export function part(k:Kind,id:string,n:string[],...values:number[]):Element{
  const p=catalog[k].slice(2).filter(x=>typeof x==='number').map(Number)
  return {k,id,n,p:p.map((v,i)=>values[i]??v)}
}
export function device(e:Element,v:number,g:number){
  const [a,b,c]=e.p
  if(e.k==='D'||e.k==='LED'||e.k==='Z'){
    if(v>a)return {i:(v-a)/b,base:0,state:'Forward'}
    if(e.k==='Z'&&v< -c)return {i:(v+c)/b,base:0,state:'Breakdown'}
    return {i:v/(e.k==='Z'?1e9:c),base:0,state:'Blocking'}
  }
  const sign=e.k==='PNP'||e.k==='PMOS'?-1:1
  const x=sign*v,u=sign*g
  if(e.k==='NPN'||e.k==='PNP'){
    // Linear base junction with 100 Ω series resistance, soft saturation.
    const base=Math.max(0,(u-b)/100)+u*1e-10
    const ratio=Math.min(1,Math.max(0,x/c))
    return {i:sign*a*base*ratio,base:sign*base,state:u<=b?'Cutoff':ratio<1?'Saturated':'Active'}
  }
  const over=u-a,drain=Math.max(0,x)
  const i=over<=0?0:b*(drain<over?over*drain-drain**2/2:over**2/2)*(1+c*drain)
  return {i:sign*i,base:0,state:over<=0?'Cutoff':drain<over?'Triode':'Saturated'}
}
export const voltage=(k:Kind)=>k==='DC'||k==='AC'||k==='Pulse'
export function solve(matrix:number[][]){
  const n=matrix.length
  for(let j=0;j<n;j++){
    let pivot=j
    for(let r=j+1;r<n;r++)if(Math.abs(matrix[r][j])>Math.abs(matrix[pivot][j]))pivot=r
    const row=matrix[pivot]
    if(Math.abs(row[j])<1e-14)throw Error('Singular circuit. Check floating nodes, ground, voltage loops or open current paths.')
    matrix[pivot]=matrix[j];matrix[j]=row
    const d=row[j]
    for(let k=j;k<=n;k++)row[k]/=d
    for(let r=0;r<n;r++)if(r!==j){
      const m=matrix[r][j]
      if(m)for(let k=j;k<=n;k++)matrix[r][k]-=m*row[k]
    }
  }
  return matrix.map(row=>row[n])
}
export type Frame={t:number,nodes:Record<string,number>,amps:Record<string,number>,base:Record<string,number>,regions:Record<string,string>}
export function analyze(parts:Element[],t=0,dt=0,prev?:Frame):Frame{
  const nets=[...new Set(parts.flatMap(e=>e.n))]
  if(!parts.length||parts.length>40||nets.length>50)throw Error('Use 1–40 elements and at most 50 nodes.')
  if(!nets.includes('0'))throw Error('Connect the return to ground 0.')
  const names=nets.filter(n=>n!=='0')
  const vs=parts.filter(e=>voltage(e.k))
  const dim=names.length+vs.length
  const pins=parts.map(e=>{
    if(!Object.hasOwn(catalog,e.k)||e.n.length!==catalog[e.k][1].split(' ').length||e.n.some(n=>!/^\w{1,12}$/.test(n))||e.n[0]===e.n[1])throw Error(e.id+' needs valid nodes and two distinct endpoints.')
    if(e.initial!==undefined&&!Number.isFinite(e.initial))throw Error('Invalid initial energy setting.')
    if(e.p.length!==part(e.k,'',[]).p.length||e.p.some((v,i)=>!Number.isFinite(v)||Math.abs(v)>1e12||
      (e.k==='VR'&&i===1?v<0||v>1:e.k==='AC'||e.k==='Pulse'?i===1&&v<=0:voltage(e.k)||e.k==='I'?false:i===2&&e.k.endsWith('MOS')?v<0:v<=0)))throw Error('Check component values on '+e.id)
    return e.n.map(n=>names.indexOf(n))
  })
  if(new Set(parts.map(e=>e.id)).size!==parts.length)throw Error('Duplicate component identifier.')
  const nonlinear=parts.some(e=>catalog[e.k][1].length>3||e.k==='D'||e.k==='LED'||e.k==='Z')
  const val=(x:number[],j:number)=>j>=0?x[j]:0
  let guess=[...names.map(n=>prev?.nodes[n]??0),...vs.map(e=>prev?.amps[e.id]??e.initial??0)]
  function branch(e:Element,v:number,g:number){
    const [a]=e.p,old=(prev?.nodes[e.n[0]]??0)-(prev?.nodes[e.n[1]]??0)
    let i=0
    if(e.k==='R')i=v/a
    else if(e.k==='VR')i=v/Math.max(.001,a*e.p[1])
    else if(e.k==='I')i=a
    else if(e.k==='C')i=dt?a*(v-(prev?old:e.initial??0))/dt:0
    else if(e.k==='L')i=dt?(prev?.amps[e.id]??e.initial??0)+v*dt/a:v/1e-6
    else return device(e,v,g)
    return {i,base:0,state:''}
  }
  for(let iteration=0;iteration<100;iteration++){
    const m=Array.from({length:dim},()=>Array(dim+1).fill(0) as number[])
    function add(r:number,c:number,v:number){if(r>=0&&c>=0)m[r][c]+=v}
    parts.forEach((e,j)=>{
      const [a,b,h]=pins[j]
      if(voltage(e.k)){
        const q=names.length+vs.indexOf(e),[v,f,offset]=e.p
        add(a,q,1);add(b,q,-1);add(q,a,1);add(q,b,-1)
        add(q,dim,e.k==='DC'?v:e.k==='AC'?offset+v*Math.sin(2*Math.PI*f*t):(t*f)%1<.5?v:offset)
        return
      }
      const v=val(guess,a)-val(guess,b),g=val(guess,h)-val(guess,b)
      const d=branch(e,v,g),eps=1e-7
      const dv=branch(e,v+eps,g),dg=branch(e,v,g+eps)
      function stamp(pin:number,key:'i'|'base'){
        const x=(dv[key]-d[key])/eps,y=(dg[key]-d[key])/eps
        for(const [row,s] of [[pin,1],[b,-1]]){
          add(row,a,s*x);add(row,b,-s*(x+y));add(row,h,s*y)
          add(row,dim,s*(x*v+y*g-d[key]))
        }
      }
      stamp(a,'i')
      if(h!==undefined)stamp(h,'base')
    })
    const next=solve(m)
    if(!next.every(Number.isFinite)||next.some(n=>Math.abs(n)>1e10))throw Error('Unbounded solution. Check source and load values.')
    const delta=Math.max(...next.map((v,i)=>Math.abs(v-guess[i])))
    if(!nonlinear||delta<1e-7){
      const result:Frame={t,nodes:{0:0},amps:{},base:{},regions:{}}
      names.forEach((n,i)=>result.nodes[n]=next[i])
      const residual=Array(names.length).fill(0)
      parts.forEach((e,j)=>{
        const [a,b,h]=pins[j]
        const z=voltage(e.k)?{i:next[names.length+vs.indexOf(e)],base:0,state:''}:branch(e,val(next,a)-val(next,b),val(next,h)-val(next,b))
        result.amps[e.id]=z.i;result.base[e.id]=z.base;result.regions[e.id]=z.state
        if(a>=0)residual[a]+=z.i
        if(b>=0)residual[b]-=z.i+z.base
        if(h>=0)residual[h]+=z.base
      })
      if(residual.some(v=>!Number.isFinite(v)||Math.abs(v)>1e-6))throw Error('Current imbalance. Check values or decrease the time step.')
      return result
    }
    const damping=Math.min(1,2/delta)
    guess=next.map((n,i)=>guess[i]+damping*(n-guess[i]))
  }
  throw Error('Device iteration did not converge. Check bias and avoid reverse transistor operation.')
}
export function transient(parts:Element[],duration:number,count=400){
  if(!(duration>0&&duration<=10000))throw Error('Choose a positive duration up to 10,000 s.')
  const frames:Frame[]=[]
  for(let j=1;j<=count;j++)frames.push(analyze(parts,j*duration/count,duration/count,frames.at(-1)))
  return frames
}
