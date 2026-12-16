import type {Reading,Track} from './legacy/fieldLabs.ts'

export type Control=[string,number,number,number,number,string[]?]
export type ChapterTrack=Track|'network'
export type Experiment={
  story:string,goal:string,why:string,tip:string,diagram:string
  controls:Control[],example:number[]
  measure:(v:number[])=>Reading
}
export const f=(n:number,unit:string)=>+n.toFixed(3)+' '+unit
export const trace=(name:string,fn:(x:number)=>number)=>({name,data:Array.from({length:201},(_,i)=>fn(i/200))})
