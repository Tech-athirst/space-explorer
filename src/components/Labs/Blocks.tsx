import {useEffect,useState} from 'react'
import {Canvas} from './Canvas'
import {useHistory,type Point} from './useHistory'
import {Plot,Storage} from './Shared'
import {block,sourceKinds,sinks,math,dynamics,kinds,servo,model,validDiagram,type Block} from '../../simulations/control-systems/blocks'
import {roots} from '../../simulations/control-systems/transfer'
import {pretty} from '../../subjects/missions/model'

const tools=(list:string[])=>list.map(k=>[k,k] as [string,string])
const library={Inputs:tools(sourceKinds),Math:tools(math),Systems:tools(dynamics),Outputs:tools(sinks)}
const format=(a:number[][])=>a.map(([x,y])=>pretty(x)+(Math.abs(y)<1e-6?'':(y>0?' + ':' − ')+pretty(Math.abs(y))+'j')).join(', ')||'none'
function Modes({item}:{item:Block}){
  try{
    const m=model(item),p=roots(m.den)
    const first=m.num.findIndex(v=>v!==0)
    if(!p.length)return null
    const stability=p.every(([x])=>x< -1e-7)?'Stable':p.some(([x])=>x>1e-7)?'Unstable':'Boundary'
    return 'Block order '+p.length+' · '+stability+' · poles '+format(p)+' · zeros '+(first<0?'zero transfer':format(roots(m.num.slice(first))))
  }catch{return 'Check block coefficients.'}
}
function Metrics({samples,duration,reference}:{samples:number[],duration:number,reference:number}){
  const final=samples.at(-1)!
  if(Math.abs(final)<1e-9||samples.slice(-80).some(v=>Math.abs(v-final)>.005*Math.abs(final)))return <p>No settled nonzero plateau. Extend the window.</p>
  const ratio=samples.map(v=>v/final),dt=duration/(samples.length-1)
  return <p>Window estimates relative to last sample · overshoot {pretty(100*(Math.max(...ratio)-1))}% · rise {pretty(dt*(ratio.findIndex(v=>v>=.9)-ratio.findIndex(v=>v>=.1)))} s · 2% settling {pretty(dt*(1+ratio.findLastIndex(v=>Math.abs(v-1)>.02)))} s · final tracking error {pretty(reference-final)}</p>
}
export default function Blocks({base=servo,slot='diagram',measurement,verify}:{measurement?:React.ReactNode,base?:Block[],slot?:string,verify?:(items:Block[])=>void}){
  const {now:items,undo,redo,edit}=useHistory(base)
  const [id,select]=useState(base.at(-1)?.id??'')
  const [port,pick]=useState<string>()
  const [duration,time]=useState(8)
  const [live,start]=useState(true)
  const [message,say]=useState('')
  const [sample,receive]=useState<{items:Block[],duration:number,result:string|Record<string,number[]>}>()
  const result=sample?.items===items&&sample.duration===duration?sample.result:null
  useEffect(()=>{
    if(!live)return
    let worker:Worker|undefined
    const timer=setTimeout(()=>{
      worker=new Worker(new URL('./blocks.worker.ts',import.meta.url),{type:'module'})
      worker.onmessage=e=>{receive({items,duration,result:e.data});worker?.terminate()}
      worker.onerror=()=>receive({items,duration,result:'Unable to start the block solver.'})
      worker.postMessage({items,duration})
    },100)
    return ()=>{clearTimeout(timer);worker?.terminate()}
  },[items,duration,live])
  const active=items.find(b=>b.id===id)
  const inputs=items.filter(b=>sourceKinds.includes(b.kind))
  const step=inputs.length===1&&inputs[0].kind==='Step'&&items.every(b=>!b.params.Initial||Number(b.params.Initial)===0)
  function update(next:Block[]){edit(next);pick(undefined);say('')}
  function change(b:Block){update(items.map(t=>t.id===b.id?b:t))}
  function add(k:string,pos:Point,copy?:Block){
    if(!kinds.includes(k))return
    if(items.length>=40){say('Limit of 40 blocks reached.');return}
    let n=1
    while(items.some(t=>t.id==='B'+n))n++
    const b=block(k,'B'+n,pos.x,pos.y,undefined,copy?.params)
    update([...items,b]);select(b.id)
  }
  function connect(key:string){
    if(!port){pick(key);return}
    pick(undefined)
    if(key===port)return
    const [src,dest]=key.endsWith(':out')?[key,port]:[port,key]
    if(!src.endsWith(':out')||dest.endsWith(':out')){say('Join an output arrow to an input port.');return}
    const [target,j]=dest.split(':'),item=items.find(b=>b.id===target)!
    if(item.inputs[+j]){say('Disconnect the existing input wire first.');return}
    change({...item,inputs:item.inputs.map((s,h)=>h===+j?src.split(':')[0]:s)})
  }
  function cut(key:string){
    const [name,j]=key.split(':')
    update(items.map(t=>({...t,inputs:t.inputs.map((s,h)=>j==='out'?s===name?'':s:t.id===name&&+j===h?'':s)})))
  }
  const outputs=items.filter(t=>sinks.includes(t.kind)||t===active||sourceKinds.includes(t.kind))
  return <div className="workbench">
    <Canvas active={active?.id??''} library={library} selected={port} pin={connect} cut={cut} select={select} drop={add}
      undo={undo&&(()=>{pick(undefined);undo()})} redo={redo&&(()=>{pick(undefined);redo()})}
      remove={()=>update(items.filter(t=>t!==active).map(t=>({...t,inputs:t.inputs.map(s=>s===id?'':s)})))}
      duplicate={()=>active&&add(active.kind,{x:active.x+40,y:active.y+150},active)}
      move={(key,pos)=>change({...items.find(b=>b.id===key)!,...pos})}
      rotate={()=>active&&change({...active,angle:((active.angle??0)+90)%360})}
      links={items.flatMap(t=>t.inputs.flatMap((s,j)=>s?[{a:s+':out',b:t.id+':'+j,cut:t.id+':'+j}]:[]))}
      tiles={items.map(t=>({...t,label:t.id+' · '+t.label,
        pins:[...t.inputs.map((_,j)=>({key:t.id+':'+j,x:-65,y:t.inputs.length===1?0:j?22:-22,label:t.params.Signs?.[j]??'in'})),
          ...sinks.includes(t.kind)?[]:[{key:t.id+':out',x:65,y:0,label:'▶'}]],
        body:<g stroke="currentColor" fill="#193947" strokeWidth="2">
          {t.kind==='Sum'?<><path d="M-65 -22H-20M-65 22H-20M30 0H65"/><circle r="31"/><text textAnchor="middle" y="5">Σ</text></>:
          <><rect x="-60" y="-34" width="120" height="68" rx="4"/>
            {t.kind==='Transfer'?<><text textAnchor="middle" y="-8">{t.params.Numerator.slice(0,13)}</text><path d="M-52 0H52"/><text textAnchor="middle" y="22">{t.params.Denominator.slice(0,13)}</text></>:
            <text textAnchor="middle" y="6">{t.kind==='Integrator'?'1 / s':t.params.Gain?'× '+t.params.Gain:t.kind}</text>}</>}
        </g>}))}/>
    {measurement}
    {message&&<p role="alert">{message}</p>}
    <div className="tools"><button onClick={()=>start(!live)}>{live?'Pause':'Run'}</button>
      <button onClick={()=>{update(base);select(base.at(-1)?.id??'');start(true);time(8)}}>Reset</button>
      <button onClick={()=>update([])}>Blank diagram</button>
      <label>Window s <input type="number" value={duration} step="any" onChange={e=>time(+e.target.value)}/></label>
      {verify&&<button className="primary" disabled={!live||!result||typeof result==='string'} onClick={()=>verify(items)}>Certify diagram</button>}
    </div>
    <Storage name={slot} valid={validDiagram} value={items} restore={update}/>
    <div className="instruments">
      <article>{active&&<><strong>{active.id} / {active.kind}</strong>
        <label className="dial">Label<input type="text" maxLength={20} value={active.label} onChange={e=>change({...active,label:e.target.value})}/></label>
        {Object.entries(active.params).map(([k,v])=><label className="dial" key={k}>{k}<input type="text" value={v} onChange={e=>change({...active,params:{...active.params,[k]:e.target.value}})}/></label>)}
        <Modes item={active}/></>}
        <p>Select any block to inspect its outgoing signal. Each source uses its own amplitude and angular frequency in rad/s. Custom samples are comma separated and evenly spaced. Set the two junction signs in top to bottom order.</p>
        <details><summary>Numerical conventions</summary><p>Filtered derivative s/(1+τs). Delay rounds to a whole sample. Impulse is a one-sample pulse of specified area. Initial states use ascending canonical order. State space is scalar. Stability and roots above apply only to the selected block.</p></details>
      </article>
      <article><strong>Signals · 0 to {duration} s</strong>
        {typeof result==='string'?<p role="alert">{result}</p>:!result?<p>{live?'Computing…':'Run to update traces.'}</p>:outputs.map(b=>{
          const samples=result[b.id]
          return <div key={b.id}><Plot samples={samples} label={b.id+' · '+b.label+' · final '+pretty(samples.at(-1)!)}/>
            {step&&sinks.includes(b.kind)&&<Metrics samples={samples} duration={duration} reference={+inputs[0].params.Amplitude}/>}
            {b.kind==='Logger'&&<a download={b.id+'.csv'} href={'data:text/csv;charset=utf-8,'+encodeURIComponent('time,value\n'+samples.map((v,j)=>j*duration/(samples.length-1)+','+v).join('\n'))}>Download signal CSV</a>}
          </div>
        })}
      </article>
    </div>
  </div>
}
