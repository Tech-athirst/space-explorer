import {parse,roots} from './transfer.ts'

export const sourceKinds=['Constant','Step','Impulse','Ramp','Sine','Square','Custom']
export const sinks=['Scope','Display','Logger','Measurement']
export const math=['Sum','Gain','Multiplier','Integrator','Differentiator','Inverter']
export const dynamics=['Transfer','First order','Second order','P','PI','PD','PID','Delay','State space']
export const kinds=[...sourceKinds,...math,...dynamics,...sinks]
export type Block={id:string,kind:string,label:string,inputs:string[],params:Record<string,string>,x:number,y:number,angle?:number}
export function defaults(kind:string):Record<string,string>{
  if(sourceKinds.includes(kind))return {Amplitude:'1',...(kind==='Sine'||kind==='Square'?{'Angular frequency':'5'}:{}),...(kind==='Custom'?{Samples:'0,1,0,-1,0'}:{})}
  switch(kind){
    case 'Transfer':return {Numerator:'5',Denominator:'s+2',Initial:''}
    case 'First order':return {Gain:'1','Lag s':'1'}
    case 'Second order':return {Gain:'1','Natural rad/s':'2',Damping:'0.6'}
    case 'Sum':return {Signs:'+-'}
    case 'Gain':case 'Multiplier':case 'P':return {Gain:'1'}
    case 'PI':return {P:'1',I:'0.5'}
    case 'PD':case 'PID':return {P:'1',...(kind==='PID'?{I:'0.5'}:{}),D:'0.1','Filter s':'0.05'}
    case 'Integrator':return {Initial:'0'}
    case 'Differentiator':return {'Filter s':'0.05'}
    case 'Delay':return {'Delay s':'0.25'}
    case 'State space':return {A:'-1',B:'1',C:'1',D:'0',Initial:'0'}
    default:return {}
  }
}
export function block(kind:string,id:string,x:number,y:number,inputs?:string[],params:Record<string,string>={}):Block{
  return {kind,id,label:kind,x,y,inputs:inputs??(sourceKinds.includes(kind)?[]:kind==='Sum'?['','']:['']),params:{...defaults(kind),...params}}
}
export const servo=[
  block('Step','B1',90,110),block('Sum','B2',260,110,['B1','B5']),block('P','B3',445,110,['B2'],{Gain:'2'}),
  block('Transfer','B4',620,110,['B3']),block('Gain','B5',440,330,['B4']),block('Scope','B6',805,110,['B4'])
]
export function validDiagram(items:Block[]){
  return Array.isArray(items)&&items.length<=40&&items.every(b=>kinds.includes(b.kind)&&typeof b.id==='string'&&/^B\d+$/.test(b.id)&&typeof b.label==='string'&&Number.isFinite(b.x)&&Number.isFinite(b.y)&&
    Array.isArray(b.inputs)&&b.inputs.length===block(b.kind,'',0,0).inputs.length&&b.inputs.every((s:unknown)=>typeof s==='string')&&
    Object.keys(defaults(b.kind)).every(k=>typeof b.params?.[k]==='string'))&&new Set(items.map(b=>b.id)).size===items.length
}
function number(v:string){
  if(!v?.trim()||!Number.isFinite(+v))throw Error('Enter a finite number for each parameter.')
  return Number(v)
}
const list=(s:string)=>s.trim().split(/\s*,\s*|\s+/).map(number)
export function model(b:Block){
  const p=b.params,k=b.kind
  const n=(key:string)=>number(p[key])
  function positive(key:string){const v=n(key);if(v<=0)throw Error(key+' must be positive.');return v}
  let den=[1],num=[1],state:number[]=[]
  if(k==='Transfer'){
    den=parse(p.Denominator);num=parse(p.Numerator)
    if(p.Initial.trim())state=list(p.Initial)
  }else if(k==='First order'){den=[positive('Lag s'),1];num=[n('Gain')]}
  else if(k==='Second order'){
    const w=positive('Natural rad/s')
    den=[1,2*w*n('Damping'),w*w];num=[w*w*n('Gain')]
  }else if(k==='Integrator'){den=[1,0];state=[n('Initial')]}
  else if(k==='Differentiator'){num=[1,0];den=[positive('Filter s'),1]}
  else if(k==='PI'){num=[n('P'),n('I')];den=[1,0]}
  else if(k==='PD'||k==='PID'){
    const t=positive('Filter s'),a=n('P'),d=n('D')
    den=[t,1];num=[a*t+d,a]
    if(k==='PID'){const i=n('I');den.push(0);num=[a*t+d,a+i*t,i]}
  }else if(k==='State space'){
    // x' = Ax + Bu, y = Cx + Du. Keep the actual scalar state for initialization.
    return {den:[1,-n('A')],num:[n('D'),n('B')*n('C')-n('A')*n('D')],direct:n('D'),c:[n('C')],drive:n('B'),state:[n('Initial')]}
  }else if(k==='Inverter')num=[-1]
  else if('Gain' in p)num=[n('Gain')]
  if(!den[0]||num.length>den.length||den.length>11||![...den,...num].every(Number.isFinite))throw Error('Use a proper transfer function, nonzero denominator and order ≤ 10.')
  const order=den.length-1,scale=den[0]
  num=[...Array(den.length-num.length).fill(0),...num].map(v=>v/scale)
  den=den.map(v=>v/scale)
  if(state.length&&state.length!==order)throw Error('Expected '+order+' initial states, in ascending derivative order.')
  const direct=k==='Delay'?0:num[0]
  const c=num.slice(1).map((v,i)=>v-direct*den[i+1]).reverse()
  return {num,den,direct,c,drive:1,state:state.length?state:Array(order).fill(0) as number[]}
}
function stimulus(b:Block,T:number,dt:number){
  const p=b.params,k=b.kind
  if(!sourceKinds.includes(k))return ()=>0
  const a=number(p.Amplitude)
  const w='Angular frequency' in p?number(p['Angular frequency']):0
  if(w<0||w*T>2*Math.PI*80)throw Error('Use nonnegative frequency and at most 80 periods.')
  const data=k==='Custom'?list(p.Samples):[0,0]
  if(data.length<2)throw Error('Supply two or more evenly spaced samples.')
  return (t:number)=>{
    if(k==='Impulse')return t<dt?a/dt:0
    if(k==='Sine')return a*Math.sin(w*t)
    if(k==='Square')return a*(w*t%(2*Math.PI)<Math.PI?1:-1)
    if(k==='Ramp')return a*t
    if(k==='Custom'){
      const x=Math.min(1,t/T)*(data.length-1),i=Math.floor(x)
      return a*(data[i]+(x-i)*((data[i+1]??data[i])-data[i]))
    }
    return a
  }
}
// Invert I − D·W once. This solves simultaneous feedthrough equations,
// including nonsingular algebraic feedback, at every RK stage.
function inverse(rows:number[][]){
  const m=rows.map((row,i)=>[...row,...rows.map((_,j)=>Number(i===j))])
  for(let i=0;i<m.length;i++){
    let best=i
    for(let j=i+1;j<m.length;j++)if(Math.abs(m[j][i])>Math.abs(m[best][i]))best=j
    ;[m[i],m[best]]=[m[best],m[i]]
    const v=m[i][i]
    if(Math.abs(v)<1e-10)throw Error('Singular algebraic loop. Check feedback signs or insert physical dynamics.')
    m[i]=m[i].map(x=>x/v)
    for(let j=0;j<m.length;j++)if(j!==i&&m[j][i]){
      const q=m[j][i];m[j]=m[j].map((x,h)=>x-q*m[i][h])
    }
  }
  return m.map(r=>r.slice(rows.length))
}
export function runDiagram(items:Block[],duration=8){
  if(!items.length||!validDiagram(items))throw Error('Use 1–40 valid blocks.')
  if(!items.some(t=>sourceKinds.includes(t.kind)))throw Error('Add an independent input signal.')
  if(!(duration>0&&duration<=1000))throw Error('Choose a window above zero and up to 1000 s.')
  const N=1600,h=duration/N
  const ids=new Map(items.map((t,i)=>[t.id,i]))
  const x0:number[]=[]
  const stages=items.map(b=>{
    try{
      const m=model(b),offset=x0.length
      x0.push(...m.state)
      const signs=b.kind==='Sum'?b.params.Signs:'+'
      if(b.kind==='Sum'&&!/^[+-]{2}$/.test(signs))throw Error('Provide two signs such as +- or ++.')
      const paths=b.inputs.map((id,j)=>{
        const index=ids.get(id)
        if(index===undefined||sinks.includes(items[index].kind))throw Error('Connect input '+(j+1)+' to an output.')
        return {index,sign:signs[j]==='-'?-1:1}
      })
      const lag=b.kind==='Delay'?Math.round(number(b.params['Delay s'])/h):0
      if(b.kind==='Delay'&&lag<1)throw Error('Delay must be at least one sample.')
      const poles=roots(m.den)
      if(poles.some(pair=>Math.hypot(...pair)*h>1))throw Error('Shorten the window to resolve fast poles.')
      return {...m,offset,paths,lag,poles,signal:stimulus(b,duration,h)}
    }catch(e){throw Error(b.id+' · '+String(e))}
  })
  const gain=inverse(stages.map((s,i)=>{
    const row=items.map((_,j)=>Number(i===j))
    for(const p of s.paths)row[p.index]-=p.sign*s.direct
    return row
  })).map(row=>row.flatMap((v,j)=>v?[{v,j}]:[]))
  const traces=items.map(()=>[] as number[])
  const history=items.map(()=>[] as number[])
  function evaluate(x:number[],step:number,f:number){
    const bias=stages.map((s,i)=>{
      if(s.lag)return history[i][step-s.lag]??0
      const discrete=['Impulse','Square'].includes(items[i].kind)
      return s.c.reduce((v,a,j)=>v+a*x[s.offset+j],s.signal((step+(discrete?0:f))*h))
    })
    const y=gain.map(row=>row.reduce((acc,p)=>acc+p.v*bias[p.j],0))
    const dx=Array(x.length).fill(0) as number[]
    stages.forEach((s,i)=>{
      const u=s.paths.reduce((v,p)=>v+p.sign*y[p.index],0)
      if(!f){
        if(!Number.isFinite(y[i])||Math.abs(y[i])>1e12)throw Error(items[i].id+' response diverged. Check loop gain, sign and time resolution.')
        traces[i].push(y[i]);if(s.lag)history[i].push(u)
      }
      const n=s.c.length
      if(!n)return
      for(let j=0;j<n-1;j++)dx[s.offset+j]=x[s.offset+j+1]
      dx[s.offset+n-1]=s.c.reduce((v,_,j)=>v-s.den[n-j]*x[s.offset+j],u*s.drive)
    })
    return dx
  }
  let x=x0
  const add=(k:number[],scale:number)=>x.map((v,i)=>v+h*k[i]*scale)
  for(let j=0;j<=N;j++){
    const a=evaluate(x,j,0)
    if(!x.length||j===N)continue
    const b=evaluate(add(a,.5),j,.5),c=evaluate(add(b,.5),j,.5),d=evaluate(add(c,1),j,1)
    x=x.map((v,i)=>v+h*(a[i]+2*b[i]+2*c[i]+d[i])/6)
  }
  return Object.fromEntries(items.map((item,i)=>[item.id,traces[i]])) as Record<string,number[]>
}
