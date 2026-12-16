import type {Reading,Track} from '../../simulations/legacy/fieldLabs'

export function Scope({reading}:{reading:Reading}){
  const all=reading.traces.flatMap(t=>t.data)
  const lo=Math.min(0,...all),hi=Math.max(...all,lo+.01)
  const y=(n:number)=>157-142*(n-lo)/(hi-lo)
  return <figure className="fieldScope">
    <svg viewBox="0 0 400 180" role="img" aria-label={reading.axis+' • '+reading.traces.map(t=>t.name).join(', ')}>
      <path d={'M50 '+y(0)+'H396'} stroke="#457589"/>
      <text x="1" y="18">{+hi.toPrecision(3)}</text><text x="1" y="160">{+lo.toPrecision(3)}</text>
      {reading.traces.map(({name,data},i)=><polyline key={name} className={'pen'+i} fill="none"
        stroke="currentColor" strokeDasharray={i===1?'6 3':i===2?'2 3':undefined} strokeWidth="2"
        points={data.map((n,j)=>(50+j*346/(data.length-1))+','+y(n)).join(' ')}/>)}
    </svg>
    <figcaption>{reading.axis}<div>{reading.traces.map((t,i)=><span key={t.name} className={'pen'+i}>━ {t.name}</span>)}</div></figcaption>
  </figure>
}

function ComplexPlane({gain,nyquist}:{gain:number,nyquist:boolean}){
  // L(jω) = K/(1+jω)³, parameterised by θ = atan ω for both frequency branches.
  const curve=Array.from({length:321},(_,i)=>{
    const theta=(i-160)*Math.PI/320
    const r=gain*Math.cos(theta)**3
    return [r*Math.cos(3*theta),-r*Math.sin(3*theta)]
  })
  const a=Math.sqrt(Math.max(0,4-gain)),b=Math.sqrt(Math.max(0,gain-4))
  const marks=nyquist?[[-gain/8,0]]:[[-2+a,b],[-2-a,-b]]
  const scale=nyquist?Math.min(42,91/gain):32
  const x=(n:number)=>(nyquist?132:275)+scale*n
  const y=(n:number)=>100-n*scale
  const name=nyquist?'Nyquist plot':'Root locus'
  return <figure className="fieldScope">
    <svg viewBox="0 0 400 210" role="img" aria-label={name}>
      <path stroke="#698fa6" d={'M15 100H385M'+x(0)+' 0V200'}/>
      <text x="376" y="93">Re</text><text x={x(0)+5} y="15">Im</text>
      {nyquist?<><polyline fill="none" stroke="currentColor" strokeWidth="2" className="pen0"
        points={curve.map(([re,im])=>x(re)+','+y(im)).join(' ')}/>
        <text x={x(-1)-5} y="83">−1</text><path d={'M'+(x(-1)-5)+' 95l10 10m-10 0 10-10'} stroke="#ff917e" strokeWidth="2"/></>:
        <><path stroke="currentColor" className="pen0" strokeWidth="2" d="M147 100H275M211 22V178"/>
          {[-4,-2,0].map(n=><text key={n} x={x(n)-4} y="121">{n}</text>)}</>}
      {marks.map(([re,im],i)=><circle key={i} cx={x(re)} cy={y(im)} r="5" fill="#ffd483"/>)}
    </svg>
    <figcaption>{name} · {nyquist?'gold marks the negative real crossing, red the critical point':'gold marks the two closed-loop poles'}</figcaption>
  </figure>
}

export function ReturnPath({closed,measurement="position",positive=false}:{closed:boolean,measurement?:string,positive?:boolean}){
  return <svg viewBox="0 0 420 108" role="img" aria-label={closed?(positive?"Positive feedback":"Negative feedback"):'Open loop without sensor feedback'} className="returnPath">
    <g fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M10 40H57l-6 -4m6 4-6 4M87 40H110M220 40H256l-6-4m6 4-6 4M344 40H410l-6-4m6 4-6 4"/>
      <circle cx="72" cy="40" r="15"/><rect x="110" y="20" width="110" height="40" rx="4"/><rect x="256" y="20" width="88" height="40" rx="4"/>
      <path d="M370 40V88H72V55l-4 6m4-6 4 6" opacity={closed?1:.3} strokeDasharray={closed?'none':'5 6'}/>
    </g>
    <g textAnchor="middle"><text x="26" y="29">Target</text><text x="72" y="45">Σ</text><text x="165" y="45">Controller</text>
      <text x="300" y="45">Drive</text><text x="384" y="29">Output</text><text x="205" y="81">{closed?(positive?"+ ":"− ")+"Measured "+measurement:'Sensor disconnected'}</text></g>
  </svg>
}

export function TracePanel({track,index,values,reading}:{track:Track,index:number,values:number[],reading:Reading}){
  if(track==='analog')return <Scope reading={reading}/>
  if(index===4)return <ComplexPlane gain={values[0]} nyquist={false}/>
  if(index===6)return <>
    {reading.traces.map(t=><Scope key={t.name} reading={{...reading,traces:[t]}}/>)}
    <ComplexPlane gain={values[0]} nyquist/>
  </>
  return <>
    {[0,2,7,8].includes(index)&&<ReturnPath closed={index!==0||!!values[0]}/>}
    <Scope reading={reading}/>
  </>
}
