// Descending coefficients. Keep internal modes when analyzing feedback stability.
type Poly=number[]
function trim(a:Poly){while(a.length>1&&!a[0])a.shift();return a}
export function parse(source:string){
  const raw=source.trim().toLowerCase()
  if(!raw||raw.length>300)throw Error('Enter a polynomial such as s^2 + 3s + 2.')
  if(!raw.includes('s')&&/^[\d.e+,\s-]+$/.test(raw)){
    const parts=raw.split(/\s*,\s*|\s+/)
    if(parts.every(v=>v!==''&&Number.isFinite(+v)))return trim(parts.map(Number))
  }
  const result:Poly=Array(11).fill(0)
  let rest=raw.replace(/\s/g,'')
  while(rest){
    const term=/^([+-]?)((?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)?(\*?s(?:\^(\d+))?)?(?=[+-]|$)/.exec(rest)
    if(!term||(!term[2]&&!term[3])||term[3]?.startsWith('*')&&!term[2])throw Error('Use sums of powers of s or descending coefficients separated by commas.')
    const n=term[3]?Number(term[4]??1):0
    if(n>10)throw Error('Use powers up to 10.')
    result[10-n]+=(term[1]==='-'?-1:1)*Number(term[2]??1)
    rest=rest.slice(term[0].length)
  }
  return trim(result)
}
function mul(a:Poly,b:Poly){
  const r=Array(a.length+b.length-1).fill(0)
  a.forEach((x,i)=>b.forEach((y,j)=>r[i+j]+=x*y))
  return trim(r)
}
function pad(a:Poly,n:number){return [...Array(n-a.length).fill(0),...a]}
function sum(a:Poly,b:Poly){
  const n=Math.max(a.length,b.length),v=pad(b,n)
  return trim(pad(a,n).map((x,i)=>x+v[i]))
}
type Z=[number,number]
const product=([a,b]:Z,[x,y]:Z):Z=>[a*x-b*y,a*y+b*x]
// Durand–Kerner, with exact roots at the origin removed first.
export function roots(poly:Poly):Z[]{
  const a=poly.map(v=>v/poly[0])
  if(a.length<=1)return []
  if(!a.at(-1))return [[0,0],...roots(a.slice(0,-1))]
  const n=a.length-1
  if(n===1)return [[-a[1],0]]
  const r=2*Math.max(...a.slice(1).map((v,i)=>Math.abs(v)**(1/(i+1))))
  let z:Z[]=Array.from({length:n},(_,i)=>[r*Math.cos(6.28318530718*(i+.2)/n),r*Math.sin(6.28318530718*(i+.2)/n)])
  for(let k=0;k<400;k++){
    let change=0
    z=z.map(([x,y],i)=>{
      const [u,v]=a.reduce<Z>((p,c)=>{const [h,j]=product(p,[x,y]);return [h+c,j]},[0,0])
      const [h,j]=z.reduce<Z>((p,[b,c],l)=>i===l?p:product(p,[x-b,y-c]),[1,0])
      const q=h*h+j*j,dx=(u*h+v*j)/q,dy=(v*h-u*j)/q
      change=Math.max(change,Math.hypot(dx,dy)/(1+Math.hypot(x,y)))
      return [x-dx,y-dy]
    })
    if(change<1e-8)return z
  }
  throw Error('Root calculation failed. Check repeated or poorly scaled poles and zeros.')
}
export const initial={num:'5',den:'s^2+3s+2',closed:false,hn:'1',hd:'1',p:1,i:0,d:0,
  wave:'Step',amp:1,hz:1,duration:8,custom:'0,1,0,-1,0',state:''}
export type Settings=typeof initial
function list(s:string){return s.trim().split(/[\s,]+/).map(Number)}
export function response(o:Settings){
  let b=parse(o.num),a=parse(o.den)
  if(!a[0]||b.length>a.length)throw Error('Use a nonzero denominator of at least the numerator order.')
  // Ideal parallel PID. Omit the integrator pole when Ki is zero.
  b=mul(b,trim(o.i?[o.d,o.p,o.i]:[o.d,o.p]))
  if(o.i)a=mul(a,[1,0])
  if(o.closed){
    const h=parse(o.hn),g=parse(o.hd)
    if(!g[0]||h.length>g.length)throw Error('Feedback must be proper with a nonzero denominator.')
    const den=mul(a,g)
    a=sum(den,mul(b,h))
    if(a.length<den.length)throw Error('Singular feedback. Check the direct gains.')
    b=mul(b,g)
  }
  if(!a[0]||b.length>a.length||a.length>11||![...a,...b].every(Number.isFinite))throw Error('Combined response must be finite and proper with order ≤ 10. Reduce derivative gain or loop order.')
  const poles=roots(a),zeros=roots(b),n=a.length-1
  const stability=poles.some(([v])=>v>1e-7)?'Unstable':poles.every(([v])=>v< -1e-7)?'Stable':'On or near stability boundary'
  const scale=a[0]
  a=a.map(v=>v/scale);b=pad(b,n+1).map(v=>v/scale)
  const direct=b[0],c=b.slice(1).map((v,j)=>v-direct*a[j+1]).reverse()
  const {duration:T,amp:A,hz,wave}=o
  const points=list(o.custom)
  if(!(T>0&&hz>0)||!Number.isFinite(A))throw Error('Use a positive duration and frequency and a finite amplitude.')
  if(wave==='Custom'&&(points.length<2||!points.every(Number.isFinite)))throw Error('Enter at least two numeric samples.')
  if(['Sine','Square'].includes(wave)&&T*hz>40)throw Error('Shorten the window to 40 cycles or fewer.')
  const size=800,dt=T/size,steps=Math.max(1,Math.ceil(dt*Math.max(0,...poles.map(p=>Math.hypot(...p)))*6))
  if(steps>60||!Number.isFinite(steps))throw Error('Dynamics too fast for this window. Reduce duration.')
  const impulse=wave==='Impulse'
  let x:Poly=o.state.trim()?list(o.state):Array(n).fill(0)
  if(x.length!==n||!x.every(Number.isFinite))throw Error('Enter '+n+' canonical state values or leave blank.')
  if(impulse&&n)x[n-1]+=A
  function input(t:number){
    const u=Math.min(points.length-1,t/T*(points.length-1)),j=Math.floor(u)
    return A*(wave==='Step'?1:wave==='Ramp'?t:wave==='Square'?(t*hz%1<.5?1:-1):wave==='Sine'?Math.sin(2*Math.PI*hz*t):
      wave==='Custom'?points[j]+(u-j)*((points[j+1]??points[j])-points[j]):0)
  }
  const rhs=(v:Poly,u:number)=>[...v.slice(1),v.reduce((s,z,j)=>s-a[n-j]*z,u)]
  const h=dt/steps
  const add=(v:Poly,k:number)=>x.map((z,j)=>z+k*h*v[j])
  const drive:Poly=[],output:Poly=[]
  for(let k=0;k<=size;k++){
    const t=k*dt,u=input(t)
    drive.push(impulse&&k===0?A/dt:u)
    const y=x.reduce((s,z,j)=>s+c[j]*z,direct*u)
    if(!Number.isFinite(y)||Math.abs(y)>1e12)throw Error('Response diverged. Shorten the window or check feedback.')
    output.push(y)
    if(n&&k<size)for(let j=0;j<steps;j++){
      const r=t+j*h,m=input(r+h/2)
      const l=rhs(x,wave==='Square'?m:input(r)),p=rhs(add(l,.5),m),q=rhs(add(p,.5),m),w=rhs(add(q,1),wave==='Square'?m:input(r+h))
      x=x.map((v,i)=>v+h*(l[i]+2*p[i]+2*q[i]+w[i])/6)
    }
  }
  const final=wave==='Step'&&stability==='Stable'?A*b[n]/a[n]:undefined
  const error=final===undefined?undefined:A-final
  if(!final||o.state.trim())return {drive,output,poles,zeros,stability,direct,error}
  const ratio=output.map(v=>v/final)
  const lo=ratio.findIndex(v=>v>=.1),hi=ratio.findIndex(v=>v>=.9)
  const last=ratio.findLastIndex(v=>Math.abs(v-1)>.02)
  return {drive,output,poles,zeros,stability,direct,error,rise:hi<0?undefined:(hi-lo)*dt,
    settle:last===size?undefined:(last+1)*dt,overshoot:100*Math.max(0,Math.max(...ratio)-1)}
}
