import { useEffect, useEffectEvent, useMemo, useRef, useState, type PointerEvent } from 'react'
import {library,type Part} from '../../simulations/digital/components'
import { connectionError, driver, samePin, setWire, sourceId, sourcePort, type Pin } from '../../simulations/digital/wires'
import { sfx } from '../../audio/effects'

export const height = (p:Part)=>Math.max(60,28*Math.max(p.sources.length,library[p.kind].outputs.length))
export function pinY(p:Part,i:number){
  const n=i<0?library[p.kind].outputs.length:p.sources.length
  return p.y+height(p)*((i<0?-1-i:i)+.5)/n
}
function curve(x:number,y:number,end:number,bottom:number){
  const d=Math.max(35,Math.abs(end-x)*.45)
  return 'M'+x+' '+y+' C'+(x+d)+' '+y+' '+(end-d)+' '+bottom+' '+end+' '+bottom
}

// Only edits and drag previews change geometry. A clock edge changes signal colors.
function routes(display:Part[]){
  const nodes=new Map(display.map(p=>[p.id,p]))
  const fanout=new Map<string,number>()
  for(const p of display)for(const s of p.sources)if(s)fanout.set(s,(fanout.get(s)??0)+1)
  return display.flatMap(p=>p.sources.flatMap((s,i)=>{
    const src=nodes.get(driver(s))
    if(!src)return []
    const x=src.x+108,y=pinY(src,sourcePort(s))
    const shared=fanout.get(s)!>1
    const path=curve(x+(shared?18:0),y,p.x,pinY(p,i))
    return [{s,x,y,shared,path,dest:{id:p.id,port:i}}]
  }))
}

export function useWiring(parts:Part[],edit:(parts:Part[])=>void,display:Part[]){
  const paths=useMemo(()=>routes(display),[display])
  const [start,setStart]=useState<Pin>()
  const [selected,setSelected]=useState<Pin>()
  const [message,say]=useState('')
  const preview=useRef<SVGPathElement>(null)
  const suppressClick=useRef(false)
  const pressed=useRef<Pin|undefined>(undefined)

  function cancel(){
    pressed.current=undefined
    setStart(undefined)
    setSelected(undefined)
    say('')
  }
  function cut(){
    if(selected)edit(setWire(parts,selected,''))
    cancel()
  }
  const cutCurrent=useEffectEvent(cut)
  useEffect(()=>{
    if(!start&&!selected&&!message)return
    function key(e:KeyboardEvent){
      if(e.key==='Escape')cancel()
      if(selected&&(e.key==='Delete'||e.key==='Backspace')){e.preventDefault();cutCurrent()}
    }
    function context(e:MouseEvent){e.preventDefault();cancel()}
    window.addEventListener('keydown',key)
    window.addEventListener('contextmenu',context)
    return ()=>{
      window.removeEventListener('keydown',key)
      window.removeEventListener('contextmenu',context)
    }
  },[start,selected,message])

  function choose(pin:Pin){
    if(start){
      if(samePin(start,pin)){cancel();return}
      const error=connectionError(parts,start,pin)
      if(error){say(error);return}
      edit(setWire(parts,pin,sourceId(start)))
      cancel()
      sfx.playConnect()
    }else if(pin.port<0){
      setSelected(undefined)
      setStart(pin)
      say('')
    }else if(parts.find(p=>p.id===pin.id)?.sources[pin.port]){
      setSelected(pin)
      say('')
    }else say('Start at a round output on the right.')
  }

  function underCursor(e:PointerEvent){
    const button=document.elementFromPoint(e.clientX,e.clientY)?.closest<HTMLElement>('[data-pin]')
    if(!button)return
    return {id:button.dataset.pin!,port:Number(button.dataset.port)}
  }

  function track(e:PointerEvent<HTMLDivElement>){
    if(!start||!preview.current)return
    const src=parts.find(p=>p.id===start.id)
    if(!src)return
    // The world may have moved entirely outside the viewport after a long pan.
    const world=preview.current.ownerSVGElement!
    const r=world.getBoundingClientRect()
    const zoom=r.width/world.clientWidth
    const pin=underCursor(e)
    const target=pin&&pin.port>=0&&parts.find(p=>p.id===pin.id)
    const x=target?target.x:(e.clientX-r.left)/zoom
    const y=target&&pin?pinY(target,pin.port):(e.clientY-r.top)/zoom
    preview.current.setAttribute('d',curve(src.x+108,pinY(src,start.port),x,y))
  }

  function socket(p:Part,i:number,label?:string){
    const pin={id:p.id,port:i}
    const valid=start&&i>=0&&!connectionError(parts,start,pin)
    const name=p.id+(i<0?' output'+(i===-1?'':' '+(-i)):' input '+(i+1))
    return <button key={i} aria-label={name} title={name+(label?' • '+label:'')}
      data-pin={p.id} data-port={i}
      className={'pin '+(i<0?'out ':'in ')+(samePin(start,pin)||samePin(selected,pin)?'chosen':valid?'valid':'')}
      style={{left:i<0?97:-11,top:pinY(p,i)-p.y-11}}
      onPointerDown={e=>{
        if(e.button!==0)return
        suppressClick.current=false
        pressed.current=undefined
        if(i<0&&!start){
          pressed.current=pin
          choose(pin)
        }
      }}
      onClick={e=>{
        if(e.detail>0&&suppressClick.current)return
        if(e.detail>0&&samePin(pressed.current,pin)){pressed.current=undefined;return}
        pressed.current=undefined
        choose(pin)
      }}>{label&&<span>{label}</span>}</button>
  }

  const boardEvents={
    onPointerMove:track,
    onPointerCancel:cancel,
    onPointerUp:(e:PointerEvent)=>{
      if(!pressed.current||e.button!==0)return
      const pin=underCursor(e)
      if(pin&&!samePin(pin,pressed.current)){
        suppressClick.current=true
        pressed.current=undefined
        choose(pin)
      }
    }
  }

  function render(values:Map<string,number>){
    return <svg width="100%" height="100%" className="wires">
      {paths.map(({s,x,y,shared,path,dest})=>{
        const key=dest.id+'-'+dest.port
        const color=samePin(selected,dest)?'picked':values.get(s)===1?'flow':'low'
        return <g key={key} data-wire={s+'-'+key} onClick={()=>{
          cancel()
          setSelected(dest)
        }}>
          {shared&&<><path d={'M'+x+' '+y+'h18'} className={color}/><circle cx={x+18} cy={y} r="4" fill="var(--cyan)"/></>}
          <path d={path} className="halo" display={color==='flow'?undefined:'none'}/>
          <path d={path} className={color}/>
          <path d={path} stroke="transparent" strokeWidth="16"/>
        </g>
      })}
      {start&&<path ref={preview} className="drawing"/>}
    </svg>
  }
  return {socket,boardEvents,render,cancel,cut,selected,start,
    message:message||(start?'Wiring '+start.id+' • click a highlighted input or press Esc':selected?'Wire selected • Delete to disconnect':'')}
}
