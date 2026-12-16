import {useEffect,useState} from 'react'


export function Orbit(){
  return <svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <circle cx="20" cy="20" r="12"/>
    <ellipse cx="20" cy="20" rx="21" ry="5" transform="rotate(-38 20 20)"/>
    <circle cx="31" cy="7" r="2.5" fill="currentColor"/>
  </svg>
}

const actors=['Kai','Professor Vega','Mira'] as const
const crew=['Nia','Sol','Tess','Pip','Ravi'] as const
export type Actor=typeof actors[number]|typeof crew[number]
const scenery={
  coast:'The launch tower and academy by the bay',
  bedroom:'Kai’s breadboard and model shuttle at his bedroom window',
  classroom:'Kai and Mira working at a bench with Professor Vega',
  path:'The sunlit path to the academy',
  hangar:'A shuttle awaiting assembly',
  orbit:'Earth from the cockpit',
  bench:'A square wave on the oscilloscope at the lab bench'
}
export type Shot=keyof typeof scenery

// Distant terns ride the same updraft. Only the wing tips and flight path move.
function Terns(){
  return <svg className="terns" viewBox="0 0 200 70" fill="none" stroke="#fffae6" strokeWidth="2.2" strokeLinecap="round">
    {[8,51,107].map((x,i)=><g key={x} transform={'translate('+x+' '+[34,48,12][i]+') scale('+[.85,.55,1][i]+')'}>
      <path style={{animationDelay:(-i*.68)+'s'}} d="M0 0Q10 -1 17 5Q22 -2 34 -6"/>
    </g>)}
  </svg>
}

export function Painting({shot,walk=false}:{shot:Shot,walk?:boolean}){
  const still=shot==='bedroom'||shot==='coast'||shot==='classroom'
  return <div className={'painting '+shot} role="img" aria-label={scenery[shot]}>
    <div className="camera">
      {still?<img src={'/artforms/backgrounds/'+shot+'.webp'} alt=""/>:<div className="location"/>}
      {shot==='coast'&&<Terns/>}
      {walk&&<div className="crossing"><div className="walker"/></div>}
    </div>
  </div>
}

export function DialogueBox({speaker,text,animated,smiling=false,onRead}:{
  speaker:Actor,text:string,animated:boolean,smiling?:boolean,onRead?:()=>void
}){
  const [count,setCount]=useState(animated?0:text.length)
  const complete=count>=text.length||!animated
  useEffect(()=>{
    if(complete)onRead?.()
  },[complete,onRead])
  useEffect(()=>{
    if(complete)return
    let position=0
    let timer:number
    function reveal(){
      if(document.hidden){timer=window.setTimeout(reveal,250);return}
      const pair=text.slice(position,position+2)
      position+=pair.length
      setCount(position)
      if(position<text.length)timer=window.setTimeout(reveal,/[.!?…]/.test(pair)?200:/,/.test(pair)?100:40)
    }
    timer=window.setTimeout(reveal,70)
    return ()=>window.clearTimeout(timer)
  },[complete,text])
  return <div className="lineReading" onClick={()=>setCount(text.length)}>
    {crew.some(name=>name===speaker)?<div aria-hidden="true" className={'crewFace '+speaker}/>:
      <div className={'portrait '+(smiling?'smiling':'')} aria-hidden="true"
        style={{backgroundPositionY:actors.findIndex(name=>name===speaker)*50+'%'}}/>}
    <div><strong>{speaker}</strong><p aria-label={text}>{complete?text:text.slice(0,count)}</p></div>
  </div>
}
