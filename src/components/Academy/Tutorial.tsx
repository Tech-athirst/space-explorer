import {useStage} from '../../services/navigation'
import {professorLines} from '../../subjects/lectures'
import {PracticeLesson} from './PracticeLesson'
import {ProfessorTutorial} from '../Labs/ProfessorTutorial'
import {Problem} from '../Labs/Problem'
import {useRef,useState} from 'react'
import {tutorials} from '../../subjects/tutorials'
import type {Chapter} from '../../subjects/chapters'
import {titles,type CourseSubject} from '../../subjects/academy'
import {Environment} from './ChapterMap'
import {Narration} from '../MissionControl/Narration'
import {TutorialBench} from './TutorialBench'
import {design} from '../../subjects/missions/digital'
import {missions as analog} from '../../subjects/missions/analog'
import {missions as control} from '../../subjects/missions/control'

type Props={subject:CourseSubject,c:Chapter,saved:number,save:(step:number)=>void,exit:()=>void,finish:()=>void}
const stages=['Mission story','Concepts','Experiment','Worked example','Practice']
export default function Tutorial({subject,c,saved,save,exit,finish}:Props){
  const plan=tutorials[subject][c]
  const [step,set]=useStage<number>('tutorialStep',saved===5?0:saved)
  const experiment=saved>=3
  const [line,reveal]=useStage<number>('example',0)
  const [answers,write]=useState(['','',''])
  const fields=useRef<(HTMLInputElement|null)[]>([])
  const [prepared,prepare]=useStage<boolean>('practice',false)
  const [checked,check]=useState(false)
  const valid=plan.practice.map(([,v],j)=>answers[j].trim()!==''&&Math.abs(Number(answers[j])-v)<1e-6)
  const theory=subject==='digital'?design(plan.clip).theory:({analog,control})[subject][plan.clip].theory
  const clips=subject==='analog'&&c===0?professorLines(subject,c):
    [{speaker:'Professor Vega' as const,text:theory,clip:subject+'-mission-'+plan.clip+'-1'}]
  const professor=<ProfessorTutorial>
    <Narration autoPlay={false} clips={clips}/>
  </ProfessorTutorial>
  function advance(){
    if(step!==4){go(step+1);return}
    if(!prepared){prepare(true);window.scrollTo(0,0);return}
    const first=valid.indexOf(false)
    if(first!==-1){
      check(true)
      requestAnimationFrame(()=>{
        const input=fields.current[first]
        input?.focus({preventScroll:true})
        input?.scrollIntoView({block:'center'})
      })
      return
    }
    save(5)
    finish()
    window.scrollTo(0,0)
  }
  function go(n:number){
    // Previewing the worked example must not award the experiment checkpoint.
    if(n>saved&&n!==3)save(n)
    set(n);window.scrollTo(0,0)
  }
  return <main className="academy field tutorial">
    <div className="tools"><button onClick={exit}>← All levels</button><small>{titles[subject]} / Level {c+1} · Tutorial</small>
      <progress aria-label="Tutorial stage" max={5} value={step+1}/><strong>{step+1} / 5</strong></div>
    {step<2&&<><h1>{plan.name}</h1>
    <div className="tutorialSteps">{stages.map((s,i)=><span key={s} aria-current={step===i?'step':undefined}>{i<step?'✓ ':''}{s}</span>)}</div></>}
    <section className="arrive" key={step===3?2:step}>
      {step===0&&<article className="course"><div><strong>Mission briefing</strong><h2>{plan.story}</h2><p>Experiment at the bench, follow a worked example, then solve three practice problems to unlock 12 challenges.</p></div>
        <Environment subject={subject} c={c}/></article>}
      {step===1&&<article className="missionBrief">
        <p>{plan.concept}</p><div className="signalChain">{plan.formula}</div>
        <Narration clips={clips}/>
      </article>}
      {(step===2||step===3)&&<>
        <TutorialBench professor={professor} c={c} subject={subject} steps={step===3?plan.steps.slice(0,line+1):[]} done={()=>{if(!experiment)save(3)}} experiment={experiment}/>
        {step===3&&line<2&&<button onClick={()=>reveal(line+1)}>Next example step</button>}
      </>}
      {step===4&&!prepared&&<PracticeLesson subject={subject} c={c}/>}
      {step===4&&prepared&&<section>
        <Problem title={plan.name+' · Practice'}>{plan.practice.map(([q],i)=><p key={i}>{i+1}. {q}</p>)}</Problem>
        {professor}
        <article className="missionBrief"><strong role="status">{checked?valid.filter(Boolean).length+' / 3 correct':'Answer all three questions to finish the tutorial.'}</strong>
        {plan.practice.map(([q,,why],i)=><div key={q}><label className="dial">{q}<input ref={el=>{fields.current[i]=el}} aria-invalid={checked&&!valid[i]} aria-describedby={checked?'feedback-'+i:undefined} type="number" step="any" value={answers[i]} onChange={e=>{
          write(answers.map((x,j)=>i===j?e.target.value:x))
        }}/></label>{checked&&<p id={'feedback-'+i}>{valid[i]?'✓ Correct. ':answers[i].trim()?'Try again. ':'Enter a number. '}{why}</p>}</div>)}
        <button onClick={()=>check(true)}>Check practice</button></article></section>}
      <div className="tools">{step>0&&<button onClick={()=>{if(step===4&&prepared){prepare(false);window.scrollTo(0,0)}else go(step-1)}}>{step===4&&prepared?'Review examples':'Back'}</button>}
        <button className="primary" disabled={step===3&&(!experiment||line!==2)} onClick={advance}>
          {step===4?!prepared?'Start practice →':saved===5?'Return to challenges':'Complete tutorial · Unlock 12 challenges':stages[step+1]+' →'}</button>
      </div>
    </section>
  </main>
}
