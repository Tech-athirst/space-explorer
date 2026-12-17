import {lamp,loopReady,validWires} from '../src/simulations/analog/level-01.ts'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {subjects,newAcademy,validateAcademy,chapterScores,finishChapter,totals} from '../src/subjects/academy.ts'
import {chapters,digitalGroups,digitalChapter,levels} from '../src/subjects/chapters.ts'
import {professorLines} from '../src/subjects/lectures.ts'
import {lessons} from '../src/subjects/digital/lessons.ts'
import {defaults,experiments,validDraft} from '../src/simulations/chapterLabs.ts'

for(const subject of subjects)test(subject+' has three chapters with the full challenge catalog',()=>{
  assert.equal(chapters.length,3)
  for(const c of chapters){
    const plan=levels(subject,c)
    const count=subject==='network'?9:12
    assert.equal(plan.length,count)
    assert.deepEqual(plan.filter(l=>!l.locked).map(l=>l.number),Array.from({length:count},(_,i)=>i+1))
    assert.ok(plan.every(l=>l.title&&l.description))
    const clips=professorLines(subject,c)
    assert.equal(clips.length,subject==='digital'?Number(c>0):2)
    for(const {text,clip} of clips){
      const bytes=readFileSync(new URL('../public/audio/dialogues/'+clip+'.ogg',import.meta.url))
      assert.ok(text&&bytes.includes('OpusHead')&&bytes.length>3000)
    }
  }
})
test('Each existing digital lab contributes to exactly one chapter, even when docking comes first',()=>{
  assert.deepEqual(digitalGroups.flat(),lessons.map((_,i)=>i))
  digitalGroups.forEach((group,c)=>group.forEach(i=>assert.equal(digitalChapter(i),c)))
  const rows=chapterScores(['graduation'],newAcademy())
  assert.deepEqual(rows.map(r=>r.passed),[0,0,1,0,0,0,0,0,0,0,0,0])
  assert.equal(totals(rows).xp,300)
})
test('The series bench follows the actual topology, switch and total resistance',()=>{
  const leads=[1,19,37,55]
  assert.ok(loopReady(leads))
  assert.ok(loopReady([3,12,21,55]))
  assert.equal(validWires([1,1]),false)
  assert.equal(validWires([1,2]),false)
  assert.equal(loopReady([7,10,28,46]),false)
  assert.equal(lamp([6,100,1,...leads.slice(1)]).current,0)
  assert.equal(lamp([6,100,0,...leads]).current,0)
  assert.equal(lamp([6,100,1,...leads]).current,30)
  assert.equal(lamp([6,300,1,...leads]).current,15)
})
const answers={network:[[2,200,200],[100,150,1],[0,100]],analog:[[6,300,1,1,19,37,55],[1,1000,1],[50,1,1]],control:[[2,9,1],[30,10,1],[1,.5]]}
for(const [track,solutions] of Object.entries(answers)){
  test(track+' supports independent chapter order, reload and replay without duplicate XP',()=>{
    let a=newAcademy()
    for(const current of [2,0,1]){
      const lab=experiments[track][current]
      assert.equal(lab.measure(defaults(track,current)).pass,false)
      assert.equal(lab.measure(lab.example).pass,false)
      assert.ok(validDraft(track,current,solutions[current]))
      const path=a.journey[track]
      const result=finishChapter(track,{...path,current,view:'lab',drafts:{...path.drafts,[current]:solutions[current]}})
      assert.equal(result.xp,100+50*current)
      a.journey[track]=result.path
      a=validateAcademy(JSON.parse(JSON.stringify(a)))
      assert.equal(finishChapter(track,{...a.journey[track],view:'lab'}).xp,0)
    }
    assert.equal(totals(chapterScores([],a)).xp,450)
    assert.equal(totals(chapterScores([],a)).passed,3)
  })
}
test('Legacy progress carries its XP without granting new completions',()=>{
  const old=newAcademy()
  delete old.journey
  old.analog.passed=4
  old.analog.drafts[0]=[1,300]
  const a=validateAcademy(old)
  assert.deepEqual(a.analog,old.analog)
  assert.equal(totals(chapterScores([],a)).xp,450)
  assert.equal(totals(chapterScores([],a)).passed,0)
  a.journey.analog.drafts[0]=[6,100,1,1,1]
  assert.throws(()=>validateAcademy(a))
  a.journey.analog.drafts={}
  a.journey.control.completed=[3]
  assert.throws(()=>validateAcademy(a))
})
