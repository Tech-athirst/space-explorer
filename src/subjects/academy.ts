import {challengeCount} from './extensions.ts'
import {chapters,chapterNames,digitalGroups,isChapter,type Chapter} from './chapters.ts'
import type {ChapterTrack} from '../simulations/experiment.ts'
import {validDraft,experiments,defaults} from '../simulations/chapterLabs.ts'
import {labs,type Track} from '../simulations/legacy/fieldLabs.ts'
import {lessons} from './digital/lessons.ts'

const legacySubjects=['digital','analog','control'] as const
export const subjects=[...legacySubjects,'network'] as const
export type Subject=typeof subjects[number]
export const titles={digital:'Digital Electronics',analog:'Analog Electronics',control:'Control Systems',network:'Network Theory'}
export const stories={analog:'The Signal Recovery Mission',control:'Project Autonomous Guardian',network:'The Energy Network Crisis'}
export const stages={
  digital:['Digital signals','Logic gates','Arithmetic and control'],
  analog:['The Awakening of Signals','The Amplifier Core','The Signal Master'],
  control:['Understanding the System','The Stability Crisis','Master of Feedback']
}
export const digitalBounds=[0,1,6,10]
export type PathSave={
  passed:number
  current:number
  view:'map'|'intro'|'lab'|'success'|'end'
  drafts:Record<number,number[]>
}
export type ChapterSave={
  current:Chapter
  completed:Chapter[]
  view:'map'|'lab'|'success'
  drafts:Partial<Record<Chapter,number[]>>
}
const newChapter=():ChapterSave=>({current:0,completed:[],view:'map',drafts:{}})
const newJourney=()=>({analog:newChapter(),control:newChapter(),network:newChapter()})
export type Activity={subject:Subject,chapter:Chapter,level:number}
export const activityId=(a:Activity)=>a.subject+'-'+a.chapter+'-'+a.level
export const activityXP=(chapter:Chapter)=>[100,150,200][chapter]
export type Academy={
  launched?:boolean
  training:Record<string,number>
  seen:Subject[]
  marks:Record<string,number>
  activity?:Activity
  checkpoint?:Activity
  journey:Record<ChapterTrack,ChapterSave>
  version:1
  analog:PathSave
  control:PathSave
  last:Subject
  name:string
  history:{at:number,xp:number,subject:Subject,mission:number}[]
}
const newPath=():PathSave=>({passed:0,current:0,view:'map',drafts:{}})
export const newAcademy=():Academy=>({version:1,training:{},seen:[],marks:{},journey:newJourney(),analog:newPath(),control:newPath(),last:'digital',name:'',history:[]})
export const reward=(i:number)=>[100,150,200][Math.floor(i/3)]
export const initialValues=(track:Track,i:number)=>labs[track][i].controls.map(c=>c[4])

export function validateAcademy(a:Academy){
  if(a?.version!==1||(a.launched!==undefined&&typeof a.launched!=='boolean')||!subjects.includes(a.last)||typeof a.name!=='string'||a.name.length>32||
    !Array.isArray(a.history)||a.history.some(e=>!Number.isSafeInteger(e.at)||e.at<0||e.at>8.64e15||
    !Number.isSafeInteger(e.xp)||e.xp<0||!subjects.includes(e.subject)||!Number.isInteger(e.mission)||
    e.mission<0||e.mission>=challengeCount(e.subject)*3))throw Error('Invalid academy record')
  a={...a,training:a.training??{},marks:a.marks??{},seen:a.seen??[]}
  if(typeof a.training!=='object'||Array.isArray(a.training)||Object.entries(a.training).some(([id,step])=>
    !/^(digital|analog|control)-[012]$/.test(id)||!Number.isInteger(step)||step<0||step>5))throw Error('Invalid tutorial')
  if(!Array.isArray(a.seen)||!a.seen.every(s=>subjects.includes(s))||
     typeof a.marks!=='object'||Array.isArray(a.marks)||Object.entries(a.marks).some(([key,v])=>
      !/^(digital|analog|control|network)-[012]-([2-9]|1[012])$/.test(key)||Number(key.split('-')[2])>challengeCount(key.split('-')[0])||!Number.isInteger(v)||v<0||v>100))throw Error('Invalid learning record')
  for(const x of [a.activity,a.checkpoint])if(x&&(!subjects.includes(x.subject)||!isChapter(x.chapter)||!Number.isInteger(x.level)||x.level<2||x.level>challengeCount(x.subject)))throw Error('Invalid activity')
  // Retain earlier course records, XP and instrument settings as a separate archive.
  if(a.journey===undefined)a={...a,journey:newJourney()}
  else if(a.journey.network===undefined)a={...a,journey:{...a.journey,network:newChapter()}}
  for(const track of ['analog','control','network'] as const){
    const j=a.journey[track]
    if(!isChapter(j.current)||!Array.isArray(j.completed)||!j.completed.every(isChapter)||
      new Set(j.completed).size!==j.completed.length||!['map','lab','success'].includes(j.view)||
      (j.view==='success'&&!j.completed.includes(j.current))||typeof j.drafts!=='object'||!j.drafts||Array.isArray(j.drafts)||
      Object.entries(j.drafts).some(([key,v])=>{
        const c=Number(key)
        return !isChapter(c)||String(c)!==key||!validDraft(track,c,v)
      }))throw Error('Invalid chapter progress')
    if(track==='network')continue
    const p=a[track],list=labs[track]
    if(!Number.isInteger(p.passed)||p.passed<0||p.passed>list.length||
       !Number.isInteger(p.current)||p.current<0||p.current>=list.length||p.current>p.passed||
       !['map','intro','lab','success','end'].includes(p.view)||
       (p.view==='end'&&p.passed!==list.length)||(p.view==='success'&&p.current>=p.passed))throw Error('Invalid stage')
    for(const [i,values] of Object.entries(p.drafts)){
      const lab=list[Number(i)]
      if(!lab||!Array.isArray(values)||values.length!==lab.controls.length||values.some((n,j)=>{
        const [,min,max,step]=lab.controls[j],ticks=(n-min)/step
        return !Number.isFinite(n)||n<min||n>max||Math.abs(ticks-Math.round(ticks))>1e-6
      }))throw Error('Invalid instrument settings')
    }
  }
  return a
}

export function scoreRows(completed:string[],a:Academy){
  return legacySubjects.flatMap(subject=>stages[subject].map((name,stage)=>{
    const start=subject==='digital'?digitalBounds[stage]:stage*3
    const end=subject==='digital'?digitalBounds[stage+1]:start+3
    const rewards=Array.from({length:end-start},(_,i)=>subject==='digital'?lessons[start+i].xp:reward(start+i))
    const count=subject==='digital'?completed.length:a[subject].passed
    const passed=Math.max(0,Math.min(count,end)-start)
    const sum=(values:number[])=>values.reduce((total,n)=>total+n,0)
    return {subject,stage,name,passed,total:end-start,xp:sum(rewards.slice(0,passed)),max:sum(rewards)}
  }))
}
export function totals(rows:{total:number,passed:number,xp:number,max:number}[]){
  const total=rows.reduce((n,r)=>n+r.total,0)
  const passed=rows.reduce((n,r)=>n+r.passed,0)
  return {passed,total,percent:Math.round(100*passed/total),stages:rows.filter(r=>r.passed===r.total).length,
    xp:rows.reduce((n,r)=>n+r.xp,0),max:rows.reduce((n,r)=>n+r.max,0)}
}

export function attempt(track:Track,path:PathSave){
  const i=path.current
  if(path.view!=='lab'||i>path.passed||!labs[track][i].measure(path.drafts[i]??initialValues(track,i)).pass)return null
  return {path:{...path,passed:Math.max(path.passed,i+1),view:'success' as const},xp:i===path.passed?reward(i):0}
}

export function chapterScores(completed:string[],a:Academy){
  return subjects.flatMap(subject=>chapters.map(stage=>{
    const base={subject,stage,name:chapterNames[stage],total:challengeCount(subject)}
    const extra=Object.keys(a.marks).filter(id=>id.startsWith(subject+'-'+stage+'-')).length
    const credit=extra*activityXP(stage),available=(base.total-1)*activityXP(stage)
    if(subject==='digital'){
      const group=digitalGroups[stage].map(i=>lessons[i])
      const earned=group.filter(l=>completed.includes(l.id))
      const points=(list:typeof group)=>list.reduce((sum,l)=>sum+l.xp,0)
      return {...base,first:earned.length===group.length,passed:extra+Number(earned.length===group.length),xp:credit+points(earned),max:available+points(group)}
    }
    const passed=Number(a.journey[subject].completed.includes(stage))
    const points=reward(stage*3)
    const legacy=subject==='network'?0:points*Math.max(0,Math.min(3,a[subject].passed-stage*3))
    return {...base,first:!!passed,passed:extra+passed,xp:credit+legacy+passed*points,max:available+legacy+points}
  }))
}

export function finishChapter(track:ChapterTrack,path:ChapterSave){
  const c=path.current
  if(path.view!=='lab'||!experiments[track][c].measure(path.drafts[c]??defaults(track,c)).pass)return null
  const done=path.completed.includes(c)
  return {path:{...path,completed:done?path.completed:[...path.completed,c],view:'success' as const},xp:done?0:reward(c*3)}
}

export type CourseSubject=Exclude<Subject,'network'>
export const tutorialDone=(a:Academy,s:Subject,c:number)=>s==='network'||a.training[s+'-'+c]===5
export function unlocked(rows:ReturnType<typeof chapterScores>,a:Academy,s:Subject,c:number){
  return s==='network'||rows.filter(r=>r.subject===s&&r.stage<c).every(r=>r.passed===r.total&&tutorialDone(a,s,r.stage))
}
export function allowed(rows:ReturnType<typeof chapterScores>,a:Academy,s:Subject,c:number){
  return unlocked(rows,a,s,c)&&tutorialDone(a,s,c)
}
