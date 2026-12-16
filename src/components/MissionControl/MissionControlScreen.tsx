import {Flight} from '../Academy/Flight'
import {Environment,ChapterMap} from '../Academy/ChapterMap'
import {digitalGroups,digitalChapter,chapterNames} from '../../subjects/chapters'
import {titles,subjects,stories,chapterScores,type Subject} from '../../subjects/academy'
import { useState } from 'react'
import { lessons } from '../../subjects/digital/lessons'
import { blank, type Progress } from '../../services/save'
import {FreeLab} from './FreeLab'
import { CircuitLab } from './CircuitLab'
import { MissionBriefing, MissionSuccessAnimation, StoryIntro, StoryTransition } from './Story'
import { sfx } from '../../audio/effects'
import '../../styles/academy.css'

export function Campaigns({progress,enter}:{progress:Progress,enter:(s:Subject)=>void}){
  return <main className="academy"><small>Orbital Academy</small>
    <h1>Choose a subject</h1><div className="programs subjectGrid">
      {subjects.map((subject,i)=>{
        const digital=subject==='digital'
        const passed=chapterScores(progress.completed,progress.academy).filter(r=>r.subject===subject).reduce((sum,r)=>sum+r.passed,0)
        return <article key={subject}>
          <Environment subject={subject} c={0}/>
          <strong>Path 0{i+1} / Three chapters</strong>
          <h2>{titles[subject]}</h2><p>{digital?'Learn digital logic through ten practical labs.':stories[subject]}</p>
          <button className="primary" onClick={()=>enter(subject)}>{digital?'Enter classroom':'Open '+titles[subject]} · {passed}/27</button>
        </article>
      })}
    </div></main>
}

export function MissionControlScreen({choose,replayIntro,progress,update,award,campaigns,animated,studio,free}:{
  choose:(index:number)=>void,replayIntro:()=>void,free:boolean,studio:(active:boolean)=>void,progress:Progress,update:(p:Partial<Progress>)=>void,award:(xp:number)=>void,campaigns:()=>void,animated:boolean
}){
  const {current,completed,stage,drafts,step}=progress
  const l=lessons[current],done=completed.includes(l.id)
  const c=digitalChapter(current)
  const group=digitalGroups[c]
  const passed=(i:number)=>completed.includes(lessons[i].id)
  const remaining=group.filter(i=>i!==current&&!passed(i))
  const [qualifying,qualify]=useState(-1)
  const [earned,setEarned]=useState(false)
  const [replay,setReplay]=useState(0)
  const draft=drafts[l.id]??blank(current)
  function open(i:number){
    sfx.playClick()
    choose(i)
  }
  function story(n:number){
    if(n===0)setReplay(r=>r+1)
    update({stage:n===3?'lab':'story',step:Math.min(n,2)})
  }
  function pass(){
    if(current>=8&&qualifying!==current){qualify(current);return}
    qualify(-1)
    setEarned(!done)
    if(!done)award(l.xp)
    update({stage:'success',completed:done?completed:[...completed,l.id]})
  }
  if(free&&stage==='list')return <main className="academy">
    <button onClick={()=>studio(false)}>← Mission Control</button>
    <FreeLab/>
  </main>
  if(stage==='list')return <ChapterMap progress={progress} subject="digital" subjects={campaigns}
    freeLab={()=>studio(true)} open={chapter=>{
      const labs=digitalGroups[chapter]
      open(labs.find(i=>!passed(i))??labs[0])
    }}/>
  return <main className="academy">
    <div className="tools"><button onClick={()=>update({stage:'list'})}>← All chapters</button>
      <small>{chapterNames[c]} / Level 1</small>
      <strong>{group.filter(passed).length} / {group.length} labs passed</strong>
      <progress aria-label="Level progress" max={group.length} value={group.filter(passed).length}/>
    </div>
    {group.length>1&&<details><summary>Level 1 labs</summary><div className="tools">
      {group.map((i,j)=><button key={i} disabled={i===current||(!passed(i)&&j>0&&!passed(group[j-1]))}
        onClick={()=>open(i)}>{passed(i)?'✓ ':''}{lessons[i].title}</button>)}
    </div></details>}
    <StoryTransition key={stage+current+':'+replay}>
        {current===0&&progress.watched&&<button onClick={replayIntro}>Replay Introduction</button>}
        <h2>{String(current+1).padStart(2,'0')} / {l.title} <small>+{l.xp}&nbsp;XP</small></h2>
        {stage==='briefing'&&<MissionBriefing lesson={l} start={()=>story(0)}/>}
        {stage==='story'&&<StoryIntro lesson={l} step={step} go={story} animated={animated}/>}
        {stage==='lab'&&qualifying===current?<Flight index={current===8?0:9} pass={pass}/>:stage==='lab'&&<><p>{l.objective}</p><CircuitLab lesson={l} draft={draft}
          save={d=>update({drafts:{...drafts,[l.id]:d}})} restart={()=>update({drafts:{...drafts,[l.id]:blank(current)}})}
          pass={pass} replay={()=>story(0)}/></>}
        {stage==='success'&&<MissionSuccessAnimation lesson={l} draft={draft} earned={earned} final={current===lessons.length-1&&completed.length===lessons.length} end={!remaining.length}
          next={()=>remaining.length?open(remaining[0]):update({stage:'list'})}/>}
    </StoryTransition>
  </main>
}
