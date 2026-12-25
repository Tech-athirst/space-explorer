import {useStage} from '../../services/navigation'
import {TransistorDemo} from './DeviceDemo'
import {type ReactNode} from 'react'
import {titles,type Activity} from '../../subjects/academy'
import {challenge} from '../../subjects/chapters'
import {flightBrief} from '../../subjects/missions/flight'
import {preparation} from '../../subjects/preparation'
import type {Lesson} from '../../subjects/digital/lessons'

const labExamples=[
  'A HIGH output connected to two lamps lights both. An unconnected lamp has no signal path.',
  'A fan needs power and permission. With power alone, AND still gives 0.',
  'Two doorbells share a buzzer. Pressing both at once still produces one HIGH output.',
  'A wire reading 0 becomes 1 after one inverter and returns to 0 after two.',
  'With inputs 1 and 0, AND gives 0 so NAND gives 1. OR gives 1 so NOR gives 0.',
  'Two matching tags give XOR = 0 and XNOR = 1. Change just one tag and the outputs swap.',
  'X·Y + X·Z factors to X·(Y + Z). Test it with X low and then high.',
  'One HIGH input gives binary 01. That means no carry and a sum of one.',
  'Three HIGH inputs total three, or binary 11. Both the sum and the carry are HIGH.',
  'Two empty seats agree, but neither is occupied. Equality alone cannot prove both conditions are true.'
]

// Mount the exercise (and its workers/audio) only after the lesson. Review
// stays outside the exercise so opening it never replaces a live draft.
export function BeforeChallenge({activity,children,exit,lab,flight=false,complete=false}:{
  activity:Activity,children:ReactNode,exit:()=>void,lab?:{lesson:Lesson,index:number},flight?:boolean,complete?:boolean
}){
  const [ready,start]=useStage<boolean>('ready',false)
  const {subject,chapter,level}=activity
  if(complete)return children
  const entry=challenge(activity)
  const title=subject==='digital'&&chapter>0&&level<=9
    ?flightBrief(chapter,level).title:entry.title
  const [concept,example]=preparation(activity)
  const notes=<>
    {(!lab||flight||lab.index===0)&&<><h2>{title}</h2><p>{concept}</p><strong>Worked example</strong><p>{example}</p></>}
    {lab&&<><h2>{lab.lesson.title}</h2><p>{lab.lesson.theory}</p><strong>Bench example</strong><p>{labExamples[lab.index]}</p></>}
    {subject==='analog'&&chapter===0&&level===6&&<TransistorDemo/>}
    {subject==='analog'&&(chapter!==0||level!==1)&&<p>On the bench, connect matching nodes and ground the return. RMS measures effective magnitude. For a changing signal, square the samples, average them and take the square root. Check the load again with the source reduced to 85%.</p>}
    {subject==='control'&&<p>Follow the arrows from command to controller to plant. A summing junction adds or subtracts each input according to its sign. Compare the actuator command (effort) with the plant output on the scope.</p>}
  </>
  if(ready)return <>{children}<details className="academy field"><summary>Review the lesson</summary>{notes}</details></>
  return <section className="academy field">
    <div className="tools"><button onClick={exit}>← Back</button>
      <small>{titles[subject]} / {subject==='network'?'Chapter':'Level'} {chapter+1} / Challenge {entry.number}</small>
    </div>
    <article className="missionBrief arrive">
      <small>Professor Vega · Before you build</small>
      {notes}
      <button className="primary" onClick={()=>{start(true);window.scrollTo(0,0)}}>Start challenge →</button>
    </article>
  </section>
}
