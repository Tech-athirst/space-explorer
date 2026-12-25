import {createContext,useContext,useLayoutEffect,useRef,useState} from 'react'
import type {ScreenId} from '../types/game'
import type {Subject,Activity,ChapterSave} from '../subjects/academy'
import type {Chapter} from '../subjects/chapters'
import type {Progress} from './save'

// Only view coordinates belong in history. Never snapshot a save, account or circuit.
type Page={
  screen:ScreenId,chapter:Chapter|null,overview:boolean,story:boolean,
  homeLab:Subject|null,sandbox:boolean,studio:boolean,opening:'first'|'replay'|null,
  activity?:Activity,lesson?:Pick<Progress,'stage'|'current'|'step'>,
  field?:{id:Exclude<Subject,'digital'>} & Pick<ChapterSave,'view'|'current'>
}
type Value=string|number|boolean
type Steps=Record<string,Value>
type Entry={page:Page,steps:Steps}
export const Navigation=createContext<{steps:Steps,move:(key:string,from:Value,to:Value)=>void}|null>(null)

export function useStage<T extends Value>(key:string,initial:T):[T,(next:T)=>void]{
  const navigation=useContext(Navigation)
  const standalone=useState(initial)
  if(!navigation)return standalone
  const value=(navigation.steps[key]??initial) as T
  return [value,next=>navigation.move(key,value,next)]
}

function scopeOf(page:Page){return JSON.stringify({...page,lesson:page.lesson&&[page.lesson.current,page.lesson.stage==='list']})}

export function useNavigation(page:Page,restore:(page:Page)=>void){
  // Keep the challenge open while moving through its digital lesson steps.
  const scope=scopeOf(page)
  const [local,set]=useState<{scope:string,steps:Steps}>({scope,steps:{}})
  if(local.scope!==scope)set({scope,steps:{}})
  const steps=local.steps
  const entry={page,steps}
  const last=useRef('')
  const restoring=useRef(false)
  const apply=useRef(restore)
  useLayoutEffect(()=>{
    apply.current=restore
    const key=JSON.stringify(entry)
    if(restoring.current){
      restoring.current=false
      last.current=key
      return
    }
    if(last.current===key)return
    if(!last.current){
      // A fresh visit may resume a saved lesson. Give it a real Home parent.
      if(!history.state?.spaceOne&&page.screen!=='menu'){
        const home:Page={screen:'menu',chapter:null,overview:false,story:false,homeLab:null,sandbox:false,studio:false,opening:null}
        history.replaceState({spaceOne:{page:home,steps:{}}},'')
        history.pushState({spaceOne:entry},'')
      }else history.replaceState({spaceOne:entry},'')
    }else history.pushState({spaceOne:entry},'',location.pathname+location.search)
    last.current=key
  })
  useLayoutEffect(()=>{
    function pop(event:PopStateEvent){
      const target:Entry|undefined=event.state?.spaceOne
      if(!target)return
      restoring.current=true
      const {page,steps}=target
      const scope=scopeOf(page)
      set({scope,steps})
      apply.current(page)
    }
    window.addEventListener('popstate',pop)
    return ()=>window.removeEventListener('popstate',pop)
  },[])
  function move(key:string,from:Value,to:Value){
    if(from===to)return
    // Capture the original fallback before an advancing tutorial changes its saved step.
    if(steps[key]===undefined)history.replaceState({spaceOne:{page,steps:{...steps,...(key==='tutorialStep'?{tutorial:true}:{}),[key]:from}}},'')
    set(old=>{
      const previous=old.scope===scope?old.steps:{}
      if(key==='tutorial'&&to===true)return {scope,steps:{tutorial:true}}
      const updated={...previous,[key]:to}
      if(key==='tutorialStep')updated.tutorial=true
      return {scope,steps:updated}
    })
  }
  return {steps,move}
}
