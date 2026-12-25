import {useStage} from '../../services/navigation'
import {CircuitLaws} from './CircuitLaws'
import {BeforeChallenge} from './BeforeChallenge'
import {ProfessorTutorial} from '../Labs/ProfessorTutorial'
import {ChallengeComplete} from './ChallengeComplete'
import {Problem} from '../Labs/Problem'
import {lazy} from 'react'
const Practical=lazy(()=>import('../Labs/Practical'))
import {checkpoints,questions} from '../../subjects/missions/checkpoints'
import {NetworkBench} from './NetworkBench'
import type {ChapterTrack} from '../../simulations/experiment'
import {RepairDiagram} from './RepairDiagram'
import {transmissions} from '../../subjects/transmissions'
import {useState} from 'react'
import {titles,finishChapter,reward,type ChapterSave} from '../../subjects/academy'
import {chapterNames,levels} from '../../subjects/chapters'
import {professorLines} from '../../subjects/lectures'
import type {Progress} from '../../services/save'
import type {Track} from '../../simulations/legacy/fieldLabs'
import {experiments,defaults} from '../../simulations/chapterLabs'
import {Narration} from '../MissionControl/Narration'
import {Scope,ReturnPath} from './TracePanel'
import {ChapterMap,Environment} from './ChapterMap'
import {LampBench} from './LampBench'
import {sfx} from '../../audio/effects'

const crew={analog:['Nia','Sol'],control:['Tess','Pip']} as const
function crewLog(track:Track,index:number){
  return transmissions[track][index].map((text,i)=>({speaker:crew[track][i],text,clip:track+'-'+index+'-'+i}))
}

type Props={progress:Progress,track:ChapterTrack,path:ChapterSave,save:(p:ChapterSave,xp?:number)=>void,subjects:()=>void,rankings:()=>void}
export function FieldCourse({track,path,save,subjects,rankings,progress}:Props){
  const [listening,listen]=useState(false)
  const [failed,fail]=useState(false)
  const [earned,setEarned]=useState(0)
  const [demo,preview]=useState<number[]|null>(null)
  const {current:c,view,completed,drafts}=path
  const [balanced,balance]=useStage<boolean>('balanced',false)
  const [qualifying,qualify]=useStage<boolean>('qualifying',false)
  const [formula]=checkpoints[track][c]
  const lab=experiments[track][c]
  const values=demo??drafts[c]??defaults(track,c)
  const reading=lab.measure(values)
  function change(v:number[]){
    fail(false)
    if(demo)preview(v)
    else save({...path,drafts:{...drafts,[c]:v}})
  }
  function check(){
    const result=finishChapter(track,path)
    if(!result){fail(true);return}
    if(c&& !qualifying){qualify(true);window.scrollTo(0,0);return}
    qualify(false)
    sfx.playClick()
    setEarned(result.xp)
    save(result.path,result.xp)
  }
  const back=()=>save({...path,view:'map'})
  if(view==='map')return <ChapterMap progress={progress} subject={track} subjects={subjects} open={i=>{
    fail(false)
    qualify(false)
    balance(false)
    preview(null)
    listen(false)
    save({...path,current:i,view:'lab',drafts:{...drafts,[i]:drafts[i]??defaults(track,i)}})
  }}/>
  const laws=track==='analog'&&c===0&&view==='lab'&&!balanced
  return <BeforeChallenge key={track+c} activity={{subject:track,chapter:c,level:1}} exit={back} complete={view==='success'}>
  <main className={'academy field '+track}>
    <div className="tools"><button onClick={back}>← All {track==='network'?'chapters':'levels'}</button>
      <small>{titles[track]} / {chapterNames[c]} / Challenge 1</small>
      <strong>{completed.includes(c)?'✓ Complete':reward(c*3)+' XP'}</strong>
    </div>

    {laws?<CircuitLaws next={()=>{balance(true);window.scrollTo(0,0)}}/>:qualifying?<Practical title={levels(track,c)[0].title} subject={track} index={c*9} pass={check}/>:view==='success'?<article className="fieldResult arrive">
      <Environment subject={track} c={c}/>
      <h2>Challenge 1 complete {earned>0&&'· +'+earned+' XP'}</h2>
      <ChallengeComplete chapter={c} number={1}/>
      <p>{lab.why}</p>
      {track!=='network'&&c===2&&<Narration clips={crewLog(track,3)}/>}
      <strong>{completed.length} / 3 chapter openers complete</strong>
      <div className="tools"><button className="primary" onClick={back}>Explore {track==='network'?'chapters':'levels'}</button>
        <button onClick={rankings}>Rankings</button></div>
    </article>:<section className="arrive">
      <Problem key={String(!!demo)} title={levels(track,c)[0].title+(demo?' · Demonstration':'')}>
        <p>{lab.goal}</p><p>{lab.story} {levels(track,c)[0].description}</p>
        <p><b>{lab.diagram} · {formula}</b></p>
      </Problem>
      <ProfessorTutorial>
        <Narration clips={listening&&track!=='network'?crewLog(track,c):[
          {speaker:({analog:'Nia',control:'Tess',network:'Ravi'} as const)[track],text:questions[track][c],clip:'cadet-'+track+'-'+c},
          ...professorLines(track,c)]}/>
        {track!=='network'&&<button aria-pressed={listening} onClick={()=>listen(!listening)}>
          {listening?'Back to Professor Vega':'Listen to the crew log'}
        </button>}
        <p className="fieldTheory">{lab.tip}</p>
        <button onClick={()=>{fail(false);preview(demo?null:[...lab.example])}}>{demo?'Return to my circuit':'Try demonstration'}</button>
        {demo&&<p>Experiment with these settings. Your own work is saved separately.</p>}
      </ProfessorTutorial>
      <div className="instruments fieldBench">
      <article>

        {track==='analog'&&c!==0?<RepairDiagram supply={c===1} values={values}/>:<div className="signalChain">{lab.diagram}</div>}
        {track==='control'&&<ReturnPath closed={c===2||!!values[2]} measurement={['position','heading','tilt'][c]} positive={c===2&&!values[0]}/>}
        {track==='network'?<NetworkBench chapter={c} values={values} change={change}/>:
          track==='analog'&&c===0?<LampBench key={String(!!demo)} values={values} change={change}/>:
          track==='analog'&&c===2?<div className="scopePair">{reading.traces.map(t=>
            <Scope key={t.name} reading={{...reading,axis:'One cycle',traces:[t]}}/>)}</div>:<Scope reading={reading}/>}
        <div className="readouts">{Object.entries(reading.values).map(([label,value])=>
          <div key={label}><small>{label}</small>{value}</div>)}</div>
        {lab.controls.map(([label,min,max,step,,options],i)=>{
          if(track==='network'&&c===0&&i===0)return null
          const adjust=(n:number)=>change(values.map((x,j)=>i===j?n:x))
          return <label className="dial" key={label}>{label}
            {options?<select value={values[i]} onChange={e=>adjust(+e.target.value)}>
              {options.map((o,j)=><option key={o} value={j}>{o}</option>)}</select>:
              <><input type="range" min={min} max={max} step={step} value={values[i]} onChange={e=>adjust(+e.target.value)}/><b>{values[i]}</b></>}
          </label>
        })}
        <div className="tools">{demo?<button onClick={()=>preview(null)}>Return to challenge</button>:
          <button className="primary" onClick={check}>Test system</button>}</div>
        {failed&&<p role="alert">{'Outside the target. '+lab.tip}</p>}
      </article>
    </div></section>}
    {!laws&&c===0&&view==='lab'&&<Practical title={levels(track,c)[0].title} subject={track} index={0}/>}
  </main></BeforeChallenge>
}
