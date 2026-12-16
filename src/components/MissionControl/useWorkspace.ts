import {useEffectEvent,useLayoutEffect,useRef,useState,type PointerEvent} from 'react'
import type {Part} from '../../simulations/digital/components'
import {height} from './Wiring'

function bounds(parts:Part[]){
  let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity
  for(const p of parts){
    left=Math.min(left,p.x-36);top=Math.min(top,p.y-38)
    right=Math.max(right,p.x+144);bottom=Math.max(bottom,p.y+height(p)+36)
  }
  return parts.length?{left,top,right,bottom}:{left:0,top:0,right:880,bottom:440}
}

export function useWorkspace(parts:Part[],free:boolean,width:number,depth:number){
  const viewport=useRef<HTMLDivElement>(null)
  const board=useRef<HTMLDivElement>(null)
  const camera=useRef({x:0,y:0,z:1})
  const [zoom,setZoom]=useState(1)
  const pan=useRef<{x:number,y:number,id:number}|null>(null)
  const automatic=useRef(true)
  const latest=useRef(parts)
  useLayoutEffect(()=>{latest.current=parts},[parts])

  function paint(x:number,y:number,z:number){
    const v=viewport.current!,b=board.current!
    camera.current={x,y,z}
    b.style.transform='translate('+x+'px,'+y+'px) scale('+z+')'
    let pitch=20*z
    while(pitch<12)pitch*=2
    v.style.backgroundSize=pitch+'px '+pitch+'px'
    v.style.backgroundPosition=x+'px '+y+'px'
  }
  function fit(full=false){
    const v=viewport.current!
    if(free){
      const {left,right,top,bottom}=bounds(latest.current)
      const z=Math.min(1,v.clientWidth/(right-left),v.clientHeight/(bottom-top))
      if(z<=0)return
      paint((v.clientWidth-(left+right)*z)/2,(v.clientHeight-(top+bottom)*z)/2,z)
      setZoom(z)
    }else{
      automatic.current=!full
      setZoom(Math.min(1,Math.max(full?0:.72,(v.clientWidth-2)/width)))
      v.scrollTo(0,0)
    }
  }
  const autoFit=useEffectEvent(fit)
  useLayoutEffect(()=>{
    const v=viewport.current!
    const observer=new ResizeObserver(()=>{
      if(v.clientWidth&&automatic.current)autoFit()
    })
    observer.observe(v)
    return ()=>observer.disconnect()
  },[free,width])
  function scale(z:number){
    automatic.current=false
    const v=viewport.current!,c=camera.current
    if(free){
      const ratio=z/c.z
      paint(c.x*ratio+v.clientWidth*(1-ratio)/2,c.y*ratio+v.clientHeight*(1-ratio)/2,z)
    }
    setZoom(z)
  }
  function center(p:Part){
    const v=viewport.current!
    automatic.current=false
    paint(v.clientWidth/2-(p.x+54)*zoom,v.clientHeight/2-(p.y+height(p)/2)*zoom,zoom)
  }
  function reset(){
    if(!free){fit();return}
    automatic.current=false
    paint(0,0,1)
    setZoom(1)
  }
  function position(e:{clientX:number,clientY:number}){
    const box=board.current!.getBoundingClientRect()
    return [(e.clientX-box.left)/zoom,(e.clientY-box.top)/zoom]
  }
  function panStart(e:PointerEvent<HTMLDivElement>){
    if(!free||e.button!==0||(e.target as Element).closest('.part,.wires g'))return
    const {x,y}=camera.current
    automatic.current=false
    pan.current={x:e.clientX-x,y:e.clientY-y,id:e.pointerId}
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function panMove(e:PointerEvent){
    const p=pan.current
    if(p&&p.id===e.pointerId)paint(e.clientX-p.x,e.clientY-p.y,camera.current.z)
  }
  const events=free?{onPointerDown:panStart,onPointerMove:panMove,onLostPointerCapture:()=>{pan.current=null}}:{}
  const style=free?{width:'100%',height:'100%'}:{width,height:depth,transform:'scale('+zoom+')'}
  return {board,viewport,events,style,zoom,scale,fit:()=>fit(true),center,reset,position,camera}
}
