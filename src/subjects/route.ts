import {activityId,type Academy,type Subject} from './academy.ts'
import {levels,type Chapter} from './chapters.ts'

// Keep storage IDs independent of the order in which a student encounters them.
export const route:Subject[]=['network','analog','digital','control']
export const systems:Record<Subject,string>={
  network:'Power bus',analog:'Radio receiver',digital:'Flight computer',control:'Autopilot'
}
export function sequence(subject:Subject,chapter:Chapter,first:boolean,academy:Academy){
  let pending=false
  return levels(subject,chapter).map(row=>{
    const saved=academy.checkpoint
    const key=activityId({subject,chapter,level:row.id})
    const passed=row.id===1?first:academy.marks[key]!==undefined
    const locked=pending&&!passed&&(!saved||activityId(saved)!==key)
    if(!passed)pending=true
    return {...row,passed,locked}
  })
}
