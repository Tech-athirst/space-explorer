import {useState} from 'react'
import {subjects,titles,chapterScores,totals,type Subject} from '../../subjects/academy'
import type {Progress} from '../../services/save'

export function Rankings({progress,xp,rename}:{progress:Progress,xp:number,rename:(s:string)=>void}){
  const [subject,select]=useState<Subject|'overall'>('overall')
  const [stage,filter]=useState(-1)
  const {academy}=progress
  const rows=chapterScores(progress.completed,academy)
  const visible=rows.filter(r=>(subject==='overall'||r.subject===subject)&&(stage<0||stage===r.stage))
  const scores=totals(visible)
  const points=subject==='overall'?xp:scores.xp
  const history=academy.history
  function graph(label:string,value:number,max:number){
    return <div className="scoreBar" key={label}>
      <span>{label}</span><progress aria-label={label} value={value} max={max}/><span>{value} / {max} XP</span>
    </div>
  }
  return <main className="academy rankings">
    <small>Orbital Academy · This browser</small>
    <h1>Player Rankings and Performance</h1>
    <div className="tools">
      <label>Ranking <select value={subject} onChange={e=>{select(e.target.value as typeof subject);filter(-1)}}>
        <option value="overall">Overall</option>
        {subjects.map(s=><option key={s} value={s}>{titles[s]}</option>)}
      </select></label>
      {subject!=='overall'&&<label>Chapter <select value={stage} onChange={e=>filter(Number(e.target.value))}>
        <option value="-1">All chapters</option>
        {rows.filter(r=>r.subject===subject).map(r=><option key={r.name} value={r.stage}>{r.stage+1} · {r.name}</option>)}
      </select></label>}
      <label>Player name <input maxLength={32} placeholder="Local player" value={academy.name} onChange={e=>rename(e.target.value)}/></label>
    </div>
    <article>
      <small>{subject==='overall'?'Overall rankings':titles[subject]+(stage<0?'':' · Chapter '+(stage+1))}</small>
      <div className="scoreLine">
        <h2>#1 &nbsp; {academy.name.trim()||'Local player'}</h2>
        <b>{points} XP</b><b>{scores.percent}% complete</b><b>{scores.stages} / {visible.length} chapters</b>
      </div>
      <p>One player saved on this device. Completion counts available levels passed ({scores.passed} of {scores.total}). Bars include XP carried over from previous courses.</p>
      {graph('Selected total',scores.xp,scores.max)}
      {subject==='overall'&&xp!==scores.xp&&<p>The saved total includes a difference of {xp-scores.xp} XP without a matching mission breakdown.</p>}
    </article>
    {subject==='overall'&&<article><h2>Subject performance</h2>{subjects.map(s=>{
      const t=totals(rows.filter(r=>r.subject===s))
      return graph(titles[s],t.xp,t.max)
    })}</article>}
    {subjects.filter(s=>s===subject||subject==='overall').map(s=><article key={s}>
      <h2>{titles[s]}</h2>
      {visible.filter(r=>r.subject===s).map(r=>graph('Chapter '+(r.stage+1)+' · '+r.name,r.xp,r.max))}
    </article>)}
    {subject==='overall'&&<article><h2>XP over time</h2>
      {history.length<2?<p>Two recorded mission awards are needed to draw a trend. Earlier saves have no timestamps.</p>:<>
        <svg className="xpTrend" viewBox="0 0 600 140" role="img" aria-label="Total XP by award time">
          <polyline fill="none" stroke="currentColor" strokeWidth="3" points={history.map(e=>
            (6+588*(e.at-history[0].at)/Math.max(1,history[history.length-1].at-history[0].at))+','+(132-124*e.xp/Math.max(1,xp))).join(' ')}/>
        </svg>
        <p>{history[0].xp} XP · {new Date(history[0].at).toLocaleString()} → {history[history.length-1].xp} XP · {new Date(history[history.length-1].at).toLocaleString()}</p>
      </>}
    </article>}
  </main>
}
