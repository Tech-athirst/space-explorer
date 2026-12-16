import {useState} from 'react'
export type Position={x?:number,y?:number,angle?:number}
export type Point={x:number,y:number}
export function location(item:Position,i:number){
  return {x:item.x??110+i%4*210,y:item.y??100+Math.floor(i/4)*170}
}
export function useHistory<T>(base:T){
  const [history,set]=useState({past:[] as T[],now:base,future:[] as T[]})
  const {past,now,future}=history
  const edit=(next:T)=>set({past:[...past.slice(-49),now],now:next,future:[]})
  return {now,edit,previous:past.at(-1),following:future[0],undo:past.length?()=>set({past:past.slice(0,-1),now:past.at(-1)!,future:[now,...future]}):undefined,
    redo:future.length?()=>set({past:[...past,now],now:future[0],future:future.slice(1)}):undefined}
}
