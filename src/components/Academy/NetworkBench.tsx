import {useState} from 'react'
import type {Chapter} from '../../subjects/chapters'
import {bus,harness,panels} from '../../simulations/network-theory/level-01'

function Load({x,label,isolated=false}:{x:number,label:string,isolated?:boolean}){
  return <g transform={'translate('+x+' 0)'}>
    <path d={isolated?'M0 45V52l-14 24M0 79V85':'M0 45V85'}/>
    <path d="M0 85l-6 5 12 8-12 8 12 8-12 8 6 5V168"/>
    <text y="196">{label}</text>
  </g>
}
function Source({x,label,current=false}:{x:number,label:string,current?:boolean}){
  return <g transform={'translate('+x+' 0)'}>
    <path d="M0 45V85M0 127V168"/>
    <circle cy="106" r="21"/>
    {current?<path d="M0 119V94l-6 8m6-8 6 8"/>:<path d="M-6 98H6M0 92V104M-6 115H6"/>}
    <text y="196">{label}</text>
  </g>
}
function Feed({x,label}:{x:number,label:string}){
  return <g transform={'translate('+x+' 45)'}>
    <path d="M-30 0H-20l4-6 8 12 8-12 8 12 8-12 4 6H30"/>
    <text y="-18">{label}</text>
  </g>
}

export function NetworkBench({chapter,values,change}:{chapter:Chapter,values:number[],change:(v:number[])=>void}){
  const [model,select]=useState(0)
  const solar=chapter===2
  const models=['Solar array','Thévenin','Norton']
  const [mode,a,b]=values
  const series=chapter===0&&mode===1,open=chapter===0&&mode===0
  const transformed=chapter===1&&!!b
  const feed=chapter===0?100:mode
  const voltage=chapter===0?12:24
  const left=chapter===0?a:300,right=chapter===0?b:a
  const p=solar?panels(values):null
  const node=p?p.output:chapter===0?harness(mode,a,b).node:bus(voltage,feed,left,right,!series).node
  return <figure className="networkBench">
    <svg viewBox="0 0 450 213" role="img" aria-label={solar?models[model]+' feeding the transmitter':open?'Open supply':series?'Series loads':transformed?'Norton source and parallel loads':'Feed resistor and two parallel loads'}>
      {p&&model!==0?<g>
        <Source x={58} label={model===1?p.open+' V':Math.round(p.short*1000)+' mA'} current={model===2}/>
        {model===1?<><path d="M58 45H140M200 45H350"/><Feed x={170} label={p.resistance+' Ω'}/></>:
          <><path d="M58 45H350"/><Load x={181} label={p.resistance+' Ω'}/></>}
        <Load x={350} label={'Load · '+a+' Ω'}/>
        <path d="M58 168H350"/>
      </g>:p?<>
        <Source x={43} label={p.a+' V'}/><Source x={407} label={p.b+' V'}/>
        <path d="M43 45H95M155 45H295M355 45H407M43 168H407"/>
        <Feed x={125} label="A · 200 Ω"/><Feed x={325} label="B · 200 Ω"/>
        <Load x={225} label={'Load · '+a+' Ω'}/>
      </>:<>
        <Source x={46} label={transformed?+(24000/feed).toFixed(1)+' mA':voltage+' V'} current={transformed}/>
        {transformed?<><path d="M46 45H270"/><Load x={151} label={'R · '+feed+' Ω'}/></>:
          <><Feed x={119} label={feed+' Ω'}/><path d={open?'M46 45H89M149 45H163L198 66M211 45H270':'M46 45H89M149 45H270'}/></>}
        {series?<><Feed x={330} label={'A · '+left+' Ω'}/><path d="M270 45H300M360 45H398"/></>:
          <><Load x={270} isolated={mode===4} label={'A · '+left+' Ω'}/><path d="M270 45H398"/></>}
        <Load x={398} isolated={mode===3} label={'B · '+right+' Ω'}/>
        <path d="M46 168H398"/>
      </>}
      <circle cx={p?model?350:225:270} cy="45" r="4" fill="currentColor"/>
      <text x={p?model?350:225:235} y="27">{+node.toFixed(2)} V</text>
    </svg>
    <figcaption>{p?model?'Same load voltage · equivalent source':'Solar array · inactive sources set to 0 V':open?'Open switch':mode===3?'A connected · B open':mode===4?'A open · B connected':series?'One loop · series':transformed?'Equivalent current source · parallel feed':'Two loops · parallel loads'}</figcaption>
    {solar&&<div className="jumpers" role="group" aria-label="Equivalent circuit">
      {models.map((label,i)=><button key={label} aria-pressed={i===model} onClick={()=>select(i)}>{label}</button>)}
    </div>}
    {chapter===0&&<div className="jumpers" role="group" aria-label="Connect loads">
      <button aria-pressed={series} onClick={()=>change([series?0:1,a,b])}>Link A to B in series</button>
      <button aria-pressed={mode===2||mode===3} onClick={()=>change([{2:4,3:0,4:2}[mode]??3,a,b])}>Branch A</button>
      <button aria-pressed={mode===2||mode===4} onClick={()=>change([{2:3,3:2,4:0}[mode]??4,a,b])}>Branch B</button>
    </div>}
  </figure>
}
