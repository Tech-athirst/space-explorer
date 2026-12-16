import {analog,validWires} from './analog/level-01.ts'
import {control} from './control-systems/level-01.ts'
import {network} from './network-theory/level-01.ts'
import type {ChapterTrack} from './experiment.ts'
import type {Chapter} from '../subjects/chapters.ts'

export const experiments={analog,control,network}
export function defaults(track:ChapterTrack,c:Chapter){return experiments[track][c].controls.map(d=>d[4])}
export function validDraft(track:ChapterTrack,c:Chapter,v:number[]){
  const d=experiments[track][c].controls
  return Array.isArray(v)&&v.length>=d.length&&(track==='analog'&&c===0?validWires(v.slice(3)):v.length===d.length)
    &&d.every(([,lo,hi,step],j)=>Number.isFinite(v[j])&&v[j]>=lo&&v[j]<=hi&&Math.abs((v[j]-lo)/step-Math.round((v[j]-lo)/step))<1e-6)
}
