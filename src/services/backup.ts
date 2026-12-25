import {key} from './save.ts'

const prefix='academy-workbench-'
const slot=/^academy-workbench-(digital|analog|network|control|diagram|(tutorial|duel|qualification)-(digital|analog|network|control)-\d{1,2})$/
export function workspaces(){
  const entries:Record<string,unknown>={}
  for(let i=0;i<localStorage.length;i++){
    const name=localStorage.key(i)
    if(name&&slot.test(name))entries[name]=JSON.parse(localStorage.getItem(name)!)
  }
  return entries
}
export function pack(raw:string){
  const course=JSON.parse(raw)
  if(course.version!==3||!Array.isArray(course.progress?.completed))throw Error('Invalid course save.')
  return JSON.stringify({...course,workspaces:workspaces()})
}
export function restoreSlots(raw:string,restoreCourse:()=>void){
  const {workspaces:slots}=JSON.parse(raw)
  if(slots===undefined)return restoreCourse()
  if(!slots||typeof slots!=='object'||Array.isArray(slots))throw Error('Invalid workspace archive.')
  for(const [name,value] of Object.entries(slots)){
    if(!slot.test(name)||!value||typeof value!=='object')throw Error('Invalid saved workspace.')
  }
  const previous=workspaces()
  const course=localStorage.getItem(key)
  if(course)localStorage.setItem(key+'-full-recovery',pack(course))
  try{
    for(const [name,value] of Object.entries(slots))localStorage.setItem(name,JSON.stringify(value))
    restoreCourse()
  }catch(e){
    for(const name of Object.keys(slots))localStorage.removeItem(name)
    for(const [name,value] of Object.entries(previous))localStorage.setItem(name,JSON.stringify(value))
    throw e
  }
}
export function saveSlot(name:string,value:unknown){
  localStorage.setItem(prefix+name,JSON.stringify(value))
  queueBackup()
}

const setting=key+'-automatic'
type Sync={name:string,revision:number}
export function activeBackup():Sync|null{
  try{return JSON.parse(localStorage.getItem(setting)??'null')}catch{return null}
}
let timer=0,running=false,dirty=false
export function automatic(sync:Sync|null){
  clearTimeout(timer)
  dirty=false
  if(sync)localStorage.setItem(setting,JSON.stringify(sync))
  else localStorage.removeItem(setting)
  window.dispatchEvent(new Event('backup-change'))
}
export function queueBackup(){
  if(!activeBackup())return
  dirty=true
  clearTimeout(timer)
  timer=window.setTimeout(flushBackup,2500)
}
export async function flushBackup(){
  const sync=activeBackup()
  if(!sync||!dirty||running)return
  running=true;dirty=false
  const current=()=>activeBackup()?.name===sync.name&&activeBackup()?.revision===sync.revision
  try{
    const raw=localStorage.getItem(key)
    if(!raw)throw Error()
    const body=JSON.stringify({...sync,save:pack(raw)})
    const r=await fetch('/api/upload',{method:'POST',headers:{'Content-Type':'application/json'},body})
    const result=await r.json()
    if(!r.ok||result.revision!==sync.revision+1)throw Error()
    if(current()){
      localStorage.setItem(setting,JSON.stringify({...sync,revision:result.revision}))
      window.dispatchEvent(new Event('backup-change'))
    }
  }catch{
    if(current()){
      automatic(null)
      window.dispatchEvent(new Event('backup-paused'))
    }
  }finally{
    running=false
    if(dirty)queueBackup()
  }
}
