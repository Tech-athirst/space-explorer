import {useMemo,useState} from 'react'
import {xpTrend} from '../../services/xpTrend'
import {titles,type Academy} from '../../subjects/academy'

export function XpChart({history,xp}:{history:Academy['history'],xp:number}){
  const chart=useMemo(()=>xpTrend(history),[history])
  const [index,select]=useState<number>()
  if(!chart)return <p>No dated awards yet. Your first recorded award will appear here.</p>
  const {points,path,ticks,times,duration}=chart
  const last=points.at(-1)!
  const selected=points[index??points.length-1]??last
  const time=new Intl.DateTimeFormat(undefined,duration>=4*86400000?
    {month:'short',day:'numeric',year:duration>=300*86400000?'numeric':undefined}:
    {hour:'2-digit',minute:'2-digit',hourCycle:'h23',second:duration<240000?'2-digit':undefined,
      fractionalSecondDigits:duration<4000?3:undefined})
  const date=(at:number)=>new Date(at).toLocaleDateString()
  const start=date(points[0].at),end=date(last.at)
  return <>
    <div className="xpCaption"><b>Total XP</b><span>{start}{start!==end?' – '+end:''}</span></div>
    <div className="xpTrend" role="img" aria-label={'Cumulative XP by local award time. '+points.length+' awards, latest balance '+last.xp+' XP.'}>
      {ticks.map(t=><div key={t.xp} className="xpRow" style={{top:t.y+'%'}}><span>{t.xp.toLocaleString()}</span></div>)}
      {times.map(t=><div key={t.at} className="xpColumn" data-x={t.x} data-only={times.length===1} style={{left:t.x+'%'}}>
        <span>{start!==end&&duration<4*86400000&&<>{date(t.at)}<br/></>}{time.format(t.at)}</span>
      </div>)}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d={path} fill="none" stroke="currentColor" strokeWidth="2.5" vectorEffect="non-scaling-stroke"/>
      </svg>
      {points.map((p,i)=><span key={i} className="xpDot" data-active={p===selected}
        style={{left:p.x+'%',top:p.y+'%'}} title={new Date(p.at).toLocaleString()+' · '+titles[p.subject]+' · '+p.xp+' XP'}/>)}
    </div>
    <div className="xpAxis">Award time (local)</div>
    <label className="xpCaption">Inspect award
      <select value={index??points.length-1} onChange={e=>select(Number(e.target.value))}>
        {points.map((p,i)=><option key={i} value={i}>#{i+1} · {new Date(p.at).toLocaleString()} · {titles[p.subject]} · {p.xp.toLocaleString()} XP</option>)}
      </select>
    </label>
    {last.xp!==xp&&<p>The latest dated award shows {last.xp} XP. The saved balance is {xp} XP. Missing award times cannot be reconstructed.</p>}
  </>
}
