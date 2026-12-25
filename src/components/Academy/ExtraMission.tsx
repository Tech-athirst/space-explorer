import {useStage} from '../../services/navigation'
import {MosfetSwitch} from './DeviceDemo'
import {ChallengeComplete} from './ChallengeComplete'
import {useMemo,useState} from 'react'
import {extensionIndex} from '../../subjects/extensions'
import {extraDigital} from '../../subjects/missions/additional'
import {challenge} from '../../subjects/chapters'
import type {Activity} from '../../subjects/academy'
import {Logic} from './Mission'
import Practical from '../Labs/Practical'

export default function ExtraMission({activity:a,complete,close,best}:{activity:Activity,complete:(a:Activity,score:number)=>void,close:()=>void,best?:number}){
  const index=extensionIndex(a.chapter,a.level)
  const task=challenge(a)
  const [cost,charge]=useState(0)
  const [message,say]=useState('')
  const [switchPassed,passSwitch]=useStage<boolean>('switchPassed',false)
  const [score,grade]=useStage<number>('result',0)
  const digital=useMemo(()=>extraDigital(index),[index])
  function submit(ok:boolean,why:string){
    say(why)
    if(!ok){charge(n=>n+5);return}
    const points=Math.max(65,100-cost)
    complete(a,points);grade(points);window.scrollTo(0,0)
  }
  const hint=()=>charge(n=>n+3)
  return <main className="academy field">
    <div className="tools"><button onClick={close}>← All levels</button><strong>Level {a.chapter+1} · Challenge {task.number} / 12</strong>{best&&<small>Best {best}/100</small>}</div>
    {score?<article><h2>{task.title} · Verified · {score}/100</h2><ChallengeComplete chapter={a.chapter} number={a.level} score={score}/><button onClick={close}>View level progress</button></article>:
      a.subject==='digital'?<Logic title={task.title} d={digital} hint={hint} submit={submit}/>:
      a.subject==='analog'&&index===1&&!switchPassed?<MosfetSwitch next={()=>{passSwitch(true);window.scrollTo(0,0)}}/>:
      <Practical title={task.title} subject={a.subject} index={27+index} pass={()=>submit(true,'Both test conditions met. Your score is saved.')} hint={hint} fail={s=>submit(false,s)}/>}
    <p role="status">{message}</p>
  </main>
}
