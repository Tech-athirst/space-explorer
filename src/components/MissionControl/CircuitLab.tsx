import {ProfessorTutorial} from '../Labs/ProfessorTutorial'
import {useWorkspace} from './useWorkspace'
import {frequencies} from '../../simulations/digital/clock'
import {Narration} from './Narration'
import { useMemo, useRef, useState, type PointerEvent } from 'react'
import { arity, verify, vectors, type Part, type Gate, type Spec } from '../../simulations/digital/logic'
import {library, type Kind} from '../../simulations/digital/components'
import {driver} from '../../simulations/digital/wires'
import {Measurements} from './Measurements'
import {useSimulation} from './useSimulation'
import { sfx } from '../../audio/effects'
import {height,useWiring} from './Wiring'

export type Draft = {parts:Part[], bits:number[]}
const bit = (n:number) => Number.isFinite(n)?n:'–'
const clamp = (n:number,max:number) => Math.max(12,Math.min(n,max))
const symbols:Partial<Record<Gate,string>>={AND:'&',OR:'≥1',NOT:'1 ○',NAND:'& ○',NOR:'≥1 ○',XOR:'=1',XNOR:'=1 ○'}

export function TruthTable({lesson,report,active}:{lesson:Spec,report?:ReturnType<typeof verify>,active?:number[]}) {
  const rows=report?.rows??vectors(lesson).map(r=>({...r,actual:[] as number[]}))
  return <table className="truth"><caption>{report?'Required → measured':'Required truth table'}</caption>
    <thead><tr>{[...lesson.inputs,...lesson.outputs].map(id=><th key={id}>{id}</th>)}</tr></thead>
    <tbody>{rows.map(({bits,expected,actual},i)=><tr key={i} className={active?.join('')===bits.join('')?'current':''}>
      {bits.map((v,j)=><td key={j}>{v}</td>)}
      {expected.map((v,j)=><td key={j} className={report&&v!==actual[j]?'wrong':'target'}>{v}{report&&' → '+bit(actual[j])}</td>)}
    </tr>)}</tbody></table>
}

export function CircuitLab({lesson,draft,save,restart,pass,replay,onHint,onFail,free=false}:{
  lesson:Spec & {id?:string,theory?:string,hints:string[]},draft:Draft,save:(d:Draft)=>void,restart:()=>void,pass?:()=>void,replay?:()=>void,free?:boolean,onHint?:()=>void,onFail?:()=>void
}){
  const {parts,bits}=draft
  const sim=useSimulation(draft,lesson,free)
  const width=900
  const gates=parts.length-lesson.inputs.length-lesson.outputs.length
  const minDepth=lesson.inputs.length>=3?440:lesson.inputs.length===2?364:296
  const depth=free?0:Math.max(minDepth,Math.ceil(gates/4)*100+50,...parts.map(p=>p.y+height(p)+24))
  const view=useWorkspace(parts,free,width,depth)
  const {board,zoom,scale,position:pos}=view
  const palette:Kind[]=free?['switch','led',...lesson.palette]:lesson.palette
  const [hints,setHints]=useState(0)
  const [spokenHint,selectHint]=useState(0)
  function hint(count:number){
    setHints(count)
    selectHint(count)
  }
  const [tested,test]=useState(false)
  const [moving,move]=useState<Part>()
  const drag=useRef<{dx:number,dy:number}|undefined>(undefined)
  const display=moving?parts.map(p=>p.id===moving.id?moving:p):parts
  const wiring=useWiring(parts,edit,display)
  const {live}=sim
  const report=useMemo(()=>tested?verify(parts,lesson):undefined,[tested,parts,lesson])
  const fail=report?.failed
  const wrong=fail&&lesson.outputs[fail.bad]
  function edit(next:Part[]){
    const switches=next.filter(p=>p.kind==='switch')
    const changed=switches.length!==bits.length
    if(changed||parts.some(p=>!next.some(q=>q.id===p.id)))sim.reset()
    save({parts:next,bits:changed?switches.map(p=>bits[lesson.inputs.indexOf(p.id)]??0):bits})
    wiring.cancel()
    test(false)
  }
  function add(kind:Kind,x?:number,y?:number){
    const n=parts.length-lesson.inputs.length-lesson.outputs.length
    if(!palette.includes(kind)||(!free&&n>=16))return
    if(free){
      const prefix=kind==='switch'?'S':kind==='led'?'L':'G'
      let index=1
      while(parts.some(p=>p.id===prefix+index))index++
      const next:Part={id:prefix+index,kind,sources:Array(arity(kind)).fill(''),x:0,y:0}
      const v=view.viewport.current!,c=view.camera.current
      const left=(24-c.x)/zoom,top=(24-c.y)/zoom
      const cols=Math.max(1,Math.floor(v.clientWidth/(150*zoom)))
      const rows=Math.max(1,Math.floor(v.clientHeight/(132*zoom)))
      const initial=kind==='switch'?0:kind==='led'?cols-1:Math.floor(cols/2)
      let slot=0
      do{
        next.x=left+((initial+slot)%cols)*150
        next.y=top+Math.floor(slot/cols)*132
        slot++
      }while(parts.some(p=>Math.abs(next.x-p.x)<134&&next.y<p.y+height(p)+16&&p.y<next.y+height(next)+16))
      if(x!==undefined&&y!==undefined){next.x=x;next.y=y}
      else if(slot>rows*cols)view.center(next)
      edit([...parts,next])
      return
    }
    let i=1
    while(parts.some(p=>p.id==='G'+i)) i++
    const slots=Array.from({length:16},(_,j)=>({x:170+144*(j%4),y:32+98*Math.floor(j/4)}))
    const slot=slots.find(t=>parts.every(p=>Math.abs(t.x-p.x)>125||Math.abs(t.y-p.y)>72))??slots[n]
    edit([...parts,{id:'G'+i,kind,x:clamp(x??slot.x,width-124),y:y===undefined?slot.y:clamp(y,depth-80),sources:Array(arity(kind)).fill('')}])
  }
  function start(e:PointerEvent<HTMLDivElement>,p:Part){
    if(e.button!==0||(e.target as Element).closest('button'))return
    const [x,y]=pos(e)
    drag.current={dx:x-p.x,dy:y-p.y}
    e.currentTarget.setPointerCapture(e.pointerId)
    move(p)
  }
  function dragPart(e:PointerEvent<HTMLDivElement>,p:Part,commit=false){
    if(!drag.current||!e.currentTarget.hasPointerCapture(e.pointerId))return
    const [x,y]=pos(e)
    const left=x-drag.current.dx,top=y-drag.current.dy
    const next={...p,x:free?left:clamp(left,width-124),y:free?top:clamp(top,depth-height(p)-12)}
    if(!commit){move(next);return}
    drag.current=undefined
    save({bits,parts:parts.map(item=>item.id===p.id?next:item)})
    move(undefined)
  }
  function run(){
    const result=verify(parts,lesson)
    if(!result.failed){sfx.playBoot();pass?.();return}
    onFail?.()
    save({parts,bits:result.failed.bits})
    test(true)
    hint(Math.max(1,hints))
    sfx.playAlert()
  }
  function resetSignals(){
    sim.reset()
    test(false)
    wiring.cancel()
    save({parts,bits:bits.map(()=>0)})
  }
  function remove(id:string){
    edit(parts.filter(q=>q.id!==id).map(q=>({...q,sources:q.sources.map(s=>driver(s)===id?'':s)})))
  }
  return <>
    {!free&&lesson.id&&<ProfessorTutorial text={spokenHint?lesson.hints[spokenHint-1]:lesson.theory}>
    {hints>0&&<div className="tools">
      <label>Listen to <select value={spokenHint} onChange={e=>selectHint(Number(e.target.value))}>
        <option value={0}>Lab instructions</option>
        {lesson.hints.slice(0,hints).map((h,i)=><option key={h} value={i+1}>Hint {i+1}</option>)}
      </select></label>
    </div>}
    <Narration clips={spokenHint
      ?[lesson.id+'-hint'+spokenHint]
      :[lesson.id+'-objective',...(lesson.palette.length?['gates']:[]),'wire']}/>
    </ProfessorTutorial>}
    <section className={sim.paused?'lab pausedLab':'lab'}>
    <div className="tools"><strong>{free?'Free Lab · Drag empty grid to pan':'Guided circuit'}</strong>
      {palette.map(g=><button key={g} draggable title={library[g].description} disabled={!free&&gates>=16}
        onDragStart={e=>e.dataTransfer.setData('text/plain',g)} onClick={()=>add(g)}>+ {g==='led'?'LED':g==='switch'?'Switch':g}</button>)}
    </div>
    <div className="tools controls">
      <strong>{sim.paused?'PAUSED':'LIVE'}</strong>
      <button disabled={!sim.paused} onClick={sim.resume}>▶ Run</button>
      <button disabled={sim.paused} onClick={sim.pause}>Ⅱ Pause</button>
      <button onClick={resetSignals}>Reset signals</button>
      {(sim.sequential||lesson.reference)&&<>
        <label>Clock speed <select value={sim.hz} onChange={e=>sim.setHz(Number(e.target.value))}>
          {frequencies.map(hz=><option key={hz} value={hz}>{hz} Hz</option>)}
        </select></label>
        <button onClick={()=>sim.setAuto(!sim.auto)} disabled={!sim.ready&&!sim.auto}>
          {sim.auto?'Pause clock':sim.edges?'Resume clock':'Start clock'}
        </button>
        <button onClick={sim.step} disabled={!sim.ready||sim.auto}>Step one cycle</button>
        <button onClick={sim.reset}>Reset clock</button>
        <small className="clockState"><span ref={sim.phase}>LOW</span> · Edge {sim.edges}</small>
      </>}
      <button aria-label="Zoom out" onClick={()=>scale(zoom/1.25)} disabled={zoom<=(free ? .05 : .5)}>−</button>
      {Math.round(zoom*1000)/10}%
      <button onClick={view.fit}>Fit</button>
      <button aria-label="Zoom in" onClick={()=>scale(Math.min(2,zoom*1.25))} disabled={zoom>=2}>+</button>
      <button onClick={view.reset}>Reset view</button>
    </div>
    {wiring.message&&<div className="linkNotice" role="status">{wiring.message}
      {wiring.selected&&<button onClick={wiring.cut}>Delete wire</button>}
      {wiring.start&&<button onClick={wiring.cancel}>Cancel wire</button>}
    </div>}
    <div className="labGrid">
      <div className={'scrollBoard '+(free?'infinite':'guided')} ref={view.viewport} {...view.events}
        onPointerMove={e=>{view.events.onPointerMove?.(e);wiring.boardEvents.onPointerMove(e)}}
        tabIndex={0} aria-label={free?'Free circuit workspace. Drag background to pan.':'Guided circuit workspace. Scroll to pan.'}
        onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const [x,y]=pos(e);add(e.dataTransfer.getData('text/plain') as Kind,x-54,y-30)}}>
        <div style={free?{width:'100%',height:'100%'}:{width:width*zoom,height:depth*zoom,overflow:'clip'}}>
        <div className="board" onPointerUp={wiring.boardEvents.onPointerUp} onPointerCancel={wiring.boardEvents.onPointerCancel} ref={board} style={view.style}>
          {wiring.render(live.values)}
          {display.map(p=>{
            const v=live.values.get(p.id)
            return <div key={p.id} className={'part '+(wrong===p.id?'bad':'')} style={{left:p.x,top:p.y,height:height(p)}} title={library[p.kind].description}
              onPointerDown={e=>start(e,p)} onPointerMove={e=>dragPart(e,p)}
              onPointerCancel={()=>{drag.current=undefined;move(undefined)}} onPointerUp={e=>dragPart(e,p,true)}>
              {p.sources.map((_,i)=>wiring.socket(p,i,(free||!lesson.id)&&p.kind!=='led'?library[p.kind].inputs[i]:undefined))}
              {library[p.kind].outputs.map((label,i)=>wiring.socket(p,-1-i,(free||!lesson.id)&&p.kind!=='switch'?label:undefined))}
              {p.kind==='switch'?<button className="switch" aria-label={'Toggle '+p.id} aria-pressed={!!bits[lesson.inputs.indexOf(p.id)]}
                onClick={()=>{sfx.playClick();save({parts,bits:bits.map((b,i)=>lesson.inputs[i]===p.id?1-b:b)})}}>
                <span className="rail"><span>0</span><span>1</span></span>
                {p.id} {bits[lesson.inputs.indexOf(p.id)]?'1 ON':'0 OFF'}
              </button>:p.kind==='led'?<>
                <i className={'lamp '+(v===1?'lit':'')}/>
                <span>{p.id} {bit(v!)} {v===1?'ON':v===0?'OFF':'OPEN'}</span>
              </>:<><small>{p.id} {symbols[p.kind]}</small>{p.kind}</>}
              {(free||p.kind!=='switch'&&p.kind!=='led')&&
                <button aria-label={'Delete '+p.id} className="delete" onClick={()=>remove(p.id)}>×</button>}
            </div>
          })}
        </div>
      </div></div>
      <aside>
        {free?sim.sequential?<div><strong>Shared rising edge</strong><p>All registers sample together. Step once or start the clock. Pin 0 is the least significant bit.</p></div>:
          <Measurements spec={lesson} parts={parts} bits={sim.inputs}/>:lesson.reference?<div>
          <strong>Clock monitor · edge {sim.edges}</strong>
          <p>{lesson.inputs.join(' ')} · {sim.inputs.join('')}</p>
          <p>{lesson.outputs.join(' ')} · {live.actual.map(bit).join(' ')}</p>
          <p>{sim.sequential?'Step one cycle to latch the next state.':'Add a flip-flop, register or counter and complete the wiring to enable the clock.'}</p>
        </div>:<TruthTable lesson={lesson} report={report} active={sim.inputs}/>}
        <p role="status" className={fail?'wrong':''}>{(fail?.error??(fail?
          fail.bits.join('')+' → '+wrong+' should be '+fail.expected[fail.bad]+', measured '+bit(fail.actual[fail.bad])+'. Check its input path.':live.error??(sim.paused?'Paused • switch changes apply on Run':free?'Live • signals settled':'Live • Ready to verify')))}</p>
        {free&&<div className="guide">{[...new Set(parts.map(p=>p.kind))].filter(k=>k!=='switch'&&k!=='led').map(k=>
          <p key={k}><strong>{k}</strong> {library[k].description}</p>)}</div>}
        {lesson.hints.slice(0,hints).map(h=><p key={h}>{h}</p>)}
      </aside>
    </div>
    <div className="tools">
      {!free&&<><button className="primary" disabled={sim.paused} onClick={run}>Run all tests</button>
      <button disabled={hints===lesson.hints.length} onClick={()=>{onHint?.();hint(hints+1)}}>Hint {hints}/{lesson.hints.length}</button></>}
      <button onClick={()=>{restart();sim.reset();wiring.cancel();hint(0);test(false)}}>{free?'Clear workspace':'Reset / Restart Mission'}</button>
      {!free&&replay&&<button onClick={replay}>Replay Story</button>}
    </div>
    <p>{lesson.palette.length?'Click or drag gates onto the grid. ':''}Click or drag from a right output to a left input. Esc or right-click cancels. Select a wire to delete it. Drag blocks to move. Flip switches to test.</p>
    </section>
  </>
}
