import {useRef,useState,type PointerEvent,type ReactNode} from 'react'
import {location,type Position,type Point} from './useHistory'
export type Pin=Point&{key:string,label:string}
export type Tile=Position&{id:string,body:ReactNode,pins:Pin[],label:string}
export type Link={a:string,b:string,cut:string,label?:string}
type Props={
  tiles:Tile[],links:Link[],active:string,selected?:string,select:(id:string)=>void,
  pin:(key:string)=>void,cut:(key:string)=>void,drop:(k:string,pt:Point)=>void,
  move:(id:string,p:Point)=>void,undo?:()=>void,redo?:()=>void,
  rotate:()=>void,duplicate?:()=>void,remove:()=>void,library:Record<string,[string,string][]>
}
export function Canvas(p:Props){
  const ref=useRef<SVGSVGElement>(null)
  const [view,look]=useState({x:0,y:0,z:1})
  const [drag,start]=useState<{id:string,from:Point,origin:Point,to:Point}>()
  const [mouse,point]=useState<Point>()
  function coords(e:{clientX:number,clientY:number}){
    const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(ref.current!.getScreenCTM()!.inverse())
    return {x:pt.x,y:pt.y}
  }
  const world=({x,y}:Point)=>({x:(x-view.x)/view.z,y:(y-view.y)/view.z})
  function zoom(by:number,at={x:450,y:240}){
    const z=Math.max(.25,Math.min(4,view.z*by)),w=world(at)
    look({x:at.x-w.x*z,y:at.y-w.y*z,z})
  }
  const items=p.tiles.map((t,i)=>({...t,...(drag?.id===t.id?drag.to:location(t,i))}))
  function fit(){
    const ratio=(ref.current?.clientWidth??900)/(ref.current?.clientHeight??480)
    const width=Math.min(900,480*ratio),height=Math.min(480,900/ratio)
    const left=Math.min(...items.map(t=>t.x))-95,top=Math.min(...items.map(t=>t.y))-85
    const z=Math.min(2,width/(Math.max(...items.map(t=>t.x))+95-left),height/(Math.max(...items.map(t=>t.y))+85-top))
    look(items.length?{x:(900-width)/2-left*z,y:(480-height)/2-top*z,z}:{x:0,y:0,z:1})
  }
  function begin(e:PointerEvent,id='',origin:Point=view){
    e.stopPropagation()
    ref.current!.setPointerCapture(e.pointerId)
    if(id)p.select(id)
    start({id,from:coords(e),origin,to:origin})
  }
  const pins=new Map(items.flatMap(t=>t.pins.map(pin=>{
    const a=(t.angle??0)*Math.PI/180
    return [pin.key,{...pin,x:t.x+pin.x*Math.cos(a)-pin.y*Math.sin(a),y:t.y+pin.x*Math.sin(a)+pin.y*Math.cos(a)}] as const
  })))
  const first=p.selected&&pins.get(p.selected)
  return <section className="drawing">
    {Object.entries(p.library).map(([group,tools])=><div className="drawer" key={group}><strong>{group}</strong>
      {tools.map(([k,label])=><button draggable key={k} onDragStart={e=>e.dataTransfer.setData('text/plain',k)}
        onClick={()=>{const n=p.tiles.length%6,w=world({x:240+190*(n%3),y:165+155*Math.floor(n/3)})
          while(items.some(t=>Math.abs(t.x-w.x)<145&&Math.abs(t.y-w.y)<100))w.y+=145
          p.drop(k,w)}}>{label}</button>)}</div>)}
    <div className="tools">
      <button disabled={!p.undo} onClick={p.undo}>Undo</button><button disabled={!p.redo} onClick={p.redo}>Redo</button>
      <button disabled={!p.active} onClick={p.rotate}>Rotate</button>{p.duplicate&&<button disabled={!p.active} onClick={p.duplicate}>Duplicate</button>}<button disabled={!p.active} onClick={p.remove}>Delete selected</button>
      <button onClick={()=>zoom(.8)}>−</button><button onClick={fit}>Fit</button><button onClick={()=>zoom(1.25)}>+</button>
      {first&&<><button onClick={()=>p.pin(first.key)}>Cancel wire</button><button onClick={()=>p.cut(first.key)}>Disconnect port</button></>}
    </div>
    <svg ref={ref} className="draftGrid" viewBox="0 0 900 480" preserveAspectRatio="xMidYMid slice" onDragOver={e=>e.preventDefault()}
      onDrop={e=>{e.preventDefault();p.drop(e.dataTransfer.getData('text/plain'),world(coords(e)))}}
      onWheel={e=>{if(e.ctrlKey||e.shiftKey)zoom(e.deltaY>0?.9:1.1,coords(e))}}
      onPointerDown={e=>begin(e)}
      onPointerMove={e=>{
        const q=coords(e)
        if(!drag){if(first)point(world(q));return}
        const z=drag.id?view.z:1,to={x:drag.origin.x+(q.x-drag.from.x)/z,y:drag.origin.y+(q.y-drag.from.y)/z}
        if(!drag.id)look({...to,z:view.z})
        else start({...drag,to})
      }}
      onPointerCancel={()=>start(undefined)}
      onPointerUp={()=>{if(drag?.id&&drag.origin!==drag.to)p.move(drag.id,drag.to);start(undefined)}}>
      <defs><pattern id="benchDots" width="20" height="20" patternUnits="userSpaceOnUse" patternTransform={'translate('+view.x+' '+view.y+') scale('+view.z+')'}><circle r="1.6" fill="#375462"/></pattern></defs>
      <rect x="-3000" y="-3000" width="7000" height="7000" fill="url(#benchDots)"/>
      <g transform={'translate('+view.x+' '+view.y+') scale('+view.z+')'}>
        {p.links.map(({a,b,cut,label},i)=>{
          const u=pins.get(a),v=pins.get(b)
          if(!u||!v)return null
          const mid=(u.x+v.x)/2
          const d=Math.abs(u.x-v.x)<12?'M'+u.x+' '+u.y+'L'+v.x+' '+v.y:
            'M'+u.x+' '+u.y+'C'+mid+' '+u.y+' '+mid+' '+v.y+' '+v.x+' '+v.y
          return <g className="lead" key={i} onPointerDown={e=>e.stopPropagation()} onClick={()=>p.cut(cut)}>
            <title>{label??a+' → '+b} · disconnect</title><path d={d} stroke="transparent" strokeWidth="14"/><path d={d} stroke="currentColor" strokeWidth="3"/>
          </g>
        })}
        {first&&mouse&&<line x1={first.x} y1={first.y} x2={mouse.x} y2={mouse.y} stroke="#ffd288" strokeDasharray="5 4" pointerEvents="none"/>}
        {items.map(t=><g key={t.id} transform={'translate('+t.x+' '+t.y+')'} className="partTile" onPointerDown={e=>begin(e,t.id,t)}>
          <rect x="-73" y="-68" width="146" height="134" rx="10" fill="transparent" pointerEvents="none" stroke={p.active===t.id?'#ffc177':'none'} strokeDasharray="5 4"/>
          <rect x="-44" y="-32" width="88" height="64" fill="transparent"/>
          <g transform={'rotate('+(t.angle??0)+')'}>{t.body}</g>
          <text textAnchor="middle" y="-76">{t.label}</text>
        </g>)}
        {[...pins.values()].map(({x,y,key,label})=><g key={key} role="button" tabIndex={0} aria-label={key+' '+label} transform={'translate('+x+' '+y+')'} className="socketDot"
          onPointerDown={e=>e.stopPropagation()} onClick={()=>{point(undefined);p.pin(key)}} onKeyDown={e=>{if(e.key==='Enter')p.pin(key)}}>
          <circle r="16" fill="transparent"/><circle r="7" fill={key===p.selected?'#ffbc72':'#113e45'} stroke="#94e7d3" strokeWidth="3"/>
          <text y="-13" textAnchor="middle">{label}</text>
        </g>)}
      </g>
    </svg>
    <p>Drag a tool onto the grid or tap to place it. Tap two ports to connect. Tap a wire to disconnect it. Drag empty space to pan.</p>
  </section>
}
