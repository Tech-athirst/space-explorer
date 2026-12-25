import {useStage} from '../../services/navigation'
import {route,systems} from '../../subjects/route'
import {BeforeChallenge} from '../Academy/BeforeChallenge'
import {ChallengeComplete} from '../Academy/ChallengeComplete'
import {Problem} from '../Labs/Problem'
import {challengeCount} from '../../subjects/extensions'
import {Flight} from '../Academy/Flight'
import {Environment,ChapterMap} from '../Academy/ChapterMap'
import {digitalGroups,digitalChapter,chapterNames} from '../../subjects/chapters'
import {titles,stories,chapterScores,type Subject} from '../../subjects/academy'
import { useState } from 'react'
import { lessons } from '../../subjects/digital/lessons'
import { blank, type Progress } from '../../services/save'
import {FreeLab} from './FreeLab'
import { CircuitLab } from './CircuitLab'
import { MissionBriefing, MissionSuccessAnimation, StoryIntro, StoryTransition } from './Story'
import { sfx } from '../../audio/effects'
import '../../styles/academy.css'

export function Campaigns({progress,enter,ship,duel}:{ship:()=>void,duel:()=>void,progress:Progress,enter:(s:Subject)=>void}){
  return <main className="academy"><small>Orbital Academy</small>
    <h1>Learning path</h1>
    <p>Begin with electricity and circuit laws. Then build signal circuits, process information and close the control loop. Follow the numbered path or revisit a subject.</p>
    <div className="tools"><button className="primary" onClick={ship}>My spacecraft →</button><button onClick={duel}>Two-player duel</button></div><div className="programs subjectGrid">
      {route.map((subject,i)=>{
        const digital=subject==='digital'
        const passed=chapterScores(progress.completed,progress.academy).filter(r=>r.subject===subject).reduce((sum,r)=>sum+r.passed,0)
        return <article key={subject}>
          <Environment subject={subject} c={0}/>
          <strong>0{i+1} / {systems[subject]}</strong>
          <h2>{titles[subject]}</h2><p>{digital?'Build logic circuits, clocked systems and flight controllers.':stories[subject]}</p>
          <button className="primary" onClick={()=>enter(subject)}>{digital?'Enter classroom':'Open '+titles[subject]} · {passed}/{challengeCount(subject)*3}</button>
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
  const [qualified,qualify]=useStage<number>('qualified',-1)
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
      qualify(-1)
      const labs=digitalGroups[chapter]
      open(labs.find(i=>!passed(i))??labs[0])
    }}/>
  return <BeforeChallenge key={current} activity={{subject:'digital',chapter:c,level:1}}
    lab={{lesson:l,index:current}} flight={c>0&&qualified!==c} complete={stage==='success'} exit={()=>update({stage:'list'})}>
  <main className="academy">
    <div className="tools"><button onClick={()=>update({stage:'list'})}>← All levels</button>
      <small>{chapterNames[c]} / Challenge 1</small>
      <strong>{group.filter(passed).length} / {group.length} labs passed</strong>
      <progress aria-label="Level progress" max={group.length} value={group.filter(passed).length}/>
    </div>
    {c>0&&qualified!==c&&stage!=='success'?<>
      <Flight index={(c-1)*9} pass={()=>{qualify(c);window.scrollTo(0,0)}}/>
    </>:<>
    {c>0&&stage!=='lab'&&<strong>Part 2 of 2 · Supporting logic</strong>}
    {group.length>1&&<details><summary>Challenge 1 labs</summary><div className="tools">
      {group.map((i,j)=><button key={i} disabled={i===current||(!passed(i)&&j>0&&!passed(group[j-1]))}
        onClick={()=>open(i)}>{passed(i)?'✓ ':''}{lessons[i].title}</button>)}
    </div></details>}
    <StoryTransition key={stage+current+':'+replay}>
        {stage!=='lab'&&<h2>{String(current+1).padStart(2,'0')} / {l.title} <small>+{l.xp}&nbsp;XP</small></h2>}
        {stage==='briefing'&&<MissionBriefing lesson={l} start={()=>story(0)}/>}
        {stage==='story'&&<StoryIntro lesson={l} step={step} go={story} animated={animated}/>}
        {stage==='lab'&&<><Problem title={(c?'Part 2 · ':'')+l.title+' · +'+l.xp+' XP'}>
          <p>{l.objective}</p><p>{l.scene}</p>
          <p>Inputs {l.inputs.join(', ')} → {l.outputs.join(', ')}. {l.limit!==undefined&&'Maximum '+l.limit+' blocks.'}</p>
        </Problem><CircuitLab lesson={l} draft={draft}
          save={d=>update({drafts:{...drafts,[l.id]:d}})} restart={()=>update({drafts:{...drafts,[l.id]:blank(current)}})}
          pass={pass} replay={()=>story(0)}/></>}
        {stage==='success'&&<><ChallengeComplete chapter={c} number={1} lab={l.title} nextLab={remaining.length?()=>open(remaining[0]):undefined}/><MissionSuccessAnimation lesson={l} draft={draft} earned={earned} final={current===lessons.length-1&&completed.length===lessons.length} end={!remaining.length}
          next={()=>remaining.length?open(remaining[0]):update({stage:'list'})}/></>}
        {current===0&&progress.watched&&<button onClick={replayIntro}>Replay Introduction</button>}
    </StoryTransition>
    </>}
  </main></BeforeChallenge>
}
