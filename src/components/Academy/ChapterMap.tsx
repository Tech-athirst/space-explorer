import {Access} from './access'
import {useContext} from 'react'
import {activityId} from '../../subjects/academy'
import {useState} from 'react'
import {chapterScores,titles,type Subject} from '../../subjects/academy'
import {chapters,chapterNames,chapterGoals,digitalGroups,levels,type Chapter} from '../../subjects/chapters'
import type {Progress} from '../../services/save'
import {lessons} from '../../subjects/digital/lessons'
import {Painting} from '../Storybook'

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
  const [chapter,select]=useState<Chapter|null>(null)
  const scores=chapterScores(progress.completed,progress.academy).filter(r=>r.subject===subject)
  const passed=scores.reduce((a,r)=>a+r.passed,0)
  function browse(c:Chapter|null){
    select(c)
    window.scrollTo(0,0)
  }
  function status(c:Chapter){
    if(scores[c].first)return '✓ Level 1 complete'
    if(subject!=='digital')return progress.academy.journey[subject].drafts[c]?'Resume Level 1':'Level 1 available'
    const group=digitalGroups[c]
    return group.filter(i=>progress.completed.includes(lessons[i].id)).length+' / '+group.length+' labs passed'
  }
  const [level,...previews]=chapter===null?[]:levels(subject,chapter)
  return <main className="academy chapterMap">
    <div className="tools">
      {chapter===null?<button onClick={subjects}>← All subjects</button>:<button onClick={()=>browse(null)}>← All chapters</button>}
      <small>{titles[subject]} · {passed} / 27 levels complete</small>
      <progress aria-label="Subject progress" value={passed} max={27}/>
      <button onClick={access.replay}>Replay Story</button><button onClick={freeLab??access.lab}>Open Free Lab</button>
    </div>
    {chapter===null?<>
      <h1>{titles[subject]}</h1>
      <div className="programs">{chapters.map(c=><article key={c}>
        <Environment subject={subject} c={c}/>
        <strong>Chapter 0{c+1}</strong><h2>{chapterNames[c]}</h2>
        <p>{chapterGoals[c]}</p><small>{scores[c].passed} / 9 passed · {status(c)}</small>
        <button className="primary" onClick={()=>browse(c)}>Open chapter {c+1} →</button>
      </article>)}</div>
    </>:<div className="arrive">
      <h1>0{chapter+1} / {chapterNames[chapter]}</h1>
      <article className="course">
        <div><strong>{subject==='digital'&&!scores[chapter].first?'Level 1 · ':''}{status(chapter)}</strong>
          <h2>{level.title}</h2><p>{level.description}</p>
          <button className="primary" disabled={level.locked} onClick={()=>{if(!level.locked)open(chapter)}}>
            {scores[chapter].first?'Replay':'Open'} Level 1 →</button>
        </div><Environment subject={subject} c={chapter}/>
      </article>
      <h2>{subject==='analog'&&chapter===0?'Devices and signals':'Engineering missions'}</h2>
      <div className="catalog">{previews.map(level=>
        <button key={level.number} className="assignment" disabled={level.locked} onClick={()=>access.start({subject,chapter,level:level.number})}>
          <small>Level {level.number} · {progress.academy.marks[activityId({subject,chapter,level:level.number})]!==undefined?'✓ Passed':'Start →'}</small><h3>{level.title}</h3>{level.description}
        </button>)}</div>
    </div>}
  </main>
}
