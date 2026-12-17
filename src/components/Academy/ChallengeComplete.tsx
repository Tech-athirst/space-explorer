import {useContext,useEffect,useRef} from 'react'
import {Access} from './access'
import {Environment} from './ChapterMap'
import {chapterNames,challenge,nextChallenge,type Chapter} from '../../subjects/chapters'
import {flightBrief} from '../../subjects/missions/flight'

type Props={chapter:Chapter,number:number,score?:number,lab?:string,nextLab?:()=>void}

export function ChallengeComplete({chapter,number,score,lab,nextLab}:Props){
  const dialog=useRef<HTMLDialogElement>(null)
  const {scores,start,goToLevel,menu}=useContext(Access)!
  const row=scores.find(r=>r.stage===chapter)!
  const {subject,passed,total}=row
  const activity={subject,chapter,level:number}
  const entry=challenge(activity)
  const next=nextChallenge(activity)
  const title=lab??(subject==='digital'&&chapter>0&&number<=9
    ?flightBrief(chapter,number).title:entry.title)
  const nextSection=chapter===2?null:chapter===0?1:2
  const sectionDone=passed===total
  useEffect(()=>{
    const popup=dialog.current!
    popup.showModal()
    return ()=>popup.close()
  },[])
  return <dialog ref={dialog} className="challengeComplete" aria-labelledby="challenge-result">
    <div className="resultArt">
      <Environment subject={subject} c={chapter}/>
      <svg aria-hidden="true" viewBox="0 0 64 64">
        <circle cx="32" cy="32" r="30" fill="#183940" stroke="#efbd79" strokeWidth="3"/>
        <path d="M17 32l10 10 20-21" fill="none" stroke="#9de6c9" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    </div>
    <div className="resultBody">
      <small>{chapterNames[chapter]} · {passed} / {total} challenges</small>
      <h2 id="challenge-result">{nextLab?'Lab complete':'Challenge '+entry.number+' complete'}</h2>
      <p>{title}{score!==undefined&&' · '+score+'/100'}</p>
      <progress max={total} value={passed} aria-label="Section progress"/>
      <div className="tools">
        {nextLab?<button className="primary" onClick={nextLab}>Next lab →</button>:
          next!==undefined&&!sectionDone?<button className="primary" onClick={()=>start({subject,chapter,level:next})}>Next challenge · {entry.number+1} →</button>:
          !sectionDone?<button className="primary" onClick={()=>goToLevel(chapter)}>View unfinished challenges</button>:
          nextSection!==null?<button className="primary" onClick={()=>goToLevel(nextSection)}>Next section · {chapterNames[nextSection]} →</button>:null}
        <button onClick={menu}>Back to menu</button>
        <button onClick={()=>dialog.current?.close()}>Review result</button>
      </div>
    </div>
  </dialog>
}
