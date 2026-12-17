import {useContext} from 'react'
import {Access} from './access'
import {chapterNames,type Chapter} from '../../subjects/chapters'

export function LevelComplete({chapter}:{chapter:Chapter}){
  const {scores,goToLevel,dashboard}=useContext(Access)!
  const row=scores.find(r=>r.stage===chapter)
  if(!row||row.passed!==row.total)return null
  const next=chapter===2?null:chapter===0?1:2
  return <section className="levelComplete" aria-label="Level complete">
    <strong>{row.subject==='network'?'Chapter':'Level'} {chapter+1} complete · {row.total}/{row.total} challenges</strong>
    <div className="tools">
      {next!==null&&<button className="primary" onClick={()=>goToLevel(next)}>Next level · {chapterNames[next]} →</button>}
      <button className={next===null?'primary':''} onClick={dashboard}>Go to dashboard</button>
    </div>
  </section>
}
