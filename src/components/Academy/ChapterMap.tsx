import {useStage} from '../../services/navigation'
import {LevelComplete} from './LevelComplete'
import {flightBrief} from '../../subjects/missions/flight'
import {Access} from './access'
import {challengeCount} from '../../subjects/extensions'
import {tutorialDone,unlocked} from '../../subjects/academy'
import {lazy,useContext} from 'react'
import {sequence} from '../../subjects/route'
import {titles,type Subject} from '../../subjects/academy'
import {chapters,chapterNames,chapterGoals,digitalGroups,type Chapter} from '../../subjects/chapters'
import type {Progress} from '../../services/save'
import {lessons} from '../../subjects/digital/lessons'
import {Painting} from '../Storybook'

const Tutorial=lazy(()=>import('./Tutorial'))
function Station({track}:{track:'analog'|'control'}){
  return <div className={'painting station '+track} role="img" aria-label={track==='analog'?'Nia and Sol probing the receiver at the observatory':'Tess checks Pip’s sensors in the rover hangar'}/>
}

export function Environment({subject,c}:{subject:Subject,c:Chapter}){
  if(c===0){
    if(subject==='digital')return <Painting shot="classroom"/>
    if(subject!=='network')return <Station track={subject}/>
  }
  const descriptions={
    digital:['','Installing the flight processor','Digital docking controls above Earth'],
    analog:['','Checking the amplifier in the hangar','Radio survey beside a gas giant'],
    control:['','Robotic thruster assembly','Robot navigation near a ringed planet'],
    network:['Testing a resistor network','Installing the ship’s power bus','Repairing solar arrays in orbit']
  }
  return <img className="painting chapterCover" src={'/artforms/chapter-covers/'+subject+'-'+c+'.webp'} alt={descriptions[subject][c]}/>
}
type Props={subject:Subject,progress:Progress,open:(c:Chapter)=>void,subjects:()=>void,freeLab?:()=>void}
export function ChapterMap({subject,progress,open,subjects,freeLab}:Props){
  const access=useContext(Access)!

  const count=challengeCount(subject)
  const {chapter,select,scores}=access
  const [review,replay]=useStage<boolean>('tutorial',chapter!==null&&subject!=='network'&&!tutorialDone(progress.academy,subject,chapter))
  const passed=scores.reduce((a,r)=>a+r.passed,0)
  function browse(c:Chapter|null){
    select(c)
    window.scrollTo(0,0)
  }
  function status(c:Chapter){
    if(scores[c].first)return '✓ Challenge 1 complete'
    if(subject!=='digital')return progress.academy.journey[subject].drafts[c]?'Resume Challenge 1':'Challenge 1 available'
    const group=digitalGroups[c]
    return group.filter(i=>progress.completed.includes(lessons[i].id)).length+' / '+group.length+' labs passed'
  }
  const [level,...previews]=chapter===null?[]:sequence(subject,chapter,scores[chapter].first,progress.academy).map(row=>{
    if(subject!=='digital'||chapter===0||row.id>9)return row
    const {title,story}=flightBrief(chapter,row.id)
    return {...row,title,description:story}
  })
  if(chapter!==null&&subject!=='network'&&review){
    const id=subject+'-'+chapter
    return <Tutorial key={id} subject={subject} c={chapter} saved={progress.academy.training[id]??0}
      save={step=>access.train(id,step)} exit={()=>browse(null)} finish={()=>replay(false)}/>
  }
  return <main className="academy chapterMap">
    <div className="tools">
      {chapter===null?<button onClick={subjects}>← All subjects</button>:<button onClick={()=>browse(null)}>← All {subject==='network'?'chapters':'levels'}</button>}
      <small>{titles[subject]} · {passed} / {count*3} challenges complete</small>
      <progress aria-label="Subject progress" value={passed} max={count*3}/>
      <button onClick={access.replay}>Replay Story</button><button onClick={freeLab??access.lab}>Open Free Lab</button>
    </div>
    {chapter===null?<>
      <h1>{titles[subject]}</h1>
      <div className="programs">{chapters.map(c=><article key={c}>
        <Environment subject={subject} c={c}/>
        <strong>{subject==='network'?'Chapter':'Level'} 0{c+1}</strong><h2>{chapterNames[c]}</h2>
        <p>{subject==='digital'&&c>0?(c===1?'Build registered arithmetic, shift registers, clock dividers and ring counters.':'Design state machines, memory, pipelines and clocked safety interlocks.'):chapterGoals[c]}</p><small>{scores[c].passed} / {count} passed · {subject==='network'||tutorialDone(progress.academy,subject,c)?status(c):'Tutorial required'}</small>
        {subject==='network'&&c>0&&scores[c-1].passed!==count&&!scores[c].passed&&!progress.academy.journey.network.drafts[c]?<button disabled>Complete Chapter {c} to unlock</button>:subject==='network'?<button className="primary" onClick={()=>access.goToLevel(c)}>Open chapter {c+1} →</button>:
          !unlocked(scores,progress.academy,subject,c)?<button disabled>Complete Level {c} to unlock</button>:<>
            {scores[c].passed===count&&<strong>✓ Level complete {c<2?'· Next level unlocked':''}</strong>}
            <button className="primary" onClick={()=>access.goToLevel(c)}>{tutorialDone(progress.academy,subject,c)?'Open challenges':progress.academy.training[subject+'-'+c]?'Resume tutorial':'Start tutorial'} · Level {c+1} →</button>
          </>}
      </article>)}</div>
    </>:<div className="arrive">
      <h1>0{chapter+1} / {chapterNames[chapter]}</h1>
      {subject!=='network'&&<div className="tools"><strong>✓ Tutorial complete · {scores[chapter].passed} / 12 challenges</strong>
        <button onClick={()=>replay(true)}>Revisit tutorial</button>
      </div>}
      <LevelComplete chapter={chapter}/>
      <article className="course">
        <div><strong>{subject==='digital'&&!scores[chapter].first?'Challenge 1 · ':''}{status(chapter)}</strong>
          <h2>{level.title}</h2><p>{level.description}</p>
          <button className="primary" disabled={level.locked} onClick={()=>{if(!level.locked){select(null);open(chapter)}}}>
            {scores[chapter].first?'Replay':'Open'} Challenge 1 →</button>
        </div><Environment subject={subject} c={chapter}/>
      </article>
      <h2>{subject==='analog'&&chapter===0?'Devices and signals':'Engineering missions'}</h2>
      <div className="catalog">{previews.map(level=>
        <button key={level.number} className="assignment" disabled={level.locked} onClick={()=>access.start({subject,chapter,level:level.id})}>
          <small>Challenge {level.number} · {level.passed?'✓ Passed':level.locked?'Locked':'Start →'}</small><h3>{level.title}</h3>{level.description}
        </button>)}</div>
    </div>}
  </main>
}
