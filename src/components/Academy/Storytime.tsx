import {useState} from 'react'
import {titles,type Subject} from '../../subjects/academy'
import {cast,prologue} from '../../subjects/prologues'
import {Narration} from '../MissionControl/Narration'
import {Environment} from './ChapterMap'
import {Painting} from '../Storybook'

export function Storytime({subject,finish}:{subject:Subject,finish:()=>void}){
  const [page,set]=useState(0)
  const lines=prologue(subject)
  return <main className="academy storytime">
    <div className="tools"><strong>Storytime · {titles[subject]}</strong><button onClick={finish}>Skip Story</button></div>
    <article className="cinema">
      <div key={page} className="prologueShot">
        {page===3&&subject==='digital'?<Painting shot="path" walk/>:
          <Environment subject={subject} c={([2,1,0,0] as const)[page]}/>}
      </div>
      <Narration clips={lines} advance={set} finish={finish}/>
      <button className="primary" onClick={finish}>Enter {titles[subject]} →</button>
    </article>
    <details><summary>Meet the crew</summary>{[...new Set(lines.map(x=>x.speaker))].map(name=>
      <p key={name}><strong>{name} · {cast[name][1]}</strong> {cast[name][2]}</p>)}</details>
  </main>
}
