import {test,beforeEach} from 'node:test'
import assert from 'node:assert/strict'
import {blank,selectLesson,changeProgress,enterCourse,finishIntro,key,load,persist} from '../src/services/save.ts'

const store=new Map()
beforeEach(t=>{
  store.clear()
  const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)
  }})
  t.after(()=>{
    if(old)Object.defineProperty(globalThis,'localStorage',old)
    else delete globalThis.localStorage
  })
})

for(const resume of [false,true])test((resume?'Continue Learning':'Start Class')+' opens the classroom list on a fresh profile',()=>{
  const {game,progress}=load()
  assert.equal(store.size,0)
  const newPlayer=enterCourse(progress,resume)
  assert.equal(newPlayer.watched,false)
  assert.equal(newPlayer.stage,'list')
  assert.equal(selectLesson(newPlayer,0).intro,true)
  persist({...game,activeScreen:'missions'},newPlayer)
  assert.equal(load().progress.watched,false)
  const lesson=finishIntro(load().progress,false)
  assert.deepEqual([lesson.current,lesson.stage,lesson.step],[0,'story',1])
  persist(game,lesson)
  assert.equal(load().progress.watched,true)
})

test('restart after Day 1, browse classroom, replay and resume without losing rewards',()=>{
  const {game,progress}=load()
  const draft=blank(0)
  draft.parts[1].sources=['A']
  draft.bits=[1]
  const done=changeProgress(finishIntro(progress,false),{completed:['signals'],stage:'success',drafts:{signals:draft}})
  game.telemetry.xp=50
  game.settings.music=false
  persist(game,done)
  const reopened=load()
  assert.equal(reopened.game.telemetry.xp,50)
  assert.equal(reopened.game.settings.music,false)
  const list=enterCourse(reopened.progress,false)
  assert.equal(list.watched,true)
  assert.equal(list.stage,'list')
  persist(reopened.game,list)
  const replay=finishIntro(load().progress,true)
  assert.deepEqual(replay,list)
  assert.deepEqual(enterCourse(replay,true),done)
})

test('v2 migration preserves an unfinished circuit and the original record across reloads',()=>{
  const {game,progress}=load()
  const data={...progress,watched:true,current:1,completed:['signals'],stage:'lab',step:2,drafts:{and:blank(1)}}
  const raw=JSON.stringify({...game,version:2,progress:data})
  store.set('space-explorer-v2',raw)
  const old=load()
  assert.equal(store.has(key),false)
  persist(old.game,enterCourse(old.progress,false))
  assert.equal(store.get('space-explorer-v2'),raw)
  assert.deepEqual(enterCourse(load().progress,true),old.progress)
})

test('damaged or unknown versions preserve the original and recover the backup',()=>{
  const {game,progress}=load()
  persist(game,finishIntro(progress,false))
  persist(game,changeProgress(finishIntro(progress,false),{step:2}))
  for(const raw of ['{','{"version":42}']){
    store.set(key,raw)
    const recovered=load()
    assert.ok(recovered.readOnly)
    assert.ok(recovered.progress.watched)
    assert.equal(store.get(key),raw)
  }
})

test('exiting during the introduction preserves the page without auto-opening on reload',()=>{
  const {game,progress}=load()
  persist({...game,activeScreen:'missions'},{...progress,introPage:4})
  const restored=load().progress
  assert.equal(restored.stage,'list')
  assert.equal(restored.watched,false)
  assert.equal(enterCourse(restored,true).stage,'list')
  const selection=selectLesson(restored,0)
  assert.ok(selection.intro)
  assert.equal(selection.progress.introPage,4)
  const content=finishIntro(restored,false)
  assert.equal(content.introPage,undefined)
  assert.equal(content.completed.length,0)
  persist(game,content)
  assert.equal(selectLesson(load().progress,0).intro,false)
})

test('later labs never request the signals introduction and replay keeps the lesson checkpoint',()=>{
  const {progress}=load()
  for(let i=1;i<10;i++)assert.equal(selectLesson(progress,i).intro,false)
  const checkpoint=changeProgress(finishIntro(progress,false),{stage:'lab',drafts:{signals:blank(0)}})
  assert.equal(finishIntro(checkpoint,true),checkpoint)
})

test('Pre-expansion v3 saves retain XP and digital checkpoints, retired screens open rankings',()=>{
  for(const activeScreen of ['navigation','dashboard']){
    store.clear()
    const {game,progress}=load()
    const {academy,...old}=progress
    const raw=JSON.stringify({version:3,...game,activeScreen,telemetry:{...game.telemetry,xp:50},
      introductionCompleted:true,progress:{...old,completed:['signals'],current:1,stage:'lab',drafts:{and:blank(1)}}})
    store.set(key,raw)
    const restored=load()
    assert.equal(restored.game.activeScreen,'rankings')
    assert.equal(restored.game.telemetry.xp,50)
    assert.deepEqual(restored.progress.drafts.and,blank(1))
    assert.deepEqual(restored.progress.academy,academy)
    assert.equal(store.get(key),raw)
    restored.progress.academy.analog.drafts[0]=[1,300]
    persist(restored.game,restored.progress)
    assert.deepEqual(load().progress,restored.progress)
    assert.equal(store.get(key+'-backup'),raw)
  }
})

test('A later digital chapter can be resumed without skipping the academy story',()=>{
  const {game,progress}=load()
  persist(game,{...progress,completed:['graduation'],current:6,stage:'lab',drafts:{boolean:blank(6)}})
  const restored=load()
  assert.equal(restored.warning,'')
  assert.deepEqual(restored.progress.completed,['graduation'])
  assert.equal(restored.progress.current,6)
  assert.equal(restored.progress.watched,false)
  assert.equal(selectLesson(restored.progress,0).intro,true)
})

import {pack,restoreSlots} from '../src/services/backup.ts'
import {restoreBackup} from '../src/services/save.ts'
test('Portable backup includes saved circuit slots, excludes unrelated keys and recovers from invalid imports',()=>{
  Object.defineProperties(localStorage,{length:{get:()=>store.size},key:{value:i=>[...store.keys()][i]}})
  const {game,progress}=load()
  game.telemetry.xp=250
  persist(game,progress)
  const slot='academy-workbench-digital'
  store.set(slot,JSON.stringify(blank(0)))
  store.set('unrelated','private')
  const archive=pack(store.get(key))
  assert.ok(!archive.includes('private'))
  store.set(slot,'[]')
  const bad=JSON.stringify({...JSON.parse(archive),workspaces:{unrelated:[]}})
  assert.throws(()=>restoreSlots(bad,()=>restoreBackup(bad)))
  assert.equal(store.get('unrelated'),'private')
  assert.throws(()=>restoreSlots(archive,()=>{throw Error('Invalid course')}))
  assert.equal(store.get(slot),'[]')
  restoreSlots(archive,()=>restoreBackup(archive))
  assert.deepEqual(JSON.parse(store.get(slot)),blank(0))
  assert.equal(load().game.telemetry.xp,250)
})

import {automatic,activeBackup,queueBackup,flushBackup} from '../src/services/backup.ts'
test('Automatic uploads are opt-in, advance revisions and pause on conflict',async t=>{
  const previous=Object.getOwnPropertyDescriptor(globalThis,'window')
  Object.defineProperty(globalThis,'window',{configurable:true,value:Object.assign(new EventTarget(),{setTimeout})})
  t.after(()=>{if(previous)Object.defineProperty(globalThis,'window',previous);else delete globalThis.window})
  const {game,progress}=load()
  persist(game,progress)
  const calls=[]
  t.mock.method(globalThis,'fetch',async(_,opts)=>{
    calls.push(JSON.parse(opts.body))
    return calls.length===1?Response.json({revision:2}):Response.json({error:'Conflict'},{status:400})
  })
  queueBackup();await flushBackup()
  assert.equal(calls.length,0)
  automatic({name:'TestPilot',revision:1})
  queueBackup();queueBackup();await flushBackup()
  assert.equal(calls.length,1)
  assert.equal(calls[0].name,'TestPilot')
  assert.equal(activeBackup().revision,2)
  queueBackup();await flushBackup()
  assert.equal(activeBackup(),null)
  assert.equal(calls[1].revision,2)
})
