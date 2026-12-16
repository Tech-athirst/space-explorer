import {design} from '../src/subjects/missions/digital.ts'
import {cast} from '../src/subjects/prologues.ts'
const s=process.argv[2]
const rows=s==='digital'?Array.from({length:24},(_,i)=>design(i)):(await import('../src/subjects/missions/'+s+'.ts')).missions
console.log(JSON.stringify(rows.flatMap(({story,theory},i)=>[[s+'-mission-'+i+'-0',cast[({digital:'Mira',analog:'Nia',control:'Tess',network:'Ravi'})[s]][0],story],[s+'-mission-'+i+'-1',3,theory]])))
