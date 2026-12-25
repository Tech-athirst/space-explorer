import {createContext} from 'react'
import type {Chapter} from '../../subjects/chapters'
import type {Activity,chapterScores} from '../../subjects/academy'
export const Access=createContext<{
  upcoming:(c:Chapter)=>{id:number,number:number}|undefined
  scores:ReturnType<typeof chapterScores>
  chapter:Chapter|null
  select:(chapter:Chapter|null)=>void
  goToLevel:(chapter:Chapter)=>void
  menu:()=>void
  dashboard:()=>void
  start:(a:Activity)=>void,train:(id:string,step:number)=>void,replay:()=>void,lab:()=>void} | null>(null)
