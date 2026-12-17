import {professorLines} from '../../subjects/lectures'
import {Narration,type Line} from './Narration'
import { DialogueBox, Painting, type Shot } from '../Storybook'
import { useEffect, useState, type ReactNode } from 'react'
import type { Lesson } from '../../subjects/digital/lessons'
import { vectors, verify } from '../../simulations/digital/logic'
import { TruthTable, type Draft } from './CircuitLab'
import { sfx } from '../../audio/effects'

export function StoryTransition({children}:{children:ReactNode}){
  return <div className="arrive">{children}</div>
}

export function CharacterScene({variant=0}:{variant?:number}){
  return <Painting shot={(['classroom','hangar','orbit'] as const)[variant]}/>
}

export function Blackboard({lesson,animated}:{lesson:Lesson,animated:boolean}){
  const [index,set]=useState(0)
  const [auto,play]=useState(animated&&lesson.id!=='signals')
  const rows=vectors(lesson)
  useEffect(()=>{
    if(!auto||!animated)return
    const timer=setInterval(()=>{if(!document.hidden)set(i=>(i+1)%rows.length)},1700)
    return ()=>clearInterval(timer)
  },[auto,animated,rows.length])
  const {bits,expected}=rows[index]
  const symbol:Record<string,string>={signals:'A',and:'&',or:'≥1',not:'1 ○',universal:'&○ / ≥1○',xor:'=1',boolean:'Y',half:'½ ADD',full:'ADD',graduation:'DOCK'}
  return <div className="room">
    <div className="blackboard">
      <span className="boardHeading">{lesson.title}</span>
      <div>{bits.map((b,i)=><button key={i} onClick={()=>{sfx.playClick();play(false);set(index^(1<<(bits.length-i-1)))}} aria-pressed={!!b}>{lesson.inputs[i]} {b}</button>)}</div>
      <svg className="diagram" viewBox="0 0 160 94" aria-label={lesson.title}>
        {bits.map((b,i)=><path key={i} d={'M0 '+(94*(i+1)/(bits.length+1))+' H39'} className={b?'flow':'low'}/>)}
        <rect x="39" y="11" width="82" height="72" fill="#183d3b" stroke="#afcfbd" strokeWidth="2"/>
        <text x="80" y="53" textAnchor="middle" fill="#f6eddc" fontSize="15">{lesson.id==='signals'?(bits[0]?'HIGH':'LOW'):symbol[lesson.id]}</text>
        {expected.map((b,i)=><path key={i} d={'M121 '+(94*(i+1)/(expected.length+1))+' H160'} className={b?'flow':'low'}/>)}
      </svg>
      <div>{expected.map((b,i)=><div key={i}><i className={b?'lit':''}/>{lesson.outputs[i]} {b}{lesson.id==='signals'?(b?' ON':' OFF'):''}</div>)}</div>
    </div>
  </div>
}

// The same lesson view supports a change of speaker without changing the save format.
const lines:Record<string,[Shot,string,string]>={
  signals:['bench','It lit up! Hang on. If I let go of the wire, it goes dark again.','Slide it over one hole. Now try my switch.'],
  and:['path','I turned my key. The lift just sat there. Did I break it?','Mine’s still in my pocket. Ready? On three.'],
  or:['classroom','If I hear a leak in the next room, I’m pulling the alarm. I’d rather not wait for a second opinion.','I’ll test the other sensor. Then we should try both at once.'],
  not:['bedroom','I want a lamp that comes on when the power goes out. It sounds backwards when I say it out loud.','A battery takes care of the power. What tells it when to turn on?'],
  universal:['bench','Two half-empty parts bins. I’ve got NANDs. What’s in yours?','NORs. Plenty of them. Do you think we can make both indicators with these?'],
  xor:['orbit','The two receivers just sent the same bit. Why did our warning light come on?','We’re using OR. It sees two ones and lights up. We want it to spot a disagreement.'],
  boolean:['classroom','I’ve drawn this three times. Every time I flip B, absolutely nothing happens.','Keep that drawing. I think you’ve found a shortcut.'],
  half:['bench','One plus one is ten. I know that’s how you write it in binary. It still sounds odd.','Put a lamp in each column. Then we can read the result straight across.'],
  full:['hangar','I can add the two bits now. Where does the carry from the previous column go?','Give it a switch of its own. I’ll mark it Cin.'],
  graduation:['orbit','I’ve got the clearance circuit. Can you check the fault light with the enable key off?','Already on it. Once we’ve tested every row, we can show Vega.']
}

const reactions:Partial<Record<string,Line>>={
  signals:{speaker:'Mira',clip:'mira-check',text:'Both rows passed! That loose wire really was the problem.',smiling:true},
  full:{speaker:'Kai',clip:'kai-check',text:'We got all eight! Even with the carry coming in.',smiling:true},
  graduation:{speaker:'Mira',clip:'mira-dock',text:'We did it, Kai. Look at the clearance light!',smiling:true}
}

function discussion(id:string):Line[]{
  const [,kai,mira]=lines[id]
  const dialogue:Line[]=[
    {speaker:'Kai',clip:'kai-'+id,text:kai},
    {speaker:'Mira',clip:'mira-'+id,text:mira,smiling:['signals','and','boolean','graduation'].includes(id)}
  ]
  if(id==='and')dialogue.push(
    {speaker:'Kai',clip:'kai-ask',text:'Professor, why do we need two keys for one lift?'},
    {speaker:'Professor Vega',clip:'vega-answer',text:'Imagine someone is still loading the lift. Both keys have to be on before it can move.',smiling:true}
  )
  return dialogue
}

export function MissionBriefing({lesson,start}:{lesson:Lesson,start:()=>void}){
  return <div className="brief"><Painting shot={lesson.id==='graduation'?'orbit':['boolean','half','full'].includes(lesson.id)?'hangar':lesson.id==='or'?'bench':'classroom'}/><article>
    <strong>Briefing  /  {lesson.difficulty}</strong><p>{lesson.scene}</p>
    <strong>Objective</strong><p>{lesson.objective}</p>
    <strong>Components</strong><p>Switches ({lesson.inputs.join(', ')}) · {lesson.palette.length?lesson.palette.join(' · ')+' · ':''} LEDs ({lesson.outputs.join(', ')}) · wires</p>
    <Narration clips={[...professorLines('digital',lesson.id==='boolean'?1:lesson.id==='graduation'?2:0),
      lesson.id+'-scene',lesson.id+'-objective',lesson.id+'-parts']}/>
    <button className="primary" onClick={start}>Start Mission</button>
  </article></div>
}

export function StoryIntro({lesson,step,go,animated}:{lesson:Lesson,step:number,go:(step:number)=>void,animated:boolean}){
  const [skipped,skip]=useState(false)

  const [shot]=lines[lesson.id]
  return <article className="cinema">
    <div className="lessonStage" data-lesson={lesson.id}>
      {step===0?<Painting shot={shot}/>:<Blackboard lesson={lesson} animated={animated&&!skipped}/>}
      {step===0?<div className="discussion"><Narration clips={discussion(lesson.id)}/></div>:
        <div className="exchange" key={step}>
          <small>{step===1?'Try the switches on the board':'Your assignment'}</small>
          <DialogueBox speaker="Professor Vega" text={step===1?lesson.theory:lesson.objective}
            animated={animated&&!skipped} smiling={step===2}/>
        </div>}
    </div>
    {lesson.id==='signals'&&step===1&&<p>Can the pilot trust the docking light? Flip A twice. The LED should turn on at 1 and off at 0. Next, wire it yourself.</p>}
    {step!==0&&<Narration clips={step===1
      ?[lesson.id+'-theory',...(lesson.id==='and'?['logic']:lesson.id==='boolean'?['arithmetic']:[]),...(lesson.id==='signals'?['example']:[])]
      :[lesson.id+'-objective']}/>}
    <div className="tools">
      <button className="primary" onClick={()=>go(step+1)}>{['Show me','Mission objective','Start Challenge'][step]}</button>
      {step<2&&<button onClick={()=>{skip(true);go(2)}}>Skip animation</button>}
      <button onClick={()=>go(0)}>Replay Story</button>
    </div>
  </article>
}

export function MissionSuccessAnimation({lesson,draft,final,end,earned,next}:{lesson:Lesson,draft:Draft,final:boolean,end:boolean,earned:boolean,next:()=>void}){
  const reaction=reactions[lesson.id]
  return <div className="celebrate"><article>
    {final&&<><Painting shot="hangar"/><h2>Academy graduation</h2>
      <DialogueBox speaker="Professor Vega" animated={false} smiling text="The light stayed off when the sensors disagreed. Just right. Kai, Mira… we’ve got two free benches in the hangar. Will you join the spacecraft team?"/></>}
    <strong>✓ ALL TESTS PASSED • {earned?'+'+lesson.xp+' XP':'XP already awarded'}</strong>
    <h2>{final?'Spacecraft engineer':end?'Challenge 1 complete':'Mission complete'}</h2><p>{lesson.why}</p>
    <Narration clips={[...(final?['farewell']:[]),lesson.id+'-why',...(reaction?[reaction]:[])]}/>
    <button className="primary" onClick={next}>{end?'All chapters':'Next mission'}</button>
    </article><TruthTable lesson={lesson} report={verify(draft.parts,lesson)}/>

  </div>
}
