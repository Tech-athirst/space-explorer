import {newAcademy,validateAcademy,type Academy} from '../subjects/academy.ts'
import { lessons } from '../subjects/digital/lessons.ts'
import { CELESTIAL_BODIES, INITIAL_GAME_STATE } from '../game/gameData.ts'
import type { GameState } from '../types/game'
import type { Draft } from '../components/MissionControl/CircuitLab'
import { arity, terminals, verify } from '../simulations/digital/logic.ts'

export const key='space-explorer-v3'
const legacy='space-explorer-v2'
const stages=['briefing','story','lab','success'] as const
type Stage=typeof stages[number]
export type Progress={
  academy:Academy, watched:boolean, introPage?:number, current:number, completed:string[], stage:'list'|Stage, bookmark?:Stage,
  step:number, drafts:Record<string,Draft>
}
export function fresh():Progress{return {academy:newAcademy(),watched:false,current:0,completed:[],stage:'list',step:0,drafts:{}}}
export function blank(i:number):Draft{
  return {parts:terminals(lessons[i]),bits:lessons[i].inputs.map(()=>0)}
}

function valid(d:Draft,i:number){
  const l=lessons[i]
  const fixed=terminals(l)
  return Array.isArray(d?.bits)&&d.bits.length===l.inputs.length&&d.bits.every(v=>v===0||v===1)
    &&Array.isArray(d.parts)&&d.parts.length<=fixed.length+16
    &&new Set(d.parts.map(p=>p.id)).size===d.parts.length
    &&fixed.every(t=>d.parts.some(p=>p.id===t.id&&p.kind===t.kind))
    &&d.parts.every(p=>Number.isFinite(p.x)&&p.x>=0&&p.x<=776&&Number.isFinite(p.y)&&p.y>=0&&p.y<=500
      &&(p.kind==='led'||p.kind==='switch'?fixed.some(t=>t.id===p.id):l.palette.includes(p.kind)&&/^G\d+$/.test(p.id))
      &&Array.isArray(p.sources)&&p.sources.length===arity(p.kind)&&p.sources.every(s=>typeof s==='string'))
}

// Browsing the classroom must not replace the last lesson checkpoint.
export function changeProgress(old:Progress,patch:Partial<Progress>):Progress{
  const next={...old,...patch}
  if(next.stage!=='list')next.bookmark=next.stage
  return next
}

export function enterCourse(p:Progress,resume:boolean):Progress{
  return {...p,stage:resume?p.bookmark??p.stage:'list'}
}

// Only explicit selection can open the story. A saved page is a bookmark, never a route.
export function selectLesson(p:Progress,index:number){
  if(index===0&&!p.watched)return {intro:true,progress:p}
  if(index===0)return {intro:false,progress:changeProgress(p,{current:0,stage:'story',step:1})}
  return {intro:false,progress:changeProgress(p,{current:index,stage:'briefing',step:0})}
}

export function finishIntro(p:Progress,replay:boolean):Progress{
  if(replay)return p
  const next=changeProgress(p,{watched:true,current:0,stage:'story',step:1})
  delete next.introPage
  return next
}

export function snapshot(game:GameState,progress:Progress){
  const {settings,telemetry,selectedBodyId,hasStarted,activeScreen}=game
  const {watched,...course}=progress
  return JSON.stringify({version:3,introductionCompleted:watched,settings,telemetry,selectedBodyId,hasStarted,activeScreen,progress:course})
}

function decode(raw:string,version:number){
  const game={...INITIAL_GAME_STATE,settings:{...INITIAL_GAME_STATE.settings},telemetry:{...INITIAL_GAME_STATE.telemetry}}
  const progress=fresh()
  const v=JSON.parse(raw)
  if(!v||typeof v!=='object'||Array.isArray(v))throw Error('Invalid save')
  if(version>=2&&(v.version!==version||!Array.isArray(v.progress?.completed)))throw Error('Unsupported save')
  const s=v?.settings??{}
  const prefs=game.settings
  for(const k of ['dialogue','music','effects','audioEnabled','animationsEnabled','scanlinesEnabled'] as const){
    if(typeof s[k]==='boolean') prefs[k]=s[k]
  }
  if(['High Quality','Balanced','Performance'].includes(s.quality))prefs.quality=s.quality
  if(['cyber-cyan','phosphor-green','amber-tactical'].includes(s.hudProfile))prefs.hudProfile=s.hudProfile
  if(['standard','overdrive'].includes(s.glowIntensity))prefs.glowIntensity=s.glowIntensity
  for(const k of ["dialogueLevel","musicLevel","effectsLevel"] as const)if(Number.isFinite(s[k]))prefs[k]=Math.max(0,Math.min(1,s[k]))
  if(Number.isFinite(s.sfxVolume))prefs.sfxVolume=Math.max(0,Math.min(1,s.sfxVolume))
  game.hasStarted=v?.hasStarted===true
  if(CELESTIAL_BODIES.some(b=>b.id===v?.selectedBodyId))game.selectedBodyId=v.selectedBodyId
  const t=v?.telemetry
  if(Number.isSafeInteger(t?.xp)&&t.xp>=0)game.telemetry.xp=t.xp
  if(Number.isFinite(t?.fuel)&&t.fuel>=0&&t.fuel<=100)game.telemetry.fuel=t.fuel
  const at=CELESTIAL_BODIES.find(b=>b.coords.x===t?.coordinates?.x&&b.coords.y===t?.coordinates?.y)
  if(at)game.telemetry.coordinates=at.coords
  if(version>=2){
    const p=v.progress

    if(p.academy!==undefined)progress.academy=validateAcademy(p.academy)
    for(const [i,l] of lessons.entries()){
      if(p.completed.includes(l.id)) progress.completed.push(l.id)
      const d=p?.drafts?.[l.id]
      if(d&&!valid(d,i))throw Error('Invalid circuit')
      if(d)progress.drafts[l.id]=d
    }
    if(progress.completed.length!==p.completed.length)throw Error('Unknown lesson history')
    progress.watched=!!(progress.completed.includes("signals")||progress.drafts.signals||
      (version===3?v.introductionCompleted:(p.watched??v.hasStarted)))
    if(!progress.watched&&Number.isInteger(p.introPage)&&p.introPage>=0&&p.introPage<7)progress.introPage=p.introPage
    if(progress.watched)game.hasStarted=true
    if(Number.isInteger(p?.current)&&p.current>=0&&p.current<lessons.length)progress.current=p.current
    if([0,1,2].includes(p?.step))progress.step=p.step
    if(['list','briefing','story','lab','success'].includes(p?.stage))progress.stage=p.stage
    if(progress.stage!=='list')progress.bookmark=progress.stage
    else if(stages.includes(p.bookmark))progress.bookmark=p.bookmark
    else if(progress.drafts[lessons[progress.current].id]){
      progress.bookmark=progress.completed.includes(lessons[progress.current].id)?'success':'lab'
    }
    else if(progress.completed.length)progress.bookmark='briefing'
    const l=lessons[progress.current],d=progress.drafts[l.id]
    if(progress.bookmark==='success'&&(!d||!progress.completed.includes(l.id)||verify(d.parts,l).failed)){
      progress.bookmark='briefing'
      if(progress.stage==='success')progress.stage='briefing'
    }
    if(['menu','campaigns','analog','control','network','rankings','missions','settings'].includes(v.activeScreen))game.activeScreen=v.activeScreen
    if(v.activeScreen==='dashboard'||v.activeScreen==='navigation')game.activeScreen='rankings'
  }
  if(version===1)progress.watched=game.hasStarted
  return {game,progress}
}

export function load(){
  let warning=''
  for(const [name,version] of [[key,3],[key+'-backup',3],[legacy,2],['space-explorer-stage1-state',1]] as const){
    try{
      const raw=localStorage.getItem(name)
      if(raw===null)continue
      const data=decode(raw,version)
      return {...data,warning,readOnly:!!warning}
    }catch{
      warning='Save unavailable or incompatible. Original data protected. Changes are temporary.'
    }
  }
  return {...decode('{}',1),warning,readOnly:!!warning}
}

export function persist(game:GameState,progress:Progress,reset=false){
  const data=snapshot(game,progress)
  const previous=localStorage.getItem(key)
  if(previous===data&&!reset)return
  if(previous&&!reset)localStorage.setItem(key+'-backup',previous)
  localStorage.setItem(key,data)
  if(reset){
    for(const name of [key+'-backup',legacy,'space-explorer-stage1-state'])localStorage.removeItem(name)
  }
}

export function restoreBackup(raw:string){
  const restored=decode(raw,3)
  const previous=localStorage.getItem(key)
  if(previous)localStorage.setItem(key+'-before-restore',previous)
  restored.game.activeScreen='menu'
  persist(restored.game,restored.progress)
}
